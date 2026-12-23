import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  decodeMidiMapping,
  encodeMidiMapping,
  loadMidiProfiles,
  MIDI_MAPPING_FILE_LIMIT,
  MIDI_PROFILE_LIMIT,
  midiPadFor,
  sameMidiBinding,
  type MidiController,
  type MidiControllerProfile,
  type MidiPadBinding,
} from "../../../../packages/beat-engine/midi-mapping";
import { voices } from "../../../../packages/beat-engine/pattern";
import { command, notify, readSaved, save } from "../studio";

type NativeMidiEvent =
  | ({ type: "note"; controller: string; velocity: number } & MidiPadBinding)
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
  const [selectedPad, setSelectedPad] = useState(0);
  const [learning, setLearning] = useState(false);
  const learnTarget = useRef<{
    controller: MidiController;
    pad: number;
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
  ) {
    const next = [...currentProfiles.current];
    const index = next.findIndex(({ id }) => id === controller.id);
    if (index >= 0) next[index] = { ...controller, bindings };
    else if (next.length <= MIDI_PROFILE_LIMIT)
      next.push({ ...controller, bindings });
    else return notify("Remove a controller profile before saving another");
    persistProfiles(next);
  }
  function cancelLearn() {
    learnTarget.current = null;
    setLearning(false);
  }
  const receiveNote = useEffectEvent(
    (controller: string, channel: number, note: number, velocity: number) => {
      if (!Number.isInteger(velocity) || velocity <= 0 || velocity > 127)
        return;
      const input = { channel, note };
      const target = learnTarget.current;
      if (
        target &&
        (!target.controller.id || target.controller.id === controller)
      ) {
        const bindings =
          currentProfiles.current.find(({ id }) => id === target.controller.id)
            ?.bindings ?? currentProfiles.current[0].bindings;
        const owner = bindings.findIndex((binding) =>
          sameMidiBinding(binding, input),
        );
        if (owner >= 0 && owner !== target.pad) {
          notify(`That MIDI note is already assigned to ${voices[owner]}`);
          return;
        }
        const next = [...bindings];
        next[target.pad] = input;
        updateBindings(target.controller, next);
        cancelLearn();
        return;
      }
      const bindings =
        currentProfiles.current.find(({ id }) => id === controller)?.bindings ??
        currentProfiles.current[0].bindings;
      const pad = midiPadFor(bindings, input);
      if (pad >= 0)
        void command({ type: "pad", value: pad, velocity: velocity / 127 });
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
      if (event.type === "note")
        receiveNote(
          event.controller,
          event.channel,
          event.note,
          event.velocity,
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
          if (!data || data.length !== 3 || (data[0] & 0xf0) !== 0x90) return;
          if (data[1] <= 127) receiveNote(id, data[0] & 0x0f, data[1], data[2]);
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
  const bindings = (profile ?? profiles[0]).bindings;
  const binding = bindings[selectedPad];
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
        MIDI pad
        <select
          aria-label="MIDI pad"
          value={selectedPad}
          onChange={(event) => {
            cancelLearn();
            setSelectedPad(Number(event.target.value));
          }}
        >
          {voices.map((name, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <output aria-label="MIDI mapping">
        {binding
          ? `Note ${binding.note} · channel ${binding.channel + 1}`
          : `Default note ${36 + selectedPad} · any channel`}
      </output>
      <button
        disabled={!enabled}
        onClick={() => {
          if (learning) cancelLearn();
          else {
            learnTarget.current = { controller, pad: selectedPad };
            setLearning(true);
          }
        }}
      >
        {learning ? "Cancel MIDI Learn" : "MIDI Learn"}
      </button>
      {learning && (
        <small role="status">Play a MIDI note for {voices[selectedPad]}.</small>
      )}
      <button
        disabled={!binding}
        onClick={() => {
          cancelLearn();
          const next = [...bindings];
          next[selectedPad] = null;
          updateBindings(controller, next);
        }}
      >
        Restore default MIDI mapping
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
            cancelLearn();
            updateBindings(controller, imported);
          } catch {
            notify("Invalid Smallkan MIDI mapping file");
          }
        }}
      />
      <button onClick={() => importField.current?.click()}>
        Import MIDI mapping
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
        Export MIDI mapping
      </button>
    </div>
  );
}
