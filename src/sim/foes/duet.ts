import { clamp } from "@/src/sim/between"
import { boxOf, overlaps } from "@/src/sim/body"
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
 * can't agree on which of them makes the music. Each blow at them counts in full.
 * Whoever stays at the feet of one has the other come down right there. Who is gone by
 * then sees them hit each other, and they brawl. Whatever hits the hero leaves them on
 * their feet, and they go right on. Once a third of them is gone they brawl by
 * themselves, and then they take the hero in the middle. And once one has fallen, the
 * other has to do without.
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
  /** It slides on for a while as it rests, and doesn't stop dead. */
  slides?: boolean
}>

/** What one of the two can do, and how it gets about in between. */
type Player = Readonly<{
  turns: Readonly<Record<string, Turn>>
  /** What it does by itself, and what it only does once it is alone. */
  solos: readonly string[]
  /** The same, if the hero is right before it. */
  close: readonly string[]
  lament: string
  stroll: (foe: Foe, run: Run, other: Foe | undefined) => void
}>

/** What one of them knows of the hero. It is never changed in place. */
export type Crowd = Readonly<{
  /** For how many steps the hero has been at its feet. */
  near: number
  /** How well the hero was as this attack struck, and whether that has caught it. */
  was: number
  hasCaught: boolean
  /** With its last attack it came down on who was there. */
  hasCome: boolean
  /** The hero is at its feet now, and right under it, or in it. */
  isBeside: boolean
  isUnder: boolean
}>

export const HEALTH = 900
const ENTRANCE_STEPS = 150
const GRIEF_STEPS = 120
/** They go for each other so often, and each time takes this from both. */
const BUMPS = 3
export const BUMP_EVERY = 30
const BUMP_COSTS = HEALTH * 0.025
const QUARREL_STEPS = BUMPS * BUMP_EVERY + 16
/** How far apart their middles are as they meet, and between two times. */
const BUMPED_APART = 122
const STANDS_OFF = 190
const BUMP_SPEED = 17
/** For so long one that has lost the tune lies there. */
export const FLAT_STEPS = 100
/** So near to its side one is at its feet, and it has had enough of that after so long. */
const AT_FEET = 180
const LINGERS = 40
/** After what has hit the hero, it only rests for so long. */
const HIT_REST = 26
const STAGGER_FREEZE = 12
/** After a few attacks both of them pant. */
const PANT_STEPS = 66
/** They fly at each other for so long, if a thread is tugged. */
const TUGGED_STEPS = 14
const FASTEST_TUG = 60
/** What a stunned foe goes in all, for each pixel per step at its start. */
const TUG_PART = 5.4

/** Between two attacks, both only look at the hero for so long. */
const BREATH_STEPS = 10
const HASTY_BREATH_STEPS = 5
/** With less than this part of all their health, they begin to play as one. */
const ROUSED_BELOW = 2 / 3
/** While one is out of breath for so long, the other begins, and covers it. */
const OVERLAP_STEPS = 44
const HASTY_OVERLAP_STEPS = 30
/** Later on, he joins in once her notes have hung there for so long. */
const SCALE_ALONE = 30
/** What their times are for one that is alone, and for one that is nearly done. */
const ALONE = 0.88
const NEARLY_DONE = 0.76

/** One that is left takes heart: it has at least this part of its health. */
const HEART = 0.4

/** In this turn of theirs, both only get their breath back. */
const PANT = "pant"
/** Who is next: one of them, the two as one, or nobody for a while. */
const AT_FIRST = [
  "huffkin",
  "treble",
  PANT,
  "chord",
  "treble",
  PANT,
  "huffkin",
  "treble",
  PANT,
  "treble",
  "huffkin",
  PANT,
] as const
const LATER = [
  "skylark",
  "huffkin",
  PANT,
  "treble",
  "huffkin",
  PANT,
  "chord",
  "treble",
  PANT,
  "huffkin",
  "treble",
  PANT,
] as const

/** Something new comes after so many turns at the latest. */
const TRIED_AFTER = 2

/** What they have thought of, if this is their hall. */
const ideaOf = ({ idea, at, castle }: Run) => (at === castle.boss ? idea : null)

/** What an attack is called while one still gets to where it begins. */
const TO = "to "

/** How far apart they stand when they play together. */
const TOGETHER = 136
const GATHER_SPEED = 9
const GATHER_WITHIN = 3

const WAVE_SPEED = 8.5
const VOICE_SIZE = 56
const VOICE_DAMAGE = 10
export const SWELLS = 24

const MIDDLE = (SCREEN_COLUMNS * CELL) / 2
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

/** All that they have in the air, or in the floor, is gone. */
const clear = (run: Run) => {
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
}

