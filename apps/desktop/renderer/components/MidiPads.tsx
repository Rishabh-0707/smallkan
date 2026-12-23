import { useEffect, useState } from "react";
import { command, notify } from "../studio";

type NativeMidiEvent =
  | { type: "note"; pad: number; velocity: number }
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
  const native = window.nativeMidiPads;

  useEffect(() => {
    if (!native || !nativeEnabled) return;
    let active = true;
    const unavailable = () => {
      if (!active) return;
      notify("Native MIDI input is unavailable on this device");
      setNativeEnabled(false);
    };
    const unsubscribe = native.subscribe((event) => {
      if (!active) return;
      if (event.type === "note")
        void command({ type: "pad", value: event.pad, velocity: event.velocity / 127 });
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
      const pad = data[1] - 36;
      const velocity = data[2];
      if (pad >= 0 && pad < 16 && velocity > 0 && velocity <= 127)
        void command({ type: "pad", value: pad, velocity: velocity / 127 });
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
  return (
    <div className="collection-tools">
      <button
        disabled={connecting}
        onClick={async () => {
          if (native) {
            setInputCount(0);
            setNativeEnabled(!nativeEnabled);
            return;
          }
          if (access) {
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
          {inputCount} MIDI inputs · notes 36–51
        </output>
      )}
    </div>
  );
}
