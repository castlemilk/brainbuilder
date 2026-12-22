type Cue = "build" | "choose" | "upgrade" | "sell" | "launch" | "hit" | "pop" | "leak" | "clear" | "lost" | "won" | "miss";

// Each factor has a pitch in the same pentatonic scale as the wave jingles.
const pitches: Record<number, number> = { 2: 294, 3: 370, 5: 440, 7: 494 };
const phrases = {
  build: [294, 440],
  upgrade: [370, 440, 587, 740],
  sell: [587, 440],
  launch: [220, 294, 440],
  clear: [440, 587, 740],
  lost: [330, 277, 220, 147],
  won: [294, 370, 440, 587, 740, 880, 1175],
};
const cooldown: Partial<Record<Cue, number>> = { hit: .078, pop: .1, leak: .16, miss: .14 };

export function createFortSound() {
  let audio: AudioContext | undefined;
  let output: GainNode | undefined;
  let disposed = false;
  const last = new Map<Cue, number>();

  // Called from the sound button. Nothing is created before that gesture.
  function enable(on: boolean) {
    if (disposed) return;
    if (!on) {
      // Detach queued notes too, so unmuting never resumes an old fanfare.
      output?.disconnect();
      output = undefined;
      last.clear();
      if (audio) void audio.suspend().catch(() => {});
      return;
    }
    try {
      audio ??= new AudioContext();
      if (!output) {
        output = audio.createGain();
        output.gain.value = .36;
        output.connect(audio.destination);
      }
      if (audio.state !== "running") void audio.resume().catch(() => {});
    } catch {
      // Audio is optional in embedded browsers and on devices at their context limit.
      output = undefined;
    }
  }

  function play(name: Cue, factor = 2) {
    const ctx = audio, bus = output;
    if (!ctx || !bus || disposed || document.hidden) return;
    const now = ctx.currentTime;
    if (now - (last.get(name) ?? -Infinity) < (cooldown[name] ?? .035)) return;
    last.set(name, now);

    function note(hz: number, seconds: number, amplitude: number, delay = 0, end = hz, type: OscillatorType = "sine") {
      const start = now + delay;
      const osc = ctx!.createOscillator(), gain = ctx!.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(hz, start);
      if (hz !== end) osc.frequency.exponentialRampToValueAtTime(end, start + seconds * .7);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(amplitude, start + .007);
      gain.gain.exponentialRampToValueAtTime(.0001, start + seconds);
      osc.connect(gain).connect(bus!);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(start);
      osc.stop(start + seconds + .01);
    }

    const pitch = pitches[factor] ?? pitches[2];
    switch (name) {
      case "choose": return note(pitch * 1.5, .135, .105);
      case "hit": return note(pitch * 2, .105, .09, 0, pitch * .8, "triangle");
      case "pop": return note(pitch * .65, .135, .18, 0, pitch * 2.6);
      case "leak": return note(257, .34, .22, 0, 93, "triangle");
      case "miss": return note(192, .14, .13, 0, 126);
      default:
        phrases[name].forEach((hz, i) => {
          const delay = i * (name === "lost" ? .17 : .094);
          note(hz, .49, .152, delay);
          note(hz * 2.012, .225, .031, delay);
        });
    }
  }

  function dispose() {
    disposed = true;
    output?.disconnect();
    if (audio) void audio.close().catch(() => {});
    audio = output = undefined;
  }
  return { enable, play, dispose };
}