/** What still swells or hangs there is never sung to its end. */
const hush = (run: Run) => {
  run.shots = run.shots.filter(
    ({ isFriendly, waits = 0, age }) => isFriendly || age >= waits,
  )
}

/** Both have had enough of each other, and see nothing else. */
const quarrel = (run: Run, both: readonly Foe[]) => {
  clear(run)
  for (const foe of both) {
    setMood(foe, "rest")
    foe.attack = "quarrel"
    foe.wary = ""
    foe.vx = 0
    foe.vy = 0
  }
  const x = (both[0].x + both[1].x) / 2
  const y = both[0].y - both[0].height
  run.events.push({ type: "quarrel", x, y })
}

/**
 * One of them has hurt the other by what was meant for the hero, which is the best
 * that can happen to the hero. Tells whether they quarrel.
 */
export const fallOut = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  if (!other || foe.attack === "quarrel") return false
  quarrel(run, [foe, other])
  return true
}

/** They fly at each other again and again, and it hurts both. */
const brawl = (foe: Foe, run: Run, other: Foe) => {
  foe.facing = other.x < foe.x ? -1 : 1
  const since = foe.moodSteps % BUMP_EVERY
  const nth = Math.floor(foe.moodSteps / BUMP_EVERY)
  // They draw back first, and come together just as the next one is due.
  const isOver = nth >= BUMPS
  const apart = since > BUMP_EVERY - 12 && !isOver ? BUMPED_APART : STANDS_OFF
  const isLeft = foe.x === other.x ? foe.kind === "huffkin" : foe.x < other.x
  const half = STANDS_OFF / 2
  const middle = clamp((foe.x + other.x) / 2, LEFTMOST + half, RIGHTMOST - half)
  goTo(foe, middle + ((isLeft ? -1 : 1) * apart) / 2, BUMP_SPEED)
  // He tells it for both.
  const isDue = since === 0 && nth > 0 && nth <= BUMPS
  if (!isDue || foe.kind !== "huffkin") return
  for (const one of [foe, other]) {
    one.health = Math.max(1, one.health - BUMP_COSTS)
  }
  run.events.push({
    type: "antic",
    foe: "huffkin",
    what: "bumps",
    x: middle,
    y: foe.y - foe.height * 0.7,
  })
}

/** What they do as one. The last two are new ideas: see `ideas.ts`. */
const AS_ONE: readonly string[] = ["chord", "skylark", "rope", "umbrella"]

/** Whether the other one is in this too, or about to be. */
export const joins = ({ attack }: Foe, what: string) =>
  attack === what || attack === TO + what

const NOBODY: Crowd = {
  near: 0,
  was: 0,
  hasCaught: false,
  isBeside: false,
  isUnder: false,
  hasCome: false,
}

/** Whether what it does now has hit the hero, or went through one who was just hit. */
export const hasHit = ({ crowd = NOBODY }: Foe) => crowd.hasCaught

/** It lies there, and a blow counts for more. */
export const lieFlat = (foe: Foe, run: Run) => {
  setMood(foe, "rest")
  foe.attack = "flat"
  foe.vx = 0
  foe.vy = 0
  // Whether she lies there already.
  foe.aimY = foe.kind === "treble" && foe.aimX !== 0 ? 1 : 0
  if (foe.aimY === 0) foe.facing = foe.x < MIDDLE ? 1 : -1
  run.freeze = Math.max(run.freeze, STAGGER_FREEZE)
  run.events.push({ type: "flat", x: foe.x, y: foe.y - foe.height })
}

/** It was stopped in what it did: over it goes. */
const goFlat = (foe: Foe, run: Run) => {
  const other = otherOf(foe, run)
  const isAsOne = AS_ONE.includes(foe.attack) && other?.attack === foe.attack
  if (isAsOne && fallOut(foe, run)) return
  hush(run)
  lieFlat(foe, run)
}

/** Lost in a tussle, or on the floor already. */
const isOut = ({ mood, attack }: Foe) =>
  mood === "rest" && ["flat", "quarrel", "knot"].includes(attack)

/** What it is on its guard against once might alone has stopped it. */
const MIGHT = "might"

/**
 * Whatever of theirs is struck back at one of them knocks it over, and so does what
 * nothing withstands, if there is something to stop. All others need the right moment.
 * Might alone never does it from right at their feet, and again only once it has got to an
 * attack: a hero with many mighty blows would never let them get to anything.
 */
export const counterOf = (
  isAnswer: (foe: Foe, kind: BlowKind) => boolean,
): NonNullable<FoeKind["counter"]> => ({
  isMet: (foe, kind, isMighty) =>
    !isOut(foe) &&
    // Under his umbrella everybody is at his feet, and that is where they should be.
    (kind !== "shot" || hasRoom(foe) || foe.attack === "umbrella") &&
    ((isMighty &&
      (kind === "shot" ||
        (foe.mood !== "idle" && foe.wary !== MIGHT && hasRoom(foe)))) ||
      (kind !== "find" && isAnswer(foe, kind))),
  answer(foe, run, kind) {
    const isByMight = kind !== "shot" && !isAnswer(foe, kind)
    goFlat(foe, run)
    if (isByMight && isOut(foe)) foe.wary = MIGHT
  },
})

