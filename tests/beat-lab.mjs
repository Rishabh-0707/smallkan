import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";
const server = await createServer({
  server: { host: "127.0.0.1", port: 0, watch: null, hmr: false },
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch();
  const page = await browser.newPage();
  const fixtureUrl = new URL("beat-lab-fixture.html", server.resolvedUrls.local[0]).href;
  await page.route(fixtureUrl, (route) => route.fulfill({
    contentType: "text/html",
    body: "<!doctype html><title>Beat Lab audio fixture</title><body></body>",
  }));
  await page.goto(fixtureUrl);
  await page.evaluate(async () => {
    const { WebAudioEngine } = await import("/packages/audio-engine/engine.ts");
    const start = document.createElement("button");
    start.textContent = "Start audio fixture";
    start.onclick = () => {
      const engine = new WebAudioEngine();
      window.beatLabFixture = Promise.all([
        engine.ctx.setSinkId({ type: "none" }),
        engine.resumeAudio(),
      ]).then(() => engine);
    };
    document.body.prepend(start);
  });
  await page.getByRole("button", { name: "Start audio fixture" }).click();
  const result = await page.evaluate(async () => {
    const { generate } = await import("/packages/beat-engine/pattern.ts");
    const { trimPadBuffer } = await import("/packages/beat-engine/pad-samples.ts");
    const engine = await window.beatLabFixture,
      events = [];
    const original = engine.playBuffer;
    engine.playBuffer = function (buffer, time, level, group, lane, run, voice) {
      events.push({
        kind:
          buffer === this.samples[0]
            ? "kick"
            : buffer === this.samples[2]
              ? "hat"
              : buffer === this.samples[1]
                ? "snare"
                : buffer === this.samples[15] ? "impact" : "click",
        step: this.nextStep,
        level,
        time,
        sampleDuration: buffer.duration,
        lane: lane?.index,
      });
      const event = events.at(-1);
      original.call(this, buffer, time, level, group, lane, run, voice);
      const source = group ? [...group].at(-1) : [...this.scheduled].at(-1);
      if (lane) {
        const { amp, panner } = this.noteTags.get(source);
        const gain = amp.gain;
        event.gain = gain.value;
        event.pan = panner.pan.value;
        const target = gain.setTargetAtTime.bind(gain);
        gain.setTargetAtTime = (value, ...args) => {
          event.targetGain = value;
          return target(value, ...args);
        };
        const panTarget = panner.pan.setTargetAtTime.bind(panner.pan);
        panner.pan.setTargetAtTime = (value, ...args) => {
          event.targetPan = value;
          return panTarget(value, ...args);
        };
      }
      const stop = source.stop.bind(source);
      source.stop = (...args) => {
        if (time > this.ctx.currentTime) event.cancelled = true;
        stop(...args);
      };
    };
    try {
      const clip = engine.ctx.createBuffer(1, engine.ctx.sampleRate / 2, engine.ctx.sampleRate);
      clip.getChannelData(0).set(clip.getChannelData(0).map((_, i) =>
        0.2 * Math.sin(2 * Math.PI * 220 * i / engine.ctx.sampleRate),
      ));
      engine.setPadSample(8, clip);
      engine.setPadSample(9, clip);
      engine.setTempo(120);
      engine.epoch = engine.ctx.currentTime + 0.22;
      await engine.launchLiveClip(8, 0);
      await engine.launchLiveClip(9, 2);
      const oneShot = engine.liveClips.get(8);
      const loop = engine.liveClips.get(9);
      if (oneShot.source.loop || oneShot.source.playbackRate.value !== 1 ||
          !loop.source.loop || Math.abs(loop.source.playbackRate.value - 0.125) > 0.001 ||
          loop.step % 16 || oneShot.step % 4 || Math.abs(loop.start - engine.epoch) > 0.001)
        throw Error("Live clips did not schedule quantized native sources");
      engine.stopLiveClip(8);
      engine.setTempo(160);
      const retimed = engine.liveClips.get(9);
      if (engine.liveClipState(8) || retimed.source === loop.source ||
          retimed.step !== loop.step || retimed.start >= loop.start)
        throw Error("Queued clip cancellation or tempo retiming failed");
      await new Promise((resolve) => setTimeout(resolve, 250));
      const output = new Float32Array(engine.meter.fftSize);
      engine.meter.getFloatTimeDomainData(output);
      if (engine.liveClipState(9) !== "Playing" || !output.some((value) => Math.abs(value) > 0.001))
        throw Error("Quantized clip did not reach the master mix");
      engine.setTempo(192);
      if (engine.liveClips.get(9) !== retimed)
        throw Error("Changing the master tempo restarted a sounding loop");
      engine.setPadSample(9, null);
      engine.setPadSample(8, null);
      if (engine.liveClipState(9)) throw Error("Replacing a pad left the previous clip running");
      console.log("PASS · live clip quantization, tempo retiming, playback and cleanup");

      const lockedSample = engine.ctx.createBuffer(1, engine.ctx.sampleRate * 2, engine.ctx.sampleRate);
      const tone = lockedSample.getChannelData(0);
      for (let i = 0; i < tone.length; i++)
        tone[i] = 0.2 * Math.sin(2 * Math.PI * 220 * i / engine.ctx.sampleRate);
      engine.setPadSample(9, lockedSample);
      engine.setTempo(108);
      const cancelledLaunch = engine.launchLiveClip(9, 1, true);
      if (engine.liveClipState(9) !== "Queued") throw Error("Pending clip was unavailable for cancellation");
      engine.stopLiveClip(9);
      await cancelledLaunch;
      if (engine.liveClipState(9) || engine.liveClipProcessors.size)
        throw Error("A cancelled in-flight launch created a processor");
      engine.epoch = engine.ctx.currentTime + 0.85;
      await engine.launchLiveClip(9, 1, true);
      const locked = engine.liveClips.get(9);
      if (!locked?.keyNode || !engine.liveClipKeyLocked(9) ||
          Math.abs(locked.start - engine.epoch) > 0.001 ||
          Math.abs(locked.start - locked.timing.at - engine.liveClipDelay) > 0.001)
        throw Error("Key lock did not reserve preroll before the audible downbeat");
      const analyser = engine.ctx.createAnalyser();
      analyser.fftSize = 8192;
      engine.bus.connect(analyser);
      const pcm = new Float32Array(analyser.fftSize);
      const pitch = () => {
        analyser.getFloatTimeDomainData(pcm);
        const crossings = [];
        for (let i = 1; i < pcm.length; i++)
          if (pcm[i - 1] <= 0 && pcm[i] > 0) crossings.push(i);
        return (crossings.length - 1) * engine.ctx.sampleRate / (crossings.at(-1) - crossings[0]);
      };
      await new Promise((resolve) => setTimeout(resolve, 1300));
      const beforePitch = pitch();
      engine.setTempo(132);
      if (engine.liveClips.get(9) !== locked || locked.timing.rate !== 1.1)
        throw Error("Tempo change replaced the sounding key-locked loop");
      await new Promise((resolve) => setTimeout(resolve, 1100));
      const afterPitch = pitch();
      if (![beforePitch, afterPitch].every((hz) => Math.abs(hz - 220) < 2))
        throw Error(`Locked loop pitch changed at the master output (${beforePitch}, ${afterPitch})`);
      let rejectedTempo = false;
      try {
        engine.setTempo(192);
      } catch (error) {
        rejectedTempo = error.message.includes("Loop Key lock");
      }
      if (!rejectedTempo || engine.tempo !== 132 || engine.liveClips.get(9) !== locked)
        throw Error("An unsupported master tempo disturbed the locked loop");
      analyser.disconnect();
      engine.setPadSample(9, null);
      const cleanupDeadline = performance.now() + 2500;
      while (engine.liveClipProcessors.size && performance.now() < cleanupDeadline)
        await new Promise((resolve) => setTimeout(resolve, 20));
      if (engine.liveClipKeyLocked(9) || engine.liveClipProcessors.size)
        throw Error("Replacing the pad left a live key-lock processor");

      engine.setTempo(240);
      engine.epoch = engine.ctx.currentTime + 0.16;
      await engine.queuePerformanceDrop(true);
      const dropTime = engine.epoch + 1;
      const deadline = performance.now() + 2500;
      while (engine.performanceDropPending && performance.now() < deadline)
        await new Promise((resolve) => setTimeout(resolve, 20));
      const snares = events.filter(({ kind, cancelled }) => kind === "snare" && !cancelled);
      const impacts = events.filter(({ kind, cancelled }) => kind === "impact" && !cancelled);
      if (snares.length !== 8 || snares[0].level >= snares.at(-1).level ||
          impacts.length !== 1 || Math.abs(impacts[0].time - dropTime) > 0.001)
        throw Error("Live build did not render a rising roll and a downbeat drop");
      events.length = 0;
      engine.epoch = engine.ctx.currentTime + 0.16;
      await engine.queuePerformanceDrop(false);
      engine.cancelPerformanceDrop();
      if (!events.some((event) => event.kind === "impact" && event.cancelled) || engine.performanceDropPending)
        throw Error("Cancelling the drop left a queued impact");
      events.length = 0;
      engine.setTempo(124);

      // Freeze only the interval callback, then edit 5 ms before a beat boundary.
      // Edit handlers must refill synchronously rather than depend on the next 24 ms wake.
      engine.pattern.rows[0].fill(true);
      await engine.sequenceToggle();
      clearInterval(engine.timer);
      engine.epoch = engine.ctx.currentTime + 0.005;
      engine.consumedStep = -Infinity;
      const count = events.length;
      engine.setPattern({ ...engine.pattern, swing: 0 });
      if (events.length <= count)
        throw Error("Pattern edit left the look-ahead empty");
      const afterPattern = events.length;
      engine.epoch = engine.ctx.currentTime + 0.005;
      engine.consumedStep = -Infinity;
      engine.setTempo(121);
      if (events.length <= afterPattern)
        throw Error("Tempo edit left the look-ahead empty");
      await new Promise((r) => setTimeout(r, 30));
      engine.pumpClock();
      if (engine.diagnostics.lateSteps)
        throw Error("Near-boundary edit missed a rhythm deadline");
      engine.stopSequence();
      events.length = 0;

      const recording = generate("House");
      recording.rows = recording.rows.map((r) => r.map(() => false));
      recording.microtiming = Array(16).fill(0);
      recording.microtiming[0] = 0.04;
      recording.rows[0][0] = true;
      engine.setPattern(recording);
      engine.setTempo(40);
      engine.epoch = engine.ctx.currentTime + 0.1;
      await engine.sequenceToggle();
      engine.setPadRecording(true);
      await engine.pad(0);
      if (events.filter((e) => e.kind === "kick" && !e.cancelled).length !== 1)
        throw Error("Recording replayed the pending monitored hit");
      if (!engine.pattern.rows[0].some(Boolean))
        throw Error("Armed pad did not write a quantized note");
      if (
        engine.pattern.velocities[0].some((v) => v !== 1) ||
        engine.pattern.probabilities[0].some((v) => v !== 1)
      )
        throw Error("Recorded dynamics were not normalized");
      engine.setPadRecording(false);
      engine.stopSequence();
      if (engine.padRecording) throw Error("Recording remained armed");
      events.length = 0;
      engine.setPattern({
        ...recording,
        rows: recording.rows.map((r) => r.map(() => false)),
      });
      engine.epoch = engine.ctx.currentTime + 0.1;
      await engine.sequenceToggle();
      engine.setPadRecording(true);
      await engine.pad(0, 0.3, 0, { port: "test", channel: 2, note: 36 });
      if (engine.midiPadPressure("other", 2, 36, 1) ||
          engine.midiPadPressure("test", 2, 37, 1))
        throw Error("Pressure from an unrelated port or note edited the hit");
      if (!engine.midiPadPressure("test", 2, 36, 0.8) ||
          engine.midiPadPressure("test", 2, null, 0.5) ||
          engine.pattern.velocities[0][0] !== 0.8)
        throw Error("Recorded hit did not retain peak aftertouch");
      if (events.filter((event) => event.kind === "kick" && !event.cancelled).length !== 1)
        throw Error("Aftertouch retriggered the live pad");
      engine.releaseMidiPads("test", 2, 36);
      if (engine.midiPadPressure("test", 2, null, 1))
        throw Error("Aftertouch changed a released hit");
      engine.undoPadRecording();
      if (engine.pattern.rows[0][0])
        throw Error("Undo did not remove the hit and its pressure together");
      engine.stopSequence();
      events.length = 0;
      engine.setPattern({
        ...recording,
        rows: recording.rows.map((r) => r.map(() => false)),
      });
      engine.epoch = engine.ctx.currentTime;
      await engine.sequenceToggle();
      engine.setPadRecording(true);
      const arrival = engine.epoch + 0.23;
      Object.defineProperty(engine.ctx, "currentTime", { configurable: true, value: arrival });
      try {
        await engine.pad(0, 0.5, 100);
        if (!engine.pattern.rows[0][0] || engine.pattern.rows[0][1])
          throw Error("MIDI compensation did not move the hit to the earlier step");
        if (events.find((event) => event.kind === "kick")?.time !== arrival)
          throw Error("MIDI compensation moved the live monitor hit");
      } finally {
        delete engine.ctx.currentTime;
      }
      engine.stopSequence();
      events.length = 0;
      engine.setPattern({
        ...recording,
        rows: recording.rows.map((row) => row.map(() => false)),
      });
      engine.setTempo(240);
      await engine.sequenceToggle();
      engine.setPadRecording(true, true);
      await engine.pad(0);
      if (engine.pattern.rows[0].some(Boolean))
        throw Error("A count-in pad hit was recorded early");
      const limit = performance.now() + 2500;
      while (engine.padCountInRemaining && performance.now() < limit)
        await new Promise((resolve) => setTimeout(resolve, 20));
      if (engine.padCountInRemaining) throw Error("Count-in did not finish");
      await engine.pad(0);
      if (!engine.pattern.rows[0].some(Boolean))
        throw Error("Pad hit after the count-in was not recorded");
      const countClicks = events.filter((e) => e.kind === "click" && !e.cancelled);
      if (countClicks.length !== 4 ||
          countClicks.some((e, i) => e.step !== countClicks[0].step + i * 4))
        throw Error("Count-in did not schedule exactly four quarter-note clicks");
      engine.stopSequence();
      engine.setTempo(40);
      events.length = 0;
      const modes = generate("House");
      modes.rows = modes.rows.map((row) => row.map(() => false));
      for (const step of [0, 4, 16]) modes.rows[0][step] = true;
      modes.rows[1][0] = true;
      modes.velocities = modes.rows.map((row) => row.map(() => 0.5));
      modes.probabilities = modes.rows.map((row) => row.map(() => 0.75));
      engine.replacePattern(modes);
      engine.epoch = engine.ctx.currentTime + 0.1;
      await engine.sequenceToggle();
      engine.setPadRecording(true, false, "erase");
      await engine.pad(0);
      if (engine.pattern.rows[0][0] || events.some((e) => e.kind === "kick" && !e.cancelled))
        throw Error("Erase did not silence the target note");
      engine.undoPadRecording();
      if (!engine.pattern.rows[0][0] || engine.canUndoPadRecording)
        throw Error("Undo did not restore the erased note");
      engine.setPadRecording(true, false, "replace");
      await engine.pad(0);
      const secondTap = engine.epoch + (15 / 40);
      while (engine.ctx.currentTime < secondTap)
        await new Promise((resolve) => setTimeout(resolve, 10));
      await engine.pad(0);
      if (!engine.pattern.rows[0][0] || !engine.pattern.rows[0][1] ||
          engine.pattern.rows[0][4] || !engine.pattern.rows[0][16] || !engine.pattern.rows[1][0])
        throw Error("Replace did not affect just the selected voice and active loop");
      engine.stopSequence();
      engine.undoPadRecording();
      if (engine.pattern.rows[0][1] || engine.pattern.rows[0][4])
        throw Error("Undo did not remove just the last recorded hit");
      engine.undoPadRecording();
      if (!engine.pattern.rows[0][4] || engine.pattern.velocities[0][0] !== 0.5 ||
          engine.pattern.probabilities[0][0] !== 0.75)
        throw Error("Undo did not restore the replaced notes and dynamics");
      events.length = 0;
      const delayed = generate("House");
      delayed.rows = delayed.rows.map((r) => r.map(() => false));
      delayed.rows[0][0] = true;
      delayed.microtiming = Array(16).fill(0);
      delayed.microtiming[0] = 0.04;
      engine.setPattern(delayed);
      engine.epoch = engine.ctx.currentTime + 0.1;
      await engine.sequenceToggle();
      const delayedHit = events.find((e) => e.kind === "kick");
      if (
        !delayedHit ||
        Math.abs(delayedHit.time - engine.epoch - 0.04) > 0.001
      )
        throw Error("Instrument delay did not reach the real source timeline");
      await new Promise((r) => setTimeout(r, 115));
      const beforeEdit = events.filter(
        (e) => e.kind === "kick" && !e.cancelled,
      ).length;
      engine.setPattern({ ...engine.pattern });
      const afterEdit = events.filter(
        (e) => e.kind === "kick" && !e.cancelled,
      ).length;
      if (afterEdit !== beforeEdit)
        throw Error(
          "Live edit duplicated or cancelled a committed delayed hit",
        );
      engine.stopSequence();
      events.length = 0;
      engine.setPattern({ ...delayed, microtiming: [-0.05, ...Array(15).fill(0)] });
      engine.epoch = engine.ctx.currentTime + 0.15;
      await engine.sequenceToggle();
      const earlyHit = events.find((e) => e.kind === "kick");
      if (!earlyHit || Math.abs(earlyHit.time - engine.epoch + 0.05) > 0.001)
        throw Error("Early hit was not scheduled before its grid boundary");
      // Put the scheduler between the early hit and the nominal step without
      // depending on when the test process receives its next JS timer.
      Object.defineProperty(engine.ctx, "currentTime", {
        configurable: true,
        value: engine.epoch - 0.02,
      });
      try {
        engine.setPattern(engine.pattern);
        if (events.filter((e) => e.kind === "kick" && !e.cancelled).length !== 1)
          throw Error("Replanning replayed a committed early hit");
      } finally {
        delete engine.ctx.currentTime;
      }
      engine.stopSequence();
      events.length = 0;
      await engine.pad(0, 0.25);
      if (events[0]?.level !== engine.pattern.volumes[0] * 0.25)
        throw Error("Pad velocity did not reach the live source gain");
      events.length = 0;
      const dynamics = generate("House");
      dynamics.rows = dynamics.rows.map((r) => r.map(() => false));
      dynamics.rows[0][0] = true;
      dynamics.probabilities = dynamics.rows.map((r) => r.map(() => 1));
      dynamics.velocities = dynamics.rows.map((r) => r.map(() => 1));
      dynamics.probabilities[0][0] = 0;
      engine.epoch = engine.ctx.currentTime + 0.1;
      engine.setPattern(dynamics);
      await engine.sequenceToggle();
      await new Promise((r) => setTimeout(r, 350));
      if (events.some((e) => e.kind === "kick"))
        throw Error("Zero chance emitted audio source");
      engine.stopSequence();
      events.length = 0;
      dynamics.probabilities[0][0] = 1;
      dynamics.velocities[0][0] = 0.25;
      engine.epoch = engine.ctx.currentTime + 0.1;
      engine.setPattern(dynamics);
      await engine.sequenceToggle();
      await new Promise((r) => setTimeout(r, 350));
      const dynamicHit = events.find((e) => e.kind === "kick");
      if (!dynamicHit || Math.abs(dynamicHit.level - 0.74 * 0.25) > 1e-8)
        throw Error("Velocity did not reach real source gain");
      engine.stopSequence();
      events.length = 0;
      engine.setTempo(240);
      const outgoing = generate("House");
      outgoing.rows = outgoing.rows.map((row) => row.map(() => false));
      outgoing.rows[0][0] = outgoing.rows[0][15] = true;
      outgoing.swing = 0.25;
      const incoming = generate("Techno", undefined, 64);
      incoming.rows = incoming.rows.map((row) => row.map(() => false));
      incoming.rows[2][0] = incoming.rows[2][1] = true;
      incoming.swing = 0.5;
      incoming.microtiming = [0, 0, -0.04, ...Array(13).fill(0)];
      const boundary = engine.ctx.currentTime + 0.6;
      const clock = (time) => Object.defineProperty(engine.ctx, "currentTime", {
        configurable: true,
        value: time,
      });
      try {
        clock(boundary - 0.3);
        engine.epoch = boundary - 1;
        engine.replacePattern(outgoing);
        await engine.sequenceToggle();
        clearInterval(engine.timer);
        await engine.metronomeToggle();
        engine.setPadRecording(true);
        engine.queuePattern("Cancelled", incoming);
        engine.cancelPatternSwitch();
        if (engine.queuedPatternName) throw Error("Switch was not cancelled");
        engine.queuePattern("Old request", outgoing);
        engine.queuePattern("New request", incoming);
        clock(boundary - 0.1);
        engine.pumpClock();
        if (engine.pattern.genre !== "House" || !engine.padRecording ||
            engine.queuedPatternName !== "New request")
          throw Error("Pattern or recording state changed before the bar");
        clock(boundary - 0.02);
        let locked = false;
        try { engine.cancelPatternSwitch(); } catch { locked = true; }
        if (!locked) throw Error("Cancellation discarded a committed early hit");
        clock(boundary + 0.002);
        engine.pumpClock();
        if (!engine.sequence || !engine.metronome || engine.epoch !== boundary - 1 ||
            engine.step !== 0 || engine.pattern.genre !== "Techno" ||
            engine.padRecording || engine.queuedPatternName)
          throw Error("The queued pattern did not take over on its first step");
        const at = (kind, step) => events.filter((event) =>
          event.kind === kind && event.step === step && !event.cancelled);
        if (at("kick", 15).length !== 1 || at("kick", 16).length ||
            at("hat", 16).length !== 1 || at("hat", 17).length !== 1 ||
            Math.abs(at("hat", 16)[0].time - (boundary - 0.04)) > 0.001 ||
            Math.abs(at("hat", 17)[0].time - (boundary + 0.05375)) > 0.001 ||
            at("click", 16).length !== 1 || engine.diagnostics.lateSteps)
          throw Error("The handoff lost a hit, changed swing, or disturbed the clock");
        engine.setPadRecording(true);
        await engine.pad(0);
        if (!engine.pattern.rows[0][0] || engine.pattern.rows[0][16])
          throw Error("Recording after the handoff used the master bar as the pattern origin");
        engine.queuePattern("Stop cancels", outgoing);
        engine.stopSequence();
        if (engine.queuedPatternName) throw Error("Stopping retained the queued switch");
        engine.stopMetronome();
      } finally {
        delete engine.ctx.currentTime;
      }
      events.length = 0;
      engine.setTempo(240);
      const chainStart = engine.ctx.currentTime + 0.6;
      try {
        clock(chainStart - 0.29);
        engine.epoch = chainStart - 1;
        await engine.metronomeToggle();
        clearInterval(engine.timer);
        const lateBefore = engine.diagnostics.lateSteps;
        await engine.playArrangement([
          { name: "Opening", pattern: outgoing, bars: 2 },
          { name: "Middle", pattern: incoming, bars: 1 },
          { name: "Opening again", pattern: outgoing, bars: 1 },
        ]);
        if (engine.arrangementPosition !== 0)
          throw Error("The arrangement did not wait for the next bar");
        for (let frame = -2; frame <= 40; frame++) {
          clock(chainStart + frame / 10 + 0.002);
          engine.pumpClock();
          const expected = frame < 0 ? 0 : frame < 20 ? 1 : frame < 30 ? 2 : frame < 40 ? 3 : null;
          if (engine.arrangementPosition !== expected)
            throw Error("An arrangement entry played for the wrong number of bars");
        }
        const downbeats = events.filter(({ step, cancelled }) => step % 16 === 0 && step >= 16 && !cancelled);
        const notes = downbeats.filter(({ kind }) => kind !== "click");
        const expected = [[16, "kick", 0], [32, "kick", 1], [48, "hat", 1.96], [64, "kick", 3]];
        if (notes.length !== expected.length || expected.some(([step, kind, offset], i) =>
          notes[i].step !== step || notes[i].kind !== kind ||
          Math.abs(notes[i].time - (chainStart + offset)) > 0.001
        )) throw Error("Wrong pattern or audio time at an arrangement boundary");
        if (events.some(({ kind, step }) => kind !== "click" && (step < 16 || step >= 80)) ||
            downbeats.filter(({ kind }) => kind === "click").length !== 5 || engine.sequence ||
            !engine.metronome || engine.diagnostics.lateSteps !== lateBefore)
          throw Error("The arrangement disturbed the clock or continued outside its bars");
        engine.stopMetronome();
      } finally {
        delete engine.ctx.currentTime;
      }
      events.length = 0;
      const loopStart = engine.ctx.currentTime + 0.6;
      try {
        clock(loopStart - 0.29);
        engine.epoch = loopStart - 1;
        await engine.metronomeToggle();
        clearInterval(engine.timer);
        await engine.playArrangement([{ name: "Opening", pattern: outgoing, bars: 1 }], "Loop set", true);
        for (let frame = -2; frame <= 40; frame++) {
          clock(loopStart + frame / 10 + 0.002);
          engine.pumpClock();
          if (frame === 22) {
            await engine.playArrangement([{ name: "Outro", pattern: incoming, bars: 1 }], "Encore");
            if (engine.arrangementName !== "Loop set" || engine.queuedArrangementName !== "Encore")
              throw Error("Queueing interrupted the playing arrangement");
          }
          if (frame === 30 && (engine.arrangementName !== "Encore" || engine.arrangementPosition !== 1))
            throw Error("The queued arrangement did not take over on the next bar");
        }
        const downbeats = events.filter(({ step, kind, cancelled }) =>
          step % 16 === 0 && kind !== "click" && !cancelled,
        );
        if (downbeats.map(({ step, kind }) => `${step}:${kind}`).join() !== "16:kick,32:kick,48:kick,64:hat" ||
            Math.abs(downbeats[3].time - (loopStart + 2.96)) > 0.001 || engine.sequence || !engine.metronome)
          throw Error("Looping or switching arrangements added or lost a downbeat");
        engine.stopMetronome();
      } finally {
        delete engine.ctx.currentTime;
      }
      events.length = 0;
      const layeredStart = engine.ctx.currentTime + 0.6;
      try {
        clock(layeredStart - 0.29);
        engine.epoch = layeredStart - 1;
        await engine.metronomeToggle();
        clearInterval(engine.timer);
        await engine.playArrangementTracks([
          { entries: [{ name: "Dry", pattern: outgoing, bars: 1 }], muted: false, solo: false, volume: 0.5, pan: -0.75 },
          { entries: [{ name: "Early", pattern: { ...outgoing, microtiming: [-0.04, ...Array(15).fill(0)] }, bars: 2 }], muted: true, solo: false, volume: 1, pan: 1 },
        ], "Layered", false);
        for (let i = -2; i <= 20; i++) {
          clock(layeredStart + i / 10 + 0.002);
          engine.pumpClock();
          if (i === -1) {
            const dry = events.find((e) => e.step === 16 && e.lane === 0 && !e.cancelled);
            const early = events.find((e) => e.step === 16 && e.lane === 1 && !e.cancelled);
            if (!dry || !early || Math.abs(dry.gain - dry.level * 0.66 * 0.5) > 0.000001 ||
                early.gain !== 0 || dry.pan !== -0.75 || early.pan !== 1 ||
                Math.abs(dry.time - layeredStart) > 0.001 ||
                Math.abs(early.time - (layeredStart - 0.04)) > 0.001)
              throw Error("Layered sources did not share a downbeat with independent timing and gain");
            engine.setArrangementTrackMix(1, "muted", false);
            engine.setArrangementTrackMix(1, "solo", true);
            if (dry.targetGain !== 0 || early.targetGain <= 0)
              throw Error("Live solo did not isolate the selected layer");
            engine.setArrangementTrackMix(1, "muted", true);
            if (early.targetGain !== 0) throw Error("Muting a soloed track left it audible");
            engine.setArrangementTrackMix(1, "volume", 0.25);
            engine.setArrangementTrackMix(1, "pan", 0.5);
            if (early.targetGain !== 0 || early.targetPan !== 0.5 || dry.targetPan !== undefined)
              throw Error("Live adjustment changed the wrong source or bypassed mute");
            engine.setArrangementTrackMix(1, "muted", false);
            if (Math.abs(early.targetGain - early.level * 0.66 * 0.25) > 0.000001)
              throw Error("Unmuting did not restore the new volume");
          }
        }
        const lastBar = events.filter((e) => e.step === 32 && e.lane !== undefined);
        if (lastBar.length !== 1 || lastBar[0].lane !== 1 || lastBar[0].pan !== 0.5 ||
            Math.abs(lastBar[0].gain - lastBar[0].level * 0.66 * 0.25) > 0.000001 || engine.sequence || !engine.metronome)
          throw Error("The short track did not rest through the longer track's final bar");
        engine.stopMetronome();
      } finally {
        delete engine.ctx.currentTime;
      }
      events.length = 0;
      const automationStart = engine.ctx.currentTime + 0.6;
      try {
        clock(automationStart - 0.29);
        engine.epoch = automationStart - 1;
        await engine.playArrangementTracks([
          {
            entries: [{ name: "Automated", pattern: outgoing, bars: 2 }],
            muted: false, solo: false, volume: 0.5, pan: 0.25,
            automation: [{ bar: 2, control: "pan", value: -0.75 }, { bar: 2, control: "volume", value: 0.4 }],
          },
          { entries: [{ name: "Steady", pattern: outgoing, bars: 2 }], muted: false, solo: false, volume: 1, pan: 0 },
        ], "Automation", true);
        clearInterval(engine.timer);
        for (let frame = -2; frame <= 20; frame++) {
          clock(automationStart + frame / 10 + 0.002);
          engine.pumpClock();
        }
        const at = (step, lane) => events.find((event) => event.step === step && event.lane === lane && !event.cancelled);
        for (const [step, volume, pan] of [[16, 0.5, 0.25], [32, 0.2, -0.5], [48, 0.5, 0.25]]) {
          const note = at(step, 0);
          const steady = at(step, 1);
          if (!note || note.pan !== pan || Math.abs(note.gain - note.level * 0.66 * volume) > 0.000001 ||
              !steady || steady.pan !== 0 || Math.abs(steady.gain - steady.level * 0.66) > 0.000001)
            throw Error("Automation failed to apply by track, hold its value, or reset at the loop");
        }
        engine.stopSequence();
      } finally {
        delete engine.ctx.currentTime;
      }
      events.length = 0;
      const liveContext = engine.ctx;
      const liveBus = engine.bus;
      try {
        const stereo = new OfflineAudioContext(2, 60000, 48000);
        engine.ctx = stereo;
        engine.bus = stereo.destination;
        for (const [when, pan, volume] of [[0, -1, 1], [0.5, 1, 0.5]])
          original.call(engine, engine.samples[0], when, 1, undefined, { audible: true, volume, pan });
        engine.epoch = 0;
        engine.nextStep = 15;
        const lane = { index: 0, audible: true, volume: 1, pan: 0, automation: [
          { bar: 1, control: "pan", value: -1 },
          { bar: 2, control: "pan", value: 1 },
        ] };
        original.call(engine, engine.samples[0], 0.94, 1, engine.sequenceNodes, lane, { start: 0, length: 32, loop: true });
        const rendered = await stereo.startRendering();
        const peak = (channel, start, end) => rendered.getChannelData(channel)
          .subarray(start, end).reduce((max, value) => Math.max(max, Math.abs(value)), 0);
        const left = peak(0, 0, 3500), right = peak(1, 24000, 27500);
        if (left < 0.01 || Math.abs(right / left - 0.5) > 0.001 ||
            peak(1, 0, 3500) > 0.00001 || peak(0, 24000, 27500) > 0.00001)
          throw Error("Rendered volume or stereo placement did not match the track controls");
        const before = peak(0, 45200, 47500), after = peak(1, 51000, 54500);
        if (before < 0.01 || after < 0.003 || peak(0, 51000, 54500) > after * 0.01)
          throw Error("The panner did not move an already sounding note at the bar boundary");

        const sample = engine.samples[0];
        const rate = sample.sampleRate;
        const ramp = new OfflineAudioContext(2, Math.ceil(2.2 * rate), rate);
        engine.ctx = ramp;
        engine.bus = ramp.destination;
        const rampLane = { ...lane, automationMode: "linear", automation: [
          { bar: 1, control: "volume", value: 1 },
          { bar: 1, control: "pan", value: -1 },
          { bar: 2, control: "volume", value: 0.5 },
          { bar: 2, control: "pan", value: 1 },
        ] };
        const run = { start: 0, length: 32, loop: true };
        const firstFrame = Math.round(0.5 * rate);
        const wrapFrame = Math.round(1.95 * rate);
        engine.nextStep = 8;
        original.call(engine, sample, firstFrame / rate, 1, engine.sequenceNodes, rampLane, run);
        engine.nextStep = 31;
        original.call(engine, sample, wrapFrame / rate, 1, engine.sequenceNodes, rampLane, run);
        const result = await ramp.startRendering();
        const [leftRamp, rightRamp] = [result.getChannelData(0), result.getChannelData(1)];
        const dry = sample.getChannelData(0);
        for (const [from, when] of [[firstFrame, 0.55], [firstFrame, 0.73], [wrapFrame, 1.98], [wrapFrame, 2.04]]) {
          let energy = 0;
          let error = 0;
          for (let frame = Math.round(when * rate); frame < Math.round((when + 0.012) * rate); frame++) {
            const barFraction = Math.min(1, (frame / rate) % 2);
            const level = dry[frame - from] * 0.66 * (1 - barFraction / 2);
            const angle = barFraction * Math.PI / 2;
            energy += level ** 2;
            error += (leftRamp[frame] - level * Math.cos(angle)) ** 2 +
              (rightRamp[frame] - level * Math.sin(angle)) ** 2;
          }
          if (energy <= 0.001 || Math.sqrt(error / energy) > 0.015)
            throw Error(`Rendered gain or pan ramp deviated at ${when}s (${Math.sqrt(error / energy)})`);
        }
      } finally {
        engine.ctx = liveContext;
        engine.bus = liveBus;
      }
      const p = generate("House", undefined, 64);
      p.rows = p.rows.map((row) => row.map(() => false));
      p.rows[0][63] = true;
      p.swing = 0.5;
      engine.epoch = engine.ctx.currentTime + 0.1;
      engine.replacePattern(p);
      await engine.sequenceToggle();
      const meter = new Float32Array(engine.meter.fftSize);
      let peak = 0;
      const until = performance.now() + 4400;
      while (performance.now() < until) {
        await new Promise((r) => setTimeout(r, 15));
        engine.meter.getFloatTimeDomainData(meter);
        peak = Math.max(peak, ...meter.map(Math.abs));
      }
      engine.stopSequence();
      const kicks = events.filter((e) => e.kind === "kick");
      if (
        !kicks.length ||
        kicks.some((e) => ((e.step % 64) + 64) % 64 !== 63) ||
        peak < 0.01
      )
        throw Error("The fourth-bar kick did not play through the real graph");
      const hats = generate("House");
      hats.rows = hats.rows.map((row) => row.map(() => false));
      hats.rows[2].fill(true);
      hats.swing = 0.5;
      engine.setPattern(hats);
      await engine.sequenceToggle();
      await new Promise((r) => setTimeout(r, 1200));
      const hits = events.filter((e) => e.kind === "hat");
      for (let i = 1; i < hits.length; i++) {
        if (hits[i].step !== hits[i - 1].step + 1) continue;
        const expected = hits[i - 1].step % 2 === 0 ? 0.09375 : 0.03125;
        if (Math.abs(hits[i].time - hits[i - 1].time - expected) > 0.0001)
          throw Error("Swung note times are incorrect");
      }
      if (hits.length < 8) throw Error("Insufficient swung note scheduling");
      for (let i = 0; i < 12; i++) {
        await new Promise((resolve) => setTimeout(resolve, 25));
        engine.setPattern({ ...engine.pattern, swing: i % 2 ? 0.5 : 0 });
        engine.setTempo(i % 2 ? 180 : 240);
      }
      engine.stopSequence();
      const sounding = events.filter(
        (e) =>
          e.kind === "hat" && !e.cancelled && e.time <= engine.ctx.currentTime,
      );
      if (new Set(sounding.map((e) => e.step)).size !== sounding.length)
        throw Error("Tempo or swing edits duplicated an already sounded step");
      const before = events.length;
      await engine.metronomeToggle();
      await new Promise((r) => setTimeout(r, 700));
      await engine.sequenceToggle();
      engine.stopSequence();
      if (!engine.metronome || !engine.timer)
        throw Error("Stopping pattern stopped independent metronome");
      await new Promise((r) => setTimeout(r, 700));
      engine.stopMetronome();
      const clicks = events.slice(before).filter((e) => e.kind === "click");
      if (clicks.length < 4 || clicks.some((c) => c.step % 4 !== 0))
        throw Error("Metronome did not use quarter-note clock");
      if (engine.timer !== undefined)
        throw Error("Idle scheduler timer remained running");
      const builtIn = engine.samples[0];
      const source = engine.samples[2];
      const custom = trimPadBuffer(engine.ctx, source, 0.01, 0.03);
      if (custom.getChannelData(0)[0] !== source.getChannelData(0)[Math.round(0.01 * source.sampleRate)])
        throw Error("Sample trim did not start at the selected frame");
      events.length = 0;
      engine.setPadSample(0, custom);
      engine.setPadSample(1, custom);
      await engine.pad(0);
      const singleHit = generate("House");
      singleHit.rows.forEach((row) => row.fill(false));
      singleHit.rows[0][0] = true;
      singleHit.rows[1][0] = true;
      engine.replacePattern(singleHit);
      engine.epoch = engine.ctx.currentTime + 0.1;
      await engine.sequenceToggle();
      if (events.length !== 3 || events.some(({ sampleDuration }) => sampleDuration !== custom.duration))
        throw Error("The pad and sequencer did not use the trimmed custom buffer");
      const scheduledPads = Array.from(engine.sequenceNodes, (node) => engine.noteTags.get(node)?.voice);
      if (!scheduledPads.includes(0) || !scheduledPads.includes(1))
        throw Error("Two pads using the same source buffer lost their separate scheduler identities");
      engine.stopSequence();
      engine.setPadSample(0, null);
      engine.setPadSample(1, null);
      if (engine.samples[0] !== builtIn) throw Error("Reset did not restore the original pad sound");
      await engine.dispose();
      return {
        kicks: kicks.length,
        hatSteps: hits.length,
        clicks: clicks.length,
        peak,
        closed: engine.ctx.state,
      };
    } catch (error) {
      await engine.dispose();
      throw error;
    }
  });
  assert.equal(result.closed, "closed");
  console.log(
    "PASS · actual fourth-bar audio, swing scheduling, independent metronome and cleanup",
    JSON.stringify(result),
  );
} finally {
  await browser?.close();
  await server.close();
}
