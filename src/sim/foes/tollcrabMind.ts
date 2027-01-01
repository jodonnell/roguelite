import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, setMood } from "./foe"
import type { Idea } from "./tollcrabIdeas"

/** What the Tollcrab has turned against itself. */
export type Bonk =
  "bell" | "clapper" | "wall" | "shard" | "house" | "outside" | "robbed"

/** What it keeps in mind of what it does now. */
export type Mind = {
  /** Its health a step ago, and when it lay down open. */
  health: number
  opened: number
  /** The blows that it has taken since it began. */
  blows: number
  /** Where it runs to. */
  goal: number
  /** It has run into a wall just now, and is still on its feet. */
  isDizzy: boolean
  /** What it did before it lay down to catch its breath. */
  did?: string
  /** What it has thought of this time, once it has thought: see `tollcrabIdeas.ts`. */
  idea?: Idea | null
  /** It has thrown its bell, and has nothing on until it has that back. */
  isOut?: boolean
}

/** It hurts itself by so much, but never fells itself. */
const HURTS: Readonly<Record<Bonk, number>> = {
  bell: 30,
  clapper: 60,
  wall: 40,
  shard: 30,
  house: 60,
  outside: 30,
  robbed: 0,
}

/** Until it has made up its mind, it runs as far as it can. */
const FAR = 1e5

export const mindOf = (foe: Foe): Mind => {
  const { health } = foe
  foe.mind ??= {
    isDizzy: false,
    health,
    opened: health,
    blows: 0,
    goal: foe.x + foe.facing * FAR,
  }
  return foe.mind
}

/**
 * It has come to grief by its own doing, and lies there open. `attack` is what it is
 * seen to lie there after.
 */
export const bonk = (
  run: Run,
  foe: Foe,
  what: Bonk,
  attack: string = foe.attack,
) => {
  foe.attack = attack
  foe.vx = 0
  setMood(foe, "rest")
  const y = foe.y - foe.height / 2
  run.events.push({ type: "grief", x: foe.x, y, what })
  const damage = Math.max(0, Math.min(HURTS[what], foe.health - 1))
  foe.health -= damage
  mindOf(foe).opened = foe.health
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
