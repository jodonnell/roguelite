import { kindOf } from "./foes/kinds"
import {
  type Box,
  boxOf,
  createBody,
  holdStill,
  moveBody,
  overlaps,
} from "./body"
import { byBoldness } from "./climb"
import { champions } from "./champions"
import { actAs } from "./champions/champion"
import { crown } from "./champions/crown"
import { claimShots } from "./feller"
import { isHurried } from "./candles/soreLoser"
import { weaken } from "./candles/stubbornStub"
import { isFoeInFlour, lagsInFlour, slowInFlour } from "./flour"
import { type FoeName, foes } from "./foes"
import { FOE_GRAVITY, type Foe, type FoeKind, setMood } from "./foes/foe"
import { standsFree } from "./foes/apart"
import { isWinded, loseBreath } from "./foes/outOfBreath"
import { CELL, type Grid, SCREEN_HEIGHT, SCREEN_WIDTH } from "./grid"
import { isHunter } from "./hunter/hunter"
import { isLuckyOne, isOnTheRun } from "./lucky/lucky"
import { isTurnOfFoes, moveSlowed } from "./help"
import type { Door } from "./rooms/template"
import { countUnseen, isSeeking, seek } from "./seek"
import { hasLooked, isInSight, isSeen, lookAtHero } from "./sight"
import type { Run } from "./state"
import { actInTurn } from "./turns"

const MAX_FALL_SPEED = 20
/** What a stunned foe keeps of its speed in each step. */
const STUN_BRAKING = 0.86
const DAZED_BRAKING = 0.9

export { kindOf }

const crowned = new Map<FoeName, FoeKind>()
/** What a foe is like: as its kind, but a champion may be of its own. */
export const natureOf = ({ kind, reign }: Foe): FoeKind => {
  const traits = reign && champions[kind]?.traits
  if (!traits) return kindOf(kind)
  const known = crowned.get(kind) ?? { ...kindOf(kind), ...traits }
  crowned.set(kind, known)
  return known
}

/** All of it that a blow can meet: its body, and what it has beside it. */
export const boxesOf = (foe: Foe): Box[] => {
  const parts = natureOf(foe).parts?.(foe) ?? []
  const soft = parts.filter(({ isHard }) => !isHard)
  const body = kindOf(foe.kind).isHollow ? [] : [boxOf(foe)]
  return [...body, ...soft.map(({ box }) => box)]
}

/** Whether two foes stand in each other. Some are far higher than their feet are wide. */
export const standsIn = (one: Foe, other: Foe) => {
  const [own, its] = [one, other].map((foe) => [boxOf(foe), ...boxesOf(foe)])
  return own.some((a) => its.some((b) => overlaps(a, b)))
}

/** Where nobody is. The body comes first, also if it does no harm. */
const NOWHERE: Box = { left: -1e6, right: -1e6, top: -1e6, bottom: -1e6 }

/** All of it that hurts now who touches it, if its touch does harm at all. */
export const harmsOf = (foe: Foe): Box[] => {
  const parts = natureOf(foe).parts?.(foe) ?? []
  const harmful = parts.filter(({ hurts }) => hurts)
  const isSoft = kindOf(foe.kind).isBodyHarmless?.(foe)
  return [isSoft ? NOWHERE : boxOf(foe), ...harmful.map(({ box }) => box)]
}

/** Whether something keeps it from doing any harm now, or it has never harmed anybody. */
export const isOutOfIt = (foe: Foe): boolean =>
  foe.safeSteps > 0 ||
  foe.heldSteps > 0 ||
  foe.dazedSteps > 0 ||
  foe.isAsleep ||
  isOnTheRun(foe) ||
  kindOf(foe.kind).touch === 0

/**
 * Whether it hurts now who touches it. There is one rule for all, which one can see: a
 * foe that strikes does, and nobody else. Only lords have rules of their own.
 */
export const hurtsByTouch = (foe: Foe): boolean => {
  if (isOutOfIt(foe)) return false
  const { isBoss, isHarmless } = kindOf(foe.kind)
  return isBoss ? !isHarmless?.(foe) : foe.mood === "strike"
}

/** Whether it is red: its touch hurts, or will as soon as it has wound up. */
export const isRed = (foe: Foe): boolean => {
  if (foe.mood !== "windup" && foe.mood !== "strike") return false
  return !!kindOf(foe.kind).isBoss || !isOutOfIt(foe)
}

