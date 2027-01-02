import { clamp } from "@/src/sim/between"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { draw, pick } from "@/src/sim/random"
import { launch, type Shot, type ShotLook } from "@/src/sim/shots"
import { openingOf } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { type Foe, type FoeKind, setMood, turnToHero } from "./foe"
import { type Opening, opensFor } from "./opening"

/*
 * How Huffkin and Dame Treble fight together: a bellows and an organ pipe, who
 * can't agree on which of them makes the music. At first they take turns, and play
 * together now and then. Weakened, they no longer wait for each other to be done.
 * What one of them does can be turned against the other, and that is how to win.
 * And once one of them has fallen, the other has to do without.
 */

/** One attack, as one of the two does it. */
export type Turn = Readonly<{
  windupSteps: number
  restSteps: number
  /** Gets to where it begins. Tells whether it is there. */
  approach?: (foe: Foe, run: Run) => boolean
  /** Does a step of the wind-up. */
  windup?: (foe: Foe, run: Run) => void
  /** Does a step of the strike. Tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
  /** What its rest is called, if not as the attack. */
  endsIn?: string
}>

/** What one of the two can do, and how it gets about in between. */
type Player = Readonly<{
  turns: Readonly<Record<string, Turn>>
  /** What it does by itself, and what it only does once it is alone. */
  solos: readonly string[]
  lament: string
  stroll: (foe: Foe, run: Run, other: Foe | undefined) => void
}>

export const HEALTH = 900
const ENTRANCE_STEPS = 150
const GRIEF_STEPS = 120
const QUARREL_STEPS = 100
/** For so long one that was stopped in what it did has lost the tune. */
const FLAT_STEPS = 90
/** Whoever is struck while it is out of breath stays so for this much longer at least. */
const GASP_STEPS = 50
/** Then it has had enough of that, and gets up all the same. */
const MOST_GASPS = 4
/** They fly at each other for so long, if a thread is tugged. */
const TUGGED_STEPS = 14
const FASTEST_TUG = 60
/** What a stunned foe goes in all, for each pixel per step at its start. */
const TUG_PART = 5.4

/** Between two attacks, both only look at the hero for so long. */
const BREATH_STEPS = 10
/** With less than this part of all their health, they no longer wait so long. */
const HASTY_BELOW = 0.8
const HASTY_BREATH_STEPS = 5
/** While one is out of breath for so long, the other begins, and covers it. */
const OVERLAP_STEPS = 44
const HASTY_OVERLAP_STEPS = 30
/** Weakened, he joins in once her notes have hung there for so long. */
const SCALE_ALONE = 30
/** What their times are for one that is alone, and for one that is nearly done. */
const ALONE = 0.88
const NEARLY_DONE = 0.76

/** One that is left takes heart: it has at least this part of its health. */
const HEART = 0.4

/**
 * Who is next: one of them, or the two as one. One of them has an odd number of turns,
 * so that its two attacks meet others of its partner the next time round.
 */
const AT_FIRST = [
  "huffkin",
  "treble",
  "huffkin",
  "treble",
  "chord",
  "treble",
] as const
const LATER = [
  "treble",
  "huffkin",
  "skylark",
  "huffkin",
  "treble",
  "huffkin",
  "chord",
] as const

/** Something new comes after so many turns at the latest. */
const TRIED_AFTER = 2

/** What they have thought of, if this is their hall. */
const ideaOf = ({ idea, at, castle }: Run) => (at === castle.boss ? idea : null)

/** What an attack is called while one still gets to where it begins. */
const TO = "to "

/** How far apart they stand when they play together. */
const TOGETHER = 122
const GATHER_SPEED = 9
const GATHER_WITHIN = 3

const WAVE_SPEED = 8.5
const VOICE_SIZE = 56
const VOICE_DAMAGE = 18
export const SWELLS = 24

const LEFTMOST = 3 * CELL
const RIGHTMOST = (SCREEN_COLUMNS - 3) * CELL
export const inRoom = (x: number) => clamp(x, LEFTMOST, RIGHTMOST)

/** Goes to a place, and stands there. */
export const goTo = (foe: Foe, x: number, speed: number) => {
  foe.vx = clamp(x - foe.x, -speed, speed)
}

