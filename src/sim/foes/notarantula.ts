import { boxOf } from "@/src/sim/body"
import { draw, pick } from "@/src/sim/random"
import { openingOf } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero } from "./foe"
import { opensFor } from "./opening"
import {
  callFor,
  harmsIn,
  hitBy,
  isDelivered,
  LEFT,
  stepThings,
} from "./notarantulaThings"
import {
  antic,
  type Clause,
  setWill,
  type ThingName,
  willOf,
} from "./notarantulaWill"

/** How she is after each time that she has cracked. */
type Phase = Readonly<{
  /** With so much of her health left, this begins. */
  from: number
  /** How long she reads, as a part of what she does at first. */
  pace: number
  /** What she writes, page by page. These first, one after the other, and then any. */
  fresh: readonly (readonly ThingName[])[]
  rounds: readonly (readonly ThingName[])[]
  /** The first two are read together. */
  isTied: boolean
  /** She doesn't wait until all is over before she takes the next one. */
  isHasty: boolean
  fury: number
}>

const HEALTH = 1040
export const WAKE_STEPS = 84
const SKIPS_AFTER = 130
const SKIPS_FROM = 20
const CRACK_STEPS = 46
/** So long the ink takes, and one page more a little longer. */
const WRITE_STEPS = 34
const PAGE_STEPS = 12
const BRISK_PACE = 0.78
const REST_STEPS = 16
/** Before she takes the next one she looks over her spectacles. */
const ROUND_RESTS = 20

/** She stands between two pages. */
const DESKS = [660, 1260] as const
const WALKS = 9.5
/** She only crosses over if that gets her so much farther from the hero. */
const WORTH_IT = 260

/** As she reads, a blow does less. What she holds has all of her heart. */
const BUSY_SOFT = 0.62
const TOUCHED_SOFT = 1.55
/**
 * Whoever is farther off than this for so long isn't heard by her, and she goes by what is
 * written. She reads faster then, and blows from there hardly get through her papers.
 */
const HEARS = 290
const APART = 80
/** It is forgiven this soon at the latest, a third of it in steps. */
const FORGIVES = 180
const APART_SOFT = 0.3
const APART_PACE = 0.8
const ASKS_EVERY = 600

const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    fresh: [["bath"], ["carpet", "bath"], ["silver", "carpet"]],
    rounds: [
      ["bath", "silver"],
      ["carpet", "bath"],
      ["silver", "carpet"],
    ],
    isTied: false,
    isHasty: false,
    fury: 1.15,
  },
  {
    from: 0.72,
    pace: 0.9,
    fresh: [
      ["tea", "carpet", "cat"],
      ["bath", "tea", "silver"],
    ],
    rounds: [
      ["silver", "bath", "cat"],
      ["tea", "silver", "bath"],
      ["carpet", "tea", "cat"],
      ["bath", "carpet", "cat"],
    ],
    isTied: false,
    isHasty: true,
    fury: 1.3,
  },
  {
    from: 0.4,
    pace: 0.84,
    fresh: [
      ["bath", "carpet", "cat"],
      ["silver", "carpet", "bath"],
    ],
    rounds: [
      ["bath", "silver", "cat"],
      ["carpet", "silver", "bath"],
      ["bath", "carpet", "cat"],
      ["cat", "bath", "silver"],
    ],
    isTied: true,
    isHasty: true,
    fury: 1.45,
  },
]

const phaseOf = ({ cracks }: Foe) => PHASES[cracks]
const isThing = (name: string): name is ThingName => name in LEFT

/** She keeps to the floor, and gets to her desk in her own time. */
const walk = (foe: Foe) => {
  const far = willOf(foe).toX - foe.x
  foe.vx = Math.sign(far) * Math.min(WALKS, Math.abs(far))
  foe.vy = foe.homeY - foe.y
}
const stay = (foe: Foe) => {
  foe.vx = 0
  foe.vy = foe.homeY - foe.y
}

/** Where pages hang: beside her desk, the first on the side of the hero. */
const slotsFor = (foe: Foe, run: Run, count: number): number[] => {
  const { toX } = willOf(foe)
  const beside = toX === DESKS[0] ? [0, 1] : [1, 2]
  if (count > 2) return [0, 1, 2]
  if (count === 2) return beside
  return [run.hero.x < toX ? beside[0] : beside[1]]
}

