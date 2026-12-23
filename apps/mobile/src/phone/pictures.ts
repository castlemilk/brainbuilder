/** Written by hand from the design system's folders. A test keeps it complete. */
import type { PictureId } from "@brainbuilder/courseware/kit";
import type { CasingId, PartId } from "@brainbuilder/design-system";
import type { ImageSourcePropType } from "react-native";

export const coursePictures: Record<PictureId, ImageSourcePropType> = {
  "apprentice-asleep": require("../../../../packages/design-system/assets/course/apprentice-asleep.webp"),
  "apprentice-looking": require("../../../../packages/design-system/assets/course/apprentice-looking.webp"),
  "apprentice-reading": require("../../../../packages/design-system/assets/course/apprentice-reading.webp"),
  "ball-game": require("../../../../packages/design-system/assets/course/ball-game.webp"),
  "blue-cushion": require("../../../../packages/design-system/assets/course/blue-cushion.webp"),
  "bus-window": require("../../../../packages/design-system/assets/course/bus-window.webp"),
  "card-drawer": require("../../../../packages/design-system/assets/course/card-drawer.webp"),
  "cat-book": require("../../../../packages/design-system/assets/course/cat-book.webp"),
  "coat-rail": require("../../../../packages/design-system/assets/course/coat-rail.webp"),
  "cold-glass": require("../../../../packages/design-system/assets/course/cold-glass.webp"),
  "counter-bag": require("../../../../packages/design-system/assets/course/counter-bag.webp"),
  "drill-rig": require("../../../../packages/design-system/assets/course/drill-rig.webp"),
  "earth-cutaway": require("../../../../packages/design-system/assets/course/earth-cutaway.webp"),
  "fallen-tower": require("../../../../packages/design-system/assets/course/fallen-tower.webp"),
  "fault-blocks": require("../../../../packages/design-system/assets/course/fault-blocks.webp"),
  "first-broken": require("../../../../packages/design-system/assets/course/first-broken.webp"),
  "food-chain": require("../../../../packages/design-system/assets/course/food-chain.webp"),
  hillside: require("../../../../packages/design-system/assets/course/hillside.webp"),
  "island-belt": require("../../../../packages/design-system/assets/course/island-belt.webp"),
  markers: require("../../../../packages/design-system/assets/course/markers.webp"),
  "notes-and-phone": require("../../../../packages/design-system/assets/course/notes-and-phone.webp"),
  "old-letter": require("../../../../packages/design-system/assets/course/old-letter.webp"),
  "pebble-tank": require("../../../../packages/design-system/assets/course/pebble-tank.webp"),
  plates: require("../../../../packages/design-system/assets/course/plates.webp"),
  "puzzle-globe": require("../../../../packages/design-system/assets/course/puzzle-globe.webp"),
  "quake-drum": require("../../../../packages/design-system/assets/course/quake-drum.webp"),
  "rain-cloud": require("../../../../packages/design-system/assets/course/rain-cloud.webp"),
  "slow-putty": require("../../../../packages/design-system/assets/course/slow-putty.webp"),
  "sorted-cards": require("../../../../packages/design-system/assets/course/sorted-cards.webp"),
  station: require("../../../../packages/design-system/assets/course/station.webp"),
  street: require("../../../../packages/design-system/assets/course/street.webp"),
  "sweet-jar": require("../../../../packages/design-system/assets/course/sweet-jar.webp"),
  "ten-beads": require("../../../../packages/design-system/assets/course/ten-beads.webp"),
  "three-blues": require("../../../../packages/design-system/assets/course/three-blues.webp"),
  tray: require("../../../../packages/design-system/assets/course/tray.webp"),
  volcano: require("../../../../packages/design-system/assets/course/volcano.webp"),
};

export const partPictures: Record<PartId, ImageSourcePropType> = {
  columns: require("../../../../packages/design-system/assets/parts/columns.webp"),
  dial: require("../../../../packages/design-system/assets/parts/dial.webp"),
  drawers: require("../../../../packages/design-system/assets/parts/drawers.webp"),
  gears: require("../../../../packages/design-system/assets/parts/gears.webp"),
  loop: require("../../../../packages/design-system/assets/parts/loop.webp"),
  network: require("../../../../packages/design-system/assets/parts/network.webp"),
  queue: require("../../../../packages/design-system/assets/parts/queue.webp"),
  scale: require("../../../../packages/design-system/assets/parts/scale.webp"),
  stack: require("../../../../packages/design-system/assets/parts/stack.webp"),
  switch: require("../../../../packages/design-system/assets/parts/switch.webp"),
  table: require("../../../../packages/design-system/assets/parts/table.webp"),
  tree: require("../../../../packages/design-system/assets/parts/tree.webp"),
};

export const apprentices: Record<"resting" | "curious", Record<CasingId, ImageSourcePropType>> = {
  resting: {
    chalk: require("../../assets/apprentice/resting-chalk.webp"),
    butter: require("../../assets/apprentice/resting-butter.webp"),
    mint: require("../../assets/apprentice/resting-mint.webp"),
    sky: require("../../assets/apprentice/resting-sky.webp"),
    rose: require("../../assets/apprentice/resting-rose.webp"),
    night: require("../../assets/apprentice/resting-night.webp"),
  },
  curious: {
    chalk: require("../../assets/apprentice/curious-chalk.webp"),
    butter: require("../../assets/apprentice/curious-butter.webp"),
    mint: require("../../assets/apprentice/curious-mint.webp"),
    sky: require("../../assets/apprentice/curious-sky.webp"),
    rose: require("../../assets/apprentice/curious-rose.webp"),
    night: require("../../assets/apprentice/curious-night.webp"),
  },
};

export const icons = {
  bench: { line: require("../../assets/icons/bench.webp"), lamp: require("../../assets/icons/bench-lamp.webp") },
  feed: { line: require("../../assets/icons/feed.webp"), lamp: require("../../assets/icons/feed-lamp.webp") },
  shelf: { line: require("../../assets/icons/shelf.webp"), lamp: require("../../assets/icons/shelf-lamp.webp") },
  explore: { line: require("../../assets/icons/explore.webp"), lamp: require("../../assets/icons/explore-lamp.webp") },
  you: { line: require("../../assets/icons/you.webp"), lamp: require("../../assets/icons/you-lamp.webp") },
  settings: { line: require("../../assets/icons/settings.webp"), lamp: require("../../assets/icons/settings-lamp.webp") },
  next: { line: require("../../assets/icons/next.webp"), lamp: require("../../assets/icons/next-lamp.webp") },
  again: { line: require("../../assets/icons/again.webp"), lamp: require("../../assets/icons/again-lamp.webp") },
  tick: { line: require("../../assets/icons/tick.webp") },
  close: { line: require("../../assets/icons/close.webp") },
} satisfies Record<string, { line: ImageSourcePropType; lamp?: ImageSourcePropType }>;
export type IconId = keyof typeof icons;