/** Falls as all do that don't fly. */
export const settle = (foe: Foe) => {
  foe.vy = Math.min(20, foe.vy + 1.2)
}

export const thud = (foe: Foe, run: Run, x = foe.x, y = foe.y) =>
  run.events.push({ type: "thud", x, y })

/** The other one of the two, if it is still there. */
export const otherOf = (foe: Foe, run: Run): Foe | undefined => {
  const kind = foe.kind === "huffkin" ? "treble" : "huffkin"
  return run.rooms[run.at].foes.find((other) => other.kind === kind)
}

/** Sends sound along the floor, or over the heads of those who stand there. */
export const sound = (
  run: Run,
  way: number,
  at: Readonly<{ x: number; y: number }>,
  look: ShotLook = "groan",
  waits = 0,
) =>
  launch(run, {
    look,
    size: VOICE_SIZE,
    damage: VOICE_DAMAGE,
    gravity: 0,
    ...at,
    vx: way * WAVE_SPEED,
    vy: 0,
    waits,
  })

/** What comes down hard sends a wave on. It swells first, so that it can be jumped. */
export const shake = (foe: Foe, run: Run, x: number, ways = [-1, 1]) => {
  thud(foe, run, x)
  for (const way of ways) sound(run, way, { x, y: foe.y }, "groan", SWELLS)
}

/** The two come together, face to face. Tells whether both are there. */
export const gather = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  if (!other) return true
  settle(foe)
  const middle = (foe.x + other.x) / 2
  // On the very same spot, one of them has to give way.
  const isLeft = foe.x === other.x ? foe.kind === "huffkin" : foe.x < other.x
  const half = TOGETHER / 2
  const place = clamp(middle, LEFTMOST + half, RIGHTMOST - half)
  foe.facing = isLeft ? 1 : -1
  goTo(foe, place - foe.facing * half, GATHER_SPEED)
  const apart = Math.abs(other.x - foe.x)
  const isInside = Math.abs(middle - place) < GATHER_WITHIN
  const isThere = Math.abs(apart - TOGETHER) < GATHER_WITHIN && isInside
  if (isThere) foe.vx = 0
  return isThere && foe.isGrounded && other.isGrounded
}

/** What still swells or hangs there is never sung to its end. */
const hush = (run: Run) => {
  run.shots = run.shots.filter(
    ({ isFriendly, waits = 0, age }) => isFriendly || age >= waits,
  )
}

/** Both have had enough of each other, and see nothing else. */
const quarrel = (run: Run, both: readonly Foe[]) => {
  hush(run)
  for (const foe of both) {
    setMood(foe, "rest")
    foe.attack = "quarrel"
    foe.vx = 0
  }
  const x = (both[0].x + both[1].x) / 2
  const y = both[0].y - both[0].height
  run.events.push({ type: "quarrel", x, y })
}

/**
 * One of them has hurt the other by what was meant for the hero, which is the best
 * that can happen to the hero. But they don't fall for the same twice in a row: then
 * the other one ducks. Tells whether they quarrel.
 */
export const fallOut = (foe: Foe, run: Run, over = foe.attack): boolean => {
  const other = otherOf(foe, run)
  if (!other || [foe.wary, other.wary].includes(over)) return false
  foe.wary = over
  other.wary = over
  quarrel(run, [foe, other])
  return true
}

/** So near the other one is seen to be on its guard, and hops out of the way. */
const HOP_ASIDE = 21
export const hopOver = (foe: Foe, run: Run) => {
  if (!foe.isGrounded || foe.mood !== "idle") return
  foe.vy = -HOP_ASIDE
  run.events.push({ type: "wary", x: foe.x, y: foe.y - foe.height })
}

/** What they do as one. The last two are new ideas: see `ideas.ts`. */
const AS_ONE: readonly string[] = ["chord", "skylark", "rope", "umbrella"]

/** Whether the other one is in this too, or about to be. */
export const joins = ({ attack }: Foe, what: string) =>
  attack === what || attack === TO + what

/** It was stopped in what it did, and has to find the tune again. */
const goFlat = (foe: Foe, run: Run) => {
  const other = otherOf(foe, run)
  const isAsOne = AS_ONE.includes(foe.attack) && other?.attack === foe.attack
  if (isAsOne && fallOut(foe, run)) return
  hush(run)
  setMood(foe, "rest")
  foe.attack = "flat"
  foe.vx = 0
  foe.vy = 0
  run.events.push({ type: "flat", x: foe.x, y: foe.y - foe.height })
}

