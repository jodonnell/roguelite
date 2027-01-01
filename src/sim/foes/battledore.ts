import { sinOf } from "@/src/sim/angles"
import { launch, type Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { flyHome, hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const HOVER_SPEED = 4.2
const ACCELERATION = 0.12
const HOVER_ASIDE = 330
const HOVER_ABOVE = 60
const NOTICES = 900
const SERVES_FROM = 620
const IDLE_STEPS = 38
const WINDUP_STEPS = 44
const STRIKE_STEPS = 16
const SERVE_SPEED = 10.8
/** With each return it hits harder. */
const FASTER = 2.6
const DAMAGE = 15
/** It takes so long to be ready for a return, and longer after each. */
const READY_STEPS = 14
const TIRED_BY = 11
/** It hits the chick when that is this near. */
const REACH = 86
const FETCH_SPEED = 6.5
const FETCHES_WITHIN = 46
/** It waits a little before it goes for the chick, so that one can get there first. */
const FETCH_WAITS = 26
/** A chick that it can't get at is replaced by another. */
const GIVES_UP = 420
const SINK_SPEED = 7
const MISSED_STEPS = 105
const NEW_CHICK_STEPS = 60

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
  const aside = way.x > 0 ? -HOVER_ASIDE : HOVER_ASIDE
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
      x: foe.x + foe.facing * 44,
      y: foe.y - foe.height / 2 + 19,
      vx,
      vy,
      by: foe.id,
    })
  }
  const at = { x: foe.x + foe.facing * 44, y: foe.y - foe.height / 2 }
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
  run.shots = run.shots.filter((shot) => shot !== chick)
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
  width: 84,
  height: 112,
  health: 30,
  weight: 1,
  touch: 10,
  flies: true,
  gold: 13,
  // Somebody to hit with the chick, on the way back, or to hit it to.
  goesWith: ["battledore", "candleback", "leaflet", "buttress"],
  isHarmless: ({ mood }) => mood === "rest",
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
        if (foe.moodSteps === 1 && !(foe.attack === "" && chick)) {
          swat(foe, run, chick)
        }
        if (foe.moodSteps >= STRIKE_STEPS) {
          foe.attack = "return"
          setMood(foe, "idle")
        }
        break
      case "rest":
        if (foe.attack === "missed") {
          foe.vx *= 0.9
          foe.vy = Math.min(SINK_SPEED, Math.max(0, foe.vy) + 0.5)
          if (foe.moodSteps < MISSED_STEPS) break
          foe.attack = "return"
          setMood(foe, "idle")
        } else if (chick?.isDown) fetch(foe, run, chick)
        else setMood(foe, "idle")
        break
    }
  },
}
