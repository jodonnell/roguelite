import {
  type Box,
  boxOf,
  type Direction,
  middleOf,
  overlaps,
} from "@/src/sim/body"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { natureOf } from "@/src/sim/stepFoes"
import { isHeavy } from "./heavy"
import { tellCraft, type Way } from "./way"

/*
 * Whoever the wind-up key hits has a little key of its own in its back, which each more
 * hit turns further. A door slammed on it, or ridden through it, pulls that out: then it
 * whirs off that way like a toy, into all who stand there, until a wall stops it or the spring is run
 * down. Who is too heavy for that has the spring go off inside.
 */

type Wound = Readonly<{
  foe: number
  turns: number
  /** The step in which it was turned last. */
  since: number
  /** A slam or a dash has rammed it, and sends it this way. */
  rammed?: Direction
}>
/** One that is on its way. */
type Whir = {
  foe: number
  way: Direction
  turns: number
  left: number
  struck: number[]
}
export type WindupKeyCraft = {
  of: "windupKey"
  /** All that have a key in their backs. */
  wound: readonly Wound[]
  whirs: Whir[]
}

export const MOST_TURNS = 5
/** What gives many small hits doesn't turn it with each of them. */
const TURN_REST = 5
/**
 * How fast one whirs off, and what each turn adds. That is faster than a dash, so that it
 * is seen to go, and like a toy it gets slower until it stands.
 */
const SPEED = { least: 21, turn: 2.2, last: 6 }
/** For how many steps it goes. */
const LASTS = { least: 14, turn: 5 }
/** What the spring takes from the foe and from whom it meets, in blows. */
const SPRING = { least: 0.5, turn: 0.5 }
/** What a dash still reaches beside the hero. */
const ASIDE = 26
const SAFE_STEPS = 16
/** For so long it only sees stars after it. */
const DAZED_STEPS = 45
/** A stunned foe loses this part of its speed in each step, and is given it back. */
const BRAKING = 0.86
/** It turns round so often as it goes. */
const TURN_ROUND = 4

const lastsFor = (turns: number) => LASTS.least + LASTS.turn * turns

const springOf = ({ stats }: Run, turns: number) =>
  stats.damage * (SPRING.least + SPRING.turn * turns)

/** All that the dash has gone through in this step: some heroes are there at once. */
const dashBox = ({ hero }: Run): Box => {
  const { left, right, top, bottom } = boxOf(hero)
  const gone = hero.x - hero.wasX
  return {
    left: left - Math.max(0, gone) - ASIDE,
    right: right - Math.min(0, gone) + ASIDE,
    top,
    bottom,
  }
}

/** The spring is run down, or has met a wall. */
const stop = (run: Run, foe: Foe, { way, turns }: Whir) => {
  const at = { ...middleOf(foe) }
  const force = turns / MOST_TURNS
  foe.vx = 0
  foe.stunSteps = 0
  foe.dazedSteps = DAZED_STEPS
  tellCraft(run, "windupKey", "bonk", at, { force, reach: foe.width / 2 })
  hurtFoe(run, foe, springOf(run, turns), way, { kind: "throw", push: 0.3 })
}

const letGo = (
  state: WindupKeyCraft,
  run: Run,
  { foe: id, turns, rammed }: Wound,
) => {
  state.wound = state.wound.filter(({ foe }) => foe !== id)
  const foe = foeWith(run, id)
  if (!foe) return
  const { hero } = run
  const way: Direction = rammed ?? (hero.dashWay || hero.facing)
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
  const force = turns / MOST_TURNS
  tellCraft(run, "windupKey", "lets", middleOf(foe), { force })
  const whir = {
    foe: id,
    way,
    turns,
    left: lastsFor(turns),
    struck: [id],
  }
  if (!isHeavy(foe)) {
    state.whirs.push(whir)
    return
  }
  const at = middleOf(foe)
  tellCraft(run, "windupKey", "bonk", at, { force, reach: foe.width / 2 })
  hurtFoe(run, foe, springOf(run, turns), way, { kind: "throw", push: 0 })
}

/** Tells whether it goes on. */
const whirOn = (run: Run, whir: Whir): boolean => {
  const foe = foeWith(run, whir.foe)
  if (!foe) return false
  // It has just been put on its way, and a wall that it stood at doesn't count.
  const isNew = whir.left === lastsFor(whir.turns)
  whir.left -= 1
  if (whir.left <= 0 || (foe.hitWall && !isNew)) {
    stop(run, foe, whir)
    return false
  }
  const first = SPEED.least + SPEED.turn * whir.turns
  const speed =
    SPEED.last + (first - SPEED.last) * (whir.left / lastsFor(whir.turns))
  foe.vx = (whir.way * speed) / BRAKING
  if (natureOf(foe).flies) foe.vy = 0
  // Stunned it does nothing, and dazed it hurts nobody.
  foe.stunSteps = 2
  foe.dazedSteps = 2
  if (whir.left % TURN_ROUND === 0) foe.facing = foe.facing > 0 ? -1 : 1
  const damage = springOf(run, whir.turns)
  const { struck, way } = whir
  if (
    hitIn(run, boxOf(foe), () => damage, {
      kind: "throw",
      struck,
      wayTo: () => way,
    })
  ) {
    const force = whir.turns / MOST_TURNS
    tellCraft(run, "windupKey", "bump", middleOf(foe), { force })
  }
  return true
}

export const windupKey: Way<WindupKeyCraft> = {
  create: () => ({ of: "windupKey", wound: [], whirs: [] }),
  hit(state, run, { foe, kind, direction }) {
    if (kind === "find" || kind === "throw" || foe.health <= 0) return
    if (state.whirs.some((whir) => whir.foe === foe.id)) return
    const was = state.wound.find((one) => one.foe === foe.id)
    if (kind === "knack" || run.hero.move === "dash") {
      // His door lets it go, and doesn't wind it.
      state.wound = state.wound.map((one) =>
        one === was ? { ...one, rammed: direction } : one,
      )
      return
    }
    if (was && run.step - was.since < TURN_REST) return
    const turns = Math.min(MOST_TURNS, (was?.turns ?? 0) + 1)
    state.wound = [
      ...state.wound.filter((one) => one !== was),
      { foe: foe.id, turns, since: run.step },
    ]
    if (was?.turns === turns) return
    const what = turns === MOST_TURNS ? "tight" : was ? "winds" : "sticks"
    const force = turns / MOST_TURNS
    tellCraft(run, "windupKey", what, middleOf(foe), { force })
  },
  step(state, run) {
    const box = run.hero.move === "dash" ? dashBox(run) : null
    for (const wound of state.wound) {
      const foe = foeWith(run, wound.foe)
      const isMet = !!box && !!foe && overlaps(box, boxOf(foe))
      if (isMet || wound.rammed) letGo(state, run, wound)
    }
    state.wound = state.wound.filter(({ foe }) => foeWith(run, foe))
    state.whirs = state.whirs.filter((whir) => whirOn(run, whir))
  },
  enteredRoom(state) {
    state.wound = []
    state.whirs = []
  },
}