const write = (foe: Foe, run: Run) => {
  const { hero } = run
  const { fresh, rounds, isTied } = phaseOf(foe)
  const { rounds: count, toX } = willOf(foe)
  const other = toX === DESKS[0] ? DESKS[1] : DESKS[0]
  const gain = Math.abs(other - hero.x) - Math.abs(toX - hero.x)
  if (gain > WORTH_IT) setWill(foe, { toX: other })
  // What she remembers of this family comes before all else.
  const opening = count === 0 ? openingOf(foe, run) : null
  const things =
    opening && isThing(opening)
      ? [opening]
      : (fresh[count] ?? pick(run, rounds))
  const slots = slotsFor(foe, run, things.length)
  const page = things.map((thing, i): Clause => ({
    thing,
    heir: thing === "tea" ? "lord" : "hero",
    slot: slots[i],
    state: "waits",
    isTied: isTied && i === 1,
  }))
  setWill(foe, { page, isSpent: false, age: 0, rounds: count + 1 })
  foe.attack = "write"
  setMood(foe, "idle")
  antic(foe, run, "writes")
}

const writesFor = (foe: Foe) => {
  const { page, isBrisk } = willOf(foe)
  const steps = WRITE_STEPS + PAGE_STEPS * page.length
  return steps * (isBrisk ? BRISK_PACE : 1)
}

/** She begins to read the next page, and the one that is tied to it. */
const readOn = (foe: Foe, run: Run) => {
  const { page, things } = willOf(foe)
  const at = page.findIndex(({ state }) => state === "waits")
  if (at < 0) {
    foe.attack = "round"
    setMood(foe, "rest")
    return
  }
  const isNow = (i: number) => i === at || (i === at + 1 && !!page[i]?.isTied)
  const called = page
    .filter((_, i) => isNow(i))
    .map(({ thing, heir }) => callFor(foe, run, thing, heir))
  setWill(foe, {
    page: page.map((one, i) => (isNow(i) ? { ...one, state: "read" } : one)),
    things: [...things, ...called],
  })
  for (const { name, heir } of called) {
    antic(foe, run, heir === "hero" ? `reads ${name}` : "reads mine")
  }
  foe.attack = page[at].thing
  setMood(foe, "windup")
}

const readsFor = (foe: Foe) => {
  const { isBrisk, page, apart } = willOf(foe)
  const now = page.filter(({ state }) => state === "read")
  const reads = now.map(({ thing }) => LEFT[thing].reads)
  const own = isThing(foe.attack) ? LEFT[foe.attack].reads : 0
  return (
    Math.max(own, ...reads) *
    phaseOf(foe).pace *
    (isBrisk ? BRISK_PACE : 1) *
    (apart > APART ? APART_PACE : 1)
  )
}

const hand = (foe: Foe) => {
  setWill(foe, {
    things: willOf(foe).things.map((one) =>
      one.phase === "warns" ? { ...one, phase: "comes", steps: 0 } : one,
    ),
  })
  setMood(foe, "strike")
}

/** What she has read is over with: its page falls. */
const finish = (foe: Foe) => {
  setWill(foe, {
    page: willOf(foe).page.map((one) =>
      one.state === "read" ? { ...one, state: "done" } : one,
    ),
  })
}

const wake = (foe: Foe, run: Run) => {
  foe.safeSteps = 2
  stay(foe)
  const isSeen = Math.abs(run.hero.x - willOf(foe).came) > SKIPS_AFTER
  if (isSeen && foe.moodSteps > SKIPS_FROM) foe.moodSteps = WAKE_STEPS
  if (foe.moodSteps < WAKE_STEPS) return
  foe.safeSteps = 0
  antic(foe, run, "looks up")
  write(foe, run)
}

const takePlace = (foe: Foe, run: Run) => {
  const [left, right] = DESKS
  const toX = run.hero.x < foe.homeX ? right : left
  setWill(foe, { came: run.hero.x, toX })
  if (foe.mood === "idle") foe.attack = "wake"
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.attack = "crack"
  setMood(foe, "idle")
  setWill(foe, {
    page: [],
    things: willOf(foe).things.filter(({ phase }) => phase === "held"),
    rounds: 0,
    isBrisk: false,
  })
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
  antic(foe, run, "cracks")
}

/** She holds on to what she was left, and has eyes for nothing else. */
const hold = (foe: Foe, run: Run) => {
  stay(foe)
  const { holds } = willOf(foe)
  setWill(foe, { holds: holds - 1 })
  if (holds > 1) return
  antic(foe, run, "sighs")
  foe.attack = "ready"
  setMood(foe, "rest")
}

const listen = (foe: Foe, run: Run) => {
  const isApart = Math.abs(run.hero.x - foe.x) > HEARS
  const was = willOf(foe).apart
  // A single step closer doesn't make anybody heard.
  const apart = isApart ? was + 1 : Math.max(0, Math.min(was, FORGIVES) - 3)
  setWill(foe, { apart })
  if (isApart && apart % ASKS_EVERY === APART) antic(foe, run, "can't hear")
}

