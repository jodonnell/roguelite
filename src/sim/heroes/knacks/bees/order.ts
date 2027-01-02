import { type Box, middleOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Hero } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { boxesOf } from "@/src/sim/stepFoes"
import { cutShots } from "@/src/sim/stepShots"
import { blowOn } from "@/src/sim/tricks"
import { craftIn } from "@/src/sim/craft"
import { puff } from "@/src/sim/weapons/ways/smoker"
import {
  type Bee,
  type BeekeeperKnack,
  type DipperAim,
  hasHoney,
  HEARS,
  IN_SMOKE,
  setTask,
  smear,
  tell,
} from "./bee"

/*
 * Each stroke of her dipper dabs honey on all that it touches, and sends one more bee there,
 * and all that are out along with it. They go for honey and for nothing else, so a stroke
 * through the air sends nobody. A smoker sends them into its cloud instead, and a tuning
 * fork all of them at once.
 */

const POINTS_FAR = 900
/** Whoever is a little to the side of where it points is meant as well. */
const LEAST_AHEAD = 0.45
/**
 * What a dab takes from who has no honey on yet, whom it stops as well, and from others. It is
 * sticky: nobody is pushed out of reach by it.
 */
const FRESH = { damage: 2, push: 0.08 }
const AGAIN = { damage: 1, push: 0 }

/** Who is meant by a stroke, with the arrows that are held. */
export const pointedAt = (
  hero: Hero,
  foes: readonly Foe[],
): Foe | undefined => {
  const { held, facing } = hero
  const down = Number(held.down) - Number(held.up)
  const aside = Number(held.right) - Number(held.left)
  const x = aside || (down === 0 ? facing : 0)
  const long = Math.hypot(x, down)
  const from = middleOf(hero)
  const awayOf = (foe: Foe) => {
    const to = middleOf(foe)
    const [right, below] = [to.x - from.x, to.y - from.y]
    const far = Math.hypot(right, below)
    const ahead = (right * x + below * down) / (long * Math.max(1, far))
    // What touches her is ahead wherever it is.
    const isMeant = ahead > LEAST_AHEAD || far < hero.height * 0.7
    return isMeant && far < POINTS_FAR ? far * (1.6 - ahead * 0.6) : Infinity
  }
  return foes
    .map((foe) => ({ foe, away: awayOf(foe) }))
    .filter(({ away }) => away < Infinity)
    .sort((a, b) => a.away - b.away)[0]?.foe
}

/** Who can be sent: in the air she has none but those that carry her. */
const canGo = ({ lift }: BeekeeperKnack, { task }: Bee) =>
  task === "home" || (lift?.foe === null && task === "carry")

/** All that are at home go to a foe as one, and sting once. */
const sendAll = (state: BeekeeperKnack, run: Run, foe: Foe) => {
  const all = state.bees.filter((bee) => canGo(state, bee))
  for (const bee of all) {
    bee.foe = foe.id
    setTask(bee, "out")
  }
  if (all.length === 0) return
  craftIn(run.hero, "tuningFork").sent = "out"
  tell(run, "send", middleOf(all[0]))
}

/** One more goes into the cloud that she has just puffed, and the others with it. */
const sendIntoSmoke = (state: BeekeeperKnack, run: Run) => {
  const next = state.bees.find((bee) => canGo(state, bee))
  for (const bee of state.bees) {
    const isOut = bee.task === "out" || bee.task === "sting"
    if (bee !== next && !isOut) continue
    bee.foe = IN_SMOKE
    setTask(bee, "out")
  }
  if (next) tell(run, "send", middleOf(next))
}

export const send = (state: BeekeeperKnack, run: Run, foe: Foe) => {
  const { way } = run.stats
  if (way === "tuningFork") return sendAll(state, run, foe)
  if (way === "smoker") {
    puff(craftIn(run.hero, "smoker"), run, foe)
    return sendIntoSmoke(state, run)
  }
  const next =
    state.bees.find(({ task }) => task === "home") ??
    state.bees.find((bee) => canGo(state, bee))
  for (const bee of state.bees) {
    const isElsewhere =
      (bee.task === "out" || bee.task === "sting") && bee.foe !== foe.id
    if (bee !== next && !isElsewhere) continue
    bee.foe = foe.id
    setTask(bee, "out")
  }
  if (next) tell(run, "send", middleOf(next))
}

/** Whether she points in this step, which is all the swing that she has. */
export const hasPointed = ({ hero: { knack }, stats }: Run) =>
  knack?.of === "beekeeper" && knack.rest === stats.beeRest

/**
 * For so long after she pointed her dipper bats away what flies at her, and knocks at
 * whatever isn't alive.
 */
const BATS_STEPS = 8
/** So far to each side it gets what is over or under her. */
const UP_ASIDE = 70

