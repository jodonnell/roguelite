import { cosOf, sinOf } from "@/src/sim/angles"
import { clamp } from "@/src/sim/between"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  flyBy,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const DRIFT_SPEED = 3
const ACCELERATION = 0.06
/** It hangs so high over the hero's feet, where a blow from the ground gets to it. */
const HANGS_AT = 50
const NOTICES = 14 * CELL
/** It would like this much air between it and the hero, but not so far from home. */
const ASIDE = 6.5 * CELL
const LEASH = 9 * CELL
const IDLE_STEPS = 50
/** It starts, and then takes its gulps of air, until it has all of it. */
export const SOCK_STARTS = 10
export const SOCK_FULL = 48
export const SOCK_WINDUP = 76
/** So long before it lets go, always, its eyes fly open. */
export const SOCK_LAST_SIGN = 12
export const GALE_STEPS = 156
/** The gale swells, and dies down, within so many steps. */
const SWELLS = 14
const REST_STEPS = 84
/** What was in it rushes out for so long, and that is stronger. */
const LET_GO_STEPS = 48
const LET_GO_FORCE = -1.5
const EMPTY_STEPS = 150
const ZOOM_SPEED = 21

const SLATES_AT = [16, 84]
const SLATE_FROM = 600
/** Nearer than this there is no time to see one. */
const SLATE_NEAREST = 200
const SLATE_SPEED = 6.8
const SLATE_DAMAGE = 12
const SLATE_SIZE = 42
/** One rattles for so long before it comes off. */
const SLATE_RATTLES = 28

export const EMPTIED = "empty"

const SWOLLEN = 112
const HANGING = 98
/** How far it is over its own height: it swells, and then it hangs from its hoop. */
const risesBy = ({ mood, moodSteps, strikes }: Foe): number => {
  if (mood === "windup") return moodSteps > 2 ? SWOLLEN : 0
  if (mood === "strike") return moodSteps < 116 ? SWOLLEN : 0
  // It takes a moment to get up again.
  if (mood === "idle") return strikes > 0 && moodSteps < 26 ? HANGING : 0
  return HANGING
}

/** How strongly it blows now: to the right above 0, and to the left below. */
export const windOf = ({ mood, moodSteps, attack, facing }: Foe): number => {
  if (mood === "strike") {
    const left = GALE_STEPS - moodSteps
    return facing * Math.max(0, Math.min(1, moodSteps / SWELLS, left / SWELLS))
  }
  const isLetGo = attack === EMPTIED && mood === "rest"
  if (!isLetGo || moodSteps >= LET_GO_STEPS) return 0
  return facing * LET_GO_FORCE * (1 - moodSteps / LET_GO_STEPS / 2)
}

/** Tears a slate off, as high as the hero, on the side that the wind comes from. */
const tearSlate = (foe: Foe, run: Run) => {
  const { hero, rooms, at } = run
  const { grid } = rooms[at]
  const y = hero.y - 62
  let away = 0
  while (
    away < SLATE_FROM &&
    !isStoneAt(grid, hero.x - foe.facing * (away + SLATE_SIZE), y)
  ) {
    away += CELL / 3
  }
  if (away < SLATE_NEAREST) return
  launch(run, {
    look: "slate",
    size: SLATE_SIZE,
    damage: SLATE_DAMAGE,
    gravity: 0,
    x: hero.x - foe.facing * away,
    y: y + SLATE_SIZE / 2,
    vx: foe.facing * SLATE_SPEED,
    vy: 0,
    waits: SLATE_RATTLES,
    lasts: SLATE_RATTLES + 210,
  })
}

/** As a balloon does that nobody has tied up. */
const zoom = (foe: Foe) => {
  const fades = 1 - foe.moodSteps / LET_GO_STEPS
  const turn = foe.moodSteps * 0.15
  foe.vx = foe.facing * cosOf(turn) * ZOOM_SPEED * fades
  foe.vy = -sinOf(turn * 1.3) * ZOOM_SPEED * fades
}

/**
 * A windsock that has had enough of only telling where the wind comes from. It fills
 * itself, and blows a gale through all of the room: jumps go further with it, and less
 * far against it, and light foes fly along. A blow while it is full lets all the air
 * out, the other way.
 */
export const sockdolager: FoeKind = {
  name: "Sockdolager",
  mark: "O",
  width: 352,
  height: 156,
  health: 32,
  weight: 1.1,
  touch: 10,
  flies: true,
  shies: 6,
  gold: 12,
  // Those that it blows at a hero, and one that minds who is up in the air.
  oneAtATime: true,
  goesWith: ["dingle", "rodomontade", "dandelord"],
  bestWith: ["rodomontade"],
  // What is over its box can be hit too, and hurts nobody.
  parts(foe) {
    const rises = risesBy(foe)
    if (rises === 0) return []
    const top = foe.y - foe.height
    const box = { left: foe.x - 176, right: foe.x + 176, top: top - rises }
    return [{ box: { ...box, bottom: top }, hurts: false }]
  },
  softness: ({ attack }) => (attack === EMPTIED ? 1.7 : 1),
  onHit(foe, run) {
    if (foe.mood !== "windup" && foe.mood !== "strike") return
    // There is nothing to let out yet.
    const isFilling = foe.mood === "windup" && foe.moodSteps < SOCK_FULL
    if (isFilling && !foe.bond) return
    foe.attack = EMPTIED
    const { x, y, height } = foe
    run.events.push({
      type: "antic",
      foe: "sockdolager",
      what: "bursts",
      x,
      y: y - height / 2,
    })
  },
  feels(foe) {
    // Nothing holds it now, not even the blow.
    if (foe.attack !== EMPTIED || foe.mood === "rest") return
    foe.stunSteps = 0
    setMood(foe, "rest")
  },
  act(foe, run) {
    const { hero } = run
    switch (foe.mood) {
      case "idle": {
        foe.attack = ""
        const bob = sinOf(foe.moodSteps / 19) * 16
        const way = wayToHero(foe, run)
        const isNear = way.distance < NOTICES && hasClearWay(foe, run)
        const to = isNear ? hero.y - HANGS_AT : foe.homeY
        const side = way.x > 0 ? -ASIDE : ASIDE
        const near = clamp(hero.x + side, foe.homeX - LEASH, foe.homeX + LEASH)
        const aside = (isNear ? near : foe.homeX) - foe.x
        flyBy(foe, aside, to - foe.y + bob, DRIFT_SPEED, ACCELERATION)
        if (!isNear) break
        turnToHero(foe, run)
        if (foe.moodSteps > IDLE_STEPS) setMood(foe, "windup")
        break
      }
      case "windup":
        foe.vx *= 0.86
        foe.vy *= 0.86
        if (foe.moodSteps >= SOCK_WINDUP) setMood(foe, "strike")
        break
      case "strike":
        foe.vx *= 0.86
        foe.vy = sinOf(foe.moodSteps / 5) * 0.8
        if (SLATES_AT.includes(foe.moodSteps)) tearSlate(foe, run)
        if (foe.moodSteps >= GALE_STEPS) setMood(foe, "rest")
        break
      case "rest": {
        const isEmptied = foe.attack === EMPTIED
        if (isEmptied && foe.moodSteps < LET_GO_STEPS) zoom(foe)
        else {
          // Limp, and down where it can be reached.
          foe.vx *= 0.9
          foe.vy = Math.max(-1, Math.min(2.4, (hero.y - 30 - foe.y) / 20))
        }
        if (foe.moodSteps < (isEmptied ? EMPTY_STEPS : REST_STEPS)) break
        foe.attack = ""
        setMood(foe, "idle")
        break
      }
    }
  },
}
