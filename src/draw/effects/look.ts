import type { Run } from "@/src/sim/state"
import { heroLooks } from "../heroes"
import { weaponLooks } from "../weapons"

/* What the effects of several kinds of event have in common. */

export const WHITE = "#ffffff"
export const GOLD = ["#ffd45a", "#fff2b8", "#ffb93a"]
export const PAPER = ["#fff8e4", "#ffe2a0", WHITE]
export const AIR = [WHITE, "#a9d8ff"]
export const SOUP = ["#ff8a2a", "#ffc27a", "#9be04a"]
export const STONE = ["#8f86c4", "#6a62a0", "#c99a35"]

export const DOWN = ["#fff6dc", "#fff0e6", WHITE]

export const INK_COLORS = ["#7a3ff0", "#9a6aff", "#5a2ac8"]

export const SHOT_COLORS = {
  alarm: ["#ffc860", "#fff4dc", "#ff7a3a"],
  sheep: ["#fffdf2", "#eee6ff", "#cfdcff"],
  ball: INK_COLORS,
  bell: GOLD,
  blot: INK_COLORS,
  broth: ["#ff9a3a", "#ffd88a", "#e8502c"],
  cloche: ["#dfe8ff", "#a8b8ec", WHITE],
  plate: ["#ffffff", "#8ab0ff", "#fff0d8"],
  pudding: ["#b06a3a", "#ffcf7a", "#f08a4a"],
  candle: ["#fff3dc", "#ffcf4a", "#ffb03a"],
  mothball: ["#e4dcff", "#b8a8f0", WHITE],
  button: ["#ffd45a", "#b79aff", WHITE],
  charm: ["#bfe8ff", "#ffffff", "#ffe08a"],
  fluff: ["#ffffff", "#cfeaff"],
  crown: ["#ffc43a", "#fff3a8", "#f0a028"],
  florin: ["#ffc43a", "#fff3a8", "#2a9aa8"],
  heirloom: ["#ffc43a", "#ffffff", "#a873e6"],
  hoot: ["#ffd45a", "#fff8e0"],
  seed: ["#ffffff", "#cfeaff", "#c88a4a"],
  chick: ["#ffe04a", "#ffffff", "#d8f0ff"],
  chip: ["#ffcf4a", "#e39a35"],
  clapper: ["#ff6a5a", "#ffcf4a"],
  down: DOWN,
  drop: ["#ff9ab0", "#f0708f", "#ffc85a"],
  ember: ["#ffa92e", "#fff2b0", "#ff8a2e"],
  firefly: ["#d9ff7a", "#f4ffd0"],
  flame: ["#ffd45a", "#8ff0d0", "#fff2b8"],
  groan: ["#5ad8d0", "#2fa8a8", "#aef8ea"],
  gust: ["#fff8e4", "#d8f0ff", "#ffe2a0"],
  honk: GOLD,
  horseshoe: GOLD,
  knell: GOLD,
  letter: ["#fff6e0", "#9ad4ff", "#ffffff"],
  note: GOLD,
  masonry: STONE,
  rubble: STONE,
  penny: GOLD,
  pillow: DOWN,
  pin: ["#f0c48a", "#d8a468", "#8a4a30"],
  pip: ["#c87e3a", "#ffdc90", "#5ab83e"],
  sprout: ["#ffffff", "#e8ff8a", "#5ab83e"],
  puddle: ["#ff9ab0", "#ff7a2e", "#ffd45a"],
  puff: ["#d8b8e0", "#a88ab8", "#f0dcf4"],
  quaver: ["#d8ecf6", "#7a9cf0", "#ffe08a"],
  tome: ["#fff2cc", "#3a5ad0", "#ffc84a"],
  tread: GOLD,
  squeal: ["#f4c8ff", "#c88af0", "#ffffff"],
  quill: ["#ffeec4", "#7ac8ff"],
  china: ["#f4f8ff", "#7aa8f0", WHITE],
  shard: ["#ffcf4a", "#e39a35", "#d9923a"],
  spark: ["#fff2b8", "#ffd45a", WHITE],
  star: ["#fff3b0", "#8fa2ff", "#ffffff"],
  skittle: ["#f6e2b4", "#fffbe6", "#4a9a5c"],
  boot: ["#ff6a34", "#ffc08a", "#8a3c70"],
  spoon: ["#dce8ff", "#ffffff", "#8a9ae0"],
  slipper: ["#fffaf0", "#ffc83c", "#d8d0f4"],
  slate: ["#8a9af0", "#c8d4ff", "#5a5ac0"],
  soup: SOUP,
  surf: ["#5ad8d0", "#c8fff4", "#3a8ac8"],
  wave: GOLD,
  ounce: GOLD,
  hoop: GOLD,
  plumb: ["#a89ce0", "#f0ecff", "#7a68c0"],
}

export const chance = (from: number, to: number) =>
  from + Math.random() * (to - from)
/** The light of what the hero holds now. */
export const bladeLightOf = ({ heir, weapon }: Run) =>
  (weapon ? weaponLooks[weapon] : heroLooks[heir.hero]).bladeLight
/** Which way something is thrown that goes to a side, and a little up. */
export const wayTo = (direction: number) =>
  direction > 0 ? -0.22 : Math.PI + 0.22

/** The screen is never shaken more than this. */
export const MOST_SHAKE = 34
