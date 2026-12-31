import {
  type Body,
  boxOf,
  createBody,
  holdStill,
  overlaps,
} from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe, stingFoe } from "@/src/sim/hurt"
import { cutShots } from "@/src/sim/stepShots"
import type { Run } from "@/src/sim/state"
import type { Knack } from "./knack"

/*
 * Bees that fight along. A blow that lands sends one of them out to what it hit,
 * and a whistle calls all of them back, through whatever is on their way.
 */

export type Bee = Body & {
  /** It is with its keeper, on its way out, on a foe, or called back. */
  task: "home" | "out" | "sting" | "called"
  /** The number of the foe it was sent to. */
  foe: number
  /** For how many steps it has been at its task. */
  taskSteps: number
  /** How many more times it stings. */
  stings: number
  /** What it has hit on its way back already, by number. */
  struck: number[]
}

export type BeekeeperKnack = {
  of: "beekeeper"
  /** None until the first step, as they need their keeper to fly around. */
  bees: Bee[]
}

const BEE_SIZE = 26
const STINGS = 5
const FIRST_STING = 12
const STING_EVERY = 30
/** What one that is called does to all on its way, in stings. */
const CALLED_STINGS = 5
const CALL_REST = 18
/** They pull what they hit along a little, but not into their keeper. */
const CALLED_PULL = 0.35

const OUT_SPEED = 21
const CALLED_SPEED = 30
const HOME_SPEED = 26
/** How sharply a bee turns to where it wants to be. */
const TURN = 0.22
const SCATTER_SPEED = 26
const THERE_WITHIN = 34
/** From where its foe fell, it goes on to another that is as near as this. */
const NEXT_WITHIN = 460

/** They circle around the hive on their keeper's back. */
const CIRCLE_BEHIND = 54
const CIRCLE_ACROSS = 46
const CIRCLE_DOWN = 26
const CIRCLE_STEPS = 15

const createBees = ({ hero, stats }: Run): Bee[] =>
  Array.from({ length: stats.bees }, () => ({
    ...createBody(hero.x, hero.y, BEE_SIZE, BEE_SIZE),
    task: "home",
    foe: -1,
    taskSteps: 0,
    stings: 0,
    struck: [],
  }))

const tell = (run: Run, what: string, at: { x: number; y: number }) => {
  const { x, y } = at
  run.events.push({ type: "knack", hero: "beekeeper", what, force: 0, x, y })
}

const setTask = (bee: Bee, task: Bee["task"]) => {
  bee.task = task
  bee.taskSteps = 0
}

const middleOf = ({ x, y, height }: Body) => ({ x, y: y - height / 2 })

const placeAtHome = ({ hero, step, stats }: Run, i: number) => {
  const turn = step / CIRCLE_STEPS + (i / stats.bees) * Math.PI * 2
  return {
    x: hero.x - hero.facing * CIRCLE_BEHIND + Math.cos(turn) * CIRCLE_ACROSS,
    y: hero.y - hero.height * 0.74 + Math.sin(turn) * CIRCLE_DOWN,
  }
}

/** Has them all with their keeper at once, as in a new room. */
const gather = ({ bees }: BeekeeperKnack, run: Run) => {
  bees.forEach((bee, i) => {
    setTask(bee, "home")
    Object.assign(bee, placeAtHome(run, i), { vx: 0, vy: 0 })
    holdStill(bee)
  })
}

/** Sends out one of those that are home, if there is any. */
const send = ({ bees }: BeekeeperKnack, foe: Foe) => {
  const bee = bees.find(({ task }) => task === "home")
  if (!bee) return
  bee.foe = foe.id
  bee.stings = STINGS
  setTask(bee, "out")
}

const call = ({ bees }: BeekeeperKnack, run: Run) => {
  const { hero } = run
  if (hero.spellWait === 0 || hero.spellRest > 0 || hero.move === "hurt") return
  const away = bees.filter(({ task }) => task === "out" || task === "sting")
  if (away.length === 0) return
  hero.spellWait = 0
  hero.spellRest = CALL_REST
  for (const bee of away) {
    bee.struck = []
    setTask(bee, "called")
  }
  tell(run, "whistle", { x: hero.x, y: hero.y - hero.height })
}

