import type { LearningArtworkKey } from "./artwork";

/** The two authored spatial worlds. Presentation code must not invent a third rule set. */
export type WorldId = "watershed" | "network";

export type WorldStation = {
  id: string;
  label: string;
  description: string;
  position: [number, number, number];
};

export type WorldDefinition = {
  id: WorldId;
  title: string;
  subject: string;
  summary: string;
  objective: string;
  artwork: LearningArtworkKey;
  stations: WorldStation[];
};

export const explorationWorlds: readonly WorldDefinition[] = [
  {
    id: "watershed",
    title: "A watershed in motion",
    subject: "Earth science",
    summary:
      "Follow water between surface, atmosphere, soil, and groundwater storage.",
    objective:
      "Choose a process that fits the water's current place, then compare a surface route with an infiltration route.",
    artwork: "science-world",
    stations: [
      {
        id: "pond",
        label: "Pond",
        description:
          "A surface-water pool. Heat can move some liquid water into the atmosphere, and runoff can return water here.",
        position: [-4, 0, 2],
      },
      {
        id: "air",
        label: "Air",
        description:
          "The atmosphere stores water vapor. Cooling vapor allows tiny liquid droplets to form.",
        position: [-2, 2, -1],
      },
      {
        id: "cloud",
        label: "Cloud",
        description:
          "A visible collection of droplets or ice crystals in the atmosphere. Droplets can grow and fall as precipitation.",
        position: [0, 3, -3],
      },
      {
        id: "hillside",
        label: "Hillside",
        description:
          "A sloping land surface where rain can run downhill or infiltrate into the ground.",
        position: [2, 1, -1],
      },
      {
        id: "soil",
        label: "Soil",
        description:
          "The unsaturated ground layer. Infiltrated water can continue downward when conditions allow.",
        position: [2, 0, 2],
      },
      {
        id: "aquifer",
        label: "Groundwater storage",
        description:
          "A subsurface storage pool. Groundwater can remain stored for a while before it discharges elsewhere.",
        position: [4, 0, 3],
      },
    ],
  },
  {
    id: "network",
    title: "The weighted island network",
    subject: "Algorithms",
    summary:
      "Build a route across weighted bridges while a closure changes the cheapest path.",
    objective:
      "Travel only across open bridges and compare total cost, because the fewest hops are not always the least expensive route.",
    artwork: "software-logic",
    stations: [
      {
        id: "harbor",
        label: "Harbor",
        description: "The starting place for both route missions.",
        position: [-5, 0, 2],
      },
      {
        id: "market",
        label: "Market",
        description: "A busy crossing with a short bridge from the harbor.",
        position: [-2, 1, 3],
      },
      {
        id: "wetland",
        label: "Wetland",
        description: "A quieter crossing that leads toward the ridge.",
        position: [-2, 0, -2],
      },
      {
        id: "ridge",
        label: "Ridge",
        description: "A high route with a very short bridge to the observatory.",
        position: [0, 2, -1],
      },
      {
        id: "pine-pass",
        label: "Pine pass",
        description: "A dependable detour that matters when another bridge closes.",
        position: [2, 1, 2],
      },
      {
        id: "observatory",
        label: "Observatory",
        description: "The destination. A route is judged by its exact total cost here.",
        position: [5, 3, -1],
      },
    ],
  },
];

export type WorldState = {
  worldId: WorldId;
  /** Zero-based authored mission. Both worlds have two missions. */
  mission: number;
  /** The learner's current inspection selection; selection is not progress. */
  selected: string;
  /** Accepted station path. A route starts with the mission's starting station. */
  route: string[];
  /** Watershed process count, or network edge count for the current mission. */
  waterStage: number;
  moves: number;
  mistakes: number;
  helped: boolean;
  /** True only after the final mission is solved. */
  complete: boolean;
  feedback: string;
};

export type WorldAction =
  | { type: "select"; stationId: string }
  | { type: "perform"; actionId: string }
  | { type: "hint" | "reset" | "next" };

export type WorldViewAction = {
  id: string;
  label: string;
  disabled?: boolean;
};

export type WorldView = {
  challenge: string;
  readout: string;
  actions: WorldViewAction[];
  progress: number;
  total: number;
  takeaway: string;
  missionComplete: boolean;
};

export type WorldConnection = {
  from: string;
  to: string;
  cost: number;
  blocked: boolean;
};

type WaterStep = {
  actionId: string;
  label: string;
  from: string;
  to: string;
  explanation: string;
};

