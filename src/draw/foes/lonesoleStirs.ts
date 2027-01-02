import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { CLOMP, clompOf, REST, WINDUP } from "@/src/sim/foes/lonesole"
import type { FoeGlass } from "./figure"
import { type Flinch, flinchOf, recoil, toss } from "./flinch"
import { together } from "./together"

/*
 * All of a Lonesole that moves by itself: how it waits for the other one, trudges, turns on
 * its heel, flies, and tugs at its sole.
 */

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

/** For so many steps it turns round on its heel. */
const TURNS = 12
/** It is never flat, however it is turned. */
const THIN = 0.4
/** A figure makes itself so narrow in the first steps after a turn: not this one. */
const NARROWED = [0.5, 0.85]

const swing = (part: number) => part * part * (3 - 2 * part)
/** From 0 up to 1, softly, between two steps. */
const rising = (at: number, from: number, to: number) =>
  swing(clamp((at - from) / (to - from), 0, 1))
/** And down again. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.min(1, 2.2 * Math.sin((Math.PI * (at - from)) / (to - from)) ** 2)

type Seen = Readonly<{
  facing: number
  /** For how many steps it has looked this way. */
  since: number
  /** How far its way is off straight up or down, while it flies. */
  slant: number
}>
const seen = new WeakMap<Foe, Seen>()
const lookAt = (foe: Foe, ahead: number, down: number): Seen => {
  const last = seen.get(foe) ?? { facing: foe.facing, since: TURNS, slant: 0 }
  const now = {
    facing: foe.facing,
    since: last.facing === foe.facing ? last.since + 1 : 0,
    slant:
      foe.mood === "strike" && Math.abs(down) > 12
        ? Math.atan2(ahead, Math.abs(down))
        : last.slant,
  }
  seen.set(foe, now)
  return now
}

/** Its heel stays where it is, and its toe goes all the way round. */
const turns = (since: number): Pose => {
  if (since >= TURNS) return {}
  const part = since / TURNS
  const way = -Math.cos(Math.PI * swing(part))
  const flat = Math.abs(way) < THIN ? THIN * (way < 0 ? -1 : 1) : way
  const up = Math.sin(Math.PI * part)
  return {
    all: { wide: flat / (NARROWED[since] ?? 1) - 1 },
    boot: { turn: -up * 0.1 },
    shaft: { turn: -up * 0.06 },
  }
}

const stands = (time: number): Pose => {
  const at = time % 460
  const breath = Math.sin(time * 0.06)
  const late = Math.sin(time * 0.06 - 1)
  // It taps its toe, as it has been waiting for so long.
  const taps =
    during(at, 30, 122) * Math.max(0, Math.sin((at - 30) * 0.205)) ** 0.7
  // It looks back. Was that the other one?
  const looks = during(at, 165, 262)
  const hears = looks * Math.max(0, Math.sin(at * 0.34))
  // It wasn't.
  const sighs = during(at, 300, 395)
  const shivers = sighs * Math.sin(time * 0.8)
  return {
    boot: { turn: -taps * 0.1 },
    foot: { turn: -taps * 0.05 - sighs * 0.16 - breath * 0.008 },
    sole: { turn: taps * 0.03 },
    gullet: { tall: taps * 0.1 + sighs * 0.34, turn: -sighs * 0.06 },
    shaft: {
      tall: breath * 0.035 + looks * 0.1 - sighs * 0.15,
      turn: taps * 0.08 - looks * 0.07 + sighs * 0.07 + late * 0.018,
      wide: -breath * 0.015 + sighs * 0.05,
    },
    loopBack: {
      turn: looks * 0.55 + hears * 0.4 - sighs * 0.55 + late * 0.05,
    },
    loopFront: {
      turn: -looks * 0.35 + hears * 0.2 + sighs * 0.6 - late * 0.05,
    },
    eyes: { x: -looks * 13, y: -looks * 2 + sighs * 2 },
    lidBack: {
      x: -looks * 10,
      y: -looks * 5 + sighs * 6 + breath,
      turn: -sighs * 0.2,
    },
    lidFront: {
      x: -looks * 10,
      y: -looks * 5 + sighs * 6 + breath,
      turn: sighs * 0.25,
    },
    strap: { turn: taps * 0.2 + shivers * 0.08 },
  }
}