/** What it is on its guard against once might alone has stopped it. */
const MIGHT = "might"
const isStoppable = ({ mood, wary }: Foe) => mood !== "idle" && wary !== MIGHT

/**
 * Only what is struck at the right moment stops it, or what nothing withstands. But
 * might alone needs something to stop, and doesn't do so twice in a row: a hero with
 * many mighty blows would never let them get to anything.
 */
export const counterOf = (
  isAnswer: (foe: Foe, kind: BlowKind) => boolean,
): NonNullable<FoeKind["counter"]> => ({
  isMet: (foe, kind, isMighty) =>
    // Her last notes still fall while she is out of breath, and count as well.
    (foe.mood !== "rest" || (isMighty && foe.attack === "scale")) &&
    ((isMighty && (kind === "shot" || isStoppable(foe))) ||
      (kind !== "find" && isAnswer(foe, kind))),
  answer(foe, run, kind) {
    const isByMight = kind !== "shot" && !isAnswer(foe, kind)
    goFlat(foe, run)
    if (isByMight) foe.wary = MIGHT
  },
})

/** He sneezes. */
export const sneeze = goFlat

/** Sewn together, they are flung at each other. */
export const isTugged = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  if (!other || foe.safeSteps > 0) return false
  if (!fallOut(foe, run, "tug")) return false
  for (const [one, mate] of [
    [foe, other],
    [other, foe],
  ]) {
    const way = (mate.x - one.x) / 2 / TUG_PART
    one.vx = clamp(way, -FASTEST_TUG, FASTEST_TUG)
    one.stunSteps = TUGGED_STEPS
  }
  return true
}

/** Weakened, or alone: they do more, and wait less. */
export const isRoused = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  return !other || foe.health + other.health < 2 * HEALTH * HASTY_BELOW
}

export const paceOf = ({ isAlone, health }: Foe) =>
  !isAlone ? 1 : health < HEALTH * 0.4 ? NEARLY_DONE : ALONE

/** One that has lost the other hits so many times as hard. */
export const furyOf = ({ isAlone }: Foe) => (isAlone ? 1.5 : 1)

/** In these they only stand there, and what they play is what hurts. */
const STANDING = [
  "scale",
  "yodel",
  "chord",
  "puffs",
  "rope",
  "tangle",
  "umbrella",
]
/** Only one that comes at the hero hurts who touches it. */
export const isHarmless = ({ mood, attack }: Foe) =>
  mood !== "strike" || STANDING.includes(attack)
/** Full of air, it only gives way under a blow, which counts for so little. */
const MUFFLED = 0.12
/**
 * An idea of theirs takes a while, and so a blow counts for more where it has gone wrong:
 * bound by their own rope, and he with his umbrella over his ears.
 */
const HANDS_FULL = 0.45
const OPEN: Partial<Record<string, number>> = { knot: 1.7, umbrella: 1.5 }
/** They have hurt each other, or were stopped: that was well done, and pays. */
const WELL_DONE: Partial<Record<string, number>> = { quarrel: 1.5, flat: 1.5 }
/**
 * A blow always does something, so that nobody has to wait. But it only counts in full
 * once one of them is out of breath, and the good answers get them there. What finds
 * do goes by what a blow has done already.
 */
export const yields = ({ kind: who, mood, attack }: Foe, kind: BlowKind) => {
  // He has no hand left to hold his bellows shut.
  const isFull = who === "huffkin" && attack === "umbrella"
  if (isFull && mood === "strike" && kind !== "find") return HANDS_FULL
  if (mood !== "rest") return kind === "find" ? 1 : MUFFLED
  const isOfIdea = who === "huffkin" || attack === "knot"
  return WELL_DONE[attack] ?? (isOfIdea ? OPEN[attack] : null) ?? 1
}

/** Has nothing to do just now. */
export const isFree = ({ mood, attack }: Foe) =>
  mood === "idle" && !attack.startsWith(TO) && attack !== "entrance"

const begin = (foe: Foe, attack: string) => {
  setMood(foe, "idle")
  foe.attack = TO + attack
}