type WaterMission = {
  start: string;
  steps: WaterStep[];
  challenge: string;
  takeaway: string;
};

const waterMissions: readonly WaterMission[] = [
  {
    start: "pond",
    challenge:
      "Mission 1: Trace one surface route from liquid water through the atmosphere and back downhill.",
    takeaway:
      "One possible route is evaporation, condensation, precipitation, and surface runoff. A water cycle has many connected pathways and storage pools.",
    steps: [
      {
        actionId: "evaporate",
        label: "Evaporate surface water",
        from: "pond",
        to: "air",
        explanation:
          "Heat gives some liquid water enough energy to become water vapor and enter the air.",
      },
      {
        actionId: "condense",
        label: "Condense vapor into droplets",
        from: "air",
        to: "cloud",
        explanation:
          "Cooling water vapor lets it condense into tiny liquid droplets that can gather in a cloud.",
      },
      {
        actionId: "precipitate",
        label: "Precipitate onto the hillside",
        from: "cloud",
        to: "hillside",
        explanation:
          "Cloud droplets or ice can grow and fall as precipitation onto the land surface.",
      },
      {
        actionId: "runoff",
        label: "Run downhill to the pond",
        from: "hillside",
        to: "pond",
        explanation:
          "Surface runoff follows gravity downhill and returns some precipitation to surface water.",
      },
    ],
  },
  {
    start: "cloud",
    challenge:
      "Mission 2: Follow a branch where precipitation infiltrates the ground and enters storage.",
    takeaway:
      "Precipitation can infiltrate soil and, under suitable conditions, recharge groundwater. Storage and movement are connected but are not one compulsory route for every drop.",
    steps: [
      {
        actionId: "precipitate",
        label: "Precipitate onto the hillside",
        from: "cloud",
        to: "hillside",
        explanation:
          "Precipitation delivers water to the land. The next path depends on soil, slope, vegetation, and surface conditions.",
      },
      {
        actionId: "infiltrate",
        label: "Infiltrate into the soil",
        from: "hillside",
        to: "soil",
        explanation:
          "Infiltration is water entering the ground surface instead of immediately flowing over it as runoff.",
      },
      {
        actionId: "store",
        label: "Store in groundwater",
        from: "soil",
        to: "aquifer",
        explanation:
          "Some infiltrated water can percolate down and recharge groundwater storage; other water may remain in soil or move elsewhere.",
      },
    ],
  },
];

type NetworkMission = {
  start: string;
  goal: string;
  challenge: string;
  takeaway: string;
  closedEdge?: readonly [string, string];
};

const networkMissions: readonly NetworkMission[] = [
  {
    start: "harbor",
    goal: "observatory",
    challenge:
      "Mission 1: Reach the observatory. Count bridge costs, not just the number of hops.",
    takeaway:
      "The least-cost route can use more bridges than a direct-looking route. Compare the sum of every edge weight before settling on a path.",
  },
  {
    start: "harbor",
    goal: "observatory",
    challenge:
      "Mission 2: Reach the observatory after the ridge–observatory bridge closes.",
    takeaway:
      "A shortest-path result depends on the legal edges that are available. When one bridge closes, recompute the cheapest route from the remaining weights.",
    closedEdge: ["ridge", "observatory"],
  },
];

/** Directed process connections. Costs are display weights, not a scientific quantity. */
const watershedConnections: readonly WorldConnection[] = [
  { from: "pond", to: "air", cost: 1, blocked: false },
  { from: "air", to: "cloud", cost: 1, blocked: false },
  { from: "cloud", to: "hillside", cost: 1, blocked: false },
  { from: "hillside", to: "pond", cost: 1, blocked: false },
  { from: "hillside", to: "soil", cost: 1, blocked: false },
  { from: "soil", to: "aquifer", cost: 1, blocked: false },
];

/** Undirected positive-weight bridges. The first mission intentionally has a 3-hop cheaper route. */
const networkConnections: readonly WorldConnection[] = [
  { from: "harbor", to: "market", cost: 2, blocked: false },
  { from: "market", to: "observatory", cost: 8, blocked: false },
  { from: "harbor", to: "wetland", cost: 4, blocked: false },
  { from: "wetland", to: "ridge", cost: 1, blocked: false },
  { from: "ridge", to: "observatory", cost: 2, blocked: false },
  { from: "market", to: "ridge", cost: 6, blocked: false },
  { from: "harbor", to: "pine-pass", cost: 7, blocked: false },
  { from: "pine-pass", to: "observatory", cost: 2, blocked: false },
];

