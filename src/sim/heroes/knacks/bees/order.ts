import { type Box, middleOf, overlaps } from "@/src/sim/body"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import type { Hero } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { boxesOf } from "@/src/sim/stepFoes"
import { cutShots } from "@/src/sim/stepShots"
import { craftIn } from "@/src/sim/craft"
import { puff } from "@/src/sim/weapons/ways/smoker"
import {
  type Bee,
  type BeekeeperKnack,
  IN_SMOKE,
  setTask,
  smear,
  tell,
} from "./bee"

/*
 * Her dipper is a baton, and no weapon: it only opens chests and the like. Each stroke
 * of it sends one more bee to whom it points at, and all that are out along with it.
 * A smoker sends them into its cloud instead, and a tuning fork all of them at once.
 * But whoever it touches has honey on, and there they sting much harder.
 */

/** They go home soon if she doesn't send them again: none of them fights alone. */
export const STINGS = 4
const POINTS_FAR = 900
/** Whoever is a little to the side of where it points is meant as well. */
const LEAST_AHEAD = 0.45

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

/** All that are at home go to a foe as one, for one sting. */
const sendAll = (state: BeekeeperKnack, run: Run, foe: Foe) => {
  const all = state.bees.filter((bee) => canGo(state, bee))
  for (const bee of all) {
    Object.assign(bee, { foe: foe.id, stings: 1 })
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
    if (bee === next) bee.stings = STINGS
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
/** So far to each side it gets what hangs over her, while she holds it up. */
const UP_ASIDE = 70

/** All that she could dab honey on from where she is, ahead of her or over her. */
export const inDipperReach = (
  hero: Hero,
  { reach, over }: Pick<Stats, "reach" | "over">,
): Box => {
  const { x, y, facing, height, width, held } = hero
  if (held.up) {
    return {
      left: x - UP_ASIDE,
      right: x + UP_ASIDE,
      top: y - height - reach,
      bottom: y - height / 2,
    }
  }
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
  return inDipperReach(hero, stats)
}

const bat = (state: BeekeeperKnack, run: Run) => {
  const box = dipperBox(run)
  if (!box) return
  cutShots(run, box)
  for (const foe of run.rooms[run.at].foes) {
    if (boxesOf(foe).some((one) => overlaps(box, one))) smear(state, run, foe)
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
  state.rest = run.stats.beeRest
  tell(run, "point", middleOf(hero))
}

export const stepDipper = (state: BeekeeperKnack, run: Run) => {
  state.rest = Math.max(0, state.rest - 1)
  point(state, run)
  bat(state, run)
}

/** Whom the others are on. */
const sameFoe = ({ bees }: BeekeeperKnack, run: Run) =>
  bees
    .filter(({ task }) => task === "out" || task === "sting")
    .map(({ foe }) => foeWith(run, foe))
    .find((foe) => foe !== undefined)

/** Looks whether a new stroke has begun, with whatever is in her hand. */
export const readStroke = (state: BeekeeperKnack, run: Run) => {
  if (run.hero.swings === state.stroke) return
  state.stroke = run.hero.swings
  if (run.stats.way === "smoker") {
    puff(craftIn(run.hero, "smoker"), run)
    sendIntoSmoke(state, run)
    return
  }
  const foe = pointedAt(run.hero, run.rooms[run.at].foes) ?? sameFoe(state, run)
  if (foe) send(state, run, foe)
}