/** Toe up, all of it goes along on its heel, and down it comes. */
const trudges = (at: number): Pose => {
  const { lifts, lands, every } = CLOMP
  const up = rising(at, 0, lifts) * (1 - clamp((at - lands + 5) / 5, 0, 1) ** 2)
  const pushed = rising(at, lifts - 2, lifts + 5) - rising(at, lands, lands + 8)
  const lands1 = at < lands ? 0 : Math.exp(-(at - lands) / 5)
  const settles = lands1 * Math.cos((at - lands) * 0.6)
  const leans = rising(at, 2, lifts) - rising(at, lands - 6, every - 6)
  return {
    boot: { turn: -up * 0.27 },
    foot: { turn: -up * 0.07 - lands1 * 0.05 },
    gullet: { tall: up * 0.12 },
    shaft: {
      turn: leans * 0.34 - pushed * 0.2 + settles * 0.12,
      tall: up * 0.05 - settles * 0.24,
      wide: settles * 0.07,
    },
    cuff: { tall: settles * 0.15 },
    loopBack: { turn: pushed * 0.3 - settles * 0.5 },
    loopFront: { turn: pushed * 0.25 + settles * 0.5 },
    lidBack: { y: settles * 6, turn: up * 0.15 },
    lidFront: { y: settles * 6, turn: up * 0.1 },
  }
}

/** So much of what is hidden is there. */
const lit = (part: number) => ({ wide: part > 0 ? 1 : 0, tall: part })

/** It totters on its heel, and its jaw strains to open further. */
const gapes = ({ moodSteps }: Foe): Pose => {
  const { gapes: from, claps, ends } = WINDUP
  const held = rising(moodSteps, from - 8, claps)
  const isUp = moodSteps < claps ? held : 0
  const sway = Math.sin(moodSteps * 0.42) * isUp
  const strains = Math.sin(moodSteps * 1.7) * isUp
  // Crouching, it is pressed together further and further, like a spring.
  const ducks = rising(moodSteps, claps + 3, ends)
  const shakes = Math.sin(moodSteps * 2.2) * ducks
  return {
    boot: { turn: sway * 0.06 },
    foot: { turn: strains * 0.014 },
    sole: { turn: -strains * 0.02 },
    shaft: {
      turn: -sway * 0.13 - ducks * 0.05 + shakes * 0.03,
      tall: -ducks * 0.14,
    },
    all: { tall: -ducks * 0.06, x: shakes * 1.2 - ducks * 4 },
    loopBack: { turn: -ducks * 0.35 },
    loopFront: { turn: ducks * 0.35 },
    strap: { turn: sway * 0.5 },
    blaze: lit(0.5 * isUp + rising(moodSteps, claps, ends)),
  }
}

/**
 * Its toe goes first on the way up. At the top it bows over whoever is down there, with its
 * mouth open, and then all of its sole comes down at once.
 */
const flies = ({ moodSteps }: Foe, down: number, slant: number): Pose => {
  const way = clamp(down / 19, -1, 1)
  const [rises, falls] = [Math.max(0, -way), Math.max(0, way)]
  const bows = moodSteps > 3 ? swing(1 - Math.abs(way)) : 0
  const smears = moodSteps > 0 && moodSteps < 6 ? 1 - moodSteps / 8 : 0
  const late = Math.sin(moodSteps * 0.5)
  // It can't wait, and snaps at the air all the way down.
  const snaps = falls * (0.55 + 0.45 * Math.sin(moodSteps * 0.95))
  return {
    all: { tall: falls * 0.07, wide: -falls * 0.04 },
    boot: { turn: -rises * 0.3 + bows * 0.32 - falls * 0.03 },
    foot: { turn: -bows * 0.46 - snaps * 0.26 },
    gullet: {
      tall: bows * 0.9 + snaps * 0.8,
      turn: -bows * 0.2 - snaps * 0.16,
    },
    shaft: {
      turn: rises * 0.34 + bows * 0.16 + snaps * 0.16 - falls * 0.05,
      tall: rises * 0.02 - bows * 0.26 + falls * 0.02 - snaps * 0.08,
      wide: bows * 0.06 - falls * 0.03,
    },
    loopBack: { turn: -rises * 0.6 + bows * 0.3 + falls * 1.05 + late * 0.06 },
    loopFront: { turn: rises * 0.7 - bows * 0.3 - falls * 1.05 - late * 0.06 },
    eyes: { y: bows * 4 + falls * 4, x: bows * 3 + falls * 2 },
    lidBack: { y: bows * -4 },
    lidFront: { y: bows * -4 },
    blaze: lit(1),
    trail: { ...lit(smears * 1.6), turn: slant * 0.7 },
  }
}