const allProcessActions: readonly WorldViewAction[] = [
  { id: "evaporate", label: "Evaporate surface water" },
  { id: "condense", label: "Condense vapor into droplets" },
  { id: "precipitate", label: "Let precipitation fall" },
  { id: "runoff", label: "Send water over the land as runoff" },
  { id: "infiltrate", label: "Infiltrate water into the soil" },
  { id: "store", label: "Store water in groundwater" },
];

function stationsFor(id: WorldId) {
  return getWorldDefinition(id)?.stations ?? [];
}

function hasStation(worldId: WorldId, stationId: string) {
  return stationsFor(worldId).some((station) => station.id === stationId);
}

function stationLabel(worldId: WorldId, stationId: string) {
  return (
    stationsFor(worldId).find((station) => station.id === stationId)?.label ??
    stationId
  );
}

function waterMission(state: WorldState) {
  return waterMissions[state.mission] ?? waterMissions[waterMissions.length - 1];
}

function networkMission(state: WorldState) {
  return (
    networkMissions[state.mission] ?? networkMissions[networkMissions.length - 1]
  );
}

function isClosed(connection: WorldConnection, mission: NetworkMission) {
  const closed = mission.closedEdge;
  return Boolean(
    closed &&
      ((connection.from === closed[0] && connection.to === closed[1]) ||
        (connection.from === closed[1] && connection.to === closed[0])),
  );
}

function connectionsFor(state: WorldState): WorldConnection[] {
  if (state.worldId === "watershed")
    return watershedConnections.map((connection) => ({ ...connection }));
  const mission = networkMission(state);
  return networkConnections.map((connection) => ({
    ...connection,
    blocked: isClosed(connection, mission),
  }));
}

function neighbours(state: WorldState, stationId: string) {
  return connectionsFor(state)
    .filter(
      (connection) =>
        !connection.blocked &&
        (connection.from === stationId || connection.to === stationId),
    )
    .map((connection) => ({
      stationId:
        connection.from === stationId ? connection.to : connection.from,
      cost: connection.cost,
    }));
}

function networkPathCost(state: WorldState, route = state.route) {
  let cost = 0;
  for (let index = 1; index < route.length; index += 1) {
    const previous = route[index - 1];
    const current = route[index];
    const connection = connectionsFor(state).find(
      (edge) =>
        !edge.blocked &&
        ((edge.from === previous && edge.to === current) ||
          (edge.from === current && edge.to === previous)),
    );
    if (!connection) return Number.POSITIVE_INFINITY;
    cost += connection.cost;
  }
  return cost;
}

type PathResult = { route: string[]; cost: number };

/** Small deterministic Dijkstra implementation used by the world rules and view. */
function shortestNetworkPath(state: WorldState): PathResult {
  const mission = networkMission(state);
  const stationIds = stationsFor("network").map((station) => station.id);
  const distance = new Map<string, number>(
    stationIds.map((stationId) => [stationId, Number.POSITIVE_INFINITY]),
  );
  const previous = new Map<string, string>();
  const unvisited = new Set(stationIds);
  distance.set(mission.start, 0);

  while (unvisited.size) {
    let current: string | undefined;
    let currentDistance = Number.POSITIVE_INFINITY;
    for (const candidate of unvisited) {
      const candidateDistance = distance.get(candidate) ?? Number.POSITIVE_INFINITY;
      if (
        candidateDistance < currentDistance ||
        (candidateDistance === currentDistance &&
          current !== undefined &&
          candidate < current)
      ) {
        current = candidate;
        currentDistance = candidateDistance;
      }
    }
    if (!current || currentDistance === Number.POSITIVE_INFINITY) break;
    unvisited.delete(current);
    if (current === mission.goal) break;
    for (const neighbour of neighbours(state, current)) {
      if (!unvisited.has(neighbour.stationId)) continue;
      const nextDistance = currentDistance + neighbour.cost;
      const previousDistance = distance.get(neighbour.stationId) ?? Number.POSITIVE_INFINITY;
      if (
        nextDistance < previousDistance ||
        (nextDistance === previousDistance &&
          (previous.get(neighbour.stationId) ?? "") > current)
      ) {
        distance.set(neighbour.stationId, nextDistance);
        previous.set(neighbour.stationId, current);
      }
    }
  }

  const route: string[] = [];
  let cursor: string | undefined = mission.goal;
  if ((distance.get(mission.goal) ?? Number.POSITIVE_INFINITY) < Number.POSITIVE_INFINITY) {
    while (cursor) {
      route.unshift(cursor);
      if (cursor === mission.start) break;
      cursor = previous.get(cursor);
    }
  }
  return {
    route: route[0] === mission.start ? route : [],
    cost: distance.get(mission.goal) ?? Number.POSITIVE_INFINITY,
  };
}

