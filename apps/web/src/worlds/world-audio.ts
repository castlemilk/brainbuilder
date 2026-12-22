export type WorldSoundEvent = "select" | "move" | "mistake" | "complete";

type AudioContextConstructor = new () => AudioContext;
type Voice = { oscillator: OscillatorNode; gain: GainNode };

const EVENT_TONES: Record<
  WorldSoundEvent,
  { frequency: number; duration: number; gain: number }
> = {
  select: { frequency: 440, duration: 0.055, gain: 0.026 },
  move: { frequency: 580, duration: 0.11, gain: 0.035 },
  mistake: { frequency: 180, duration: 0.13, gain: 0.032 },
  complete: { frequency: 760, duration: 0.18, gain: 0.04 },
};

/** Optional low-volume feedback; construction is safe in SSR and test DOMs. */
export class WorldAudio {
  private context: AudioContext | null = null;
  private enabled = false;
  private disposed = false;
  private readonly voices = new Set<Voice>();
  private readonly onVisibilityChange = () => {
    if (!this.context || !this.enabled) return;
    if (document.visibilityState === "hidden") {
      this.stopVoices();
      this.safely(() => this.context?.suspend());
    } else {
      this.safely(() => this.context?.resume());
    }
  };

  constructor() {
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.onVisibilityChange);
    }
  }

  setEnabled(enabled: boolean): void {
    if (this.disposed) return;
    this.enabled = enabled;
    if (!enabled) {
      this.stopVoices();
      this.safely(() => this.context?.suspend());
      return;
    }

    const context = this.ensureContext();
    if (context) this.safely(() => context.resume());
  }

  play(event: WorldSoundEvent): void {
    if (
      !this.enabled ||
      this.disposed ||
      (typeof document !== "undefined" && document.visibilityState === "hidden")
    ) {
      return;
    }

    const context = this.ensureContext();
    if (!context || context.state !== "running") return;
    const tone = EVENT_TONES[event];

    let oscillator: OscillatorNode | null = null;
    let gain: GainNode | null = null;
    let voice: Voice | null = null;
    try {
      oscillator = context.createOscillator();
      gain = context.createGain();
      voice = { oscillator, gain };
      const activeVoice = voice;
      const now = context.currentTime;
      oscillator.type = event === "mistake" ? "triangle" : "sine";
      oscillator.frequency.setValueAtTime(tone.frequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(
        tone.frequency * (event === "mistake" ? 0.82 : 1.08),
        now + tone.duration,
      );
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(tone.gain, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + tone.duration);
      oscillator.connect(gain).connect(context.destination);
      this.voices.add(activeVoice);
      oscillator.onended = () => this.cleanupVoice(activeVoice, false);
      oscillator.start(now);
      oscillator.stop(now + tone.duration + 0.02);
    } catch {
      // Audio is an optional affordance. A blocked or partial WebAudio device
      // must never prevent the learning action from committing.
      if (voice) {
        this.cleanupVoice(voice, true);
      } else {
        try {
          oscillator?.disconnect();
        } catch {
          // A partially-created optional node may already be disconnected.
        }
        try {
          gain?.disconnect();
        } catch {
          // A partially-created optional node may already be disconnected.
        }
      }
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.enabled = false;
    this.stopVoices();
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.onVisibilityChange);
    }
    const context = this.context;
    this.context = null;
    if (context) this.safely(() => context.close());
  }

  private ensureContext(): AudioContext | null {
    if (this.context || typeof window === "undefined") return this.context;
    const Constructor = (window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextConstructor })
        .webkitAudioContext) as AudioContextConstructor | undefined;
    if (!Constructor) return null;
    try {
      this.context = new Constructor();
    } catch {
      this.context = null;
    }
    return this.context;
  }

  private stopVoices(): void {
    for (const voice of [...this.voices]) this.cleanupVoice(voice, true);
  }

  private cleanupVoice(voice: Voice, stop: boolean): void {
    this.voices.delete(voice);
    voice.oscillator.onended = null;
    if (stop) {
      try {
        voice.oscillator.stop();
      } catch {
        // The oscillator may already have ended.
      }
    }
    try {
      voice.oscillator.disconnect();
    } catch {
      // The optional node may already be disconnected by the browser.
    }
    try {
      voice.gain.disconnect();
    } catch {
      // The optional node may already be disconnected by the browser.
    }
  }

  private safely(action: () => Promise<void> | void): void {
    try {
      void Promise.resolve(action()).catch(() => undefined);
    } catch {
      // AudioContext setup/teardown is best effort by design.
    }
  }
}
