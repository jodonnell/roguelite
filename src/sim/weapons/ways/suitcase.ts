import type { Box } from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { bounce, isPlunging } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { awayFrom, plungeBox } from "@/src/sim/strike"
import { tellCraft, type Way } from "./way"

/*
 * The overpacked suitcase is dropped with whoever holds it. It bursts open where it
 * lands, harder and farther the deeper the fall was, also if it lands on somebody.
 * A blow on the way down is harder, too.
 */

export type SuitcaseCraft = {
  of: "suitcase"
  /** How high the hero was as it began to fall. */
  top: number | null
  /** How many cells it has fallen by now. */
  fallen: number
  /** A plunge has just come down on somebody from so many cells. */
  dived: number
  /** Whom it has landed on since its hero last stood: on each only once. */
  met: number[]
  /** How strongly it has last burst, and for how long it still stands open. */
  force: number
  openSteps: number
}

/** A fall is a fall from here on, and gets no worse from there on. In cells. */
export const FROM = 1.6
const MOST = 9
/** What a landing takes, as a part of a blow: at once, and for each cell. */
const DAMAGE = { first: 0.45, cell: 0.34 }
const REACH = { first: 80, cell: 30 }
/** As high as this over the floor. */
const HIGH = 84
/** How much harder each cell makes a blow on the way down. */
const HARDER = 0.09
/** Whoever is landed on throws the hero off, high enough to land on the next. */
const OFF = 17
const OFF_SAFE_STEPS = 34
export const OPEN_STEPS = 34
/** A wall is looked for this often along the floor. */
const STEP = 15

const forceOf = (cells: number) =>
  Math.max(0, Math.min(1, (cells - FROM) / (MOST - FROM)))

/** How far it gets that way, until there is a wall. */
const freeTo = (grid: Grid, x: number, y: number, way: number, far: number) => {
  for (let on = STEP; on < far; on += STEP) {
    // Over a slope it still goes on.
    const isWall =
      isStoneAt(grid, x + way * on, y - 10) &&
      isStoneAt(grid, x + way * on, y - HIGH)
    if (isWall) return x + way * (on - STEP)
  }
  return x + way * far
}

const burst = (
  state: SuitcaseCraft,
  run: Run,
  cells: number,
  struck: number[] = [],
) => {
  const { hero, stats, rooms, at } = run
  const fallen = Math.min(MOST, cells)
  const far = REACH.first + REACH.cell * fallen
  const { x, y } = hero
  const { grid } = rooms[at]
  const left = freeTo(grid, x, y, -1, far)
  const right = freeTo(grid, x, y, 1, far)
  const around: Box = { left, right, top: y - HIGH, bottom: y + 12 }
  const damage = stats.damage * (DAMAGE.first + DAMAGE.cell * fallen)
  const force = forceOf(cells)
  hitIn(run, around, () => damage, {
    kind: "slam",
    struck,
    wayTo: awayFrom(hero),
    pushTo: () => stats.push * (1 + force),
  })
  state.force = force
  state.openSteps = OPEN_STEPS
  const middle = { x: (left + right) / 2, y }
  tellCraft(run, "suitcase", "lands", middle, {
    force,
    reach: (right - left) / 2,
  })
}

/** Whoever is under it is landed on, though nobody has pressed anything. */
const landOn = (state: SuitcaseCraft, run: Run) => {
  const { hero, stats, events } = run
  const struck = [...state.met]
  const damage = stats.damage * (DAMAGE.first + DAMAGE.cell * state.fallen)
  const under = { ...plungeBox(hero), top: hero.y - 24 }
  const isNew = (id: number) => !state.met.includes(id)
  const { foes } = run.rooms[run.at]
  if (!hitIn(run, under, () => damage, { kind: "plunge", struck })) return
  const { fallen } = state
  // On jars it goes straight through.
  if (!foes.some(({ id }) => isNew(id) && struck.includes(id))) return
  state.met = [...struck]
  state.dived = 0
  burst(state, run, fallen, struck)
  bounce(hero, { ...stats, bounce: OFF }, events)
  hero.safeSteps = Math.max(hero.safeSteps, OFF_SAFE_STEPS)
  state.top = null
  state.fallen = 0
}

export const suitcase: Way<SuitcaseCraft> = {
  create: () => ({
    of: "suitcase",
    top: null,
    fallen: 0,
    dived: 0,
    met: [],
    force: 0,
    openSteps: 0,
  }),
  change: ({ fallen }, { damage }) => ({
    damage: damage * (1 + HARDER * Math.min(MOST, fallen)),
  }),
  hit(state, _, { kind }) {
    if (kind === "plunge" && state.fallen >= FROM) state.dived = state.fallen
  },
  step(state, run) {
    const { hero } = run
    state.openSteps = Math.max(0, state.openSteps - 1)
    if (state.dived > 0) {
      const { dived } = state
      state.dived = 0
      burst(state, run, dived, [...hero.struck])
    }
    const isFalling = !hero.isGrounded && hero.vy > 0
    if (isFalling) state.top ??= hero.wasY
    const before = state.fallen
    if (state.top !== null)
      state.fallen = Math.max(0, hero.y - state.top) / CELL
    if (isFalling) {
      if (before < FROM && state.fallen >= FROM) {
        tellCraft(run, "suitcase", "falls", hero)
      }
      const isBusy = isPlunging(hero) || hero.move === "hurt"
      if (state.fallen >= FROM && !isBusy) landOn(state, run)
      return
    }
    if (hero.isGrounded && state.fallen >= FROM) {
      burst(state, run, state.fallen)
    }
    if (hero.isGrounded) state.met = []
    state.top = null
    state.fallen = 0
  },
  enteredRoom(state) {
    state.top = null
    state.fallen = 0
  },
}
