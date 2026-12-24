const MAX_INPUTS = 16;
const MAX_MESSAGES_PER_SECOND = 256;

function createMidiInputs(send) {
  let scanner;
  let timer;
  let names = null;
  let inputs = [];
  let controllers = [];
  let windowStart = 0;
  let messages = 0;
  let pressures = 0;

  function forwardMidi(controller, message) {
    const status = message[0] & 0xf0;
    if (![0x80, 0x90, 0xa0, 0xb0, 0xd0].includes(status) ||
        message.length !== (status === 0xd0 ? 2 : 3) ||
        message.slice(1).some((byte) => !Number.isInteger(byte) || byte < 0 || byte > 127))
      return;
    const now = performance.now();
    if (now - windowStart >= 1000) {
      windowStart = now;
      messages = 0;
      pressures = 0;
    }
    const pressure = status === 0xa0 || status === 0xd0;
    if (pressure ? pressures++ < 128 : messages++ < MAX_MESSAGES_PER_SECOND)
      send({ type: "message", controller, data: message });
  }

  function closeInputs() {
    for (const input of inputs) {
      input.removeAllListeners("message");
      input.destroy();
    }
    inputs = [];
    controllers = [];
  }

  function stop() {
    clearInterval(timer);
    timer = undefined;
    closeInputs();
    scanner?.destroy();
    scanner = undefined;
    names = null;
  }

  function scan(Input) {
    const count = Math.min(scanner.getPortCount(), MAX_INPUTS);
    const current = Array.from({ length: count }, (_, index) =>
      scanner.getPortName(index),
    );
    if (names && current.length === names.length && current.every((name, i) => name === names[i]))
      return;
    closeInputs();
    names = current;
    const occurrences = new Map();
    for (let index = 0; index < count; index++) {
      const name = current[index].trim().slice(0, 128) || "MIDI input";
      const occurrence = (occurrences.get(name) ?? 0) + 1;
      occurrences.set(name, occurrence);
      const controller = {
        id: `native:${occurrence}:${name}`,
        name: occurrence === 1 ? name : `${name} (${occurrence})`,
      };
      const input = new Input();
      try {
        input.ignoreTypes(true, true, true);
        input.on("message", (_delta, message) => forwardMidi(controller.id, message));
        input.openPort(index, "Smallkan pads");
        inputs.push(input);
        controllers.push(controller);
      } catch {
        input.removeAllListeners("message");
        input.destroy();
        names = null; // The device list may have changed during enumeration.
      }
    }
    send({ type: "inputs", controllers });
  }

  return {
    start() {
      if (scanner) {
        send({ type: "inputs", controllers });
        return inputs.length;
      }
      try {
        const { Input } = require("@julusian/midi");
        scanner = new Input();
        scan(Input);
        timer = setInterval(() => {
          try {
            scan(Input);
          } catch {
            stop();
            send({ type: "unavailable" });
          }
        }, 1000);
        return inputs.length;
      } catch {
        stop();
        throw Error("Native MIDI input is unavailable");
      }
    },
    stop,
  };
}

module.exports = { createMidiInputs };