/** Does something by itself, but not the same as the last time. */
const beginSolo = (foe: Foe, run: Run, names: readonly string[]) => {
  foe.solo = pick(
    run,
    names.filter((name) => name !== foe.solo),
  )
  begin(foe, foe.solo)
}

/** Whether it rolls on, away from the hero. */
const isPast = ({ x, vx, waits = 0, age }: Shot, { hero }: Run) =>
  age > waits && (x - hero.x) * vx > 0

/** Whether it has struck for so long, or is done with that. */
const isOver = ({ mood, moodSteps }: Foe, steps: number) =>
  mood === "rest" || (mood === "strike" && moodSteps >= steps)

/**
 * One of them remembers somebody of the family, and has the first word. Tells whether
 * the two still wait for that.
 */
const takeUp = (foe: Foe, run: Run, other: Foe): boolean => {
  const own = openingOf(foe, run)
  if (!own) return !!openingOf(other, run)
  if (foe.moodSteps < BREATH_STEPS || !isFree(other)) return true
  begin(foe, own)
  foe.solo = own
  if (AS_ONE.includes(own)) begin(other, own)
  // If it would have begun in any case, that was its turn.
  const [first, second] = AT_FIRST
  const isFirst = foe.turns + other.turns === 0
  if ((isFirst ? first : second) === foe.kind) foe.turns += 1
  return true
}

/** Begins its next attack, if it is its turn. */
const takeTurn = (
  foe: Foe,
  run: Run,
  { solos, lament }: Player,
  other: Foe | undefined,
) => {
  if (!other) {
    if (foe.moodSteps < BREATH_STEPS * paceOf(foe)) return
    // First of all, what it has just learned.
    beginSolo(foe, run, foe.solo ? [lament, ...solos] : [lament])
    return
  }
  if (takeUp(foe, run, other)) return
  const isHasty = isRoused(foe, run)
  const breath = isHasty ? HASTY_BREATH_STEPS : BREATH_STEPS
  if (foe.moodSteps < breath) return
  const order = isHasty ? LATER : AT_FIRST
  const turns = foe.turns + other.turns
  const planned = order[turns % order.length]
  const idea = ideaOf(run)
  // What they have thought of takes the place of what they did together before. They
  // can't wait to try it, once each has had a word.
  const isEager = !foe.hasTried && !other.hasTried && turns >= TRIED_AFTER
  const next = idea && (isEager || planned === "chord") ? idea : planned
  const isOtherFree = isFree(other) && other.moodSteps >= breath
  if (AS_ONE.includes(next)) {
    if (!isOtherFree) return
    begin(foe, next)
    begin(other, next)
    foe.hasTried ||= next === idea
    foe.turns += 1
    return
  }
  if (next !== foe.kind) return
  // Nothing may still be on its way to the hero, so that one is answered at a time.
  const covers = isHasty ? HASTY_OVERLAP_STEPS : OVERLAP_STEPS
  const isOtherDone =
    other.mood === "rest" &&
    other.attack !== "quarrel" &&
    other.moodSteps >= covers &&
    run.shots.every((shot) => shot.isFriendly || isPast(shot, run))
  // Between two of her notes there is room to answer him as well.
  const isUnderScale =
    isHasty && other.attack === "scale" && isOver(other, SCALE_ALONE)
  // And she sings over his dust, which can be cut from where one stands.
  const isOverDust =
    isHasty &&
    other.attack === "puffs" &&
    other.mood === "strike" &&
    foe.solo !== "scale"
  if (!isOtherFree && !isOtherDone && !isUnderScale && !isOverDust) return
  beginSolo(foe, run, isOverDust ? ["scale"] : solos)
  foe.turns += 1
}

/** It stands there for a while, and nothing can hurt or be hurt. */
const pause = (foe: Foe, steps: number): boolean => {
  settle(foe)
  foe.vx = 0
  foe.safeSteps = 2
  return foe.moodSteps >= steps
}

const mourn = (foe: Foe, run: Run) => {
  setMood(foe, "idle")
  foe.attack = "grief"
  foe.solo = ""
  foe.health = Math.max(foe.health, HEALTH * HEART)
  // Whatever they still had in the air was for two.
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
}

const QUARREL: Turn = {
  windupSteps: 0,
  restSteps: QUARREL_STEPS,
  strike: () => true,
}

