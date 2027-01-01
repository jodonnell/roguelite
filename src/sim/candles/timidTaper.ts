import { type Direction, isLedgeAhead } from "@/src/sim/body"
import type { Grid } from "@/src/sim/grid"
import type { Loot } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import type { Candle } from "./candle"
import { isLit } from "./candles"

/** A cake that has to be caught is worth so much more. */
const FATTER = 1.6
/** One comes by itself from no farther than this. */
const CAUGHT_WITHIN = 74
/** It sees a hero from so far. */
const SEES_WITHIN = 460
/** Slower than any hero, but not by much. */
const RUN_SPEED = 6.4
const RUN_STEPS = 95
/** Then it is out of breath. */
const PANT_STEPS = 60
const HOP_SPEED = 9
/** It has to land and look about before it runs. */
const FROM_AGE = 26
/** However near it lands, it gets away from there first. */
const HEAD_START = 24

export const timidTaper: Candle = {
  name: "The Timid Taper",
  rule: "Cakes run away from you. They heal more, once they are caught.",
  riches: 0.03,
  flame: "#ffe08a",
}

export const cakeWorth = (run: Run, health: number): number =>
  isLit(run, "timidTaper") ? Math.round(health * FATTER) : health

/** Whether a cake is one that runs. A pie stays calm. */
export const isTimid = (run: Run, { look, isPie }: Loot): boolean =>
  look === "cake" && !isPie && isLit(run, "timidTaper") && run.ending === null

/** Nobody catches it before it has had a start. */
export const isCaught = ({ age }: Loot, distance: number) =>
  age > FROM_AGE + HEAD_START && distance < CAUGHT_WITHIN

/** Whether it has no breath left just now. */
export const isPanting = ({ age }: Loot): boolean =>
  age > FROM_AGE && (age - FROM_AGE) % (RUN_STEPS + PANT_STEPS) >= RUN_STEPS

/** Lets a cake run away from the hero. */
export const scamper = ({ hero }: Run, cake: Loot, grid: Grid) => {
  if (!cake.isGrounded || cake.age < FROM_AGE) return
  const away = cake.x - hero.x
  const isAfraid =
    Math.abs(away) < SEES_WITHIN && Math.abs(cake.y - hero.y) < SEES_WITHIN
  if (!isAfraid || isPanting(cake)) {
    cake.vx = 0
    return
  }
  const way: Direction = away < 0 ? -1 : 1
  cake.vx = way * RUN_SPEED
  // Over a gap or down a step it jumps, with its eyes shut.
  if (isLedgeAhead(cake, grid, way)) cake.vy = -HOP_SPEED
}
