import { clamp } from "@/src/sim/between"
import { type Box, boxOf, overlaps } from "@/src/sim/body"
import {
  CELL,
  ceilingAbove,
  cellAt,
  type Grid,
  isStoneAt,
  isThin,
} from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { kindOf } from "./kinds"
import { type Foe, type FoeKind, type Part, setMood } from "./foe"
import { isDown, lieOn, stayDown } from "./liesOn"

const WIDTH = 232
const HEIGHT = 236
/** So high it hangs over the floor of the hero: no jump gets there without its light. */
const HOVER = 5 * CELL
/** Its cords are never shorter than this. */
const LEAST_CORD = 6
const NOTICES = 12 * CELL
const LEASH = 10 * CELL
/** Slower than a walk. */
const CREEP_SPEED = 2.6
const HAUL_SPEED = 4
const ACCELERATION = 0.1
/** It turns to who is so far beside it. */
const OVER = 34
/** It begins this far beside the hero, and glides over it until its shutters stand open. */
const BEGINS = 3 * CELL
const GLIDE_SPEED = 4.4
/** Out of breath it sags to here, where a jump and a blow get to it. */
const SAGS_TO = 3.2 * CELL
const SAG_SPEED = 5
const IDLE_STEPS = 56

/** It starts, and squeezes its shutters shut. Then it flings them open. */
export const FLINGS_AT = 28
/** From here on they stand open, and its light has come down. */
export const OPEN_AT = 44
/** Then it draws up all that is in its light, for so long. */
const LIFTING_STEPS = 84
export const SNAPS_AT = OPEN_AT + LIFTING_STEPS
/** So long before they shut it cocks them back. */
export const TELLS_AT = SNAPS_AT - 18
const SNAP_STEPS = 10
const REST_STEPS = 96
/** With a finger in its eye. */
const POKED_STEPS = 140

export const BEAM_HALF = 96
/** It lets go of who is out of its light by so much. */
const LIFT = 2.4
const LIFT_SPEED = 9
/** What is all the way up has its middle so little over its lower rim, and is seen. */
const DANGLES = 46
/** From this weight on, the moon is no use. */
const TOO_HEAVY = 4
const BITE = 26

/** For so long they are still on their way as it strikes. */
const SHUTS_IN = 3
/** Its open shutters stand out like wings, this far from its middle. */
const WING = { from: 90, to: 228, top: 300, bottom: 14 }

/** Over a door in the floor there is a row of platforms, so many rows from the end. */
const HATCH = 2

/** The first stone under it, where its light ends. It gets past ledges, but no hatch. */
export const floorUnderIt = (grid: Grid, { x, y }: Foe): number => {
  const last = grid.length * CELL
  for (let at = y; at < last; at += CELL / 4) {
    const row = Math.floor(at / CELL)
    const isHatch =
      row >= grid.length - HATCH &&
      isThin(cellAt(grid, Math.floor(x / CELL), row))
    if (!isHatch && !isStoneAt(grid, x, at)) continue
    return row * CELL > y ? row * CELL : at
  }
  return last
}

/** Its light: how far it is open, and how strongly it draws, both from 0 to 1. */
export const beamOf = ({
  mood,
  moodSteps,
}: Foe): Readonly<{ open: number; lift: number }> | null => {
  if (mood !== "windup") return null
  const open = clamp((moodSteps - FLINGS_AT) / (OPEN_AT - FLINGS_AT), 0, 1)
  const lift = clamp((moodSteps - OPEN_AT) / LIFTING_STEPS, 0, 1)
  return { open, lift }
}

const wingsOf = (foe: Foe): Part[] => {
  const isShutting = foe.mood === "strike" && foe.moodSteps < SHUTS_IN
  if (!beamOf(foe)?.open && !isShutting) return []
  const { x, y } = foe
  const { from, to, top, bottom } = WING
  return [
    { left: x - to, right: x - from },
    { left: x + from, right: x + to },
  ].map((sides) => ({
    box: { ...sides, top: y - top, bottom: y - bottom },
    hurts: false,
  }))
}

const lightOf = (foe: Foe, grid: Grid): Box => ({
  left: foe.x - BEAM_HALF,
  right: foe.x + BEAM_HALF,
  top: foe.y - foe.height,
  bottom: floorUnderIt(grid, foe) + 2,
})

type Lifted = { y: number; vy: number; height: number }

/** Takes the weight from something, until it is right before its mouth. */
const lift = (foe: Foe, one: Lifted) => {
  const left = one.y - one.height / 2 - (foe.y - DANGLES)
  const speed = clamp(left / 7, -2, LIFT_SPEED)
  one.vy = Math.max(-speed, one.vy - LIFT)
}

