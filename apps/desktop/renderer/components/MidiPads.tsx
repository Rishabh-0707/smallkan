import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  decodeMidiMapping,
  encodeMidiMapping,
  loadMidiProfiles,
  isMidiPerformanceTarget,
  MIDI_DECK_TARGETS,
  MIDI_MAPPING_FILE_LIMIT,
  MIDI_PROFILE_LIMIT,
  MIDI_PERFORMANCE_LIMIT,
  midiPadFor,
  midiTargetUsesCC,
  sameMidiBinding,
  type MidiController,
  type MidiControllerProfile,
  type MidiPadBinding,
  type MidiPerformanceTarget,
} from "../../../../packages/beat-engine/midi-mapping";
import { voices } from "../../../../packages/beat-engine/pattern";
import {
  estimateMidiOffset,
  midiCalibrationTap,
  MIDI_CALIBRATION_TAPS,
  type MidiCalibrationTap,
} from "../../../../packages/beat-engine/midi-latency";
import {
  midiPickup,
  type MidiPickupState,
} from "../../../../packages/beat-engine/midi-pickup";
import { bounds } from "../../../../packages/audio-engine/engine";
import { audio, command, launchPerformanceClip, launchPerformanceScene, notify, readNamedArrangements, readSaved, refresh, save } from "../studio";

type MidiTarget = number | MidiPerformanceTarget;

type NativeMidiEvent =
  | { type: "message"; controller: string; data: number[] }
  | { type: "inputs"; controllers: MidiController[] }
  | { type: "unavailable" };
declare global {
  interface Window {
    nativeMidiPads?: {
      start(): Promise<number>;
      stop(): Promise<void>;
      subscribe(callback: (event: NativeMidiEvent) => void): () => void;
    };
  }
}

