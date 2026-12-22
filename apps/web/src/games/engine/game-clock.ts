/** Fixed simulation steps are independent of the display refresh rate. Return
 * the cleanup directly from a React effect or call on scene teardown. */
export function gameClock(options: {
  ticksPerSecond: number; speed: number;
  onTicks: (ticks: number) => void; onHidden: () => void;
}) {
  const step = 1000 / options.ticksPerSecond;
  let last = performance.now(), elapsed = 0;
  const timer = setInterval(() => {
    const now = performance.now();
    // Bound catch-up after expensive frames or a suspended WebView.
    elapsed += Math.min(250, now - last) * options.speed;
    last = now;
    const count = Math.floor(elapsed / step);
    if (count) {
      options.onTicks(count);
      elapsed -= count * step;
    }
  }, step * .8);
  const pauseIfHidden = () => { if (document.hidden) options.onHidden(); };
  document.addEventListener("visibilitychange", pauseIfHidden);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", pauseIfHidden);
  };
}