/** Whether the hero is right before it, or behind it. */
export const isAtFeet = ({ x, width }: Foe, { hero }: Run) =>
  Math.abs(hero.x - x) < width / 2 + AT_FEET

/** Notices who stays at its feet. Who only passes by is soon forgotten. */
const noticeHero = (foe: Foe, run: Run) => {
  const { hero } = run
  const { crowd = NOBODY, mood } = foe
  const { near } = crowd
  const isNear = isAtFeet(foe, run)
  const isBlind = isOut(foe) || foe.safeSteps > 0
  const now = isNear ? near + 1 : Math.max(0, near - 2)
  // Who still blinks from the last hit hasn't got out of the way of this one.
  const isInIt =
    !isHarmless(foe) && hero.safeSteps > 0 && overlaps(boxOf(foe), boxOf(hero))
  const isCaught = mood === "strike" && (isInIt || hero.health < crowd.was)
  foe.crowd = {
    ...crowd,
    near: isBlind ? 0 : now,
    hasCaught: crowd.hasCaught || isCaught,
    isBeside: isNear,
    isUnder: Math.abs(hero.x - foe.x) < (foe.width + hero.width) / 2,
  }
}

/** What they send out only turns on one whom the hero isn't standing right before. */
export const hasRoom = ({ crowd = NOBODY }: Foe) => !crowd.isBeside

/** Whether it has had enough of who stands there. */
const isCrowded = ({ crowd = NOBODY }: Foe) => crowd.near >= LINGERS

/** He sneezes. */
export const sneeze = goFlat

const TUG = "tug"
/** Sewn together, they are flung at each other. */
export const isTugged = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  if (!other || foe.safeSteps > 0) return false
  // A thread is in her hand all the time, so that alone doesn't do it twice in a row.
  if ([foe.wary, other.wary].includes(TUG) || !fallOut(foe, run)) return false
  foe.wary = TUG
  other.wary = TUG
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

/** They have made up, or one is alone: then they do more, and wait less. */
export const isRoused = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  return !other || foe.cracks > 0
}

/** Once a third of them is gone, each says that it was the other's fault. */
const turn = (foe: Foe, run: Run, other: Foe): boolean => {
  const isWeak = foe.health + other.health < 2 * HEALTH * ROUSED_BELOW
  const areBusy = [foe, other].some(({ attack }) => attack === "entrance")
  if (!isWeak || foe.cracks > 0 || areBusy) return false
  for (const one of [foe, other]) {
    one.cracks = 1
    one.turns = 0
  }
  quarrel(run, [foe, other])
  return true
}

export const paceOf = ({ isAlone, health }: Foe) =>
  !isAlone ? 1 : health < HEALTH * 0.4 ? NEARLY_DONE : ALONE

/** One that has lost the other hits so many times as hard. */
export const furyOf = ({ isAlone }: Foe) => (isAlone ? 1.25 : 1)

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
/** Only one that comes at the hero hurts who touches it, and not as it goes up. */
export const isHarmless = ({ mood, attack, vy }: Foe) =>
  mood !== "strike" ||
  STANDING.includes(attack) ||
  (attack === "flop" && vy < 0)
/** Whoever lies on the floor, brawls or is bound feels a blow so many times over. */
const LIES_OPEN = 2.25
export const softness = (foe: Foe) => (isOut(foe) ? LIES_OPEN : 1)

/** Has nothing to do just now. */
export const isFree = ({ mood, attack }: Foe) =>
  mood === "idle" && !attack.startsWith(TO) && attack !== "entrance"

/** What each does right there to who stays at the feet of the other, or at its own. */
const crushOf = ({ kind }: Foe) => (kind === "huffkin" ? "flop" : "timber")