/** Which way a stroke would go now. She turns in the very step in which she strikes. */
export const aimOf = ({ held, facing, isGrounded }: Hero): DipperAim => {
  const aside = Number(held.right) - Number(held.left)
  return {
    way: held.up ? "up" : held.down && !isGrounded ? "down" : "ahead",
    facing: aside === 0 ? facing : aside > 0 ? 1 : -1,
  }
}

/** All that she could dab honey on from where she is: ahead of her, over her or under her. */
export const inDipperReach = (
  { x, y, height, width }: Hero,
  { reach, over }: Pick<Stats, "reach" | "over">,
  { way, facing }: DipperAim,
): Box => {
  const sides = { left: x - UP_ASIDE, right: x + UP_ASIDE }
  if (way === "up") {
    return { ...sides, top: y - height - reach, bottom: y - height / 2 }
  }
  if (way === "down")
    return { ...sides, top: y - height / 2, bottom: y + reach }
  const tip = x + facing * reach
  const heel = x - (facing * width) / 2
  return {
    left: Math.min(tip, heel),
    right: Math.max(tip, heel),
    top: y - height - over,
    bottom: y,
  }
}

/** Where the dipper is while it does that. */
export const dipperBox = ({ hero, stats }: Run): Box | null => {
  const { knack } = hero
  if (knack?.of !== "beekeeper" || knack.rest <= stats.beeRest - BATS_STEPS) {
    return null
  }
  return inDipperReach(hero, stats, knack.aim)
}

const awayFrom = (hero: Hero, foe: Foe) => (foe.x < hero.x ? -1 : 1)

/** It lands with a smack, each foe once in a stroke. */
const dab = (state: BeekeeperKnack, run: Run, foe: Foe) => {
  const { hero, stats } = run
  if (hero.struck.includes(foe.id) || foe.safeSteps > 0) return
  hero.struck.push(foe.id)
  const isFresh = !hasHoney(state, run.step, foe.id)
  const { damage, push } = isFresh ? FRESH : AGAIN
  smear(state, run, foe)
  const { aim } = state
  const way = aim.way === "ahead" ? aim.facing : awayFrom(hero, foe)
  const how = { kind: "knack", push, isLight: !isFresh } as const
  hurtFoe(run, foe, blowOn(run, foe, stats.damage * damage, way), way, how)
}

const bat = (state: BeekeeperKnack, run: Run) => {
  const box = dipperBox(run)
  if (!box) return
  cutShots(run, box)
  for (const foe of run.rooms[run.at].foes) {
    if (boxesOf(foe).some((one) => overlaps(box, one))) dab(state, run, foe)
  }
  hitIn(run, box, () => 0, { kind: "swing", sparesFoes: true })
}

/** She points, whatever else she is at. No arm of hers gets in anybody's way. */
const point = (state: BeekeeperKnack, run: Run) => {
  const { hero } = run
  if (state.rest > 0) return
  // That is a plunge, as it is of all.
  if (hero.move === "free" && hero.held.down && !hero.isGrounded) return
  const isAble = hero.move === "free" || hero.move === "knack"
  if (!isAble || (hero.attackWait === 0 && !hero.held.attack)) return
  hero.attackWait = 0
  hero.struck = []
  hero.swings += 1
  state.aim = aimOf(hero)
  state.rest = run.stats.beeRest
  tell(run, "point", middleOf(hero))
}

export const stepDipper = (state: BeekeeperKnack, run: Run) => {
  state.rest = Math.max(0, state.rest - 1)
  point(state, run)
  bat(state, run)
}

/** Who has honey on, and is near enough to hear of. */
const honeyed = (state: BeekeeperKnack, run: Run) =>
  run.rooms[run.at].foes.filter(
    ({ id, x, width }) =>
      hasHoney(state, run.step, id) &&
      Math.abs(x - run.hero.x) - width / 2 < HEARS,
  )

/** Whom the others are on. */
const sameFoe = ({ bees }: BeekeeperKnack, foes: readonly Foe[]) =>
  foes.find(({ id }) =>
    bees.some(
      ({ task, foe }) => (task === "out" || task === "sting") && foe === id,
    ),
  )

/** Sends one for each stroke, as soon as there is honey where it points. */
export const readStroke = (state: BeekeeperKnack, run: Run) => {
  if (run.hero.swings === state.stroke) return
  if (run.stats.way === "smoker") {
    state.stroke = run.hero.swings
    puff(craftIn(run.hero, "smoker"), run)
    sendIntoSmoke(state, run)
    return
  }
  if (!dipperBox(run)) return
  const foes = honeyed(state, run)
  const foe = pointedAt(run.hero, foes) ?? sameFoe(state, foes)
  if (!foe) return
  state.stroke = run.hero.swings
  send(state, run, foe)
}