function waterMissionComplete(state: WorldState) {
  return state.waterStage >= waterMission(state).steps.length;
}

function networkMissionComplete(state: WorldState) {
  const mission = networkMission(state);
  const shortest = shortestNetworkPath(state);
  return (
    state.route[state.route.length - 1] === mission.goal &&
    networkPathCost(state) === shortest.cost
  );
}

function missionComplete(state: WorldState) {
  return state.worldId === "watershed"
    ? waterMissionComplete(state)
    : networkMissionComplete(state);
}

function baseState(worldId: WorldId, mission = 0): WorldState {
  if (worldId === "watershed") {
    const definition = waterMissions[mission] ?? waterMissions[0];
    return {
      worldId,
      mission,
      selected: definition.start,
      route: [definition.start],
      waterStage: 0,
      moves: 0,
      mistakes: 0,
      helped: false,
      complete: false,
      feedback: definition.challenge,
    };
  }
  const definition = networkMissions[mission] ?? networkMissions[0];
  return {
    worldId,
    mission,
    selected: definition.start,
    route: [definition.start],
    waterStage: 0,
    moves: 0,
    mistakes: 0,
    helped: false,
    complete: false,
    feedback: definition.challenge,
  };
}

export function getWorldDefinition(id: string): WorldDefinition | undefined {
  return explorationWorlds.find((world) => world.id === id);
}

export function createWorld(id: WorldId): WorldState {
  if (!getWorldDefinition(id)) throw new Error(`Unknown exploration world: ${id}`);
  return baseState(id);
}

function withMistake(state: WorldState, feedback: string): WorldState {
  return {
    ...state,
    moves: state.moves + 1,
    mistakes: state.mistakes + 1,
    feedback,
  };
}

function withMove(state: WorldState, feedback: string): WorldState {
  return { ...state, moves: state.moves + 1, feedback };
}

function waterHint(state: WorldState) {
  const mission = waterMission(state);
  const step = mission.steps[state.waterStage];
  if (!step) return mission.takeaway;
  return `Hint: start at ${stationLabel(state.worldId, step.from)}. ${step.explanation}`;
}

function networkHint(state: WorldState) {
  const shortest = shortestNetworkPath(state);
  const current = state.route[state.route.length - 1];
  const nextIndex = shortest.route.indexOf(current);
  const next = nextIndex >= 0 ? shortest.route[nextIndex + 1] : undefined;
  if (next)
    return `Hint: from ${stationLabel("network", current)}, try ${stationLabel("network", next)}. The least-cost route totals ${shortest.cost}.`;
  return `Hint: undo to a place on the least-cost route, then compare open bridge costs. The target route totals ${shortest.cost}.`;
}

function resetState(state: WorldState): WorldState {
  const reset = baseState(state.worldId, state.mission);
  return {
    ...reset,
    moves: state.moves,
    mistakes: state.mistakes,
    helped: state.helped,
  };
}

function nextMission(state: WorldState): WorldState {
  const next = baseState(state.worldId, state.mission + 1);
  return {
    ...next,
    moves: state.moves,
    mistakes: state.mistakes,
    helped: state.helped,
    feedback:
      state.worldId === "watershed"
        ? waterMissions[state.mission + 1].challenge
        : networkMissions[state.mission + 1].challenge,
  };
}