/** The sky comes in, and all that has little weight goes to meet it. */
const drawUp = (foe: Foe, run: Run) => {
  const { hero } = run
  const { grid, foes, loot } = run.rooms[run.at]
  const light = lightOf(foe, grid)
  const isIn = (one: Parameters<typeof boxOf>[0]) =>
    Math.abs(one.x - foe.x) < BEAM_HALF && overlaps(light, boxOf(one))
  if (isIn(hero) && hero.move !== "plunge" && hero.move !== "dash") {
    lift(foe, hero)
  }
  for (const other of foes) {
    const { flies, isBoss, weight } = kindOf(other.kind)
    if (other === foe || flies || isBoss || other.reign) continue
    if (weight >= TOO_HEAVY || !isIn(other)) continue
    lift(foe, other)
    // It only kicks its legs, and drifts to where it is bitten.
    other.vx = (foe.x - other.x) / 14
    other.dazedSteps = Math.max(other.dazedSteps, 3)
  }
  for (const one of loot) if (!one.isTaken && isIn(one)) lift(foe, one)
}

const creep = (foe: Foe, run: Run) => {
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const isNear =
    Math.abs(hero.x - foe.homeX) < NOTICES && Math.abs(hero.y - foe.y) < NOTICES
  if (!isNear) foe.aimY = 0
  else if (hero.isGrounded || !foe.aimY) foe.aimY = hero.y
  const x = isNear
    ? clamp(hero.x, foe.homeX - LEASH, foe.homeX + LEASH)
    : foe.homeX
  const highest =
    ceilingAbove(grid, foe.x, foe.y - foe.height) + LEAST_CORD + foe.height
  const y = Math.max(highest, (foe.aimY || foe.homeY) - HOVER)
  const speed = clamp((x - foe.x) / 10, -CREEP_SPEED, CREEP_SPEED)
  foe.vx += (speed - foe.vx) * ACCELERATION
  foe.vy = clamp((y - foe.y) / 8, -HAUL_SPEED, HAUL_SPEED)
  if (Math.abs(hero.x - foe.x) > OVER) foe.facing = hero.x < foe.x ? -1 : 1
  const isOver =
    Math.abs(hero.x - foe.x) < BEGINS && hero.y - hero.height / 4 > foe.y
  const isSet = Math.abs(y - foe.y) < CELL / 2
  const isLit = hero.y <= floorUnderIt(grid, foe) + 2
  if (isNear && isOver && isSet && isLit && foe.moodSteps > IDLE_STEPS) {
    setMood(foe, "windup")
  }
}

/**
 * A skylight that has left its roof, and lets the moon in wherever it likes. All that
 * stands in that light goes up, friend and foe and gold, and then its shutters snap.
 * Walk out of the light, or let it carry you, and poke it in the eye.
 */
export const skylurk: FoeKind = {
  name: "Skylurk",
  mark: "K",
  width: WIDTH,
  height: HEIGHT,
  health: 34,
  weight: 2.4,
  touch: 18,
  flies: true,
  gold: 13,
  // Whom it can lift, and so whom one can have it bite.
  goesWith: ["fortywink", "hatboa", "tapewyrm"],
  bestWith: ["hatboa"],
  parts: wingsOf,
  // Only its shutters bite.
  softness: (foe) =>
    foe.attack === "poked"
      ? 1.6
      : isDown(foe) || foe.mood === "windup"
        ? 1.3
        : 1,
  // With a friend it only holds on to that.
  tramples: (foe) =>
    foe.mood === "strike" && !foe.bond
      ? { box: boxOf(foe), damage: BITE }
      : null,
  onHit(foe, run) {
    stayDown(foe)
    // Its shutters are still shut.
    if (foe.mood !== "windup" || foe.moodSteps < FLINGS_AT) return
    foe.attack = "poked"
    const { x, y } = foe
    run.events.push({ type: "antic", foe: "skylurk", what: "blinks", x, y })
  },
  act(foe, run) {
    lieOn(foe)
    if (foe.attack === "poked" && foe.mood !== "rest") setMood(foe, "rest")
    switch (foe.mood) {
      case "idle":
        creep(foe, run)
        break
      case "windup":
        if (foe.moodSteps < FLINGS_AT)
          foe.vx = clamp((run.hero.x - foe.x) / 8, -GLIDE_SPEED, GLIDE_SPEED)
        else foe.vx *= 0.7
        foe.vy = 0
        if (foe.moodSteps >= OPEN_AT) drawUp(foe, run)
        if (foe.moodSteps >= SNAPS_AT) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = 0
        foe.vy = 0
        if (foe.moodSteps >= SNAP_STEPS) setMood(foe, "rest")
        break
      case "rest":
        foe.vx *= 0.8
        foe.vy = foe.aimY
          ? clamp((foe.aimY - SAGS_TO - foe.y) / 8, 0, SAG_SPEED)
          : 0
        if (
          foe.moodSteps < (foe.attack === "poked" ? POKED_STEPS : REST_STEPS)
        ) {
          break
        }
        foe.attack = ""
        setMood(foe, "idle")
        break
    }
  },
}