const begin = (foe: Foe, attack: string) => {
  const hasCome = attack === crushOf(foe)
  foe.crowd = { ...(foe.crowd ?? NOBODY), hasCome }
  if (attack === PANT) {
    setMood(foe, "rest")
    foe.attack = PANT
    return
  }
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

/** In the middle of an attack, or about to begin one. */
const isBusy = (foe: Foe) =>
  foe.mood === "windup" ||
  foe.mood === "strike" ||
  foe.attack.startsWith(TO) ||
  foe.attack === "quarrel"

/** It goes for who has stayed too long at the feet of this one. */
const comeDown = (foe: Foe, crowded: Foe) => {
  foe.solo = crushOf(foe)
  begin(foe, foe.solo)
  crowded.crowd = { ...(crowded.crowd ?? NOBODY), near: 0 }
}

/** That was its last attack, so it does something else first. */
const hasJustCome = ({ crowd = NOBODY }: Foe) => crowd.hasCome

/** Begins its next attack, if it is its turn. */
const takeTurn = (
  foe: Foe,
  run: Run,
  { solos: afar, close, lament }: Player,
  other: Foe | undefined,
) => {
  const solos = hasRoom(foe) ? afar : close
  if (!other) {
    if (foe.moodSteps < BREATH_STEPS * paceOf(foe)) return
    if (foe.solo && isCrowded(foe) && !hasJustCome(foe)) {
      comeDown(foe, foe)
      return
    }
    // First of all, what it has just learned.
    beginSolo(foe, run, foe.solo ? [lament, ...solos] : [lament])
    return
  }
  if (takeUp(foe, run, other)) return
  const isClear = run.shots.every(
    (shot) => shot.isFriendly || shot.isDown || isPast(shot, run),
  )
  if (!hasJustCome(foe) && isCrowded(other) && !isBusy(other) && isClear) {
    comeDown(foe, other)
    return
  }
  // It leaves who is at its feet to the other.
  if (!hasJustCome(other) && isCrowded(foe) && other.mood === "idle") return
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
  // Whoever still stands steps in for the one that lies there.
  const isNeeded = other.mood === "rest" && other.attack === "flat"
  const wished = idea && (isEager || planned === "chord") ? idea : planned
  const next = isNeeded ? foe.kind : wished
  const isOtherFree = isFree(other) && other.moodSteps >= breath
  if (next === PANT || AS_ONE.includes(next)) {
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
    isClear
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

const onlyRests = (restSteps: number): Turn => ({
  windupSteps: 0,
  restSteps,
  strike: () => true,
})
const RESTS: Player["turns"] = {
  quarrel: onlyRests(QUARREL_STEPS),
  flat: onlyRests(FLAT_STEPS),
  [PANT]: onlyRests(PANT_STEPS),
}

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

/** How long a wind-up or a rest of this one lasts, and 0 for all else. */
export const stepsOf = (foe: Foe, turns: Player["turns"]): number => {
  const now = { ...turns, ...RESTS }[foe.attack]
  const { mood } = foe
  const steps =
    mood === "windup" ? now?.windupSteps : mood === "rest" ? now?.restSteps : 0
  return (steps ?? 0) * paceOf(foe)
}

/** On the floor, in a brawl or bound, one of them lies open: see `opening.ts`. */
export const openingIn = (foe: Foe, turns: Player["turns"]): Opening | null => {
  if (!isOut(foe)) return null
  const steps = stepsOf(foe, turns)
  return opensFor(steps - foe.moodSteps, steps)
}

/** What is left of a slide after each step. */
const SLIDES = 0.88

/** Decides what one of the two does in a step. */
export const playDuet = (foe: Foe, run: Run, player: Player) => {
  const other = otherOf(foe, run)
  if (!other && !foe.isAlone) {
    foe.isAlone = true
    if (foe.attack) mourn(foe, run)
  }
  foe.brings = other ? ideaOf(run) : null
  if (!foe.attack) foe.attack = "entrance"
  if (other) turn(foe, run, other)
  noticeHero(foe, run)
  if (foe.mood === "idle") {
    moveOn(foe, run, player, other)
    return
  }
  const turns: Player["turns"] = { ...player.turns, ...RESTS }
  // Dazed in between two attacks, it has none to go on with.
  if (!(foe.attack in turns)) {
    setMood(foe, "idle")
    return
  }
  const now = turns[foe.attack]
  const pace = paceOf(foe)
  switch (foe.mood) {
    case "windup":
      foe.vx = 0
      if (now.windup) now.windup(foe, run)
      else settle(foe)
      if (foe.moodSteps < now.windupSteps * pace) break
      setMood(foe, "strike")
      foe.crowd = {
        ...(foe.crowd ?? NOBODY),
        near: 0,
        was: run.hero.health,
        hasCaught: false,
      }
      break
    case "strike":
      if (!now.strike(foe, run)) break
      if (foe.wary === MIGHT) foe.wary = ""
      setMood(foe, "rest")
      // Who was hit has given it no reason to be out of breath.
      if (hasHit(foe)) {
        foe.moodSteps = Math.max(0, now.restSteps * pace - HIT_REST)
      }
      break
    case "rest":
      foe.vx = now.slides ? foe.vx * SLIDES : 0
      settle(foe)
      if (foe.attack === "quarrel" && other) brawl(foe, run, other)
      if (foe.moodSteps >= now.restSteps * pace) setMood(foe, "idle")
      break
  }
}