const act = (foe: Foe, run: Run) => {
  if (!foe.will) takePlace(foe, run)
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  const { age } = willOf(foe)
  setWill(foe, { age: age + 1 })
  listen(foe, run)
  const isReading = foe.mood === "windup"
  if (isReading && isThing(foe.attack) && willOf(foe).things.length === 0) {
    setWill(foe, { things: [callFor(foe, run, foe.attack, "hero")] })
  }
  const left = isReading ? readsFor(foe) - foe.moodSteps : 0
  stepThings(foe, run, left)
  if (foe.health <= 0) return
  const next = PHASES.at(foe.cracks + 1)
  if (next && foe.health <= next.from * HEALTH && foe.mood !== "strike") {
    crack(foe, run)
  }
  if (willOf(foe).holds > 0) {
    if (foe.attack !== "touched" && foe.attack !== "crack") {
      if (foe.mood === "windup") {
        // She was in the middle of a page, and begins that anew.
        setWill(foe, {
          page: willOf(foe).page.map((one) =>
            one.state === "read" ? { ...one, state: "waits" } : one,
          ),
          things: willOf(foe).things.filter(({ phase }) => phase !== "warns"),
        })
      } else finish(foe)
      foe.attack = "touched"
      setMood(foe, "rest")
    }
    if (foe.attack === "crack") setWill(foe, { holds: 0 })
    else hold(foe, run)
    return
  }
  switch (foe.mood) {
    case "idle":
      turnToHero(foe, run)
      walk(foe)
      if (foe.attack === "write") {
        if (foe.moodSteps >= writesFor(foe)) readOn(foe, run)
      } else if (foe.attack !== "crack" || foe.moodSteps >= CRACK_STEPS) {
        write(foe, run)
      }
      break
    case "windup":
      turnToHero(foe, run)
      walk(foe)
      if (left <= 0) hand(foe)
      break
    case "strike": {
      stay(foe)
      // Of two that come at once, she is known by the one that has hit.
      const by = hitBy(foe, boxOf(run.hero))
      if (by) foe.attack = by
      if (!isDelivered(foe, run, phaseOf(foe).isHasty)) break
      finish(foe)
      setMood(foe, "rest")
      break
    }
    case "rest": {
      stay(foe)
      const isOver = foe.attack === "round"
      const steps = isOver ? ROUND_RESTS + draw(run, 8) : REST_STEPS
      if (foe.moodSteps < steps * phaseOf(foe).pace) break
      if (!isOver) readOn(foe, run)
      else {
        if (foe.attack === "round") setWill(foe, { isBrisk: isTeaDrunk(foe) })
        write(foe, run)
      }
      break
    }
  }
}

/** Her tea lasts for the whole of the next page, and no longer. */
const isTeaDrunk = (foe: Foe) =>
  willOf(foe).page.some(({ thing, heir }) => thing === "tea" && heir === "lord")

/**
 * A boss: a spider who is the notary of the family. She reads out what the hero gets, page
 * by page, and then it comes. Whoever turns one of the pages over leaves it to her, and as
 * nobody has ever left her anything, she has eyes for nothing else for a while.
 */
export const notarantula: FoeKind = {
  name: "Notarantula",
  mark: "Z",
  width: 176,
  height: 250,
  health: HEALTH,
  fury: ({ cracks }) => PHASES[cracks].fury,
  weight: 100,
  touch: 40,
  gold: 240,
  isBoss: true,
  flies: true,
  parts: (foe) => [legsOf(foe), ...harmsIn(foe)],
  isBodyHarmless: () => true,
  softness: (foe) => {
    const { apart, isGiven } = willOf(foe)
    if (isGiven) return 1
    const soft = foe.attack === "touched" ? TOUCHED_SOFT : BUSY_SOFT
    return soft * (apart > APART ? APART_SOFT : 1)
  },
  opening(foe) {
    const { holds, things } = willOf(foe)
    if (foe.attack !== "touched") return null
    const held = things.find(({ phase }) => phase === "held")
    return opensFor(holds, Math.max(holds, held ? LEFT[held.name].holds : 0))
  },
  act,
}

/** So far her legs go out from her, where they stand. */
const LEGS = { half: 172, high: 150 }
const legsOf = ({ x, y }: Foe) => ({
  box: {
    left: x - LEGS.half,
    right: x + LEGS.half,
    top: y - LEGS.high,
    bottom: y,
  },
  hurts: false,
})
