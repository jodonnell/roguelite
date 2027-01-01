import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"

/*
 * How nobody gets lost in a fight. Whoever fights has an edge of light: that of the hero
 * is warm, that of each foe is pale violet, and it turns red as it winds up.
 *
 * There is another way to compare it with, and the plain one: `/?debug&foes=a` has the
 * room hold back its color instead, `b` is the edge, and `off` is neither.
 */

const WAYS = ["off", "a", "b", "c"] as const
type Way = (typeof WAYS)[number]

const USUAL: Way = "c"

/** The color of the edge that every foe has, and nothing else. */
export const FOE_EDGE = "#f0b4ff"

let way: Way = USUAL
/** Whoever has chosen to see danger more clearly gets both ways at once. */
let isStronger = false

/** Chooses a way by its name. Any other name is the usual one. */
export const chooseClearWay = (name: string | null) => {
  way = WAYS.find((one) => one === name) ?? USUAL
}
export const makeClearer = (isSo: boolean) => {
  isStronger = isSo
}
const has = (one: "a" | "b") =>
  way === one || way === "c" || (isStronger && way !== "off")

/** Whether there is a fight to keep an eye on. Lords have halls that are lit for them. */
export const isFought = ({ rooms, at, castle }: Run): boolean =>
  !isWon(rooms[at]) && at !== castle.boss && at !== castle.lodger

/** How bright the edge of the hero is in a fight, from 0 to 1. */
export const edgeOfHero = () => (has("b") ? 1 : 0)
/** That of a foe is fainter, until it winds up: then it is red, and as bright as it gets. */
export const edgeOfFoes = () => (way === "c" ? 0.95 : has("b") ? 0.62 : 0)
/** And how bright the light is that it throws on the floor below it. */
export const poolOfFoes = () => (way === "c" ? 1 : 0)
/** How far a room holds back while there is a fight in it: from 0 to 1, or even farther. */
export const holdsBack = () =>
  way === "c" ? (isStronger ? 1.8 : 1.55) : has("a") ? 1 : 0
/** What is left of the red, green and blue of a thing that only stands there then. */
const HELD = [0.6, 0.64, 0.74]
/** The tint of such a thing, for a room that holds back so far. */
export const heldTint = (part: number) =>
  HELD.reduce(
    (tint, left) => tint * 256 + Math.round(255 * (1 - (1 - left) * part)),
    0,
  )
/** What is left of the light of a foe that is out of breath: now it can be hit. */
export const tiredLight = () => (way === "off" ? 0.74 : 0.94)
/** How dark it is behind the hero in a fight, against behind a foe. */
export const hushOfHero = () => (way === "off" ? 0.6 : 1)
