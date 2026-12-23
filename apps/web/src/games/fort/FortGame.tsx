import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUp, Castle, CircleHelp, Map as MapIcon, Sun, Sunset, Video, Crosshair, FastForward, Heart, Lightbulb,
  Minus, Pause, Play, Plus, RotateCcw, RotateCw, ShieldCheck, SkipForward, Volume2, VolumeX, X, Zap,
} from "../../design/icons/glyphs";
import {
  advanceBattle, commandBattle, createBattle, fortFactors, fortPoint, fortPrice,
  fortUpgrade, refund, spellTicks, type Battle, type FortCommand,
} from "@brainbuilder/learning-model";
import { gameClock } from "../engine/game-clock";
import { createFortScene } from "./scene";
import { createFortSound } from "./sound";
import { IslandPicker } from "./IslandPicker";
import "./fort.css";

const colors: Record<number, string> = { 2: "#3ce8cf", 3: "#be97ff", 5: "#ffcb4d", 7: "#ff8074" };
const tint = (factor: number) => ({ "--crystal": colors[factor] } as CSSProperties);
type Input = FortCommand | { type: "tick"; count: number };
function reducer(s: Battle, input: Input) {
  if (input.type !== "tick") return commandBattle(s, input);
  for (let i = 0; i < input.count; i++) s = advanceBattle(s);
  return s;
}

function Coin() {
  return <span aria-hidden="true" className="ff-coin" />;
}

function Crystal({ factor }: { factor: number }) {
  return <svg viewBox="0 0 48 60" aria-hidden="true" className="ff-crystal">
    <path d="M24 1 42 17 39 43 24 58 9 43 6 17Z" fill={colors[factor]} stroke="#222434" strokeWidth="1.5" />
    <path d="M24 2 6 17 16 20 32 20 42 17Z" fill="#fff" opacity=".41" />
    <path d="M16 20 24 2 8 17 10 42Z" fill="#fff" opacity=".6" />
    <path d="M32 20 24 2 42 17 39 43Z" fill="#5e273f" opacity=".26" />
    <path d="M16 20 10 42 24 57 18 38ZM32 20 39 43 24 57 31 37Z" fill="#2a175a" opacity=".38" />
    <path d="M12 43 24 57 38 43 30 38 18 38Z" fill="#fff" opacity=".22" />
    <path d="M12 16 22 7 18 16Z" fill="#fff" />
  </svg>;
}

function MapFallback({ map }: { map: Battle["map"] }) {
  return <svg className="ff-flat" viewBox="-11 -6 22 12" preserveAspectRatio="none" aria-hidden="true">
    <polyline points={map.path.map(p => p.x + "," + p.z).join(" ")} fill="none" stroke="#edc38c" strokeWidth="1.1" />
    <circle cx="-9" cy="2" r="1" fill="#854dc4" />
    <path d="M7-1v-2h.5v.4h.7V-3h.6v.4h.7V-3h.5v2Z" fill="#794229" />
  </svg>;
}
function mapPosition(x: number, z: number): CSSProperties {
  return { left: ((x + 11) / 22 * 100) + "%", top: ((z + 6) / 12 * 100) + "%", transform: "translate(-50%, -50%)" };
}

function outcomeText(s: Battle) {
  if (s.misses.length) {
    const last = s.misses.at(-1)!;
    const factors = fortFactors.filter(f => last % f === 0);
    return `${s.misses.join(", ")} broke through. ${last} = ${factors[0]} × ${last / factors[0]}. Try a stronger ${factors[0]} tower on a bend.`;
  }
  if (s.custom) {
    const last = s.waves[0].values.at(-1)!;
    const factors = fortFactors.filter(f => last % f === 0);
    if (factors.length === 1) return `Only tower ${factors[0]} could stop the last slime. ${factors[0]} × ${last / factors[0]} = ${last}.`;
    const pairs = factors.filter(f => f <= last / f || !factors.some(other => other === last / f));
    return `Towers ${factors.join(", ")} could all stop the last slime. ${last} = ` +
      pairs.map(f => `${f} × ${last / f}`).join(" = ") + ".";
  }
  return [
    "6 and 12 are multiples of both 2 and 3. Either tower can catch them.",
    "Tower 5 catches every number ending in 0 or 5, including 25.",
    "49 has only one matching tower here. 7 × 7 = 49.",
    "Even numbers are common, but a tower 2 misses every odd slime. Mix factors to cover the gaps.",
    "105 = 3 × 5 × 7. Three different crystals can stop the king.",
  ][s.wave];
}

