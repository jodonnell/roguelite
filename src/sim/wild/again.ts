import { type Box, type Direction } from "@/src/sim/body"
import { blowStats, type Hero, isPlunging } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { usualDamage } from "@/src/sim/stats"
import { plungeBox, powerOf, swingBox } from "@/src/sim/strike"
import { tellWild, type Wild } from "./wild"

/*
 * The shadow of the hero learns four seconds of what it does, and then does them again and
 * again, as long as there is somebody to fight. Each time it begins from where the hero
 * is, and the way that the hero looks: so the run is fought with a dance of one's own.
 */

export const ROUND = 4 * STEPS_PER_SECOND
/** In a won room, "down" is held for so long to teach it anew. */
export const ANEW = 45
/** What its blow takes, as a part of that of the hero. */
const SHARE = 0.7
/** Two blows on one foe this near to each other are one. */
const TOGETHER = 12
/** And take so much more. */
const MORE = 1.4
/** It holds the game still for no longer than this. */
const MOST_FREEZE = 2

/** What the drawing needs to know of the hero to draw it in a step. */
const POSE = [
  "facing",
  "move",
  "moveSteps",
  "swings",
  "isHigh",
  "isGrounded",
  "vx",
  "vy",
  "tilt",
  "charge",
  "chain",
  "cling",
  "blow",
  "hasSlammed",
  "height",
  "width",
] as const satisfies readonly (keyof Hero)[]
type Pose = Pick<Hero, (typeof POSE)[number]>

/** One step of it, with all places as seen from where it began, and as if looking right. */
type Frame = Readonly<{
  x: number
  y: number
  pose: Pose
  /** Where it hits, and how hard, as a part of a usual blow. */
  hits: Box | null
  force: number
  /** The number of the blow, as each hits everybody only once. */
  blow: number
}>

type Start = Readonly<{ x: number; y: number; facing: Direction }>

export type Again = {
  mood: "waits" | "learns" | "knows"
  frames: Frame[]
  start: Start
  /** Which of the frames it is at now, or -1 while it does nothing. */
  at: number
  struck: number[]
  lastBlow: number
  /** It shows once what it has learned, with nobody to fight. */
  shows: boolean
  /** For how many steps "down" was held. */
  kneels: number
  /** The last blows of the hero and of the shadow: whom they hit, and when. */
  own: readonly Hit[]
  its: readonly Hit[]
}
type Hit = Readonly<{ foe: number; step: number }>

export const createAgain = (): Again => ({
  mood: "waits",
  frames: [],
  start: { x: 0, y: 0, facing: 1 },
  at: -1,
  struck: [],
  lastBlow: -1,
  shows: false,
  kneels: 0,
  own: [],
  its: [],
})

const startOf = ({ x, y, facing }: Hero): Start => ({ x, y, facing })

/** As seen from a start, and back again: to do it twice changes nothing but the place. */
const turned = (box: Box, { facing }: Start): Box =>
  facing > 0 ? box : { ...box, left: -box.right, right: -box.left }
const moved = ({ left, right, top, bottom }: Box, x: number, y: number) => ({
  left: left + x,
  right: right + x,
  top: top + y,
  bottom: bottom + y,
})

/** Where the hero hits in this step, whatever it has in its hand. */
const hitsOf = ({ hero, stats: usual }: Run): Box | null => {
  if (isPlunging(hero)) return plungeBox(hero)
  const own = swingBox(hero, usual)
  if (own) return own
  const stats = blowStats(hero, usual)
  const isLoose = stats.isThrown || stats.isLoose
  // What flies off on its own hits at once as far as it gets, or the shadow has nothing.
  if (!isLoose || hero.move !== "swing" || hero.moveSteps !== stats.windup)
    return null
  const front = hero.x + hero.facing * stats.reach
  return {
    left: Math.min(hero.x, front),
    right: Math.max(hero.x, front),
    top: hero.y - hero.height - 30,
    bottom: hero.y,
  }
}

const learn = (run: Run, again: Again) => {
  const { hero, stats } = run
  const { start, frames } = again
  const last = frames.at(-1)
  const hits = hitsOf(run)
  const isNew = !!hits && !last?.hits
  const plunge = blowStats(hero, stats).plunge
  const force = isPlunging(hero)
    ? plunge
    : (powerOf(run) * stats.cuts) / stats.damage
  const pose = Object.fromEntries(
    POSE.map((key) => [key, hero[key]]),
  ) as unknown as Pose
  frames.push({
    x: (hero.x - start.x) * start.facing,
    y: hero.y - start.y,
    pose: {
      ...pose,
      facing: (hero.facing * start.facing) as Direction,
      cling: (hero.cling * start.facing) as Pose["cling"],
      vx: hero.vx * start.facing,
      tilt: 0,
      blow: hero.blow && { ...hero.blow },
    },
    hits: hits && turned(moved(hits, -start.x, -start.y), start),
    force,
    blow: (last?.blow ?? 0) + (isNew ? 1 : 0),
  })
}

