import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"

/*
 * How nobody gets lost in a fight. Whoever fights has an edge of light: that of the hero
 * is warm, that of each foe is pale violet, and it turns red as it winds up.
 *
 * And the room holds back its light and color until it is won.
 *
 * In the usual way, "lit", the room goes down to dusk, and each foe is a lantern in it: the
 * light that it throws on the floor tells where it stands, and it flashes as it comes in.
 *
 * To compare: `/?debug&foes=a` has only the room, `b` only the edge, `both` is what there
 * was before the lanterns, and `off` is neither.
 */

const WAYS = ["off", "a", "b", "both", "lit"] as const
type Way = (typeof WAYS)[number]

const USUAL: Way = "lit"

/** The color of the edge that every foe has, and nothing else. */
const FOE_EDGE = "#f0b4ff"
/** And around the hero, and whatever stands in for it. */
export const HERO_EDGE = "#fff3cf"

/**
 * Inside of a book the ground is light, so there the same edges are dark: that of a foe
 * deep violet and that of the hero brown. And it is bare paper that lies behind them.
 */
const ON_PAPER = {
  foe: "#3a1466",
  hero: "#2c1a0c",
  hush: "#ffe9b8",
  comb: "#2546a8",
}
const IN_THE_DARK = {
  foe: FOE_EDGE,
  hero: HERO_EDGE,
  hush: "#0a0820",
  comb: "#e2f6ff",
}
let ground = IN_THE_DARK
export const standOnPaper = (isSo: boolean) => {
  ground = isSo ? ON_PAPER : IN_THE_DARK
}
export const edgesNow = () => ground

let way: Way = USUAL
/** For whoever has chosen to see danger more clearly, the room holds back further. */
let isStronger = false

/** Chooses a way by its name. Any other name is the usual one. */
export const chooseClearWay = (name: string | null) => {
  way = WAYS.find((one) => one === name) ?? USUAL
}
export const makeClearer = (isSo: boolean) => {
  isStronger = isSo
}
const has = (one: Way) => way === one || way === "both" || way === "lit"

/** Whether there is a fight to keep an eye on. Lords have halls that are lit for them. */
export const isFought = ({ rooms, at, castle }: Run): boolean =>
  !isWon(rooms[at]) && at !== castle.boss && at !== castle.lodger

/** How bright the edge of the hero is in a fight, from 0 to 1. */
export const edgeOfHero = () => (has("b") ? 1 : 0)
/** That of a foe turns red as it winds up, and is as bright as it gets then. */
export const edgeOfFoes = () => (has("b") ? 0.95 : 0)
/** And how bright the light is that it throws on the floor below it. */
export const poolOfFoes = () => (way === "lit" ? 1 : 0)
const DUSK = 1.4
const MORE = 1.3
/** How much of the light that fights throw on the walls is left in a fight. */
export const onWalls = () => (way === "lit" ? 0.5 : 1)
/** How far a room holds back while there is a fight in it. 1 is as usual. */
export const holdsBack = () =>
  (has("a") ? 1 : 0) *
  (way === "lit" ? DUSK : 1) *
  (isStronger ? (way === "lit" ? 1.15 : MORE) : 1)
/** What is left of the red, green and blue of a thing that only stands there then. */
const HELD = [0.5, 0.54, 0.66]
/** The tint of such a thing, for a room that holds back so far. */
export const heldTint = (part: number) =>
  HELD.reduce(
    (tint, left) => tint * 256 + Math.round(255 * (1 - (1 - left) * part)),
    0,
  )
/** What is left of the light of a foe that is out of breath: now it can be hit. */
export const tiredLight = () => (way === "off" ? 0.74 : 0.94)
/** How dark it is right behind a foe in a fight, and behind the hero. */
export const hushOfFoes = () => (way === "lit" ? 1 : 0.7)
export const hushOfHero = () => (way === "off" ? 0.42 : hushOfFoes())