/** Flies on. Tells whether it is there. */
const flyTo = (
  bee: Bee,
  to: Readonly<{ x: number; y: number }>,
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

const nextFoe = ({ rooms, at }: Run, bee: Bee): Foe | undefined => {
  const awayOf = (foe: Foe) => {
    const { x, y } = middleOf(foe)
    return Math.hypot(x - bee.x, y - bee.y)
  }
  return rooms[at].foes
    .filter((foe) => awayOf(foe) < NEXT_WITHIN)
    .sort((a, b) => awayOf(a) - awayOf(b))[0]
}

/** Its foe, or the next one if that has fallen. */
const foeOf = (run: Run, bee: Bee): Foe | undefined => {
  const foe = run.rooms[run.at].foes.find(({ id }) => id === bee.foe)
  if (foe) return foe
  const next = nextFoe(run, bee)
  if (!next) return undefined
  bee.foe = next.id
  setTask(bee, "out")
  return next
}

const attack = (run: Run, bee: Bee, i: number) => {
  const foe = foeOf(run, bee)
  if (!foe) {
    setTask(bee, "home")
    return
  }
  const { x, y } = middleOf(foe)
  // Each buzzes about in a place of its own.
  const turn = run.step / 5 + i * 2.4
  const around = {
    x: x + Math.cos(turn) * foe.width * 0.36,
    y: y + Math.sin(turn * 1.3) * foe.height * 0.36,
  }
  const isThere = flyTo(bee, around, OUT_SPEED, bee.task === "out" ? 0.4 : 0.5)
  if (bee.task === "out") {
    if (isThere) setTask(bee, "sting")
    return
  }
  if (bee.taskSteps % STING_EVERY !== FIRST_STING) return
  if (stingFoe(run, foe, run.stats.beeDamage)) {
    tell(run, "sting", middleOf(bee))
  }
  bee.stings -= 1
  if (bee.stings === 0) setTask(bee, "home")
}

/** They put out what flies. Those that hit the same foe at once are one blow. */
const hitOnTheWay = ({ bees }: BeekeeperKnack, run: Run) => {
  const { stats, rooms, at, hero } = run
  const called = bees.filter(({ task }) => task === "called")
  for (const bee of called) cutShots(run, boxOf(bee))
  for (const foe of rooms[at].foes) {
    const met = called.filter(
      (bee) => !bee.struck.includes(foe.id) && overlaps(boxOf(bee), boxOf(foe)),
    )
    if (met.length === 0) continue
    for (const bee of met) bee.struck.push(foe.id)
    const damage = met.length * stats.beeDamage * CALLED_STINGS
    hurtFoe(run, foe, damage, hero.x < foe.x ? -1 : 1, {
      kind: "knack",
    })
  }
}

export const beekeeper: Knack<BeekeeperKnack> = {
  create: () => ({ of: "beekeeper", bees: [] }),

  step(state, run) {
    if (state.bees.length === 0) {
      state.bees = createBees(run)
      gather(state, run)
    }
    call(state, run)
  },

  strike(_, __, blow) {
    if (blow.kind === "knack") blow.push = CALLED_PULL
  },

  hit(state, _, { kind, foe }) {
    if (kind !== "knack") send(state, foe)
  },

  after(state, run) {
    const { bees } = state
    hitOnTheWay(state, run)
    bees.forEach((bee, i) => {
      holdStill(bee)
      bee.taskSteps += 1
      if (bee.task === "home") {
        flyTo(bee, placeAtHome(run, i), HOME_SPEED)
      } else if (bee.task === "called") {
        const isHome = flyTo(bee, middleOf(run.hero), CALLED_SPEED, 0.5)
        if (isHome) setTask(bee, "home")
      } else attack(run, bee, i)
    })
  },

  // A blow to their keeper scatters them, wherever they are.
  hurt({ bees }) {
    bees.forEach((bee, i) => {
      const way = (i / bees.length) * Math.PI * 2
      bee.vx += Math.cos(way) * SCATTER_SPEED
      bee.vy += Math.sin(way) * SCATTER_SPEED
      setTask(bee, "home")
    })
  },

  enteredRoom: gather,
}
