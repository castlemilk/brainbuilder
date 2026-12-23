import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import {
  actOnWorld,
  createWorld,
  explorationWorlds,
  getWorldDefinition,
  worldConnections,
  worldView,
  type WorldAction,
  type WorldId,
  type WorldState,
} from "@brainbuilder/learning-model";
import { ArrowLeft, ArrowRight, ChevronDown, Minus, Plus, Volume2, VolumeX } from "../design/icons/glyphs";
import { LearningArtwork } from "../components/LearningArtwork";
import { WorldAudio, type WorldSoundEvent } from "./world-audio";
import "./worlds.css";

const WorldDiorama = lazy(() => import("./WorldDiorama"));

type ViewCommand = {
  id: number;
  type: "left" | "right" | "in" | "out" | "fit" | "reset";
};

type RendererBoundaryProps = {
  children: ReactNode;
  onError: () => void;
};

type RendererBoundaryState = { failed: boolean };

class RendererBoundary extends Component<
  RendererBoundaryProps,
  RendererBoundaryState
> {
  state: RendererBoundaryState = { failed: false };

  static getDerivedStateFromError(): RendererBoundaryState {
    return { failed: true };
  }

  componentDidCatch(_error: unknown, _info: ErrorInfo) {
    this.props.onError();
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="world-render-fallback" role="status">
          <div>
            <strong>Use the world map below.</strong>
            <p>
              The 3D preview could not load. Station buttons and mission actions remain
              playable.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function worldById(id: WorldId) {
  return getWorldDefinition(id) ?? explorationWorlds[0];
}

export function WorldsGallery({ onSelect }: { onSelect: (id: WorldId) => void }) {
  return (
    <section className="worlds-page" aria-labelledby="worlds-gallery-title">
      <div className="worlds-shell">
        <div className="worlds-intro">
          <p className="worlds-kicker">Worlds / interactive field lab</p>
          <h1 id="worlds-gallery-title">Explore Worlds</h1>
          <p>Trace living systems and weighted networks through hands-on decisions.</p>
        </div>
        <div className="world-gallery">
          {explorationWorlds.map((world) => (
            <article className="world-card" key={world.id}>
              <div className="world-card-art" aria-hidden="true">
                <LearningArtwork art={world.artwork} variant="header" priority />
              </div>
              <div className="world-card-copy">
                <p className="world-card-subject">{world.subject}</p>
                <h2>{world.title}</h2>
                <p>{world.summary}</p>
              </div>
              <button
                className="world-card-cta"
                type="button"
                aria-label={`Explore ${world.title}`}
                onClick={() => onSelect(world.id)}
              >
                Explore world
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function actionFromView(id: string): WorldAction {
  if (id === "hint" || id === "reset" || id === "next") return { type: id };
  return { type: "perform", actionId: id };
}

function RendererLoading() {
  return (
    <div className="world-render-fallback" role="status" aria-live="polite">
      <div>
        <strong>Preparing the field map…</strong>
        <p>The mission controls are ready while the diorama loads.</p>
      </div>
    </div>
  );
}

export function ExplorationWorld({
  worldId,
  onBack,
}: {
  worldId: WorldId;
  onBack: () => void;
}) {
  const definition = useMemo(() => worldById(worldId), [worldId]);
  const [state, setState] = useState<WorldState>(() => createWorld(worldId));
  const [rotateMode, setRotateMode] = useState(false);
  const [rendererFailed, setRendererFailed] = useState(false);
  const [viewCommand, setViewCommand] = useState<ViewCommand | undefined>();
  const [mapControlsOpen, setMapControlsOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<WorldAudio | null>(null);
  const previousStateRef = useRef<WorldState | null>(null);
  const view = worldView(state);
  const connections = worldConnections(state);

  useEffect(() => {
    setState(createWorld(worldId));
    setRotateMode(false);
    setRendererFailed(false);
    setViewCommand(undefined);
    setMapControlsOpen(false);
    previousStateRef.current = null;
  }, [worldId]);

  useEffect(() => {
    const audio = new WorldAudio();
    audioRef.current = audio;
    return () => {
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioRef.current?.setEnabled(soundOn);
  }, [soundOn]);

  useEffect(() => {
    const previous = previousStateRef.current;
    if (previous) {
      let event: WorldSoundEvent | undefined;
      if (state.complete && !previous.complete) event = "complete";
      else if (state.mistakes > previous.mistakes) event = "mistake";
      else if (state.moves > previous.moves) event = "move";
      else if (state.selected !== previous.selected) event = "select";
      if (event) audioRef.current?.play(event);
    }
    previousStateRef.current = state;
  }, [state]);

  const dispatch = useCallback((action: WorldAction) => {
    setState((previous) => actOnWorld(previous, action));
  }, []);

  const issueViewCommand = useCallback((type: ViewCommand["type"]) => {
    setViewCommand((previous) => ({ type, id: (previous?.id ?? 0) + 1 }));
  }, []);

  const onRendererError = useCallback(() => setRendererFailed(true), []);
  const selectedStation = definition.stations.find(
    (station) => station.id === state.selected,
  );
  const currentStation = definition.stations.find(
    (station) => station.id === state.route[state.route.length - 1],
  );
  const progressPercent = view.total > 0
    ? Math.min(100, Math.round((view.progress / view.total) * 100))
    : 0;
  const independent = !state.helped && state.mistakes === 0;
  const routeLabels = state.route.map(
    (stationId) => definition.stations.find((station) => station.id === stationId)?.label ?? stationId,
  );
  const currentStationId = state.route[state.route.length - 1];
  const contextualTravelAction = useMemo(() => {
    if (worldId !== "network" || state.selected === currentStationId) return undefined;
    const edge = connections.find(
      (connection) =>
        !connection.blocked &&
        ((connection.from === currentStationId && connection.to === state.selected) ||
          (connection.to === currentStationId && connection.from === state.selected)),
    );
    if (!edge) return undefined;
    return view.actions.find((action) => action.id === `travel-${state.selected}`);
  }, [connections, currentStationId, state.selected, view.actions, worldId]);
  const missionActions = view.actions.filter(
    (action) => action.id !== contextualTravelAction?.id,
  );
  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    audioRef.current?.setEnabled(next);
  };

  return (
    <section className="worlds-page worlds-session" aria-labelledby="world-exploration-title">
      <div className="worlds-shell world-exploration">
        <header className="world-exploration-header">
          <div className="world-exploration-actions">
            <button className="world-secondary-button" type="button" onClick={onBack}>
              <ArrowLeft size={18} aria-hidden="true" /> All worlds
            </button>
            <button
              className="world-sound-toggle"
              type="button"
              aria-pressed={soundOn}
              aria-label={soundOn ? "Sound on" : "Sound off"}
              onClick={toggleSound}
            >
              {soundOn ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
              Sound {soundOn ? "on" : "off"}
            </button>
          </div>
          <div className="world-exploration-title">
            <h1 id="world-exploration-title">{definition.title}</h1>
            <p className="world-subject">{definition.subject} · Exploration world</p>
            <details className="world-about"><summary>About this world<ChevronDown size={18} aria-hidden="true" /></summary><p>{definition.objective}</p></details>
          </div>
        </header>

        <section className="world-task" aria-label="Current mission">
          <h2 id="world-mission-title">{view.challenge.replace(/^Mission \d+:\s*/, "")}</h2>
          <div className="world-task-meta"><span>Mission {state.mission + 1} of 2</span><span>{independent ? "Independent practice" : "Guided practice"}</span></div>
        </section>
        <div className="world-layout">
          <section className="world-board" aria-labelledby="world-scene-title">
            <div className="world-board-header">
              <h2 id="world-scene-title">Explore the map</h2>
              {!rendererFailed && <button
                className="world-map-controls-toggle"
                type="button"
                aria-controls={`map-controls-${worldId}`}
                aria-expanded={mapControlsOpen}
                onClick={() => setMapControlsOpen((open) => !open)}
              >
                Map controls <ChevronDown size={18} aria-hidden="true" />
              </button>}
              <div
                id={`map-controls-${worldId}`}
                className="world-board-tools"
                role="group"
                hidden={!mapControlsOpen || rendererFailed}
                aria-label="Map controls"
              >
                <button
                  className="world-rotate-toggle"
                  type="button"
                  aria-pressed={rotateMode}
                  onClick={() => setRotateMode((active) => !active)}
                >
                  {rotateMode ? "Stop rotating" : "Rotate view"}
                </button>
                <button
                  className="world-icon-button"
                  type="button"
                  aria-label="Rotate view left"
                  onClick={() => issueViewCommand("left")}
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
                <button
                  className="world-icon-button"
                  type="button"
                  aria-label="Rotate view right"
                  onClick={() => issueViewCommand("right")}
                >
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
                <button
                  className="world-icon-button"
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => issueViewCommand("in")}
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
                <button
                  className="world-icon-button"
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => issueViewCommand("out")}
                >
                  <Minus size={18} aria-hidden="true" />
                </button>
                <button
                  className="world-icon-button"
                  type="button"
                  aria-label="Fit view"
                  onClick={() => issueViewCommand("fit")}
                >
                  Fit
                </button>
                <button
                  className="world-icon-button"
                  type="button"
                  aria-label="Reset view"
                  onClick={() => issueViewCommand("reset")}
                >
                  Reset
                </button>
              </div>
            </div>
            <div className="world-scene">
              {rendererFailed ? (
                <div className="world-render-fallback" role="status">
                  <div>
                    <strong>Use the world map below.</strong>
                    <p>
                      The 3D preview is unavailable here. Station buttons and mission
                      actions remain fully playable.
                    </p>
                  </div>
                </div>
              ) : (
                <RendererBoundary onError={onRendererError}>
                  <Suspense fallback={<RendererLoading />}>
                    <WorldDiorama
                      worldId={worldId}
                      definition={definition}
                      state={state}
                      connections={connections}
                      rotateMode={rotateMode}
                      viewCommand={viewCommand}
                      onSelectStation={(stationId) => dispatch({ type: "select", stationId })}
                      onUnavailable={onRendererError}
                    />
                  </Suspense>
                </RendererBoundary>
              )}
              {!rendererFailed && <p className="world-scene-note">
                {rotateMode ? "Drag to orbit. Select a station to inspect it." : "Select a station to inspect it. Use Map controls to rotate or zoom."}
              </p>}
            </div>
          </section>

          <aside className="world-sidebar" aria-label="World mission controls">
            <section className="world-mission" aria-labelledby="world-mission-title">
              <div className="world-mission-topline">
                <h2>What the model says</h2>
                <span className="world-status-chip" data-complete={view.missionComplete}>
                  {view.missionComplete ? "Mission solved" : "Practice"}
                </span>
              </div>
              <p aria-live="polite">{view.readout}</p>
              <div className="world-progress" role="progressbar" aria-label="Mission progress" aria-valuenow={progressPercent}>
                <div className="world-progress-copy">
                  <span>{worldId === "network" ? "Least-cost route" : "Mission progress"}</span>
                  <span>{view.progress} / {view.total}</span>
                </div>
                <div className="world-progress-track" aria-hidden="true">
                  <div className="world-progress-fill" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>
              {state.feedback !== view.challenge && (
                <div className="world-feedback" data-positive={view.missionComplete} aria-live="polite">
                  {state.feedback}
                </div>
              )}
              <ul className="world-action-list" aria-label="Mission actions">
                {contextualTravelAction && (
                  <li className="world-contextual-action" key={`context-${contextualTravelAction.id}`}>
                    <button
                      className="world-action-button world-action-button-contextual"
                      type="button"
                      onClick={() => dispatch(actionFromView(contextualTravelAction.id))}
                    >
                      <span className="world-action-label">{contextualTravelAction.label}</span>
                      <span className="world-action-detail">Open bridge from current location</span>
                    </button>
                  </li>
                )}
                {missionActions.filter((action) => action.id !== "next").map((action) => (
                  <li key={action.id}>
                    <button
                      className="world-action-button"
                      type="button"
                      data-utility={action.id === "hint" || action.id === "reset"}
                      disabled={action.disabled}
                      onClick={() => dispatch(actionFromView(action.id))}
                    >
                      <span className="world-action-label">{action.label}</span>
                      {action.id === "hint" && (
                        <span className="world-action-detail">A hint will guide your next move.</span>
                      )}
                      {action.id === "reset" && (
                        <span className="world-action-detail">Start this mission again.</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </section>


            {view.missionComplete && (
              <section className="world-completion" aria-labelledby="world-completion-title">
                <div className="world-completion-topline">
                  <h3 id="world-completion-title">
                    {state.complete ? "Practice complete" : "Mission complete"}
                  </h3>
                  <span className="world-status-chip" data-complete="true">Done</span>
                </div>
                <strong>{independent ? "Independent route recorded" : "Route recorded with support"}</strong>
                <p>{view.takeaway}</p>
                <div className="world-completion-actions">
                  {state.complete ? (
                    <button className="world-primary-button" type="button" onClick={onBack}>
                      Return to worlds
                    </button>
                  ) : (
                    <button className="world-primary-button" type="button" onClick={() => dispatch({ type: "next" })}>
                      Next mission
                    </button>
                  )}
                </div>
              </section>
            )}
          </aside>
        </div>
            <details className="world-reference" open>
              <summary>
                <span>Reference stations</span>
                <span className="world-summary-hint">Inspect and choose a destination</span><ChevronDown size={20} aria-hidden="true" />
              </summary>
              <div className="world-reference-content">
              <section className="world-inspection" aria-labelledby="world-inspection-title">
                <div className="world-inspection-topline">
                  <h3 id="world-inspection-title">Station inspection</h3>
                  {selectedStation && <span className="world-status-chip">Selected</span>}
                </div>
                {selectedStation ? (
                  <>
                    <strong>{selectedStation.label}</strong>
                    <p>{selectedStation.description}</p>
                    <p className="world-current-place">
                      <strong>Current {worldId === "watershed" ? "water" : "location"}:</strong>{" "}
                      {currentStation?.label ?? "—"}
                    </p>
                    {contextualTravelAction && (
                      <p className="world-connection-callout">
                        Open bridge · {connections.find((edge) => edge.from === currentStationId && edge.to === state.selected || edge.to === currentStationId && edge.from === state.selected)?.cost ?? "—"}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="world-inspection-empty">Choose a station to inspect its role.</p>
                )}
              </section>

              <section className="world-stations" aria-labelledby="world-stations-title">
                <h3 id="world-stations-title">Stations</h3>
                <ul className="world-station-list">
                  {definition.stations.map((station, index) => (
                    <li key={station.id}>
                      <button
                        className="world-station-button"
                        type="button"
                        aria-current={state.selected === station.id}
                        onClick={() => dispatch({ type: "select", stationId: station.id })}
                      >
                        <span className="world-station-index">{index + 1}</span>
                        <span className="world-station-label">{station.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="world-stations" aria-labelledby="world-connections-title">
                <h3 id="world-connections-title">
                  {worldId === "network" ? "Bridges & costs" : "Water pathways"}
                </h3>
                <p className="world-inspection-empty">
                  Current route: {routeLabels.join(" → ")}
                </p>
                <ul className="world-connection-list" aria-label="All current connections">
                  {connections.map((connection) => {
                    const from = definition.stations.find((station) => station.id === connection.from)?.label ?? connection.from;
                    const to = definition.stations.find((station) => station.id === connection.to)?.label ?? connection.to;
                    return (
                      <li key={`${connection.from}-${connection.to}`} data-blocked={connection.blocked}>
                        <strong>{from} {worldId === "network" ? "↔" : "→"} {to}</strong>
                        <span>
                          {connection.blocked
                            ? "Closed"
                            : worldId === "network"
                              ? `Cost ${connection.cost}`
                              : "Water pathway"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
              </div>
            </details>

      </div>
    </section>
  );
}
