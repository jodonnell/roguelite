import { type Body, createBody, type Direction, middleOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Lift } from "./lift"

export type Bee = Body & {
  /** With its keeper, on its way out, on a foe, called off it, carrying somebody, or knocked out. */
  task: "home" | "out" | "sting" | "called" | "carry" | "down"
  /** The number of the foe it was sent to. */
  foe: number
  /** For how many steps it has been at its task. */
  taskSteps: number
  /** Its keeper was struck at, and it has only that in mind. */
  isCross: boolean
  /** For how many steps it has been too far away to hear its keeper. */
  astray: number
}

/** A foe on its way through the air, until it hits something. */
export type Flung = {
  foe: number
  steps: number
  vx: number
  vy: number
  /** Where it goes up no more. */
  highest: number
  damage: number
  /** Whom it has hit on its way already, by number. */
  struck: number[]
}

/** All that are on a foe too heavy to lift rise over it, and come down as one. */
type Swoop = { foe: number; steps: number; bees: number }

/** A foe that hangs where the bees have let go of it. */
type Hung = { foe: number; steps: number; x: number; y: number }

export type DipperAim = Readonly<{
  way: "ahead" | "up" | "down"
  facing: Direction
}>

export type BeekeeperKnack = {
  of: "beekeeper"
  /** None until the first step, as they need their keeper to fly around. */
  bees: Bee[]
  /** Whom they carry, if they do. */
  lift: Lift | null
  flung: Flung | null
  /** On whom they come down together, if she has just called them. */
  swoop: Swoop | null
  /** Who hangs there like a chandelier, if she has found one. */
  hung: Hung | null
  /** Until which step there is honey of hers on a foe, by its number. */
  honey: Record<number, number>
  /** Steps until she can point again. */
  rest: number
  /** Which way her last stroke goes, whatever is held meanwhile. */
  aim: DipperAim
  /** The last of the strokes for which one of them was sent. */
  stroke: number
}

export type Place = Readonly<{ x: number; y: number }>

/** What a bee has for a foe that is in the smoke, and stings all who are there. */
export const IN_SMOKE = -2

const BEE_SIZE = 26
/** From farther to the side than this they don't hear their keeper, and lose their way. */
export const HEARS = 280
/** They look about for so long, and then come home. */
const LOST_STEPS = 6
/**
 * They go for honey, and sting for as long as there is any. Who stays near dabs more on
 * with each stroke, and who only comes by for a moment has them home soon.
 */
export const HONEY_STEPS = 110
/** How much harder they sting where there is honey. */
export const HONEYED = 2
/** How sharply a bee turns to where it wants to be. */
const TURN = 0.22
const THERE_WITHIN = 34

export const createBees = ({ hero, stats }: Run): Bee[] =>
  Array.from({ length: stats.bees }, () => ({
    ...createBody(hero.x, hero.y, BEE_SIZE, BEE_SIZE),
    task: "home",
    foe: -1,
    taskSteps: 0,
    isCross: false,
    astray: 0,
  }))

export const tell = (run: Run, what: string, { x, y }: Place, force = 0) => {
  run.events.push({ type: "knack", hero: "beekeeper", what, force, x, y })
}

export const setTask = (bee: Bee, task: Bee["task"]) => {
  bee.task = task
  bee.taskSteps = 0
  bee.isCross = false
}

export const hasHoney = (
  { honey }: Pick<BeekeeperKnack, "honey">,
  step: number,
  id: number,
) => (honey[id] ?? 0) > step

/** What she strikes herself is sticky, and they are mad about it. */
export const smear = ({ honey }: BeekeeperKnack, run: Run, foe: Foe) => {
  if (!hasHoney({ honey }, run.step, foe.id)) {
    tell(run, "honey", middleOf(foe))
  }
  honey[foe.id] = run.step + HONEY_STEPS
}

/** They are all over it once, and there is none left. */
export const lick = ({ honey }: BeekeeperKnack, foe: Foe) => {
  honey[foe.id] = 0
}

/** Whether it has lost its keeper by now, and turns back. */
export const isLost = (bee: Bee, { hero }: Run): boolean => {
  const isFar = !bee.isCross && Math.abs(bee.x - hero.x) > HEARS
  bee.astray = isFar ? bee.astray + 1 : 0
  return bee.astray > LOST_STEPS
}

/** Flies on. Tells whether it is there. */
export const flyTo = (
  bee: Bee,
  to: Place,
  speed: number,
  turn = TURN,
): boolean => {
  const x = to.x - bee.x
  const y = to.y - bee.y
  const far = Math.hypot(x, y)
  const part = Math.min(speed, far * 0.4) / (far || 1)
  bee.vx += (x * part - bee.vx) * turn
  bee.vy += (y * part - bee.vy) * turn
  bee.x += bee.vx
  bee.y += bee.vy
  return far < THERE_WITHIN
}
