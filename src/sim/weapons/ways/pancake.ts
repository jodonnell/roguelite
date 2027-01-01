import {
  type Body,
  type Box,
  boxOf,
  createBody,
  holdStill,
  middleOf,
  overlaps,
} from "@/src/sim/body"
import { floorUnder } from "@/src/sim/finds/harm"
import { CELL, cellAt, isStoneAt, isThin } from "@/src/sim/grid"
import { swingPhase } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { cutShots } from "@/src/sim/stepShots"
import { swingBox } from "@/src/sim/strike"
import { tellCraft, type Way } from "./way"

/*
 * The pancake flies out of the pan with every swing, and comes back in a high arc off
 * whatever it hits, to where the hero has just been. Caught, it is hotter than before,
 * and struck out of the air it flies on at once. On the floor it is cold.
 */

type Cake = Body & {
  age: number
  /** What it has hit since it was last tossed, by number. */
  struck: number[]
  isDown: boolean
}
export type PancakeCraft = {
  of: "pancake"
  /** Where it is, while it isn't in the pan. */
  cake: Cake | null
  /** How often in a row it was caught or struck on. */
  heat: number
}

export const HOTTEST = 5
const SIZE = 54
const GRAVITY = 0.5
const FALLS = 15
/** How it is tossed ahead, or up, and how it comes back off what it has hit. */
const TOSS = { x: 15, y: -3.6 }
const TOSS_UP = { x: 2.2, y: -18.5 }
const BACK_UP = -12.5
const FASTEST_BACK = 13
/** What it takes, as a part of what the pan does, and how much more by its heat. */
const DAMAGE = 1.6
const HOTTER = 0.3
/** How far around it a hot one splashes, and with how much of that. */
const SPLASH = 120
const SPLASH_PART = 0.6
/** It can't be caught or struck right after it was tossed. */
const FRESH_STEPS = 9
/** For how far beside the hero it is still caught. */
const CATCH_ASIDE = 34
/** After so long on the floor there is another one in the pan. */
const NEXT_STEPS = 130
const PAN_AT = 62

const send = (cake: Cake, vx: number, vy: number) => {
  Object.assign(cake, { vx, vy, age: 0, isDown: false })
}

/** Out of the pan, the way that this swing goes. */
const toss = (run: Run, cake: Cake) => {
  const { facing, isHigh } = run.hero
  const { x, y } = isHigh ? TOSS_UP : TOSS
  send(cake, x * facing, y)
  cake.struck = []
}

/** In an arc that ends at the hero's hand, where that is now. */
const comeBack = (run: Run, cake: Cake) => {
  const { hero } = run
  const high = cake.y - (hero.y - PAN_AT)
  const steps =
    (-BACK_UP + Math.sqrt(Math.max(0, BACK_UP ** 2 - 2 * GRAVITY * high))) /
    GRAVITY
  const vx = (hero.x - cake.x) / Math.max(1, steps)
  send(cake, Math.max(-FASTEST_BACK, Math.min(FASTEST_BACK, vx)), BACK_UP)
}

const heatUp = (state: PancakeCraft, run: Run, what: string) => {
  state.heat = Math.min(HOTTEST, state.heat + 1)
  const at = state.cake ? middleOf(state.cake) : middleOf(run.hero)
  tellCraft(run, "pancake", what, at, { force: state.heat / HOTTEST })
}

/** Whether the pan is on its way to it, and so won't just catch it. */
const isStriking = ({ hero, stats }: Run) => {
  const phase = swingPhase(hero, stats)
  return phase === "windup" || phase === "active"
}

const catchBox = ({ hero }: Run): Box => {
  const { left, right, top, bottom } = boxOf(hero)
  return { left: left - CATCH_ASIDE, right: right + CATCH_ASIDE, top, bottom }
}

const fly = (cake: Pick<Cake, "x" | "y" | "vx" | "vy">) => {
  cake.vy = Math.min(FALLS, cake.vy + GRAVITY)
  cake.x += cake.vx
  cake.y += cake.vy
}

/**
 * The floor that it would fall on in its next step. Ledges over the hero let it
 * through, or it would lie where nobody can catch it.
 */
const floorBelow = (run: Run, { x, y, vy }: Pick<Cake, "x" | "y" | "vy">) => {
  if (vy <= 0) return null
  const { grid } = run.rooms[run.at]
  const floor = floorUnder(grid, x, y - CELL / 2)
  if (floor === null || y + vy < floor) return null
  const cell = cellAt(grid, Math.floor(x / CELL), Math.floor(floor / CELL))
  return isThin(cell) && floor < run.hero.y - CELL / 2 ? null : floor
}

