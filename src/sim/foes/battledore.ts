import { sinOf } from "@/src/sim/angles"
import { launch, type Shot, takeAway } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { flyHome, hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  type Part,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const HOVER_SPEED = 4.2
const ACCELERATION = 0.12
const HOVER_ASIDE = 330
const HOVER_ABOVE = 60
/** So far further out is the next one on the same side, so that one sees each of them. */
const APART = 170
const NOTICES = 900
const SERVES_FROM = 620
const IDLE_STEPS = 38
/** Long enough to bend all the way back, and to throw the chick up. */
export const WINDUP_STEPS = 74
/** So long before it strikes, always, it throws the chick up, and shuts its eyes. */
export const LAST_SIGN = 16
/** In this step of its strike its face meets the chick. */
export const MEETS = 5
const STRIKE_STEPS = 14
/** It has gone too far with that, and hangs there until its head is clear again. */
const SPENT_STEPS = 64
const SPENT_SINKS = 1.1
const SERVE_SPEED = 7.6
/** With each return it hits harder. */
const FASTER = 1.8
const DAMAGE = 15
/** So far before it the chick is as it is hit. */
export const ARM = 96
/** It takes so long to be ready for a return, and longer after each. */
const READY_STEPS = 12
const TIRED_BY = 11
/** It hits the chick when that is this near. */
const REACH = 214
const FETCH_SPEED = 6.5
const FETCHES_WITHIN = 46
/** It waits a little before it goes for the chick, so that one can get there first. */
const FETCH_WAITS = 26
/** A chick that it can't get at is replaced by another. */
const GIVES_UP = 420
const SINK_SPEED = 7
const MISSED_STEPS = 105
const NEW_CHICK_STEPS = 60

/** What its attack is called while it hangs there, after a strike. */
const SPENT = "spent"

const WIDTH = 156
/** Its head, where that isn't over its handle: so far ahead of its middle, and up. */
const HEADS = {
  starting: { ahead: 0, up: 168 },
  serving: { ahead: -130, up: 108 },
  returning: { ahead: -96, up: 92 },
  over: { ahead: 90, up: 104 },
  fetching: { ahead: 52, up: 130 },
} as const
const HEAD = 140
/** The chick that it holds out. */
const HELD = { ahead: 138, up: 122 }
const THROWN = { ahead: 124, up: 228 }
const CHICK = 70
/** From this step of a wind-up on its head is back there. */
const IS_BACK = 14
const IS_DUCKED = 7
/** It is upright again so long before it goes on. */
const IS_UPRIGHT = 14

/** While it serves, its chick is out there, and it minds if that is hit. */
const holdsChick = ({ mood, moodSteps, attack }: Foe) =>
  !attack && (mood === "windup" || (mood === "strike" && moodSteps < MEETS))

const isThrown = ({ mood, moodSteps }: Foe) =>
  mood === "strike" || moodSteps >= WINDUP_STEPS - LAST_SIGN

const headOf = ({
  mood,
  moodSteps,
  attack,
}: Foe): keyof typeof HEADS | null => {
  switch (mood) {
    case "windup":
      if (attack) return moodSteps >= IS_DUCKED ? "returning" : null
      return moodSteps >= IS_BACK ? "serving" : "starting"
    case "strike":
      if (moodSteps >= MEETS) return "over"
      return attack ? "returning" : "serving"
    case "rest":
      if (attack === SPENT)
        return moodSteps < SPENT_STEPS - IS_UPRIGHT ? "over" : "fetching"
      return attack === "fetch" ? "fetching" : null
    case "idle":
      // It still straightens up, with the chick that it has fetched.
      if (moodSteps >= IS_UPRIGHT) return null
      return attack ? "starting" : "fetching"
  }
}

/** One can hit its head where it is seen, and that only hurts as it comes over. */
const partsOf = (foe: Foe): readonly Part[] => {
  const head = foe.bond ? null : headOf(foe)
  if (!head) return []
  const partAt = (
    { ahead, up }: Readonly<{ ahead: number; up: number }>,
    wide: number,
    hurts: boolean,
  ): Part => {
    const size = foe.width / WIDTH
    const x = foe.x + foe.facing * ahead * size
    const y = foe.y - up * size
    const half = (wide / 2) * size
    return {
      box: { left: x - half, right: x + half, top: y - half, bottom: y + half },
      hurts,
    }
  }
  return [
    partAt(HEADS[head], HEAD, head === "over" && foe.mood === "strike"),
    ...(foe.mood === "strike" ? [partAt(HEADS.starting, HEAD, false)] : []),
    ...(holdsChick(foe)
      ? [partAt(isThrown(foe) ? THROWN : HELD, CHICK, false)]
      : []),
  ]
}

const chickOf = (foe: Foe, { shots }: Run): Shot | undefined =>
  shots.find(({ look, by }) => look === "chick" && by === foe.id)

const hover = (foe: Foe, run: Run) => {
  const way = wayToHero(foe, run)
  const bob = sinOf(foe.moodSteps / 15) * 26
  if (way.distance > NOTICES || !hasClearWay(foe, run)) {
    flyHome(foe, bob, HOVER_SPEED, ACCELERATION)
    return
  }
  turnToHero(foe, run)
  const side = way.x > 0 ? -1 : 1
  const before = run.rooms[run.at].foes.filter(
    ({ kind, id, x }) =>
      kind === foe.kind && id < foe.id && x < run.hero.x === side < 0,
  )
  const aside = side * (HOVER_ASIDE + before.length * APART)
  const above = way.y - HOVER_ABOVE + bob
  flyBy(foe, way.x + aside, above, HOVER_SPEED, ACCELERATION)
}

/** Hits the chick at the hero, for the first time or once more. */
const swat = (foe: Foe, run: Run, chick?: Shot) => {
  const { x, y, distance } = wayToHero(foe, run)
  const rally = chick ? (chick.rally ?? 0) + 1 : 0
  const speed = SERVE_SPEED + rally * FASTER
  const vx = (x / distance) * speed
  const vy = (y / distance) * speed
  if (chick) {
    Object.assign(chick, { vx, vy, rally, isFriendly: false, damage: DAMAGE })
    chick.age = 0
  } else {
    launch(run, {
      look: "chick",
      size: 38,
      damage: DAMAGE,
      gravity: 0,
      x: foe.x + foe.facing * ARM,
      y: foe.y - foe.height / 2 + 19,
      vx,
      vy,
      by: foe.id,
    })
  }
  const at = { x: foe.x + foe.facing * ARM, y: foe.y - foe.height / 2 }
  run.events.push({ type: "antic", foe: "battledore", what: "swats", ...at })
}

/** The chick lies there: down to it, whoever stands next to it. */
const fetch = (foe: Foe, run: Run, chick: Shot) => {
  const x = chick.x - foe.x
  const y = chick.y - foe.y
  foe.facing = x < 0 ? -1 : 1
  if (foe.moodSteps < FETCH_WAITS) {
    foe.vx *= 0.9
    foe.vy *= 0.9
    return
  }
  const distance = Math.hypot(x, y) || 1
  const speed = Math.min(FETCH_SPEED, distance / 5)
  foe.vx += ((x / distance) * speed - foe.vx) * 0.2
  foe.vy += ((y / distance) * speed - foe.vy) * 0.2
  if (distance > FETCHES_WITHIN && chick.age < GIVES_UP) return
  takeAway(run, chick)
  foe.attack = ""
  setMood(foe, "idle")
}

/**
 * A racket that serves its own chick. Hit it back: it returns it, but each time it
 * needs longer to be ready, and in the end it is hit itself. A chick that hit nobody
 * it has to fetch, down where the hero is.
 */
export const battledore: FoeKind = {
  name: "Battledore",
  mark: "q",
  width: WIDTH,
  height: 214,
  health: 30,
  weight: 1,
  touch: 10,
  flies: true,
  shies: 6,
  gold: 13,
  parts: partsOf,
  // Somebody to hit with the chick, on the way back, or to hit it to.
  goesWith: ["battledore", "fortywink", "lonesole"],
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "missed" ? 1.5 : 1,
  act(foe, run) {
    const chick = chickOf(foe, run)
    if (foe.attack === "missed" && foe.mood !== "rest") setMood(foe, "rest")
    switch (foe.mood) {
      case "idle": {
        hover(foe, run)
        const isBusy = foe.attack !== ""
        if (chick?.isFriendly) {
          foe.attack = "return"
          setMood(foe, "windup")
        } else if (chick?.isDown) {
          foe.attack = "fetch"
          setMood(foe, "rest")
        } else if (chick) foe.attack = "return"
        else if (isBusy && foe.moodSteps > NEW_CHICK_STEPS) {
          foe.attack = ""
          setMood(foe, "idle")
        } else if (
          !isBusy &&
          foe.moodSteps > IDLE_STEPS &&
          wayToHero(foe, run).distance < SERVES_FROM &&
          hasClearWay(foe, run)
        ) {
          setMood(foe, "windup")
        }
        break
      }
      case "windup": {
        foe.vx *= 0.85
        foe.vy *= 0.85
        if (foe.attack === "") {
          turnToHero(foe, run)
          if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
          break
        }
        // It has hit another foe on its way.
        if (!chick?.isFriendly) {
          setMood(foe, "idle")
          break
        }
        foe.facing = chick.x < foe.x ? -1 : 1
        const away = Math.hypot(
          chick.x - foe.x,
          chick.y - chick.height / 2 - (foe.y - foe.height / 2),
        )
        const ready = READY_STEPS + TIRED_BY * (chick.rally ?? 0)
        if (away < REACH && foe.moodSteps >= ready) setMood(foe, "strike")
        break
      }
      case "strike":
        foe.vx *= 0.9
        foe.vy *= 0.9
        if (foe.moodSteps === MEETS && !(foe.attack === "" && chick)) {
          swat(foe, run, chick)
        }
        if (foe.moodSteps >= STRIKE_STEPS) {
          foe.attack = SPENT
          setMood(foe, "rest")
        }
        break
      case "rest":
        if (foe.attack === "missed") {
          foe.vx *= 0.9
          foe.vy = Math.min(SINK_SPEED, Math.max(0, foe.vy) + 0.5)
          if (foe.moodSteps < MISSED_STEPS) break
          foe.attack = "return"
          setMood(foe, "idle")
        } else if (foe.attack === SPENT) {
          foe.vx *= 0.92
          foe.vy += (SPENT_SINKS - foe.vy) * 0.1
          // No time for that, if it comes back.
          if (foe.moodSteps < SPENT_STEPS && !chick?.isFriendly) break
          foe.attack = "return"
          setMood(foe, "idle")
        } else if (chick?.isDown) fetch(foe, run, chick)
        else setMood(foe, "idle")
        break
    }
  },
}
