import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"

/*
 * How nobody gets lost in a fight. Whoever fights has an edge of light: that of the hero
 * is warm, that of each foe is pale violet, and it turns red as it winds up.
 *
 * And the room holds back its light and color until it is won.
 *
 * To compare: `/?debug&foes=a` has only the room, `b` only the edge, and `off` neither.
 */

const WAYS = ["off", "a", "b", "both"] as const
type Way = (typeof WAYS)[number]

const USUAL: Way = "both"

/** The color of the edge that every foe has, and nothing else. */
export const FOE_EDGE = "#f0c4ff"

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
const has = (one: Way) => way === one || way === "both"

/** Whether there is a fight to keep an eye on. Lords have halls that are lit for them. */
export const isFought = ({ rooms, at, castle }: Run): boolean =>
  !isWon(rooms[at]) && at !== castle.boss && at !== castle.lodger

/** How bright the edge of the hero is in a fight, from 0 to 1. */
export const edgeOfHero = () => (has("b") ? 1 : 0)
/** That of a foe turns red as it winds up, and is as bright as it gets then. */
export const edgeOfFoes = () => (has("b") ? 0.95 : 0)
const MORE = 1.3
/** How far a room holds back while there is a fight in it. 1 is as usual. */
export const holdsBack = () => (has("a") ? (isStronger ? MORE : 1) : 0)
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
/** How dark it is behind the hero in a fight, against behind a foe. */
export const hushOfHero = () => (way === "off" ? 0.6 : 1)