export function FortGame({ onBack, reduced }: { onBack: () => void; reduced: boolean }) {
  const [s, send] = useReducer(reducer, undefined, createBattle);
  const [quality, setQuality] = useState<"loading" | "3d" | "flat">("loading");
  const [fast, setFast] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [help, setHelp] = useState(false);
  const [restart, setRestart] = useState(false);
  const [picker, setPicker] = useState(false);
  const [trail, setTrail] = useState(false);
  const [evening, setEvening] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null), labels = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof createFortScene> | null>(null);
  const sound = useRef<ReturnType<typeof createFortSound> | null>(null);
  const previous = useRef(s);
  const dialog = useRef<HTMLDialogElement>(null);
  const queue = useRef<HTMLOListElement>(null);
  const end = s.phase === "won" || s.phase === "clear" || s.phase === "lost";
  const planning = s.phase === "build", paused = s.phase === "paused";
  const wave = s.waves[s.wave], ready = s.tick >= s.spellReady;
  const tower = s.towers.find(t => t.site === s.inspected);
  const modal = help || restart || picker || end;
  const interact = useCallback((input: FortCommand) => {
    if (input.type === "practice") scene.current?.respond(input.index);
    send(input);
  }, []);
  const togglePause = useCallback(() => {
    if (s.phase === "build") send({ type: "start" });
    else send({ type: s.phase === "run" ? "pause" : "resume" });
  }, [s.phase]);
  const aim = (dir: Parameters<ReturnType<typeof createFortScene>["aim"]>[0]) => scene.current?.aim(dir);

  useLayoutEffect(() => {
    const el = canvas.current!;
    const fallback = () => {
      scene.current?.dispose();
      scene.current = null;
      for (const marker of labels.current?.querySelectorAll<HTMLElement>("button") ?? []) marker.style.visibility = "";
      setQuality("flat");
    };
    function init() {
      if (typeof WebGL2RenderingContext === "undefined" || typeof ResizeObserver === "undefined") return fallback();
      try {
        scene.current = createFortScene(el, labels.current!, interact, s.map);
        setQuality("3d");
      } catch (error) {
        console.warn("3D rendering unavailable. Using the tactical map.", error);
        fallback();
      }
    }
    const lost = (e: Event) => { e.preventDefault(); send({ type: "pause" }); fallback(); };
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", init);
    init();
    return () => {
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", init);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [s.map, interact]);
  useLayoutEffect(() => {
    sound.current = createFortSound();
    return () => sound.current?.dispose();
  }, []);
  useLayoutEffect(() => { scene.current?.options(trail, evening, fast); }, [trail, evening, fast, quality, s.map]);
  useLayoutEffect(() => { scene.current?.sync(s, reduced); }, [s, reduced, quality]);
  useLayoutEffect(() => {
    const list = queue.current;
    if (!list) return;
    if (s.spawned === 0) {
      list.scrollLeft = 0;
      return;
    }
    // Follow launches inside the wave strip only. Inspecting the queue while
    // paused or testing crystals before the wave must leave its position alone.
    const next = list.children.item(s.spawned);
    if (s.phase !== "run" || !next || list.scrollWidth <= list.clientWidth) return;
    const bounds = list.getBoundingClientRect();
    const item = next.getBoundingClientRect();
    if (item.right > bounds.right) list.scrollLeft += item.right - bounds.right;
    else if (item.left < bounds.left) list.scrollLeft -= bounds.left - item.left;
  }, [s.phase, s.spawned, wave]);
  useEffect(() => {
    const prev = previous.current;
    const audio = sound.current;
    previous.current = s;
    if (!audio || !soundOn || prev === s) return;
    if (s.phase !== prev.phase && end) audio.play(s.phase as "clear" | "lost" | "won");
    else if (prev.phase === "build" && s.phase === "run") audio.play("launch");
    else if (s.towers.length > prev.towers.length) audio.play("build");
    else if (s.towers.length < prev.towers.length) audio.play("sell");
    else if (s.gold < prev.gold) audio.play("upgrade");
    else if (s.selected !== prev.selected) audio.play("choose", s.selected);
    else if (s.message !== prev.message && s.message.includes("isn’t")) audio.play("miss");
    for (const event of s.events) if (!prev.events.includes(event)) audio.play(event.type, event.factor);
  }, [s, soundOn, end]);

  useEffect(() => {
    if (s.phase !== "run" || modal) return;
    return gameClock({
      ticksPerSecond: 20, speed: fast ? 2 : 1,
      onTicks: count => send({ type: "tick", count }),
      onHidden: () => send({ type: "pause" }),
    });
  }, [s.phase, fast, modal]);

  useLayoutEffect(() => {
    const el = dialog.current!;
    if (!el.showModal) el.toggleAttribute("open", modal);
    else if (modal && !el.open) el.showModal();
    else if (!modal && el.open) el.close();
    // Editing a completed custom wave replaces the contents of an open
    // dialog. A browser only applies its initial focus on showModal().
    if (modal) {
      el.scrollTop = 0;
      el.querySelector<HTMLHeadingElement>("h2")?.focus({ preventScroll: true });
    }
  }, [modal, picker]);
  useEffect(() => {
    if (s.phase !== "run" || !s.message || s.message === wave.hint || modal) return;
    const timer = setTimeout(() => send({ type: "close" }), 2200);
    return () => clearTimeout(timer);
  }, [s.message, s.phase, wave.hint, modal]);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.metaKey || e.altKey || e.ctrlKey || modal || e.repeat) return;
      const factor = fortFactors.find(f => String(f) === e.key);
      if (factor) send({ type: "choose", factor });
      if (e.key === "Escape") {
        if (s.inspected !== null || s.message) send({ type: "close" });
        else if (s.phase !== "build") togglePause();
      }
      if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); togglePause(); }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [s.inspected, s.message, s.phase, modal, togglePause]);

  const lastEvent = s.events.at(-1);
  const feedback = lastEvent && (lastEvent.type === "leak" ? `${lastEvent.target.value} reached the fort!`
    : `${lastEvent.factor} × ${lastEvent.target.value / lastEvent.factor!} = ${lastEvent.target.value}${lastEvent.type === "pop" ? lastEvent.target.boss ? "   +30 gold" : "   +5 gold" : ""}`);
  const note = s.message || (planning
    ? trail && quality === "3d" ? "Pick a crystal and tap a slime to practise before the wave."
    : (s.wave === 0 && !s.custom && s.towers.length === 1
      ? "Tap a + to build. Each tower stops multiples of its number."
      : `Tower ${s.selected} hits ${wave.values.filter(n => n % s.selected === 0).join(", ") || "none of this wave"}. Select a tower to upgrade it.`)
    : feedback || (paused ? "Paused. Build, cast or step forward half a second." : "Tap a slime with a matching crystal to cast a spell."));
  const resetModal = () => { setHelp(false); setRestart(false); setPicker(false); };
  const flat = quality === "flat";
  return <section className="ff-game" aria-label="Factor fort" data-reduced={reduced} data-phase={s.phase} data-trail={trail && !flat}>
    <canvas ref={canvas} className="ff-canvas" hidden={flat} aria-hidden="true" />
    <div ref={labels} className="ff-labels" data-flat={flat}>
      {flat && <MapFallback map={s.map} />}
      {s.map.sites.map((p, i) => {
        const built = s.towers.find(t => t.site === i);
        const label = built ? `Tower ${built.factor}, level ${built.level}, site ${i+1}` : `Build tower ${s.selected} at site ${i+1}`;
        return <button key={i} data-site={i} className="ff-site" type="button" aria-label={label} title={label}
          aria-pressed={i === s.inspected} data-built={!!built} style={{ ...tint(built?.factor ?? s.selected), ...flat && mapPosition(p.x, p.z) }}
          onMouseEnter={() => scene.current?.preview(i)} onMouseLeave={() => scene.current?.preview(null)}
          onFocus={() => scene.current?.preview(i)} onBlur={() => scene.current?.preview(null)}
          onClick={() => { scene.current?.preview(null); send({ type: "pad", site: i }); }}>
          <span>{built ? built.factor : <Plus size={21} strokeWidth={3} />}</span>
          {built?.level === 2 && <i>★</i>}
        </button>;
      })}
      {planning && trail && !flat && wave.values.slice(0, 2).map((n, index) =>
        <button key={"preview-" + index} type="button" className="ff-target ff-preview" data-enemy={-1 - index}
          aria-label={`Try ${s.selected} on slime ${n}`} onClick={() => interact({ type: "practice", index })}>
          <b>{n}</b>
        </button>)}
      {s.slimes.map(enemy => {
        const p = fortPoint(enemy.distance, s.map);
        return <button key={"e" + enemy.id} className="ff-target" data-enemy={enemy.id} type="button"
          aria-label={`Cast ${s.selected} on slime ${enemy.value}, ${enemy.hp} health`} aria-disabled={!ready}
          style={flat ? mapPosition(p.x, p.z) : undefined} onClick={() => send({ type: "spell", id: enemy.id })}>
          <b>{enemy.value}</b><span><i style={{ width: enemy.hp / enemy.max * 100 + "%" }} /></span>
        </button>;
      })}
    </div>
    <header className="ff-top">
      <div className="ff-identity">
        <button className="ff-icon" aria-label="Back to Games" onClick={onBack}><ArrowLeft /></button>
        <div><h1>Factor fort</h1><div className="ff-stats">
          <span aria-label={s.lives + " lives"}><Heart size={19} fill="#ff6958" />{s.lives}</span>
          <span aria-label={s.gold + " gold"}><Coin />{s.gold}</span>
        </div></div>
      </div>
      <div className="ff-wave">
        <div><strong>Wave {s.wave+1} / {s.waves.length}</strong><span>{wave.name}</span></div>
        <ol aria-label="Slimes in this wave" ref={queue}>
          {wave.values.map((n,i) => <li key={i} data-past={i<s.spawned} data-match={n % s.selected === 0}
            aria-current={!planning && i === s.spawned ? "step" : undefined}
            style={tint(s.selected)} aria-label={`Slime ${n}${i<s.spawned ? ", launched" : ""}`}>
            {planning ? <button type="button" aria-label={`Test crystal ${s.selected} on ${n}`}
              onClick={() => interact({ type: "practice", index: i })}>{n}</button> : n}
          </li>)}
        </ol>
      </div>
      <div className="ff-tools">
        <button className="ff-icon ff-choose-island" aria-label="Islands and wave builder" title="Change island or build a wave"
          onClick={() => setPicker(true)}><MapIcon /><span>{s.map.name}</span></button>
        <button className="ff-icon" aria-label={soundOn ? "Mute sound" : "Enable sound"} onClick={() => {
          sound.current?.enable(!soundOn); if (!soundOn) sound.current?.play("choose", s.selected); setSoundOn(!soundOn);
        }}>{soundOn ? <Volume2 /> : <VolumeX />}</button>
        <button className="ff-icon" aria-label="How to play" onClick={() => setHelp(true)}><CircleHelp /></button>
        <button className="ff-icon ff-restart" aria-label="Restart game" onClick={() => setRestart(true)}><RotateCcw /></button>
      </div>
    </header>
    {quality === "loading" && <p className="ff-load" role="status">Building the island…</p>}
    {quality === "3d" && <div className="ff-views">
      <button className="ff-icon" aria-pressed={trail} aria-label={trail ? "Island view" : "Trail cam"}
        title={trail ? "Return to the overhead view" : "Follow the lead slime"} onClick={() => setTrail(v => !v)}>
        {trail ? <MapIcon /> : <Video />}<span>{trail ? "Island view" : "Trail cam"}</span>
      </button>
      <button className="ff-icon" aria-pressed={evening} aria-label={evening ? "Daylight" : "Sunset"}
        title={evening ? "Daylight" : "Sunset"} onClick={() => setEvening(v => !v)}>
        {evening ? <Sun /> : <Sunset />}
      </button>
    </div>}
    {quality === "3d" && <nav className="ff-camera" aria-label="Camera">
      <button aria-label="Zoom in" onClick={() => aim("in")}><Plus /></button>
      <button aria-label="Zoom out" onClick={() => aim("out")}><Minus /></button>
      <button aria-label="Rotate left" onClick={() => aim("left")}><RotateCcw /></button>
      <button aria-label="Rotate right" onClick={() => aim("right")}><RotateCw /></button>
      <button aria-label="Reset camera" onClick={() => { setTrail(false); aim("home"); }}><Crosshair /></button>
    </nav>}
    <div className="ff-bottom">
      {tower ? <div className="ff-inspect" style={tint(tower.factor)}>
        <strong>Tower {tower.factor} · Lv {tower.level}</strong>
        {tower.level === 1 && <button disabled={s.gold < fortUpgrade} onClick={() => send({ type:"upgrade" })}>
          <ArrowUp size={16}/>Upgrade <Coin />{fortUpgrade}
        </button>}
        <button onClick={() => send({ type:"sell" })}>Sell <Coin />{refund(tower,planning)}</button>
        <button aria-label="Close tower controls" onClick={() => send({ type:"close" })}><X size={18}/></button>
      </div> : <div className="ff-note">
        <span role="status">{s.message || (planning ? note : "")}</span>
        {!s.message && !planning && <span>{note}</span>}
        <button aria-label={s.message ? "Dismiss tip" : "Hint"} onClick={() => send({type: s.message ? "close" : "hint"})}>
          {s.message ? <X size={18}/> : <Lightbulb size={19}/>}
        </button>
      </div>}
      <div className="ff-dock">
        <div className="ff-rack" role="group" aria-label="Select a factor">
          {fortFactors.map(f => <button key={f} type="button" style={tint(f)} aria-pressed={s.selected === f}
            aria-label={"Crystal " + f} aria-keyshortcuts={String(f)} onClick={() => send({ type: "choose", factor: f })}>
            <Crystal factor={f}/><b>{f}</b>
          </button>)}
          <div className="ff-price">
            <span><Castle size={17}/>Build</span><strong><Coin />{fortPrice}</strong>
            {!planning && <span className="ff-charge" role="meter" aria-label="Spell charge" aria-valuenow={Math.round(100*Math.min(1,1-(s.spellReady-s.tick)/spellTicks))}>
              <Zap size={16}/><i style={{ width: Math.min(1,1-(s.spellReady-s.tick)/spellTicks)*100+"%" }} />
            </span>}
          </div>
        </div>
        <div className="ff-actions">
          {paused && <button className="ff-icon" aria-label="Step half a second" onClick={() => send({type:"step"})}><SkipForward /></button>}
          <button className="ff-icon" aria-label={fast ? "Normal speed" : "Double speed"} aria-pressed={fast} onClick={() => setFast(!fast)}>
            <FastForward size={16} />{fast ? "2×" : "1×"}
          </button>
          <button className="ff-go" disabled={planning && !s.towers.length} onClick={togglePause}>
            {s.phase === "run" ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            {planning ? "Start wave" : paused ? "Resume" : "Pause"}
          </button>
        </div>
      </div>
    </div>
    <dialog className="ff-modal" data-picker={picker} ref={dialog} aria-label={picker ? "Islands and wave builder" : help ? "How to play" : restart ? "Restart game" : "Wave results"}
      onCancel={e => { e.preventDefault(); resetModal(); }}>
      {picker ? <IslandPicker battle={s} onClose={resetModal} onStart={(map, values) => {
        send({ type: "configure", map, values });
        resetModal(); setTrail(false); setFast(false); aim("home");
      }} /> : help ? <>
        <h2 tabIndex={-1}>Defend the fort</h2>
        <p>Pick a crystal and tap a + pad. A tower fires at multiples of its number. Tower 3 hits 6, 9 and 12.</p>
        <p>Before a wave, tap a number in the queue to test your crystal. Practice is free.</p>
        <p>Tap a tower to see its reach, sell it or upgrade for extra range, faster fire and double damage. You get a full refund between waves.</p>
        <p>During a wave, pick a crystal and tap a matching slime to deal 3 damage. Pause to build or advance one step. Each escape costs a heart. The king costs five.</p>
        {!flat && <p>Drag to orbit and pinch or scroll to zoom. Trail cam follows the leading slime. Select a tower to view it up close. The crosshair resets your view.</p>}
        <p>Open the map to switch islands or build a wave with your own numbers.</p>
        <button className="ff-go" onClick={resetModal}>Got it</button>
      </> : restart ? <>
        <h2 tabIndex={-1}>Restart the game?</h2>
        <p>Restarting clears your gold and towers and returns you to the first wave.</p>
        <div><button onClick={resetModal}>Cancel</button><button className="ff-go" onClick={() => {
          send({type:"new"}); resetModal(); aim("home"); setFast(false);
        }}>Restart</button></div>
      </> : end && <>
        {s.phase === "lost" ? <Castle size={42}/> : <ShieldCheck size={44}/>}
        <h2 tabIndex={-1}>{s.phase === "won" ? "Fort defended!" : s.phase === "lost" ? "The fort fell" : `Wave ${s.wave+1} cleared`}</h2>
        <p>{outcomeText(s)}</p>
        <strong>{s.cleared} stopped · {s.lives} lives left{s.phase === "clear" && " · +30 gold"}</strong>
        <div>
          {s.custom ? <button onClick={() => setPicker(true)}>Edit wave</button> :
            s.phase === "lost" ? <button onClick={onBack}>Back to Games</button> :
            <button onClick={() => send({type:"retry"})}>Retry wave</button>}
          <button className="ff-go" onClick={() => {
            setTrail(false);
            send({type:s.phase === "lost" ? "retry" : s.phase === "clear" ? "next" : "new"}); aim("home");
          }}>{s.phase === "lost" ? "Retry wave" : s.phase === "clear" ? "Next wave" : "Play again"}<ArrowRight size={18}/></button>
        </div>
      </>}
    </dialog>
  </section>;
}