function actOnWatershed(state: WorldState, action: WorldAction): WorldState {
  const mission = waterMission(state);
  if (action.type === "perform") {
    const step = mission.steps[state.waterStage];
    const knownProcess = allProcessActions.some(({ id }) => id === action.actionId);
    if (!knownProcess) return state;
    if (!step) return state;
    if (action.actionId !== step.actionId) {
      if (
        step.from === "hillside" &&
        ((state.mission === 0 && action.actionId === "infiltrate") ||
          (state.mission === 1 && action.actionId === "runoff"))
      ) {
        const branch = state.mission === 0 ? "surface runoff" : "infiltration into storage";
        return withMistake(
          state,
          `${action.actionId === "infiltrate" ? "Infiltration" : "Runoff"} is a valid watershed pathway, but this mission asks you to follow the ${branch} branch. ${step.explanation}`,
        );
      }
      return withMistake(
        state,
        `${stationLabel(state.worldId, step.from)} is ready for a different process. ${step.explanation}`,
      );
    }
    const waterStage = state.waterStage + 1;
    const complete = state.mission === waterMissions.length - 1 && waterStage >= mission.steps.length;
    const nextState: WorldState = {
      ...state,
      selected: step.to,
      route: [...state.route, step.to],
      waterStage,
      complete,
      moves: state.moves + 1,
      feedback: step.explanation,
    };
    if (waterStage >= mission.steps.length) {
      nextState.feedback = complete
        ? "Mission 2 complete. You connected infiltration with groundwater storage while keeping the watershed branches distinct."
        : "Mission 1 complete. Now compare this surface route with a branch that enters ground storage.";
    }
    return nextState;
  }
  return state;
}

function parseTravelAction(actionId: string) {
  if (actionId.startsWith("travel:")) return actionId.slice("travel:".length);
  if (actionId.startsWith("travel-")) return actionId.slice("travel-".length);
  return undefined;
}

function actOnNetwork(state: WorldState, action: WorldAction): WorldState {
  const mission = networkMission(state);
  if (action.type !== "perform") return state;
  const current = state.route[state.route.length - 1];
  if (action.actionId === "undo-route" || action.actionId === "undo") {
    if (state.route.length <= 1) return state;
    const route = state.route.slice(0, -1);
    const selected = route[route.length - 1];
    return {
      ...withMove(state, `Back at ${stationLabel("network", selected)}. Compare the open bridge costs again.`),
      route,
      selected,
      waterStage: Math.max(0, route.length - 1),
    };
  }
  if (action.actionId === "check-route" || action.actionId === "check") {
    if (current !== mission.goal) {
      return {
        ...state,
        feedback: `The route is at ${stationLabel("network", current)}. Keep travelling until you reach ${stationLabel("network", mission.goal)}.`,
      };
    }
    const shortest = shortestNetworkPath(state);
    const cost = networkPathCost(state);
    if (cost === shortest.cost) return state;
    return {
      ...state,
      feedback: `That route is legal and costs ${cost}, but the cheapest open route costs ${shortest.cost}. Undo a bridge and try a lower total cost.`,
    };
  }
  const destination = parseTravelAction(action.actionId);
  if (!destination || !hasStation("network", destination)) return state;
  const connection = connectionsFor(state).find(
    (edge) =>
      (edge.from === current && edge.to === destination) ||
      (edge.from === destination && edge.to === current),
  );
  if (!connection || connection.blocked) {
    const blocked = connection?.blocked ? " That bridge is closed in this mission." : " There is no direct bridge between those places.";
    return withMistake(
      state,
      `Travel from ${stationLabel("network", current)} to ${stationLabel("network", destination)} is not legal.${blocked}`,
    );
  }
  const route = [...state.route, destination];
  const moved: WorldState = {
    ...withMove(
      state,
      `Reached ${stationLabel("network", destination)}. This route costs ${networkPathCost(state, route)} so far.`,
    ),
    route,
    selected: destination,
    waterStage: route.length - 1,
  };
  if (destination !== mission.goal) return moved;
  const shortest = shortestNetworkPath(moved);
  const cost = networkPathCost(moved);
  if (cost === shortest.cost) {
    moved.feedback =
      state.mission === networkMissions.length - 1
        ? `Mission 2 complete. You reached the observatory with the least open-route cost of ${shortest.cost}.`
        : `Mission 1 complete. Your route costs ${cost}, the least possible cost for the open bridges.`;
    if (state.mission === networkMissions.length - 1) moved.complete = true;
  } else {
    moved.mistakes += 1;
    moved.feedback = `That route is legal and reaches the observatory, but it costs ${cost}. The least-cost open route is ${shortest.cost}; undo a bridge to compare alternatives.`;
  }
  return moved;
}

