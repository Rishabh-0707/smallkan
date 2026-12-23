import { useEffect, useState } from "react";
import { command, notify } from "../studio";

export function MidiPads() {
  const [access, setAccess] = useState<MIDIAccess | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [inputCount, setInputCount] = useState(0);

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

  if (window.localMusic)
    return <small>MIDI pad input is available in the browser preview.</small>;

  return (
    <div className="collection-tools">
      <button
        disabled={connecting}
        onClick={async () => {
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
        {access ? "Disable MIDI pads" : "Enable MIDI pads"}
      </button>
      {access && (
        <output aria-label="MIDI inputs">
          {inputCount} MIDI inputs · notes 36–51
        </output>
      )}
    </div>
  );
}