/** The hero as its shadow is now, for whoever draws it, or null if there is none. */
export const shadowOf = (run: Run): Hero | null => {
  const again = run.wild?.again
  const frame = again?.frames[again.at]
  if (!again || again.mood !== "knows" || !frame) return null
  const { start, frames, at } = again
  const before = frames[Math.max(0, at - 1)]
  const { pose } = frame
  return {
    ...run.hero,
    ...pose,
    x: start.x + frame.x * start.facing,
    y: start.y + frame.y,
    wasX: start.x + before.x * start.facing,
    wasY: start.y + before.y,
    facing: (pose.facing * start.facing) as Direction,
    cling: (pose.cling * start.facing) as Hero["cling"],
    vx: pose.vx * start.facing,
    safeSteps: 0,
    thrown: null,
    conjuring: 0,
    struck: [],
  }
}

const strikeAgain = (run: Run, again: Again) => {
  const { start, struck } = again
  const frame = again.frames[again.at]
  const { hits, force, blow, pose } = frame
  if (!hits) return
  if (blow !== again.lastBlow) {
    again.lastBlow = blow
    struck.length = 0
    const at = shadowOf(run)
    if (at) tellWild(run, "strikes", { x: at.x, y: at.y - at.height / 2 })
  }
  const box = moved(turned(hits, start), start.x, start.y)
  const way = (pose.facing * start.facing) as Direction
  const { freeze } = run
  const seen = run.events.length
  const damage = () => usualDamage(run.stats) * force * SHARE
  hitIn(run, box, damage, { kind: "find", struck, wayTo: () => way })
  run.freeze = Math.max(freeze, Math.min(run.freeze, MOST_FREEZE))
  const met = run.events
    .slice(seen)
    .flatMap((event) =>
      event.type === "foeHit" ? [{ foe: event.foe, step: run.step }] : [],
    )
  again.its = [...again.its, ...met]
}

/** A blow of the hero and one of its shadow that land as one count for more. */
const landTogether = (run: Run, again: Again) => {
  const isFresh = ({ step }: Hit) => run.step - step <= TOGETHER
  again.own = again.own.filter(isFresh)
  again.its = again.its.filter(isFresh)
  for (const foe of run.rooms[run.at].foes) {
    const isIts = ({ foe: id }: Hit) => id === foe.id
    if (!again.own.some(isIts) || !again.its.some(isIts)) continue
    again.own = again.own.filter((hit) => !isIts(hit))
    again.its = again.its.filter((hit) => !isIts(hit))
    const { x, y, height } = foe
    tellWild(run, "together", { x, y: y - height / 2 })
    hurtFoe(run, foe, usualDamage(run.stats) * MORE, run.hero.facing, {
      isMighty: true,
    })
  }
}

const isStriking = ({ move }: Hero) => move === "swing" || move === "plunge"

/** Holding "down" in peace has it forget all, and wait for something new. */
const askAnew = (run: Run, again: Again, isPeace: boolean) => {
  const { hero } = run
  const isAsked =
    isPeace && hero.held.down && hero.isGrounded && hero.move === "free"
  again.kneels = isAsked ? again.kneels + 1 : 0
  if (again.kneels !== ANEW) return
  Object.assign(again, { mood: "waits", frames: [], at: -1, shows: false })
  tellWild(run, "begins", hero)
}

export const stepAgain = (run: Run, wild: Wild) => {
  const again = (wild.again ??= createAgain())
  const { hero } = run
  const isPeace = isWon(run.rooms[run.at])
  const hasLeft = run.events.some(({ type }) => type === "room")
  if (again.mood === "waits") {
    if (!isStriking(hero)) return
    Object.assign(again, { mood: "learns", frames: [], start: startOf(hero) })
    tellWild(run, "begins", hero)
  }
  if (again.mood === "learns") {
    // It is somewhere else all at once, so it begins anew there.
    if (hasLeft) {
      Object.assign(again, { mood: "waits", frames: [] })
      return
    }
    learn(run, again)
    if (again.frames.length < ROUND) return
    Object.assign(again, { mood: "knows", at: -1, shows: true })
    tellWild(run, "learned", hero)
  }
  askAnew(run, again, isPeace)
  if (again.mood !== "knows") return
  if (hasLeft) Object.assign(again, { at: -1, shows: false })
  for (const event of run.events) {
    const isOwn = event.type === "foeHit" && event.by !== "find"
    if (isOwn) again.own = [...again.own, { foe: event.foe, step: run.step }]
  }
  if (isPeace && !again.shows) {
    again.at = -1
    return
  }
  again.at += 1
  if (again.at >= again.frames.length || again.at === 0) {
    const isDone = again.at > 0 && isPeace
    Object.assign(again, { at: 0, start: startOf(hero), lastBlow: -1 })
    if (isDone) again.shows = false
    else tellWild(run, "round", { x: hero.x, y: hero.y - hero.height / 2 })
  }
  strikeAgain(run, again)
  landTogether(run, again)
}