// Some foes need this file themselves, so they may not be there yet when it is read.
export const foeByMark = (mark: string): FoeName | undefined =>
  (Object.keys(foes) as FoeName[]).find((name) => kindOf(name).mark === mark)

export const createFoe = (
  kind: FoeName,
  id: number,
  x: number,
  y: number,
): Foe => {
  const { width, height, health, fallsIn = 0 } = kindOf(kind)
  return {
    ...createBody(x, y - fallsIn, width, height),
    kind,
    id,
    homeX: x,
    homeY: y,
    facing: -1,
    health,
    mood: "idle",
    moodSteps: 0,
    strikes: 0,
    attack: "",
    behindSteps: 0,
    bounces: 0,
    clangs: 0,
    clangedAt: -60,
    panted: 0,
    flops: 0,
    isWinded: false,
    cracks: 0,
    aimX: 0,
    aimY: 0,
    stunSteps: 0,
    sparedSteps: 0,
    heldSteps: 0,
    // What falls in is safe from the start.
    safeSteps: fallsIn > 0 ? 1 : 0,
    alight: 0,
    isInked: false,
    isNicked: false,
    isWarded: false,
    purse: 0,
    hitWall: false,
    waited: 0,
    looks: 0,
    reign: null,
    isCopy: false,
    isAsleep: false,
    dazedSteps: 0,
    bond: null,
    turns: 0,
    solo: "",
    isSore: false,
    rises: null,
    hasRisen: false,
    wary: "",
    isAlone: false,
  }
}

/** Whether a foe of this kind can be fought where its feet are here. */
export const fitsAt = (kind: FoeName, grid: Grid, x: number, y: number) =>
  kindOf(kind).fits?.(grid, x, y) ?? true

/**
 * Puts foes back where they belong, as if they had never seen the hero. But what
 * they have taken from it they keep. The hunter has no home here, and is off. Nor has
 * the lucky one.
 */
export const sendHome = (foesHere: readonly Foe[]): Foe[] =>
  foesHere
    .filter((foe) => !isHunter(foe) && !isLuckyOne(foe))
    .map((left) => {
      const { kind, id, homeX, homeY, purse, isCopy, reign, belongs } = left
      const home = belongs ?? { x: homeX, y: homeY }
      const foe = createFoe(kind, id, home.x, home.y)
      const { isSore, rises, hasRisen } = left
      Object.assign(foe, { purse, isCopy, isSore, rises })
      if (hasRisen) return weaken(foe)
      if (isCopy) foe.health = left.health
      if (!reign) return foe
      const lord = crown(foe)
      // It has seen this hero before, and has nothing more to say.
      const { greeted, hasCake } = reign
      if (lord.reign) Object.assign(lord.reign, { greeted, hasCake })
      return lord
    })

/**
 * Keeps a foe off the edge of its room. Doors are for heroes, also those that lead
 * to where a part of the room isn't there.
 */
export const keepInside = (foe: Foe, grid: Grid, doors: readonly Door[]) => {
  const { left, right, top, bottom } = boxOf(foe)
  const width = (grid[0].length - 1) * CELL
  const height = (grid.length - 1) * CELL
  if (left < CELL || right > width) {
    foe.x += left < CELL ? CELL - left : width - right
    foe.vx = 0
    foe.hitWall = true
  }
  if (top < CELL || bottom > height) {
    foe.y += top < CELL ? CELL - top : height - bottom
    foe.vy = 0
  }
  for (const { side, box } of doors) {
    if (!overlaps(boxOf(foe), box)) continue
    if (side === "left" || side === "right") {
      const half = foe.width / 2
      foe.x = side === "left" ? box.right + half : box.left - half
      foe.vx = 0
      foe.hitWall = true
    } else {
      foe.y = side === "top" ? box.bottom + foe.height : box.top
      foe.vy = 0
    }
  }
}

/** Whether a foe is so far from the hero that nobody can see it. */
const isFarAway = ({ x, y }: Foe, { hero }: Run) =>
  Math.abs(x - hero.x) > SCREEN_WIDTH || Math.abs(y - hero.y) > SCREEN_HEIGHT

const actOf = ({ kind, reign }: Foe): FoeKind["act"] => {
  const { act } = kindOf(kind)
  const champion = reign && champions[kind]
  return champion ? actAs(champion, act) : act
}

/** If something fools a foe, it goes for that, and not for the hero. */
const ifFooled =
  (act: FoeKind["act"]): FoeKind["act"] =>
  (foe, run) => {
    const { hero, lure } = run
    if (lure) run.hero = { ...hero, ...lure }
    act(foe, run)
    run.hero = hero
  }

