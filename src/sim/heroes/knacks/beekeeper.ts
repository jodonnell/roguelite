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
import { stingInSmoke } from "./bees/smoke"

/*
 * She hardly hurts anybody herself: her five bees do, and she commands them. Each
 * is either on a foe, or at home, where it guards her and helps to carry her. They
 * only hear her from near. So she can't send them across a hall and stay away herself.
 * Honey is what makes them count, and that she has to dab on from near.
 */

const FIRST_STING = 12
const STING_EVERY = 24
/** As the first comes down where there is honey, it stings harder, and stops it. */
const FIRST_DAMAGE = 1.8
const FIRST_PUSH = 0.25
/** What each of those takes that go for whoever struck at their keeper, in stings. */
const CROSS_DAMAGE = 6
const CROSS_PUSH = 0.6
/** In a chord each only stings once, and stays as long as it takes to call for a lift. */
const CHORD_DAMAGE = 2
const CHORD_STAYS = 14

const OUT_SPEED = 21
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
  const foe = foeWith(run, bee.foe)
  if (foe) return foe
  const next = nextFoe(run, bee)
  if (!next) return undefined
  bee.foe = next.id
  setTask(bee, "out")
  return next
}

/**
 * Whoever has no honey on has a hand free for them. So she can open a fight from
 * afar, but then a bee lies at the feet of her foe, and she has to go there.
 */
const swat = (run: Run, bee: Bee, foe: Foe) => {
  setTask(bee, "down")
  // Towards her, or it would lie behind a foe that she can't get past.
  bee.vx = foe.x < run.hero.x ? 3 : -3
  bee.vy = -9
  tell(run, "swatted", middleOf(bee))
}

/** One that has just got there. Only honey has it bite so that it is felt. */
const comeDown = (state: BeekeeperKnack, run: Run, bee: Bee, foe: Foe) => {
  const isFirst = !state.bees.some(
    (one) => one.task === "sting" && one.foe === foe.id,
  )
  setTask(bee, "sting")
  const isChord = run.stats.way === "tuningFork"
  if (!hasHoney(state, run.step, foe.id)) {
    if (stingFoe(run, foe, run.stats.beeDamage)) {
      tell(run, "sting", middleOf(bee))
    }
  } else {
    const part = isChord ? CHORD_DAMAGE : FIRST_DAMAGE
    const damage = run.stats.beeDamage * HONEYED * part
    const way = bee.vx < 0 ? -1 : 1
    // It is used to them once one is on it. So nobody is held for ever by sending more.
    const how = { kind: "knack", push: FIRST_PUSH, isLight: !isFirst } as const
    hurtFoe(run, foe, damage, way, how)
  }
  if (isChord) {
    const all = state.bees.filter(({ foe: id }) => id === foe.id).length
    soundChord(craftIn(run.hero, "tuningFork"), run, foe, all)
  }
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
  // Honey it finds without her.
  if (!hasHoney(state, run.step, bee.foe) && isLost(bee, run)) {
    tell(run, "lost", middleOf(bee))
    bee.astray = 0
    setTask(bee, "home")
    return
  }
  if (bee.foe === IN_SMOKE) {
    stingInSmoke(state, run, bee, i)
    return
  }
  const foe = foeOf(run, bee)
  if (!foe) {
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
  const isThere = flyTo(bee, around, OUT_SPEED, bee.task === "out" ? 0.4 : 0.5)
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
  if (!hasHoney(state, run.step, foe.id)) {
    swat(run, bee, foe)
    return
  }
  if (stingFoe(run, foe, sting)) tell(run, "sting", middleOf(bee))
  bee.stings -= 1
  if (bee.stings === 0) setTask(bee, "home")
}

export const beekeeper: Knack<BeekeeperKnack> = {
  create: () => ({
    of: "beekeeper",
    bees: [],
    lift: null,
    flung: null,
    hung: null,
    honey: {},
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
    const { bees } = state
    bees.forEach((bee, i) => {
      holdStill(bee)
      bee.taskSteps += 1
      if (bee.task === "down") lie(run, bee)
      else if (bee.task === "home") flyHome(run, bee, i)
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
    state.hung = null
    state.honey = {}
    gather(state, run)
  },
}