const FLAT: Turn = { ...QUARREL, restSteps: FLAT_STEPS }

const moveOn = (foe: Foe, run: Run, player: Player, other: Foe | undefined) => {
  if (foe.attack === "entrance") {
    if (other) foe.facing = other.x < foe.x ? -1 : 1
    if (!pause(foe, ENTRANCE_STEPS)) return
    foe.attack = "ready"
    setMood(foe, "idle")
    // One of the two has the first word.
    if (foe.kind === "huffkin") foe.turns = draw(run, 2)
    return
  }
  if (foe.attack === "grief") {
    if (!pause(foe, GRIEF_STEPS)) return
    foe.attack = "ready"
    setMood(foe, "idle")
    return
  }
  if (isFree(foe)) {
    turnToHero(foe, run)
    settle(foe)
    // It stays where it is and looks on, so that the hero can get between them.
    const isWatching = other?.mood === "windup" || other?.mood === "strike"
    if (isWatching && !isRoused(foe, run)) foe.vx = 0
    else player.stroll(foe, run, other)
    takeTurn(foe, run, player, other)
    return
  }
  const attack = foe.attack.slice(TO.length)
  const { approach } = player.turns[attack]
  if (approach && !approach(foe, run)) return
  foe.attack = attack
  setMood(foe, "windup")
}

/** What it rests from now, if it rests from one of these. */
const restIn = (
  { attack }: Foe,
  turns: Player["turns"],
): Pick<Turn, "restSteps"> | undefined =>
  ({ ...turns, quarrel: QUARREL, flat: FLAT })[attack]

/** Struck when it is out of breath, it can't catch it: that pays who has come near. */
export const gasp = (foe: Foe, run: Run, turns: Player["turns"]) => {
  const { gasps = 0 } = foe
  if (foe.mood !== "rest" || gasps >= MOST_GASPS) return
  const rest = restIn(foe, turns)
  if (!rest) return
  foe.gasps = gasps + 1
  const { x, y, height } = foe
  run.events.push({
    type: "antic",
    foe: foe.kind,
    what: "gasps",
    x,
    y: y - height,
  })
  const latest = rest.restSteps * paceOf(foe) - GASP_STEPS
  foe.moodSteps = Math.min(foe.moodSteps, Math.max(0, Math.floor(latest)))
}

/** Out of breath, one of them lies open: see `opening.ts`. */
export const openingIn = (foe: Foe, turns: Player["turns"]): Opening | null => {
  if (foe.mood !== "rest") return null
  const rest = restIn(foe, turns)
  const steps = (rest?.restSteps ?? 0) * paceOf(foe)
  return opensFor(steps - foe.moodSteps, steps)
}

/** Decides what one of the two does in a step. */
export const playDuet = (foe: Foe, run: Run, player: Player) => {
  const other = otherOf(foe, run)
  if (!other && !foe.isAlone) {
    foe.isAlone = true
    if (foe.attack) mourn(foe, run)
  }
  foe.brings = other ? ideaOf(run) : null
  if (!foe.attack) foe.attack = "entrance"
  if (foe.mood !== "rest") foe.gasps = 0
  if (foe.mood === "idle") {
    moveOn(foe, run, player, other)
    return
  }
  const turns: Player["turns"] = {
    ...player.turns,
    quarrel: QUARREL,
    flat: FLAT,
  }
  // Dazed in between two attacks, it has none to go on with.
  if (!(foe.attack in turns)) {
    setMood(foe, "idle")
    return
  }
  const turn = turns[foe.attack]
  const pace = paceOf(foe)
  switch (foe.mood) {
    case "windup":
      foe.vx = 0
      if (turn.windup) turn.windup(foe, run)
      else settle(foe)
      if (foe.moodSteps >= turn.windupSteps * pace) setMood(foe, "strike")
      break
    case "strike":
      if (!turn.strike(foe, run)) break
      if (turn.endsIn) foe.attack = turn.endsIn
      if (foe.wary === MIGHT) foe.wary = ""
      setMood(foe, "rest")
      break
    case "rest":
      foe.vx = 0
      settle(foe)
      if (foe.attack === "quarrel" && other) {
        foe.facing = other.x < foe.x ? -1 : 1
      }
      if (foe.moodSteps >= turn.restSteps * pace) setMood(foe, "idle")
      break
  }
}
