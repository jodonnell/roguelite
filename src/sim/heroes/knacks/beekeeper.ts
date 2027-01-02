import { cosOf, sinOf } from "@/src/sim/angles"
import { holdStill, middleOf } from "@/src/sim/body"
import { craftIn } from "@/src/sim/craft"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { hurtFoe, stingFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import {
  type Bee,
  type BeekeeperKnack,
  createBees,
  flyTo,
  hasHoney,
  HONEYED,
  IN_SMOKE,
  isLost,
  setTask,
  smear,
  tell,
} from "./bees/bee"
import { guard, lie } from "./bees/guard"
import { dropHung, holdHung } from "./bees/hang"
import {
  afterLift,
  flyKeeper,
  letGo,
  stepLift,
  tryFly,
  tryLift,
} from "./bees/lift"
import { readStroke, send, stepDipper } from "./bees/order"
import { humFork, soundChord } from "@/src/sim/weapons/ways/tuningFork"
import type { Knack } from "./knack"
import { stepSwoop, swoopDown } from "./bees/swoop"
import { stingInSmoke } from "./bees/smoke"

/*
 * She dabs honey on, and the swarm falls on it. Each of her five bees is either on a foe,
 * for as long as there is honey on it, or at home, where it guards her. That is all there
 * is to know: no honey, no bee. So nobody can send them across a hall and stay away.
 */

const FIRST_STING = 12
const STING_EVERY = 34
/** All of her comes down with her hive on her back, and not with her dipper alone. */
const PLUNGES = 1.7
/** What each of those takes that go for whoever struck at their keeper, in stings. */
const CROSS_DAMAGE = 6
const CROSS_PUSH = 0.6
/** In a chord each only stings once, and stays as long as it takes to call for a lift. */
const CHORD_DAMAGE = 1.4
const CHORD_STAYS = 14

/** They are there nearly with the dab, as one blow. */
const OUT_SPEED = 34
const CARRY_SPEED = 34
const HOME_SPEED = 26
/** From where its foe fell, it goes on to another that is as near as this. */
const NEXT_WITHIN = 460

/** They circle around the hive on their keeper's back. */
const CIRCLE_BEHIND = 54
const CIRCLE_ACROSS = 46
const CIRCLE_DOWN = 26
const CIRCLE_STEPS = 15

/** In a storm they fly in two rings around all of her, as wide as they sting. */
const STORM = { across: 150, down: 70, steps: 6.5 }

export const placeInStorm = ({ hero, stats }: Run, i: number, step: number) => {
  const turn = step / STORM.steps + (i / stats.bees) * Math.PI * 2
  const part = i % 2 ? 0.72 : 1
  return {
    x: hero.x + cosOf(turn) * STORM.across * part,
    y: hero.y - hero.height * 0.62 + sinOf(turn) * STORM.down * part,
  }
}

const placeAtHome = (run: Run, i: number) => {
  if (run.finds.tallies.teacupStorm) return placeInStorm(run, i, run.step)
  const { hero, step, stats } = run
  const turn = step / CIRCLE_STEPS + (i / stats.bees) * Math.PI * 2
  return {
    x: hero.x - hero.facing * CIRCLE_BEHIND + cosOf(turn) * CIRCLE_ACROSS,
    y: hero.y - hero.height * 0.74 + sinOf(turn) * CIRCLE_DOWN,
  }
}

/** Side by side over whom they carry. */
const placeOver = (run: Run, i: number, foe: Foe | undefined) => {
  const { x, y, width, height } = foe ?? run.hero
  const { bees } = run.stats
  const aside = bees > 1 ? (i / (bees - 1) - 0.5) * (width + 44) : 0
  const bob = sinOf(run.step * 0.5 + i * 2) * 4
  return { x: x + aside, y: y - height - 14 - (i % 2) * 14 + bob }
}

/** Has them all with their keeper at once. */
const flyHome = (run: Run, bee: Bee, i: number) => {
  const isStorm = !!run.finds.tallies.teacupStorm
  const speed = isStorm ? CARRY_SPEED : HOME_SPEED
  flyTo(bee, placeAtHome(run, i), speed, isStorm ? 0.6 : undefined)
}

const isAway = ({ task }: Bee) => task === "out" || task === "sting"

const gather = ({ bees }: BeekeeperKnack, run: Run) => {
  bees.forEach((bee, i) => {
    setTask(bee, "home")
    Object.assign(bee, placeAtHome(run, i), { vx: 0, vy: 0 })
    holdStill(bee)
  })
}

const nextFoe = (
  state: BeekeeperKnack,
  run: Run,
  bee: Bee,
): Foe | undefined => {
  const awayOf = (foe: Foe) => {
    const { x, y } = middleOf(foe)
    return Math.hypot(x - bee.x, y - bee.y)
  }
  return run.rooms[run.at].foes
    .filter((foe) => hasHoney(state, run.step, foe.id))
    .filter((foe) => awayOf(foe) < NEXT_WITHIN)
    .sort((a, b) => awayOf(a) - awayOf(b))[0]
}

/** Its foe, or the next one with honey on if that has fallen. */
const foeOf = (state: BeekeeperKnack, run: Run, bee: Bee): Foe | undefined => {
  const foe = foeWith(run, bee.foe)
  if (foe) return foe
  const next = nextFoe(state, run, bee)
  if (!next) return undefined
  bee.foe = next.id
  setTask(bee, "out")
  return next
}

/** One that has just got there. What its keeper's dab was has been felt already. */
const comeDown = (state: BeekeeperKnack, run: Run, bee: Bee, foe: Foe) => {
  setTask(bee, "sting")
  if (run.stats.way !== "tuningFork") {
    if (stingFoe(run, foe, run.stats.beeDamage * HONEYED)) {
      tell(run, "sting", middleOf(bee))
    }
    return
  }
  const way = bee.vx < 0 ? -1 : 1
  const damage = run.stats.beeDamage * HONEYED * CHORD_DAMAGE
  hurtFoe(run, foe, damage, way, { kind: "knack", push: 0, isLight: true })
  const all = state.bees.filter(({ foe: id }) => id === foe.id).length
  soundChord(craftIn(run.hero, "tuningFork"), run, foe, all)
}

/**
 * All that are cross strike as one, and tumble on past their foe. So she has to get by it
 * to be guarded again soon, and whoever stands and waits goes without.
 */
const avenge = (state: BeekeeperKnack, run: Run, foe: Foe) => {
  const all = state.bees.filter((bee) => bee.isCross && bee.foe === foe.id)
  const damage = run.stats.beeDamage * CROSS_DAMAGE * all.length
  const way = all[0].vx < 0 ? -1 : 1
  all.forEach((bee, i) => {
    setTask(bee, "down")
    bee.vx = way * (5 + i * 3)
    bee.vy = -10 + i * 2
  })
  tell(run, "avenged", middleOf(foe), 0.5)
  hurtFoe(run, foe, damage, way, { kind: "knack", push: CROSS_PUSH })
}

const attack = (state: BeekeeperKnack, run: Run, bee: Bee, i: number) => {
  if (isLost(bee, run)) {
    tell(run, "lost", middleOf(bee))
    bee.astray = 0
    setTask(bee, "home")
    return
  }
  if (bee.foe === IN_SMOKE) {
    stingInSmoke(state, run, bee, i)
    return
  }
  const foe = foeOf(state, run, bee)
  if (!foe) {
    setTask(bee, "home")
    return
  }
  if (!bee.isCross && !hasHoney(state, run.step, foe.id)) {
    setTask(bee, "home")
    return
  }
  const isChord = run.stats.way === "tuningFork"
  const sting = run.stats.beeDamage * HONEYED
  const { x, y } = middleOf(foe)
  // Each buzzes about in a place of its own.
  const turn = run.step / 5 + i * 2.4
  const around = {
    x: x + cosOf(turn) * foe.width * 0.36,
    y: y + sinOf(turn * 1.3) * foe.height * 0.36,
  }
  const isThere = flyTo(bee, around, OUT_SPEED, bee.task === "out" ? 0.6 : 0.5)
  if (bee.task === "out") {
    if (!isThere) return
    if (bee.isCross) avenge(state, run, foe)
    else comeDown(state, run, bee, foe)
    return
  }
  if (isChord) {
    if (bee.taskSteps > CHORD_STAYS) setTask(bee, "home")
    return
  }
  if (bee.taskSteps % STING_EVERY !== FIRST_STING) return
  if (stingFoe(run, foe, sting)) tell(run, "sting", middleOf(bee))
}

export const beekeeper: Knack<BeekeeperKnack> = {
  create: () => ({
    of: "beekeeper",
    bees: [],
    lift: null,
    flung: null,
    swoop: null,
    hung: null,
    honey: {},
    aim: { way: "ahead", facing: 1 },
    stroke: 0,
    rest: 0,
  }),

  step(state, run) {
    if (state.bees.length === 0) {
      state.bees = createBees(run)
      gather(state, run)
    }
    dropHung(state, run)
    tryLift(state, run)
    tryFly(state, run)
    stepLift(state, run)
    holdHung(state, run)
    stepDipper(state, run)
  },

  move: flyKeeper,

  // No shield is of use against the floor.
  strike({ flung, lift }, _, blow) {
    if (blow.kind === "plunge") blow.damage *= PLUNGES
    if (blow.kind !== "knack") return
    const isOwn = flung?.struck[0] === blow.foe.id || lift?.foe === blow.foe.id
    if (blow.isLight) blow.isPiercing = true
    else if (isOwn || !flung) blow.isMighty = true
  },

  // A plunge or a throw points as well, once it has landed.
  hit(state, run, { kind, foe }) {
    if (kind === "find" || kind === "knack") return
    smear(state, run, foe)
    if (kind === "plunge" || kind === "throw") send(state, run, foe)
  },

  takes: guard,

  after(state, run) {
    readStroke(state, run)
    afterLift(state, run)
    stepSwoop(state, run)
    const { bees } = state
    bees.forEach((bee, i) => {
      holdStill(bee)
      bee.taskSteps += 1
      if (bee.task === "down") lie(run, bee)
      else if (bee.task === "home") flyHome(run, bee, i)
      else if (bee.task === "called") swoopDown(state, run, bee, i)
      else if (bee.task === "carry") {
        flyTo(bee, placeOver(run, i, foeWith(run, bee.foe)), CARRY_SPEED, 0.6)
      } else attack(state, run, bee, i)
    })
    if (run.stats.way === "tuningFork" && !bees.some(isAway)) {
      humFork(craftIn(run.hero, "tuningFork"), run)
    }
  },

  // Nobody carries anything on when their keeper is hurt.
  hurt: letGo,

  enteredRoom(state, run) {
    state.lift = null
    state.flung = null
    state.swoop = null
    state.hung = null
    state.honey = {}
    gather(state, run)
  },
}
