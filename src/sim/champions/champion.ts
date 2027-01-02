import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { isLedgeAhead } from "@/src/sim/body"
import { setMood, turnToHero, wayToHero } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { nextIdIn } from "@/src/sim/room"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"

/** What only a champion has: null for all other foes. */
export type Reign = {
  /** How often it has begun to attack, in one way or the other. */
  attacks: number
  /** Which part of its trick it is at, if that goes on after another wind-up. */
  beat: number
  /** How often it has greeted the hero, and for how long it still does. */
  greeted: number
  hails: number
  /** It leaves a cake too. That is settled, and seen, before the fight. */
  hasCake: boolean
  /** What has become of its bargain, if it offers one. */
  pact: "" | "offered" | "taken" | "refused"
  /** How large what it rolls has become. */
  dough: number
  /** How many blows have stopped it since it struck last: see `scorn.ts`. */
  scorn: number
}

/**
 * An attack that only the champion has. It goes "windup", "strike", "rest" too,
 * and no blow breaks it off: it has to be answered.
 */
type OwnTrick = Readonly<{
  windupSteps: number
  /** The wind-ups between two parts of it. */
  againSteps?: number
  restSteps: number
  /** One step of the wind-up, with this many to go. Otherwise it stands still. */
  prepare?: (foe: Foe, run: Run, left: number) => void
  /** One step of the strike. Tells whether it goes on, winds up again, or is done. */
  strike: (foe: Foe, run: Run) => "on" | "again" | "done"
}>
/** Or it does what it always does, and something more on top of it. */
type Extra = Readonly<{ extra: (foe: Foe, run: Run) => void }>
/** Or it does nothing at all as its kind does. All its attacks are called TRICK. */
type Whole = Readonly<{
  acts: FoeKind["act"]
  /** Its usual wind-up: its warning is heard for as long. */
  windupSteps: number
}>

/** A foe of one kind with a name of its own. */
export type Champion = Readonly<{
  name: string
  /** What it says as it lifts its crown to the hero. */
  greeting: string
  /** How much larger it is than others of its kind. */
  size: number
  /** How many pixels its crown stands over that: it can be hit there too. */
  crown?: number
  /** How much more it takes. */
  health: number
  /**
   * How much likelier it is than others in its room to wear the crown, for kinds
   * that are in few rooms.
   */
  chances?: number
  /** It offers a bargain first, for the cake that it always has. */
  offers?: boolean
  /** There are two of them, and the crown is won with the second. */
  isTwo?: boolean
  /** What it leaves behind besides. */
  gold: number
  /**
   * Whether its next attack is the trick. If it doesn't say, that is every other
   * one, and always the one after it was broken off.
   */
  wants?: (foe: Foe, run: Run) => boolean | null
  trick: OwnTrick | Extra | Whole
  /** What happens besides when it falls. */
  falls?: (foe: Foe, run: Run) => void
  /** What it minds in every step, whatever it is doing. */
  minds?: (foe: Foe, run: Run) => void
  /** What else is different about it than about its kind. */
  traits?: Partial<Omit<FoeKind, "name" | "mark" | "width" | "height">>
}>

/** The name of the trick, as an attack of the foe. */
export const TRICK = "trick"

/** What it does while it sees stars, as an attack of the foe: see `daze.ts`. */
export const DAZED = "dazed"

/** What it does while it greets the hero, as an attack of the foe. */
export const HAIL = "hail"
/** It lifts its crown for so long, and begins nothing meanwhile. */
export const HAIL_STEPS = 48

/** A champion is thrown less far than others, and stopped for less long. */
export const CHAMPION_WEIGHT = 1.8
export const CHAMPION_STUN = 6

/** From how far it goes for a hero. Once it has been hit, it lets nobody get away. */
export const noticesFrom = ({ isNicked }: Foe, usual: number): number =>
  isNicked ? 2 * usual : usual

const isUp = ({ attack, mood }: Foe) => attack === TRICK && mood !== "idle"

/** Whether it winds up or strikes with its trick. No blow stops or moves it then. */
export const isAtTrick = (foe: Foe): boolean => isUp(foe) && foe.mood !== "rest"

/** Whether a blow doesn't make it begin to wait all over again. */
export const keepsItsMood = ({ reign, mood }: Foe): boolean =>
  !!reign && (mood === "idle" || mood === "rest")