export function MidiPads() {
  const [access, setAccess] = useState<MIDIAccess | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [controllers, setControllers] = useState<MidiController[]>([]);
  const connectedControllers = useRef<MidiController[]>([]);
  const [nativeEnabled, setNativeEnabled] = useState(false);
  const [pickup, setPickup] = useState(
    () => readSaved<unknown>("midiPickup", false) === true,
  );
  const pickups = useRef(
    new Map<number, { controller: string; state: MidiPickupState }>(),
  );
  const [profiles, setProfiles] = useState(() =>
    loadMidiProfiles(
      readSaved<unknown>("midiControllerProfiles", null),
      readSaved<unknown>("midiPadMappings", null),
    ),
  );
  const currentProfiles = useRef(profiles);
  const [selectedController, setSelectedController] = useState("");
  const [selectedTarget, setSelectedTarget] = useState<MidiTarget>(0);
  const [scenes, setScenes] = useState(readNamedArrangements);
  const [learning, setLearning] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState<number | null>(
    null,
  );
  const calibration = useRef<{
    controller: MidiController;
    tempo: number;
    epoch: number;
    afterBeat: number;
    taps: MidiCalibrationTap[];
  } | null>(null);
  const learnTarget = useRef<{
    controller: MidiController;
    index: MidiTarget;
  } | null>(null);
  const importField = useRef<HTMLInputElement>(null);
  const native = window.nativeMidiPads;

  function persistProfiles(next: MidiControllerProfile[]) {
    try {
      save("midiControllerProfiles", next);
      pickups.current.clear();
      currentProfiles.current = next;
      setProfiles(next);
    } catch {
      notify("Could not save MIDI pad mappings");
    }
  }
  function updateBindings(
    controller: MidiController,
    bindings: MidiControllerProfile["bindings"],
    deckBindings = profileFor(controller.id).deckBindings,
    inputOffsetMs = profileFor(controller.id).inputOffsetMs,
    performanceBindings = profileFor(controller.id).performanceBindings,
  ) {
    const next = [...currentProfiles.current];
    const index = next.findIndex(({ id }) => id === controller.id);
    const entry = { ...controller, bindings, deckBindings, inputOffsetMs, performanceBindings };
    if (index >= 0) next[index] = entry;
    else if (next.length <= MIDI_PROFILE_LIMIT) next.push(entry);
    else return notify("Remove a controller profile before saving another");
    persistProfiles(next);
  }
  function profileFor(id: string) {
    return (
      currentProfiles.current.find((entry) => entry.id === id) ??
      currentProfiles.current[0]
    );
  }
  function updateTarget(
    controller: MidiController,
    index: MidiTarget,
    binding: MidiPadBinding | null,
  ) {
    const profile = profileFor(controller.id);
    if (typeof index === "string") {
      const performanceBindings = (profile.performanceBindings ?? []).filter((entry) => entry.target !== index);
      if (binding) {
        if (performanceBindings.length >= MIDI_PERFORMANCE_LIMIT) {
          notify("Clear an existing performance mapping before adding another");
          return false;
        }
        performanceBindings.push({ target: index, binding });
      }
      updateBindings(controller, profile.bindings, profile.deckBindings, profile.inputOffsetMs, performanceBindings);
      return true;
    }
    const bindings = [...profile.bindings];
    const deckBindings = [...profile.deckBindings];
    if (index < voices.length) bindings[index] = binding;
    else deckBindings[index - voices.length] = binding;
    updateBindings(controller, bindings, deckBindings);
    return true;
  }
  function cancelLearn() {
    learnTarget.current = null;
    setLearning(false);
  }
  function cancelCalibration() {
    calibration.current = null;
    setCalibrationProgress(null);
  }
  function setControllerOffset(controller: MidiController, offsetMs: number) {
    const { bindings, deckBindings } = profileFor(controller.id);
    updateBindings(controller, bindings, deckBindings, offsetMs);
  }
  function captureCalibration(controller: string) {
    const session = calibration.current;
    if (session?.controller.id !== controller) return false;
    if (
      !audio.metronome ||
      audio.tempo !== session.tempo ||
      audio.epoch !== session.epoch
    ) {
      cancelCalibration();
      notify("Restart MIDI calibration after changing the metronome or tempo");
      return true;
    }
    const tap = midiCalibrationTap(
      audio.ctx.currentTime,
      session.tempo,
      session.epoch,
      session.afterBeat,
    );
    if (!tap) return true;
    session.taps.push(tap);
    session.afterBeat = tap.beat;
    if (session.taps.length === MIDI_CALIBRATION_TAPS) {
      setControllerOffset(session.controller, estimateMidiOffset(session.taps));
      cancelCalibration();
    } else setCalibrationProgress(session.taps.length);
    return true;
  }
  function updateControllers(connected: MidiController[]) {
    const calibrating = calibration.current?.controller.id;
    if (calibrating && !connected.some(({ id }) => id === calibrating))
      cancelCalibration();
    for (const [index, entry] of pickups.current)
      if (!connected.some(({ id }) => id === entry.controller))
        pickups.current.delete(index);
    for (const { id } of connectedControllers.current)
      if (!connected.some((input) => input.id === id))
        audio.releaseMidiPads(id);
    connectedControllers.current = connected;
    setControllers(connected);
  }
  function acceptPosition(
    controller: string,
    index: number,
    current: number,
    position: number,
    tolerance: number,
  ) {
    if (!pickup) return true;
    const previous = pickups.current.get(index);
    const state = midiPickup(
      previous?.controller === controller ? previous.state : undefined,
      current,
      position,
      tolerance,
    );
    pickups.current.set(index, { controller, state });
    return state.captured;
  }
  const receiveMidi = useEffectEvent(
    (controller: string, data: ArrayLike<number>) => {
      const status = data[0] & 0xf0;
      const channel = data[0] & 0x0f;
      const number = data[1];
      const value = status === 0xd0 ? number : data[2];
      if (
        data.length !== (status === 0xd0 ? 2 : 3) ||
        !Number.isInteger(number) ||
        number < 0 ||
        number > 127 ||
        !Number.isInteger(value) ||
        value < 0 ||
        value > 127
      )
        return;
      if (status === 0x80 || (status === 0x90 && value === 0)) {
        audio.releaseMidiPads(controller, channel, number);
        return;
      }
      if (status === 0xa0 || status === 0xd0) {
        if (
          audio.midiPadPressure(
            controller,
            channel,
            status === 0xd0 ? null : number,
            value / 127,
          )
        )
          refresh();
        return;
      }
      if (status !== 0x90 && status !== 0xb0) return;
      const type = status === 0xb0 ? "cc" : "note";
      if (type === "note" && captureCalibration(controller)) return;
      const input = { channel, note: number };
      const target = learnTarget.current;
      if (
        target &&
        (!target.controller.id || target.controller.id === controller)
      ) {
        const cc = type === "cc";
        if ((typeof target.index === "number" && midiTargetUsesCC(target.index - voices.length)) !== cc) return;
        const profile = profileFor(target.controller.id);
        const owner = [...profile.bindings, ...profile.deckBindings].findIndex(
          (binding, index) =>
            midiTargetUsesCC(index - voices.length) === cc &&
            sameMidiBinding(binding, input),
        );
        const performanceOwner = !cc && profile.performanceBindings?.find(({ binding }) => sameMidiBinding(binding, input));
        if ((owner >= 0 && owner !== target.index) ||
            (performanceOwner && performanceOwner.target !== target.index)) {
          notify("That MIDI message already has an assignment in this profile");
          return;
        }
        if (updateTarget(target.controller, target.index, input)) cancelLearn();
        return;
      }
      const profile = profileFor(controller);
      const index = profile.deckBindings.findIndex(
        (binding, i) =>
          midiTargetUsesCC(i) === (type === "cc") &&
          sameMidiBinding(binding, input),
      );
      const deckTarget = MIDI_DECK_TARGETS[index];
      if (deckTarget) {
        switch (deckTarget.type) {
          case "cross":
            if (
              acceptPosition(
                controller,
                index,
                audio.cross,
                value / 127,
                1 / 127,
              )
            )
              void command({ type: "cross", value: value / 127 });
            break;
          case "control": {
            const { id, control } = deckTarget;
            const [min, max] = bounds[control];
            const level =
              control === "volume"
                ? value / 127
                : Math.round(
                    value < 64
                      ? (min * (64 - value)) / 64
                      : (max * (value - 64)) / 63,
                  );
            if (
              acceptPosition(
                controller,
                index,
                audio.channels[id].settings[control],
                level,
                control === "volume" ? 1 / 127 : 0,
              )
            )
              void command({ type: "control", id, control, value: level });
            break;
          }
          case "hot":
            void command({
              type: "hot",
              id: deckTarget.id,
              value: deckTarget.value,
            });
            break;
          default:
            void command({ type: deckTarget.type, id: deckTarget.id });
        }
        return;
      }
      if (type === "cc") return;
      const performance = profile.performanceBindings?.find(({ binding }) => sameMidiBinding(binding, input));
      if (performance) {
        const separator = performance.target.indexOf(":");
        const kind = performance.target.slice(0, separator);
        const target = performance.target.slice(separator + 1);
        if (kind === "clip-launch") void launchPerformanceClip(Number(target));
        else if (kind === "clip-shot") void launchPerformanceClip(Number(target), 0);
        else if (kind === "clip-stop") audio.stopLiveClip(Number(target));
        else launchPerformanceScene(target);
        return;
      }
      const pad = midiPadFor(profile.bindings, input);
      if (pad >= 0)
        void command({
          type: "pad",
          value: pad,
          velocity: value / 127,
          inputOffsetMs: profile.inputOffsetMs,
          midi: { port: controller, channel, note: number },
        });
    },
  );

  useEffect(() => {
    if (!native || !nativeEnabled) return;
    let active = true;
    const unavailable = () => {
      if (!active) return;
      cancelLearn();
      updateControllers([]);
      notify("Native MIDI input is unavailable on this device");
      setNativeEnabled(false);
    };
    const unsubscribe = native.subscribe((event) => {
      if (!active) return;
      if (event.type === "message") receiveMidi(event.controller, event.data);
      else if (event.type === "inputs") updateControllers(event.controllers);
      else unavailable();
    });
    void native.start().catch(unavailable);
    return () => {
      active = false;
      unsubscribe();
      for (const { id } of connectedControllers.current)
        audio.releaseMidiPads(id);
      void native.stop().catch(() => {});
    };
  }, [native, nativeEnabled]);

  useEffect(() => {
    if (!access) return;
    const attached = new Set<MIDIInput>();
    const describe = (input: MIDIInput): MidiController => ({
      id: "web:" + input.id.slice(0, 300),
      name: input.name?.trim().slice(0, 160) || "MIDI input",
    });
    const syncInputs = () => {
      for (const input of attached) {
        if (input.state !== "connected" || !access.inputs.has(input.id)) {
          input.onmidimessage = null;
          attached.delete(input);
          void input.close().catch(() => {});
        }
      }
      for (const input of access.inputs.values()) {
        if (input.state !== "connected" || attached.has(input)) continue;
        attached.add(input);
        const { id } = describe(input);
        input.onmidimessage = ({ data }: MIDIMessageEvent) => {
          if (data) receiveMidi(id, data);
        };
      }
      updateControllers([...attached].map(describe));
    };
    access.addEventListener("statechange", syncInputs);
    syncInputs();
    return () => {
      access.removeEventListener("statechange", syncInputs);
      for (const input of attached) {
        input.onmidimessage = null;
        audio.releaseMidiPads(describe(input).id);
        void input.close().catch(() => {});
      }
    };
  }, [access]);

  const enabled = native ? nativeEnabled : access !== null;
  const choices = new Map<string, MidiController>(
    profiles.map((profile) => [profile.id, profile]),
  );
  for (const controller of controllers) choices.set(controller.id, controller);
  const controller = choices.get(selectedController) ?? profiles[0];
  const profile = profiles.find(({ id }) => id === controller.id);
  const { bindings, deckBindings, performanceBindings = [] } = profile ?? profiles[0];
  const clipTargets = voices.flatMap((name, i) => [
    [`clip-launch:${i}`, `Launch clip on ${name}`],
    [`clip-shot:${i}`, `Launch one-shot on ${name}`],
    [`clip-stop:${i}`, `Stop clip on ${name}`],
  ] as const);
  const sceneTargets = new Map<string, string>(
    [...scenes].map(([key, { name }]) => [`scene:${key}`, `Launch scene ${name}`]),
  );
  for (const { target } of performanceBindings)
    if (target.startsWith("scene:") && !sceneTargets.has(target))
      sceneTargets.set(target, `Missing scene: ${target.slice(6)}`);
  if (typeof selectedTarget === "string" && selectedTarget.startsWith("scene:") && !sceneTargets.has(selectedTarget))
    sceneTargets.set(selectedTarget, `Missing scene: ${selectedTarget.slice(6)}`);
  const padTarget = typeof selectedTarget === "number" && selectedTarget < voices.length;
  const ccTarget = typeof selectedTarget === "number" && midiTargetUsesCC(selectedTarget - voices.length);
  const targetName = typeof selectedTarget === "number"
    ? (padTarget ? voices[selectedTarget] : MIDI_DECK_TARGETS[selectedTarget - voices.length].name)
    : (sceneTargets.get(selectedTarget) ?? clipTargets.find(([key]) => key === selectedTarget)?.[1]);
  const binding = typeof selectedTarget === "number"
    ? (padTarget ? bindings[selectedTarget] : deckBindings[selectedTarget - voices.length])
    : performanceBindings.find(({ target }) => target === selectedTarget)?.binding;
  return (
    <div className="collection-tools">
      <button
        disabled={connecting}
        onClick={async () => {
          pickups.current.clear();
          cancelCalibration();
          if (native) {
            cancelLearn();
            updateControllers([]);
            setNativeEnabled(!nativeEnabled);
            return;
          }
          if (access) {
            cancelLearn();
            updateControllers([]);
            setAccess(null);
            return;
          }
          if (!navigator.requestMIDIAccess) {
            notify("MIDI input is unavailable in this browser");
            return;
          }
          setConnecting(true);
          try {
            setAccess(await navigator.requestMIDIAccess({ sysex: false }));
          } catch {
            notify("Could not enable MIDI input. Check device permissions.");
          } finally {
            setConnecting(false);
          }
        }}
      >
        {enabled ? "Disable MIDI pads" : "Enable MIDI pads"}
      </button>
      <label>
        <input
          type="checkbox"
          aria-label="MIDI pickup"
          checked={pickup}
          onChange={(event) => {
            const next = event.target.checked;
            try {
              save("midiPickup", next);
              pickups.current.clear();
              setPickup(next);
            } catch {
              notify("Could not save MIDI pickup setting");
            }
          }}
        />
        MIDI pickup
      </label>
      {enabled && (
        <output aria-label="MIDI inputs">
          {controllers.length} MIDI inputs
        </output>
      )}
      <label>
        MIDI controller
        <select
          aria-label="MIDI controller"
          value={controller.id}
          onChange={(event) => {
            cancelLearn();
            cancelCalibration();
            setSelectedController(event.target.value);
          }}
        >
          {[...choices.values()].map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {controller.id && (
        <>
          <output aria-label="MIDI recording offset">
            {profile?.inputOffsetMs ?? 0} ms
          </output>
          <button
            disabled={
              !enabled || !controllers.some(({ id }) => id === controller.id)
            }
            onClick={() => {
              if (calibration.current) {
                cancelCalibration();
                return;
              }
              if (!audio.metronome) {
                notify("Start the Beat Lab metronome before calibrating");
                return;
              }
              cancelLearn();
              const { tempo, epoch } = audio;
              calibration.current = {
                controller,
                tempo,
                epoch,
                afterBeat: Math.floor(
                  ((audio.ctx.currentTime - epoch) * tempo) / 60,
                ),
                taps: [],
              };
              setCalibrationProgress(0);
            }}
          >
            {calibrationProgress === null
              ? "Calibrate MIDI latency"
              : "Cancel MIDI calibration"}
          </button>
          {calibrationProgress !== null && (
            <small role="status">
              Tap with the metronome. {calibrationProgress} of{" "}
              {MIDI_CALIBRATION_TAPS} taps.
            </small>
          )}
          <button
            disabled={!profile?.inputOffsetMs}
            onClick={() => {
              cancelCalibration();
              setControllerOffset(controller, 0);
            }}
          >
            Reset MIDI offset
          </button>
        </>
      )}
      <button
        disabled={!controller.id || !profile}
        onClick={() => {
          cancelLearn();
          cancelCalibration();
          setSelectedController("");
          persistProfiles(
            currentProfiles.current.filter(({ id }) => id !== controller.id),
          );
        }}
      >
        Remove controller profile
      </button>
      <label>
        MIDI target
        <select
          aria-label="MIDI target"
          value={selectedTarget}
          onFocus={() => setScenes(readNamedArrangements())}
          onChange={(event) => {
            cancelLearn();
            const target = event.target.value;
            setSelectedTarget(isMidiPerformanceTarget(target) ? target : Number(target));
          }}
        >
          <optgroup label="Pads">
            {voices.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Live clips">
            {clipTargets.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </optgroup>
          {sceneTargets.size > 0 && (
            <optgroup label="Live scenes">
              {[...sceneTargets].map(([key, name]) => <option key={key} value={key}>{name}</option>)}
            </optgroup>
          )}
          <optgroup label="Deck and mixer">
            {MIDI_DECK_TARGETS.map(({ name }, i) => (
              <option key={name} value={voices.length + i}>
                {name}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <output aria-label="MIDI mapping">
        {binding
          ? `${ccTarget ? "CC" : "Note"} ${binding.note} · channel ${binding.channel + 1}`
          : padTarget
            ? `Default note ${36 + Number(selectedTarget)} · any channel`
            : "Unassigned"}
      </output>
      <button
        disabled={!enabled}
        onClick={() => {
          if (learning) cancelLearn();
          else {
            cancelCalibration();
            learnTarget.current = { controller, index: selectedTarget };
            setLearning(true);
          }
        }}
      >
        {learning ? "Cancel MIDI Learn" : "MIDI Learn"}
      </button>
      {learning && (
        <small role="status">
          {ccTarget
            ? "Move a MIDI fader or knob."
            : `Play a MIDI note for ${targetName}.`}
        </small>
      )}
      <button
        disabled={!binding}
        onClick={() => {
          cancelLearn();
          updateTarget(controller, selectedTarget, null);
        }}
      >
        {padTarget ? "Restore default MIDI mapping" : "Clear MIDI mapping"}
      </button>
      <input
        ref={importField}
        type="file"
        accept=".json,application/json"
        aria-label="MIDI mapping file"
        hidden
        onChange={async (event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (!file) return;
          try {
            if (file.size > MIDI_MAPPING_FILE_LIMIT) throw Error();
            const text = await file.text();
            const imported = decodeMidiMapping(
              text,
              profileFor(controller.id).deckBindings,
              profileFor(controller.id).performanceBindings,
            );
            cancelLearn();
            updateBindings(
              controller,
              imported.bindings,
              imported.deckBindings,
              profileFor(controller.id).inputOffsetMs,
              imported.performanceBindings ?? [],
            );
          } catch {
            notify("Invalid or conflicting Smallkan MIDI mapping file");
          }
        }}
      />
      <button onClick={() => importField.current?.click()}>
        Import MIDI profile
      </button>
      <button
        onClick={() => {
          const url = URL.createObjectURL(
            new Blob([encodeMidiMapping({ bindings, deckBindings, performanceBindings })], {
              type: "application/json",
            }),
          );
          const link = document.createElement("a");
          link.href = url;
          link.download = "smallkan-midi-profile.json";
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }}
      >
        Export MIDI profile
      </button>
    </div>
  );
}