export function actOnWorld(state: WorldState, action: WorldAction): WorldState {
  if (action.type === "select") {
    // Exploration selection stays useful after completion, but it never advances progress.
    if (!hasStation(state.worldId, action.stationId) || state.selected === action.stationId)
      return state;
    return { ...state, selected: action.stationId };
  }
  if (state.complete) return state;
  if (action.type === "next") {
    if (!missionComplete(state) || state.mission >= 1) return state;
    return nextMission(state);
  }
  // A solved mission waits for the explicit next action. Inspection can still change selection.
  if (missionComplete(state)) return state;
  if (action.type === "hint") {
    return {
      ...state,
      helped: true,
      feedback: state.worldId === "watershed" ? waterHint(state) : networkHint(state),
    };
  }
  if (action.type === "reset") return resetState(state);
  return state.worldId === "watershed"
    ? actOnWatershed(state, action)
    : actOnNetwork(state, action);
}

export function worldConnections(state: WorldState): WorldConnection[] {
  return connectionsFor(state);
}

export function worldUnassisted(state: WorldState) {
  return state.complete && !state.helped && state.mistakes === 0;
}

function networkActionViews(state: WorldState): WorldViewAction[] {
  const current = state.route[state.route.length - 1];
  const mission = networkMission(state);
  const actions: WorldViewAction[] = [];
  if (!networkMissionComplete(state)) {
    for (const neighbour of neighbours(state, current)) {
      actions.push({
        id: `travel-${neighbour.stationId}`,
        label: `Travel to ${stationLabel("network", neighbour.stationId)} · ${neighbour.cost}`,
      });
    }
    if (state.route.length > 1)
      actions.push({ id: "undo-route", label: "Undo last bridge" });
    if (current === mission.goal)
      actions.push({ id: "check-route", label: "Check this route" });
  }
  return actions;
}

export function worldView(state: WorldState): WorldView {
  const definition = getWorldDefinition(state.worldId);
  if (!definition) {
    return {
      challenge: "Unknown exploration world",
      readout: state.feedback,
      actions: [],
      progress: 0,
      total: 0,
      takeaway: "",
      missionComplete: false,
    };
  }
  const currentMissionComplete = missionComplete(state);
  const commonActions: WorldViewAction[] = [];
  if (!state.complete) {
    if (!currentMissionComplete) {
      commonActions.push({
        id: "hint",
        label: state.helped ? "Show the hint again" : "Show a hint",
      });
      commonActions.push({ id: "reset", label: "Reset this mission" });
    }
    if (currentMissionComplete && state.mission < 1)
      commonActions.push({ id: "next", label: "Next mission" });
  }
  if (state.worldId === "watershed") {
    const mission = waterMission(state);
    const step = mission.steps[state.waterStage];
    const actionViews = state.complete || currentMissionComplete
      ? []
      : [...allProcessActions];
    const selectedDescription = stationsFor(state.worldId).find(
      (station) => station.id === state.selected,
    )?.description;
    const currentWater = state.route[state.route.length - 1];
    const readout = step
      ? `Inspecting ${stationLabel(state.worldId, state.selected)}. ${selectedDescription ?? ""} Water is at ${stationLabel(state.worldId, currentWater)}. Choose the process that can move it to ${stationLabel(state.worldId, step.to)}.`
      : `Inspecting ${stationLabel(state.worldId, state.selected)}. ${selectedDescription ?? ""} Water is stored at ${stationLabel(state.worldId, currentWater)}.`;
    return {
      challenge: mission.challenge,
      readout,
      actions: [...actionViews, ...commonActions],
      progress: Math.min(state.waterStage, mission.steps.length),
      total: mission.steps.length,
      takeaway: mission.takeaway,
      missionComplete: currentMissionComplete,
    };
  }
  const mission = networkMission(state);
  const shortest = shortestNetworkPath(state);
  const current = state.route[state.route.length - 1];
  const cost = networkPathCost(state);
  const readout = `Selection: ${stationLabel("network", state.selected)}. Current location: ${stationLabel("network", current)}. Bridges travelled: ${Math.max(0, state.route.length - 1)}. Current route cost: ${Number.isFinite(cost) ? cost : "—"}. Cheapest legal route: ${Number.isFinite(shortest.cost) ? shortest.cost : "unreachable"}.`;
  return {
    challenge: mission.challenge,
    readout,
    actions: [...networkActionViews(state), ...commonActions],
    // A long legal detour is evidence of travel, not evidence of completion.
    // The readout carries hop count and exact cost; this progress pair answers
    // the mission question without turning cycles into a false 100%.
    progress: currentMissionComplete ? 1 : 0,
    total: 1,
    takeaway: mission.takeaway,
    missionComplete: currentMissionComplete,
  };
}