const stepTrick = (trick: OwnTrick, foe: Foe, reign: Reign, run: Run) => {
  const { windupSteps, againSteps = windupSteps, restSteps } = trick
  switch (foe.mood) {
    case "windup": {
      const left = (reign.beat ? againSteps : windupSteps) - foe.moodSteps
      if (trick.prepare) trick.prepare(foe, run, left)
      else foe.vx = 0
      if (left <= 0) setMood(foe, "strike")
      break
    }
    case "strike": {
      const next = trick.strike(foe, run)
      if (next === "on") break
      reign.beat += 1
      setMood(foe, next === "again" ? "windup" : "rest")
      break
    }
    case "rest":
      foe.vx *= 0.85
      if (foe.moodSteps < restSteps) break
      foe.attack = ""
      setMood(foe, "idle")
      break
  }
}

/** How far from the first one the other one stands. */
const BESIDE = 1.6

/** Has the second of two come in with the first, which speaks for both. */
const bringOther = (foe: Foe, reign: Reign, run: Run) => {
  const room = run.rooms[run.at]
  const { kind, x, y, width, height } = foe
  if (room.foes.some((one) => one !== foe && one.reign && one.kind === kind))
    return
  const isFree = (way: number) =>
    !isStoneAt(room.grid, x + way * width * (BESIDE + 0.5), y - height / 2)
  const way = [1, -1].find(isFree) ?? 0
  const at = x + way * width * BESIDE
  const place = { x: at, wasX: at, homeX: at }
  const its = { id: nextIdIn(room), reign: { ...reign, greeted: 1 } }
  room.foes.push({ ...foe, ...place, ...its })
  room.lostFoes += 1
}

/** Greets whoever comes in, unless it is hit first. Tells whether it still does. */
const greet = (foe: Foe, reign: Reign, run: Run): boolean => {
  if (reign.hails === 0) {
    const isNew = reign.greeted === 0 && foe.mood === "idle" && !foe.isNicked
    if (!isNew || !isInSight(foe, run)) return false
    reign.greeted = 1
    reign.hails = HAIL_STEPS
    foe.attack = HAIL
    const { kind, x, y, height } = foe
    run.events.push({ type: "hails", kind, x, y: y - height })
  }
  reign.hails = foe.isNicked ? 0 : reign.hails - 1
  foe.vx *= 0.8
  foe.vy *= 0.8
  turnToHero(foe, run)
  if (reign.hails === 0) foe.attack = ""
  return true
}

/** From here on nobody of its kind sees a hero. */
const OUT_OF_SIGHT = 15 * CELL
const LOOKS_EVERY = 30
const COMES_SPEED = 2.5

/** Once it has been hit it comes after whoever has gone to the other end of the hall. */
const comeAfter = (foe: Foe, run: Run) => {
  const isLeft = wayToHero(foe, run).distance > OUT_OF_SIGHT
  if (!foe.isNicked || !isLeft || foe.mood !== "idle") return
  if (run.step % LOOKS_EVERY === 0) turnToHero(foe, run)
  const isAtEdge = isLedgeAhead(foe, run.rooms[run.at].grid, foe.facing)
  if (foe.isGrounded) foe.vx = isAtEdge ? 0 : foe.facing * COMES_SPEED
}

/** What a champion does in a step: as its kind does, but for its trick. */
export const actAs =
  (
    { trick, wants, minds, isTwo }: Champion,
    act: FoeKind["act"],
  ): FoeKind["act"] =>
  (foe, run) => {
    const { reign, mood } = foe
    if (!reign) return
    if (isTwo && reign.greeted === 0) bringOther(foe, reign, run)
    if (greet(foe, reign, run)) return
    minds?.(foe, run)
    if (foe.dazedSteps > 0) return
    if (foe.attack === DAZED) {
      foe.attack = ""
      setMood(foe, "idle")
    }
    if (mood === "strike") reign.scorn = 0
    if ("acts" in trick) {
      trick.acts(foe, run)
      return
    }
    // It counts once it has its turn, and not when it only asked for it.
    const isFirstStep = mood === "windup" && foe.moodSteps === 1
    if (isFirstStep && reign.beat === 0) reign.attacks += 1
    if (isUp(foe) && "strike" in trick) {
      stepTrick(trick, foe, reign, run)
      return
    }
    act(foe, run)
    comeAfter(foe, run)
    if (isUp(foe) && "extra" in trick) trick.extra(foe, run)
    if (mood !== "idle" || foe.mood !== "windup") return
    const isNext = wants?.(foe, run) ?? reign.attacks % 2 === 1
    foe.attack = isNext ? TRICK : ""
    reign.beat = 0
  }