/**
 * Nothing that is out of sight winds up or strikes. What has just come into it may wind up
 * at once, but holds its breath until it has been seen for a while.
 */
const ifSeen =
  (act: FoeKind["act"]): FoeKind["act"] =>
  (foe, run) => {
    const { mood, moodSteps, strikes, reign } = foe
    act(foe, run)
    // Lords only have to be in sight, and aren't held up once they have begun.
    const isLord = kindOf(foe.kind).isBoss || isHunter(foe)
    if (isLord ? isInSight(foe, run) : hasLooked(foe)) return
    if (!isLord && foe.mood === "windup" && isSeen(foe)) return
    // It waits no longer than that: what it has waited until then counts.
    if (mood === "idle" && foe.mood === "windup")
      Object.assign(foe, { mood, moodSteps })
    if (isLord || mood !== "windup") return
    if (foe.mood !== "strike") return
    if (isSeen(foe)) {
      Object.assign(foe, { mood, moodSteps: moodSteps - 1, strikes })
      return
    }
    setMood(foe, "idle")
    Object.assign(foe, { strikes, attack: "" })
    if (reign) reign.beat = 0
  }

/**
 * So many more steps than ten count in each ten, where foes are kindest and boldest.
 * They only hurt as they strike, so they don't stand about for long in between.
 */
const HURRY: Partial<Record<Foe["mood"], readonly [number, number]>> = {
  idle: [3, 40],
  rest: [0, 10],
}

/** Lords are in no more of a hurry than they ever were: they do enough. */
const HURRY_OF_LORDS: typeof HURRY = { idle: [0, 10], rest: [0, 4] }

/** Whoever has felled an heir is a little better than the others. */
const LUCKY_BOLDNESS = 0.6

/** Whoever was hit or run into waits for so many steps at once in each. */
const IMPATIENCE = 3
/** And so does everybody before the first attack, for no longer than this. */
const FIRST_WAIT = 60

/** Whether the hero is in it: that does no harm, but it doesn't like it. */
const isRunInto = (foe: Foe, { hero }: Run) => overlaps(boxOf(foe), boxOf(hero))

/**
 * How many steps sooner a foe is ready again, as foes are bold here or as it has lost
 * its patience. It warns no shorter.
 */
const hurryOf = (foe: Foe, run: Run): number => {
  const { mood, bond, reign, luck, isNicked, purse } = foe
  const { step, rooms, at } = run
  // Some do what matters in the first step of a mood, which is never left out.
  if (bond || reign || foe.moodSteps <= 1) return 0
  const isLord = !!kindOf(foe.kind).isBoss || isHunter(foe)
  // One that has been at the gold only wants to get away with it.
  const isWaiting = mood === "idle" && !isLord && purse === 0
  // And none waits long before it shows for the first time what it can do, once it has a
  // place to itself.
  const isFresh =
    foe.strikes === 0 &&
    foe.moodSteps < FIRST_WAIT &&
    isSeen(foe) &&
    standsFree(foe, run)
  if (isWaiting && (isFresh || isNicked || isRunInto(foe, run)))
    return IMPATIENCE
  const boldness = Math.max(rooms[at].boldness, luck ? LUCKY_BOLDNESS : 0)
  const hurry = (isLord ? HURRY_OF_LORDS : HURRY)[mood] ?? [0, 0]
  const more = byBoldness(boldness, ...hurry)
  return Math.floor(more / 10) + (step % 10 < more % 10 ? 1 : 0)
}

/** A champion comes to itself just as soon if it is hit meanwhile. */
const wakeOn = (foe: Foe) => {
  if (foe.mood !== "rest") return
  foe.moodSteps += 1
  foe.dazedSteps = Math.max(0, foe.dazedSteps - 1)
}

/** Nearer than this to the hero those that like to fight from afar fly back. */
const SHIES_WITHIN = 6 * CELL
/** A shove that is slower than this is over. */
const LEAST_SHOVE = 0.5

/** How fast it goes beside what it does by itself: thrown by a blow, or away from the hero. */
const besideItsOwn = (foe: Foe, { hero }: Run): number => {
  const shoved = foe.shoved ?? 0
  foe.shoved =
    Math.abs(shoved) < LEAST_SHOVE ? undefined : shoved * STUN_BRAKING
  const { shies = 0 } = kindOf(foe.kind)
  const aside = foe.x - hero.x
  const isShy = foe.mood === "windup" && Math.abs(aside) < SHIES_WITHIN
  return shoved + (isShy && !foe.reign ? Math.sign(aside) * shies : 0)
}