const hitAll = (state: PancakeCraft, run: Run, cake: Cake): boolean => {
  const damage = run.stats.damage * DAMAGE * (1 + HOTTER * state.heat)
  const way = cake.vx < 0 ? -1 : 1
  const how = { kind: "throw", struck: cake.struck, wayTo: () => way } as const
  if (!hitIn(run, boxOf(cake), () => damage, how)) return false
  const { x, y } = middleOf(cake)
  const isHot = state.heat === HOTTEST
  tellCraft(
    run,
    "pancake",
    isHot ? "blaze" : "smack",
    { x, y },
    {
      force: state.heat / HOTTEST,
      reach: SPLASH,
    },
  )
  if (isHot) {
    const around = {
      left: x - SPLASH,
      right: x + SPLASH,
      top: y - SPLASH,
      bottom: y + SPLASH,
    }
    hitIn(run, around, () => damage * SPLASH_PART, how)
  }
  return true
}

/** Where it flies while it is hot enough to set something off. */
export const hotBox = ({ craft }: Run["hero"]): Box | null =>
  craft?.of === "pancake" && craft.cake && !craft.cake.isDown && craft.heat > 0
    ? boxOf(craft.cake)
    : null

/** Where it will come down if nothing is in its way. */
export const landingOf = (
  run: Run,
): Readonly<{ x: number; y: number }> | null => {
  const { craft } = run.hero
  if (craft?.of !== "pancake" || !craft.cake || craft.cake.isDown) return null
  const { x, y, vx, vy } = craft.cake
  const cake = { x, y, vx, vy }
  const { grid } = run.rooms[run.at]
  for (let step = 0; step < 150; step += 1) {
    const floor = floorBelow(run, cake)
    if (floor !== null) return { x: cake.x + cake.vx, y: floor }
    if (isStoneAt(grid, cake.x, cake.y - SIZE / 2)) return null
    fly(cake)
  }
  return null
}

const lie = (state: PancakeCraft, run: Run, cake: Cake) => {
  cake.age += 1
  const isBack = overlaps(boxOf(cake), boxOf(run.hero)) && !isStriking(run)
  if (!isBack && cake.age < NEXT_STEPS) return
  state.cake = null
  tellCraft(run, "pancake", isBack ? "picked" : "next", middleOf(run.hero))
}

export const pancake: Way<PancakeCraft> = {
  create: () => ({ of: "pancake", cake: null, heat: 0 }),
  cuts(state, run) {
    if (state.cake) return
    const { x, y, facing } = run.hero
    const { grid } = run.rooms[run.at]
    // Close to a wall the pan is in it, but the pancake would never get out.
    const from = isStoneAt(grid, x + facing * 50, y - PAN_AT)
      ? x
      : x + facing * 50
    const cake = {
      ...createBody(from, y - PAN_AT + SIZE / 2, SIZE, SIZE),
      age: 0,
      struck: [],
      isDown: false,
    }
    state.cake = cake
    toss(run, cake)
    tellCraft(run, "pancake", "toss", middleOf(cake))
  },
  step(state, run) {
    const { cake } = state
    if (!cake) return
    const { hero, rooms, at } = run
    holdStill(cake)
    if (cake.isDown) {
      lie(state, run, cake)
      return
    }
    const { grid } = rooms[at]
    if (isStoneAt(grid, cake.x, cake.y - SIZE / 2)) {
      // A gate has shut on it.
      Object.assign(cake, { x: hero.x, y: hero.y - PAN_AT + SIZE / 2 })
      comeBack(run, cake)
    }
    cake.age += 1
    const { x: fromX } = cake
    const floor = floorBelow(run, cake)
    fly(cake)
    if (isStoneAt(grid, cake.x, cake.y - SIZE / 2)) {
      cake.x = fromX
      if (cake.vy < 0 && isStoneAt(grid, cake.x, cake.y - SIZE / 2)) {
        cake.y = cake.wasY
        cake.vy = 0
      } else comeBack(run, cake)
    }
    const box = boxOf(cake)
    cutShots(run, box)
    const pan = cake.age > FRESH_STEPS ? swingBox(hero, run.stats) : null
    if (pan && overlaps(pan, box)) {
      heatUp(state, run, "volley")
      toss(run, cake)
    } else if (hitAll(state, run, cake)) comeBack(run, cake)
    const isCaught =
      cake.age > FRESH_STEPS &&
      cake.vy > 0 &&
      !isStriking(run) &&
      overlaps(catchBox(run), box)
    if (isCaught) {
      heatUp(state, run, "caught")
      state.cake = null
    } else if (floor !== null && cake.vy > 0) {
      state.heat = 0
      Object.assign(cake, { y: floor, vx: 0, vy: 0, age: 0, isDown: true })
      tellCraft(run, "pancake", "flop", cake)
    }
  },
  hurt(state) {
    state.heat = 0
  },
  enteredRoom(state) {
    state.cake = null
  },
}