/** Its sole sticks to the floor. It tugs at it, pants, tugs again, and tears it off. */
const sticks = ({ moodSteps }: Foe, slant: number): Pose => {
  const { tugs, tears, ends } = REST
  const pull = (from: number) => during(moodSteps, from, from + 22)
  // The second time it does so with all its might.
  const tug = Math.max(...tugs.map((from, i) => pull(from) * (0.75 + i * 0.35)))
  const shakes = Math.sin(moodSteps * 1.5) * tug
  const pants =
    Math.sin(moodSteps * 0.3) *
    rising(moodSteps, 8, 16) *
    (1 - rising(moodSteps, tears - 8, tears)) *
    (1 - tug)
  const free = during(moodSteps, tears, ends)
  const smears = moodSteps < 4 ? 1 - moodSteps / 5 : 0
  return {
    foot: { turn: -tug * 0.26 + pants * 0.02 - free * 0.1 + shakes * 0.015 },
    sole: { turn: -free * 0.06 },
    boot: { turn: -free * 0.16 },
    gullet: { tall: tug * 0.5 + free * 0.2, turn: -tug * 0.16 },
    shaft: {
      turn: -tug * 0.34 + shakes * 0.03,
      tall: tug * 0.16 + pants * 0.06 + free * 0.16,
    },
    loopBack: { turn: pants * 0.12 + tug * 0.5 },
    loopFront: { turn: -pants * 0.12 - tug * 0.5 },
    lidBack: { turn: tug * 0.45, y: pants * 2 },
    lidFront: { turn: -tug * 0.1, y: pants * 2 },
    tongue: { turn: pants * 0.1, wide: pants * 0.05, tall: -tug * 0.3 },
    blaze: lit(Math.max(0, 1 - moodSteps / 9)),
    // It points up, and is hidden at -1.
    wake: {
      wide: smears > 0 ? 1 : 0,
      tall: smears > 0 ? -smears * 1.5 : 0,
      turn: -slant,
    },
  }
}

/** For how many steps its tongue has been in again. A blow ends its rest at once. */
const tongueIn = new WeakMap<Foe, number>()
const HOLDS_TONGUE = 20
const sinceTongue = (foe: Foe): number => {
  const since =
    foe.mood === "rest" ? 0 : (tongueIn.get(foe) ?? HOLDS_TONGUE) + 1
  tongueIn.set(foe, since)
  return since
}

/** It folds like a bellows, its tongue flies out of it, and its toe goes up. */
const flinches = (flinch: Flinch, since: number): Pose => {
  const thrown = recoil(flinch)
  const up = toss(flinch, 18)
  // Only as much as isn't out already.
  const tongue = Math.min(0.75, up * 1.2, since / HOLDS_TONGUE)
  return {
    boot: { turn: flinch.away * Math.max(0, thrown) * 0.16 },
    foot: { turn: -Math.max(0, thrown) * 0.18 },
    gullet: { tall: Math.max(0, thrown) * 0.5 },
    shaft: {
      tall: -thrown * 0.4,
      wide: thrown * 0.12,
      turn: -flinch.away * thrown * 0.3,
    },
    cuff: { tall: thrown * 0.25, turn: thrown * 0.14 },
    tongue: { wide: tongue, tall: tongue, turn: -thrown * 0.5 },
    loopBack: { turn: up * 1.1 - thrown * 0.4 },
    loopFront: { turn: -up * 1.1 + thrown * 0.4 },
    lidBack: { y: up * 5, turn: up * 0.4 },
    lidFront: { y: up * 5, turn: -up * 0.3 },
    strap: { turn: thrown * 0.6 },
  }
}

const acting = (foe: Foe, time: number, down: number, slant: number): Pose => {
  if (foe.isAsleep || foe.attack === "dropped") return {}
  switch (foe.mood) {
    case "idle": {
      const at = clompOf(foe)
      return at < 0 ? stands(time) : trudges(at)
    }
    case "windup":
      return gapes(foe)
    case "strike":
      return flies(foe, down, slant)
    case "rest":
      return sticks(foe, slant)
  }
}

export const stirLonesole: Stirs = ({ foe, time, ahead, down }) => {
  const { since, slant } = lookAt(foe, ahead, down)
  const flinch = flinchOf(foe)
  const inAgain = sinceTongue(foe)
  return together(
    turns(since),
    acting(foe, time, down, slant),
    flinch && foe.mood !== "strike" ? flinches(flinch, inAgain) : {},
  )
}
