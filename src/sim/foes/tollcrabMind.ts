import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, setMood } from "./foe"
import type { Idea } from "./tollcrabIdeas"

/** What brings the Tollcrab down. It is "bell" if that were simply blows enough. */
export type Bonk =
  "bell" | "clapper" | "wall" | "shard" | "house" | "outside" | "robbed"

/** What it keeps in mind of what it does now. */
export type Mind = {
  /** Its health a step ago. */
  health: number
  /**
   * How much its bell rings from blows in a row, from 0 to 1. At 1 it staggers. It is
   * seen in how far the bell swings, and heard in how high it rings.
   */
  ring: number
  /** So many steps ago it was last hit, and from where. */
  since: number
  way: number
  /** So many blows in a row came from one spot, and where that is. */
  stays: number
  spot: number
  /** What it still does before it has to catch its breath. */
  row: readonly string[]
  /** What it did last. */
  did: string
  /** Where it runs to, or which end of its swing it begins at. */
  goal: number
  /** Where its rope is tied, once it has swung from that. */
  hook?: number
  /** What it has thought of this time, once it has thought: see `tollcrabIdeas.ts`. */
  idea?: Idea | null
  /** It has thrown its bell, and has nothing on until it has that back. */
  isOut?: boolean
}

/** What it is seen to do while it reels: on its feet, or on its back. */
export const STAGGERS: readonly string[] = ["stars", "trip", "crack"]

/** It hurts itself by so much, but never fells itself. */
const HURTS: Readonly<Record<Bonk, number>> = {
  bell: 0,
  clapper: 60,
  wall: 30,
  shard: 30,
  house: 60,
  outside: 0,
  robbed: 0,
}

/** Until it has made up its mind, it runs as far as it can. */
const FAR = 1e5

export const mindOf = (foe: Foe): Mind => {
  const { health } = foe
  foe.mind ??= {
    health,
    ring: 0,
    since: 1000,
    way: 1,
    stays: 0,
    spot: 0,
    row: [],
    did: "",
    goal: foe.x + foe.facing * FAR,
  }
  return foe.mind
}

/** It reels, and is open to more than a plain blow for a while. */
export const bonk = (
  run: Run,
  foe: Foe,
  what: Bonk,
  attack: "stars" | "trip" = "stars",
) => {
  const mind = mindOf(foe)
  foe.attack = attack
  foe.vx = 0
  setMood(foe, "rest")
  Object.assign(mind, { ring: 0, row: [] })
  const y = foe.y - foe.height / 2
  run.events.push({ type: "grief", x: foe.x, y, what })
  const damage = Math.max(0, Math.min(HURTS[what], foe.health - 1))
  foe.health -= damage
  mind.health = foe.health
  if (damage === 0) return
  const direction = foe.facing
  run.events.push({
    type: "foeHit",
    x: foe.x,
    y: y - CELL / 2,
    foe: foe.id,
    damage,
    direction,
  })
}
