import type { PropName } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { heroLooks } from "../heroes"
import { weaponLooks } from "../weapons"

/* What the effects of several kinds of event have in common. */

export const WHITE = "#ffffff"
export const GOLD = ["#ffd45a", "#fff2b8", "#ffb93a"]
export const PAPER = ["#fff8e4", "#ffe2a0", WHITE]
export const AIR = [WHITE, "#a9d8ff"]
export const MINT = ["#aef8ea", "#5ad8d0", "#ffe08a"]
export const PRESENT = ["#c89aff", "#ffd95e", "#fff0b0"]
export const RAIN = ["#8ad8ff", "#d8f4ff", "#5ab8f0"]
export const HURT = ["#ff5a3c", "#ff9a7a", "#c8344a"]
export const SOUP = ["#ff8a2a", "#ffc27a", "#9be04a"]
export const CAKE = ["#ffd9a0", "#e8a860", "#fff0c4"]
export const STONE = ["#8f86c4", "#6a62a0", "#c99a35"]
export const PROP_COLORS: Readonly<Record<PropName, readonly string[]>> = {
  jar: ["#ff9a2e", "#ffb84a", "#a55c3a"],
  chest: ["#c9743a", "#ffd45a", "#8a4a2c"],
}

export const SHOT_COLORS = {
  bell: GOLD,
  blot: ["#7a3ff0", "#9a6aff", "#5a2ac8"],
  chip: ["#ffcf4a", "#e39a35"],
  firefly: ["#d9ff7a", "#f4ffd0"],
  groan: ["#5ad8d0", "#2fa8a8", "#aef8ea"],
  knell: GOLD,
  puddle: ["#ff9ab0", "#ff7a2e", "#ffd45a"],
  puff: ["#d8b8e0", "#a88ab8", "#f0dcf4"],
  quaver: ["#d8ecf6", "#7a9cf0", "#ffe08a"],
  squeal: ["#f4c8ff", "#c88af0", "#ffffff"],
  soup: SOUP,
  wave: GOLD,
}

export const QUARREL = ["#ffcf4a", "#b45cc0", "#b9d8ec"]

export const chance = (from: number, to: number) =>
  from + Math.random() * (to - from)
export const middleOf = ({ x, y, height }: Run["hero"]) => ({
  x,
  y: y - height / 2,
})
/** The light of what the hero holds now. */
export const bladeLightOf = ({ heir, weapon }: Run) =>
  (weapon ? weaponLooks[weapon] : heroLooks[heir.hero]).bladeLight
/** Which way something is thrown that goes to a side, and a little up. */
export const wayTo = (direction: number) =>
  direction > 0 ? -0.22 : Math.PI + 0.22

/** The screen is never shaken more than this. */
export const MOST_SHAKE = 34