const stepFoe = (run: Run, foe: Foe) => {
  const { grid, doors } = run.rooms[run.at]
  // It is led by `lucky/stepLucky.ts`.
  if (isOnTheRun(foe)) return
  if (lagsInFlour(foe)) return
  const isTurn = isTurnOfFoes(run, isFoeInFlour(run, foe) ? 2 : 1)
  loseBreath(foe, run)
  // One with a crown lies on the floor as long as it sees stars, and so does who is winded.
  const isDown = isWinded(foe) || (!!foe.reign && foe.dazedSteps > 0)
  const flies = natureOf(foe).flies && !isDown
  const isHeld = flies || foe.isGrounded
  const isLord = kindOf(foe.kind).isBoss
  const isResting = foe.mood === "idle" && isHeld && !isHunter(foe) && !isLord
  if (isResting && isFarAway(foe, run) && !isSeeking(foe, run)) {
    holdStill(foe)
    return
  }
  // A blow throws it as far as ever.
  const pace = foe.stunSteps > 0 ? 1 : run.help.pace
  const hadWall = !isTurn && foe.hitWall
  if (run.hero.isGrounded) foe.bounces = 0
  foe.safeSteps = Math.max(0, foe.safeSteps - 1)
  foe.sparedSteps = Math.max(0, foe.sparedSteps - 1)
  if (foe.heldSteps > 0) {
    foe.heldSteps -= 1
    holdStill(foe)
    return
  }
  if (foe.stunSteps > 0) {
    foe.stunSteps -= 1
    // What it waits for comes no later for a blow: that has cost it its patience.
    if (foe.mood === "idle" && foe.isNicked)
      foe.moodSteps += 1 + hurryOf(foe, run)
    if (foe.reign) wakeOn(foe)
    foe.vx *= STUN_BRAKING
    if (flies) foe.vy *= STUN_BRAKING
  } else if (foe.isAsleep) {
    foe.vx = 0
  } else if (isTurn && foe.dazedSteps > 0) {
    foe.dazedSteps -= 1
    foe.mood = "rest"
    foe.moodSteps += 1
    foe.vx *= DAZED_BRAKING
    if (flies) foe.vy *= DAZED_BRAKING
  } else if (isTurn) {
    foe.moodSteps += 1
    foe.moodSteps += hurryOf(foe, run)
    // Two that do something together are led by `stepPairs`.
    if (isSeeking(foe, run)) seek(foe, run)
    else if (!foe.bond) actInTurn(foe, run, ifSeen(ifFooled(actOf(foe))))
    claimShots(run, [foe])
  }
  const own = foe.vx
  if (isTurn && foe.stunSteps === 0) foe.vx += besideItsOwn(foe, run)
  if (!flies) {
    foe.vy = Math.min(MAX_FALL_SPEED, foe.vy + FOE_GRAVITY * pace)
  }
  const move = () => moveBody(foe, grid, flies)
  const shoved = foe.vx - own
  foe.hitWall = moveSlowed(foe, pace, move).hitWall || hadWall
  foe.vx = foe.vx === 0 ? 0 : foe.vx - shoved
  keepInside(foe, grid, doors)
  slowInFlour(run, foe)
}

/** So long one may look around in its hall, and then a lord that one knows gets up faster. */
const LOOKS_AROUND = 40
const FASTER = 3

const isKnown = ({ lordDoors, at }: Run) =>
  lordDoors.some((door) => door.to === at && door.isKnown)

/** How many steps at once it goes. */
const stepsAtOnce = (foe: Foe, run: Run): number => {
  const isEntering = foe.attack === "wake" || foe.attack === "entrance"
  if (isEntering && foe.moodSteps > LOOKS_AROUND && isKnown(run)) return FASTER
  return isHurried(foe, run) ? 2 : 1
}

export const stepFoes = (run: Run) => {
  for (const foe of run.rooms[run.at].foes) {
    lookAtHero(foe, run)
    countUnseen(foe, run)
    stepFoe(run, foe)
    // It goes several steps at once, and is drawn so.
    const { wasX, wasY } = foe
    for (let i = 1; i < stepsAtOnce(foe, run); i += 1) stepFoe(run, foe)
    Object.assign(foe, { wasX, wasY })
  }
}
