/** Small wooden knocks and chimes, made on the spot. Off until somebody turns them on. */
let context: AudioContext | undefined, on = false;
export const soundOn = () => on;
export function setSound(value: boolean) { on = value; if (on) { context ??= new AudioContext(); void context.resume(); } }
const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export function tock(step = 0, soft = 1) {
  if (!on || !context) return;
  const now = context.currentTime, wave = context.createOscillator(), level = context.createGain();
  wave.type = "triangle";
  wave.frequency.setValueAtTime(262 * 2 ** (scale[Math.max(0, step) % scale.length] / 12), now);
  level.gain.setValueAtTime(0.0001, now);
  level.gain.exponentialRampToValueAtTime(0.22 * soft, now + 0.006);
  level.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
  wave.connect(level).connect(context.destination);
  wave.start(now); wave.stop(now + 0.36);
}
export const chime = () => [0, 2, 4, 7].forEach((step, i) => setTimeout(() => tock(step + 3), i * 85));
export function thud() {
  if (!on || !context) return;
  const now = context.currentTime, wave = context.createOscillator(), level = context.createGain();
  wave.frequency.setValueAtTime(150, now); wave.frequency.exponentialRampToValueAtTime(60, now + 0.18);
  level.gain.setValueAtTime(0.25, now); level.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  wave.connect(level).connect(context.destination); wave.start(now); wave.stop(now + 0.24);
}
