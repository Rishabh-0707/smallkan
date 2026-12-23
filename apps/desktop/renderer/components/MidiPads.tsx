import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  decodeMidiMapping,
  encodeMidiMapping,
  loadMidiProfiles,
  MIDI_DECK_TARGETS,
  MIDI_MAPPING_FILE_LIMIT,
  MIDI_PROFILE_LIMIT,
  midiPadFor,
  midiTargetUsesCC,
  normalizeMidiDeckMappings,
  sameMidiBinding,
  type MidiController,
  type MidiControllerProfile,
  type MidiPadBinding,
} from "../../../../packages/beat-engine/midi-mapping";
import { voices } from "../../../../packages/beat-engine/pattern";
import { bounds } from "../../../../packages/audio-engine/engine";
import { command, notify, readSaved, save } from "../studio";

type NativeMidiEvent =
  | {
      type: "note" | "cc";
      controller: string;
      channel: number;
      number: number;
      value: number;
    }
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
  const [nativeEnabled, setNativeEnabled] = useState(false);
  const [profiles, setProfiles] = useState(() =>
    loadMidiProfiles(
      readSaved<unknown>("midiControllerProfiles", null),
      readSaved<unknown>("midiPadMappings", null),
    ),
  );
  const currentProfiles = useRef(profiles);
  const [selectedController, setSelectedController] = useState("");
  const [selectedTarget, setSelectedTarget] = useState(0);
  const [learning, setLearning] = useState(false);
  const learnTarget = useRef<{
    controller: MidiController;
    index: number;
  } | null>(null);
  const importField = useRef<HTMLInputElement>(null);
  const native = window.nativeMidiPads;

  function persistProfiles(next: MidiControllerProfile[]) {
    try {
      save("midiControllerProfiles", next);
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
  ) {
    const next = [...currentProfiles.current];
    const index = next.findIndex(({ id }) => id === controller.id);
    if (index >= 0) next[index] = { ...controller, bindings, deckBindings };
    else if (next.length <= MIDI_PROFILE_LIMIT)
      next.push({ ...controller, bindings, deckBindings });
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
    index: number,
    binding: MidiPadBinding | null,
  ) {
    const profile = profileFor(controller.id);
    const bindings = [...profile.bindings];
    const deckBindings = [...profile.deckBindings];
    if (index < voices.length) bindings[index] = binding;
    else deckBindings[index - voices.length] = binding;
    updateBindings(controller, bindings, deckBindings);
  }
  function cancelLearn() {
    learnTarget.current = null;
    setLearning(false);
  }
  const receiveMidi = useEffectEvent(
    (
      controller: string,
      type: "note" | "cc",
      channel: number,
      number: number,
      value: number,
    ) => {
      if (
        !Number.isInteger(value) ||
        value < 0 ||
        value > 127 ||
        (type === "note" && value === 0)
      )
        return;
      const input = { channel, note: number };
      const target = learnTarget.current;
      if (
        target &&
        (!target.controller.id || target.controller.id === controller)
      ) {
        const cc = type === "cc";
        if (midiTargetUsesCC(target.index - voices.length) !== cc) return;
        const profile = profileFor(target.controller.id);
        const owner = [...profile.bindings, ...profile.deckBindings].findIndex(
          (binding, index) =>
            midiTargetUsesCC(index - voices.length) === cc &&
            sameMidiBinding(binding, input),
        );
        if (owner >= 0 && owner !== target.index) {
          notify("That MIDI message already has an assignment in this profile");
          return;
        }
        updateTarget(target.controller, target.index, input);
        cancelLearn();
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
      const pad = midiPadFor(profile.bindings, input);
      if (pad >= 0)
        void command({ type: "pad", value: pad, velocity: value / 127 });
    },
  );

  useEffect(() => {
    if (!native || !nativeEnabled) return;
    let active = true;
    const unavailable = () => {
      if (!active) return;
      cancelLearn();
      notify("Native MIDI input is unavailable on this device");
      setNativeEnabled(false);
    };
    const unsubscribe = native.subscribe((event) => {
      if (!active) return;
      if (event.type === "note" || event.type === "cc")
        receiveMidi(
          event.controller,
          event.type,
          event.channel,
          event.number,
          event.value,
        );
      else if (event.type === "inputs") setControllers(event.controllers);
      else unavailable();
    });
    void native.start().catch(unavailable);
    return () => {
      active = false;
      unsubscribe();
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
          if (!data || data.length !== 3 || data[1] > 127) return;
          const status = data[0] & 0xf0;
          if (status === 0x90 || status === 0xb0)
            receiveMidi(
              id,
              status === 0xb0 ? "cc" : "note",
              data[0] & 0x0f,
              data[1],
              data[2],
            );
        };
      }
      setControllers([...attached].map(describe));
    };
    access.addEventListener("statechange", syncInputs);
    syncInputs();
    return () => {
      access.removeEventListener("statechange", syncInputs);
      for (const input of attached) {
        input.onmidimessage = null;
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
  const { bindings, deckBindings } = profile ?? profiles[0];
  const padTarget = selectedTarget < voices.length;
  const ccTarget = midiTargetUsesCC(selectedTarget - voices.length);
  const targetName = padTarget
    ? voices[selectedTarget]
    : MIDI_DECK_TARGETS[selectedTarget - voices.length].name;
  const binding = padTarget
    ? bindings[selectedTarget]
    : deckBindings[selectedTarget - voices.length];
  return (
    <div className="collection-tools">
      <button
        disabled={connecting}
        onClick={async () => {
          if (native) {
            cancelLearn();
            setControllers([]);
            setNativeEnabled(!nativeEnabled);
            return;
          }
          if (access) {
            cancelLearn();
            setControllers([]);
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
      <button
        disabled={!controller.id || !profile}
        onClick={() => {
          cancelLearn();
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
          onChange={(event) => {
            cancelLearn();
            setSelectedTarget(Number(event.target.value));
          }}
        >
          <optgroup label="Pads">
            {voices.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </optgroup>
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
            ? `Default note ${36 + selectedTarget} · any channel`
            : "Unassigned"}
      </output>
      <button
        disabled={!enabled}
        onClick={() => {
          if (learning) cancelLearn();
          else {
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
            const imported = decodeMidiMapping(await file.text());
            const existing = profileFor(controller.id).deckBindings;
            if (
              normalizeMidiDeckMappings(existing, imported).some(
                (item, i) => item === null && existing[i] !== null,
              )
            ) {
              notify("A pad in this file conflicts with a deck mapping");
              return;
            }
            cancelLearn();
            updateBindings(controller, imported);
          } catch {
            notify("Invalid Smallkan MIDI mapping file");
          }
        }}
      />
      <button onClick={() => importField.current?.click()}>
        Import MIDI pad mapping
      </button>
      <button
        onClick={() => {
          const url = URL.createObjectURL(
            new Blob([encodeMidiMapping(bindings)], {
              type: "application/json",
            }),
          );
          const link = document.createElement("a");
          link.href = url;
          link.download = "smallkan-midi-pads.json";
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }}
      >
        Export MIDI pad mapping
      </button>
    </div>
  );
}
