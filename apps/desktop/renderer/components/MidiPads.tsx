import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  midiPadFor,
  normalizeMidiPadMappings,
  sameMidiBinding,
  type MidiPadBinding,
} from "../../../../packages/beat-engine/midi-mapping";
import { voices } from "../../../../packages/beat-engine/pattern";
import { command, notify, readSaved, save } from "../studio";

type NativeMidiEvent =
  | ({ type: "note"; velocity: number } & MidiPadBinding)
  | { type: "inputs"; count: number }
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
  const [inputCount, setInputCount] = useState(0);
  const [nativeEnabled, setNativeEnabled] = useState(false);
  const [bindings, setBindings] = useState(() =>
    normalizeMidiPadMappings(readSaved<unknown>("midiPadMappings", null)),
  );
  const currentBindings = useRef(bindings);
  const [selectedPad, setSelectedPad] = useState(0);
  const [learning, setLearning] = useState(false);
  const learnTarget = useRef<number | null>(null);
  const native = window.nativeMidiPads;

  function updateBindings(next: (MidiPadBinding | null)[]) {
    try {
      save("midiPadMappings", next);
      currentBindings.current = next;
      setBindings(next);
    } catch {
      notify("Could not save MIDI pad mappings");
    }
  }
  function cancelLearn() {
    learnTarget.current = null;
    setLearning(false);
  }
  const receiveNote = useEffectEvent(
    (channel: number, note: number, velocity: number) => {
      if (!Number.isInteger(velocity) || velocity <= 0 || velocity > 127)
        return;
      const input = { channel, note };
      const target = learnTarget.current;
      if (target !== null) {
        const owner = currentBindings.current.findIndex((binding) =>
          sameMidiBinding(binding, input),
        );
        if (owner >= 0 && owner !== target) {
          notify(`That MIDI note is already assigned to ${voices[owner]}`);
          return;
        }
        const next = [...currentBindings.current];
        next[target] = input;
        updateBindings(next);
        cancelLearn();
        return;
      }
      const pad = midiPadFor(currentBindings.current, input);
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
        receiveNote(event.channel, event.note, event.velocity);
      else if (event.type === "inputs") setInputCount(event.count);
      else unavailable();
    });
    void native.start().then((count) => {
      if (active) setInputCount(count);
    }, unavailable);
    return () => {
      active = false;
      unsubscribe();
      void native.stop().catch(() => {});
    };
  }, [native, nativeEnabled]);

  useEffect(() => {
    if (!access) return;
    const attached = new Set<MIDIInput>();
    const noteOn = ({ data }: MIDIMessageEvent) => {
      if (!data || data.length !== 3 || (data[0] & 0xf0) !== 0x90) return;
      if (data[1] <= 127) receiveNote(data[0] & 0x0f, data[1], data[2]);
    };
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
        input.onmidimessage = noteOn;
      }
      setInputCount(attached.size);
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
  const binding = bindings[selectedPad];
  return (
    <div className="collection-tools">
      <button
        disabled={connecting}
        onClick={async () => {
          if (native) {
            cancelLearn();
            setInputCount(0);
            setNativeEnabled(!nativeEnabled);
            return;
          }
          if (access) {
            cancelLearn();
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
        <output aria-label="MIDI inputs">{inputCount} MIDI inputs</output>
      )}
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
            learnTarget.current = selectedPad;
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
          const next = [...currentBindings.current];
          next[selectedPad] = null;
          updateBindings(next);
        }}
      >
        Restore default MIDI mapping
      </button>
    </div>
  );
}
