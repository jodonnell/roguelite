import { clamp } from "@/src/sim/between"
import { boxOf, dropThrough, isLedgeAhead } from "@/src/sim/body"
import { CELL, cellAt, type Grid, isStoneAt, isThin } from "@/src/sim/grid"
import { canRub, rubOut } from "@/src/sim/rubbed"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  FOE_GRAVITY,
  type FoeKind,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const HEIGHT = 110
const FLATTENED = 74
/** How high its back goes, and how wide it is when it is bent as far as that goes. */
const ARCH = { width: 150, height: 182 }
const BENT_FROM = 22
/** For so long it is still on its way down after it was bent, and after it has stopped. */
const SNAPS_FOR = 8
const TIPS_FOR = 13
/** And for so long it pulls itself together, before it does anything else. */
const GETS_UP_FOR = 24

const SHUFFLE_SPEED = 2.4
const NOTICES = 13 * CELL
const RUBS_FROM = 9 * CELL
const IDLE_STEPS = 56
/** It has just come up to a ledge, and needs no more time than this. */
const LANDED_STEPS = 30
/** It starts, is bent between two fingers that nobody sees, and can't wait. */
export const WINDUP_STEPS = 74
/** From here on in the wind-up it is clear which way it will rub. */
const AIMED_STEPS = 18
/** Rubber that was bent goes off at once, and is pressed flat while it rubs. */
const RUB_SPEED = 11
/** It goes on past the hero for so long, if the ledge does. */
const FARTHEST = 11 * CELL
const REST_STEPS = 84
/** For so long it hangs there, before it looks down. */
export const AGHAST_STEPS = 44
const FLAT_STEPS = 120
const FLAT_SOFTNESS = 1.7
/** How high it hops at most, how far over that, and how fast across. */
const HOPS_UP = 6 * CELL
const HOPS_OVER = 1.3 * CELL
const HOP_SPEED = 9
/** It never lands on the hero, but this far from it. */
const LANDS_ASIDE = 4 * CELL

const rowUnder = ({ y }: Pick<Foe, "y">) => Math.round(y / CELL)

/** Both ends of the thin floor that is here. */
const ledgeAt = (grid: Grid, x: number, row: number) => {
  let from = Math.floor(x / CELL)
  if (!isThin(cellAt(grid, from, row))) return null
  let to = from
  while (isThin(cellAt(grid, from - 1, row))) from -= 1
  while (isThin(cellAt(grid, to + 1, row))) to += 1
  return { left: from * CELL, right: (to + 1) * CELL }
}

/** Rubs out all that is wholly behind it, or all that is under it as well. */
const rub = (foe: Foe, run: Run, isAll = false) => {
  const { left, right } = boxOf(foe)
  const row = rowUnder(foe)
  const first = Math.floor(left / CELL)
  const last = Math.floor((right - 0.01) / CELL)
  if (isAll) {
    for (let at = first; at <= last; at += 1) rubOut(run, at, row, foe.id)
  } else rubOut(run, foe.facing > 0 ? first - 1 : last + 1, row, foe.id)
}

const isOnThin = (foe: Foe, run: Run) => {
  const { left, right } = boxOf(foe)
  const room = run.rooms[run.at]
  const row = rowUnder(foe)
  const under = [left, foe.x, right - 0.01].map((x) => Math.floor(x / CELL))
  return under.every(
    (at) => canRub(room, at, row) || cellAt(room.grid, at, row) === "empty",
  )
}

/** Up to the ledge that the hero stands on, but not onto the hero. */
const hopUp = (foe: Foe, run: Run) => {
  const { hero } = run
  const ledge = ledgeAt(run.rooms[run.at].grid, hero.x, rowUnder(hero))
  if (!ledge) return
  const half = foe.width / 2 + 4
  const ends = [hero.x - LANDS_ASIDE, hero.x + LANDS_ASIDE]
    .map((x) => clamp(x, ledge.left + half, ledge.right - half))
    .sort((a, b) => Math.abs(b - hero.x) - Math.abs(a - hero.x))
  // To the nearer side, if there is as much room for it there.
  const free = ends.filter((x) => Math.abs(x - hero.x) >= LANDS_ASIDE - 1)
  const [to] =
    free.length === 2
      ? free.sort((a, b) => Math.abs(a - foe.x) - Math.abs(b - foe.x))
      : ends
  foe.attack = "hop"
  foe.aimX = to
  foe.aimY = hero.y
  const high = Math.max(0, foe.y - hero.y) + HOPS_OVER
  foe.vy = -Math.sqrt(2 * FOE_GRAVITY * high)
  const { x, y } = foe
  run.events.push({ type: "antic", foe: "rubric", what: "hops", x, y })
}

/** It is on its way through the air, and harms nobody. */
const fly = (foe: Foe) => {
  foe.vx = clamp((foe.aimX - foe.x) / 6, -HOP_SPEED, HOP_SPEED)
  if (!foe.isGrounded || foe.vy < 0) return
  foe.attack = ""
  foe.vx = 0
  foe.moodSteps = IDLE_STEPS - LANDED_STEPS
}

const wait = (foe: Foe, run: Run) => {
  if (foe.attack === "hop") {
    fly(foe)
    return
  }
  // A blow may have stopped it in the middle of anything.
  foe.attack = ""
  if (!foe.isGrounded) return
  foe.vx = 0
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const { x, distance } = wayToHero(foe, run)
  turnToHero(foe, run)
  if (distance > NOTICES || !hero.isGrounded) return
  const up = foe.y - hero.y
  const isReady = foe.moodSteps > IDLE_STEPS
  if (Math.abs(up) > CELL / 2) {
    if (!isReady) return
    if (up < 0) dropThrough(foe, grid)
    else if (up <= HOPS_UP) hopUp(foe, run)
    return
  }
  if (isReady && Math.abs(x) < RUBS_FROM) {
    setMood(foe, "windup")
  } else if (Math.abs(x) < LANDS_ASIDE) {
    // It is near enough, and the hero is to have time to jump.
    return
  } else if (!isLedgeAhead(foe, grid, foe.facing)) {
    foe.vx = foe.facing * SHUFFLE_SPEED
  } else if (isReady) hopUp(foe, run)
}

/** As far as it will rub: to the end of the floor, or to a wall. */
const takeAim = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const probe = { ...foe }
  const { x, facing, width, height, y } = foe
  while (
    Math.abs(probe.x - x) < FARTHEST &&
    !isLedgeAhead(probe, grid, facing) &&
    !isStoneAt(grid, probe.x + (facing * width) / 2, y - height / 2)
  )
    probe.x += facing * 8
  foe.aimX = probe.x
}

const stop = (foe: Foe, run: Run) => {
  foe.vx = 0
  if (isOnThin(foe, run)) {
    rub(foe, run, true)
    foe.attack = "aghast"
    const { x, y } = foe
    run.events.push({ type: "antic", foe: "rubric", what: "aghast", x, y })
  }
  setMood(foe, "rest")
}

const rest = (foe: Foe, run: Run) => {
  foe.vx = 0
  if (foe.attack === "aghast") {
    if (foe.moodSteps < AGHAST_STEPS) {
      // It takes a moment until it knows. Until then it hangs there.
      foe.vy = -FOE_GRAVITY
    } else if (foe.isGrounded && foe.moodSteps > AGHAST_STEPS + 1) {
      foe.attack = "flat"
      setMood(foe, "rest")
      const { x, y } = foe
      run.events.push({ type: "antic", foe: "rubric", what: "flops", x, y })
    }
    return
  }
  if (foe.moodSteps < (foe.attack === "flat" ? FLAT_STEPS : REST_STEPS)) return
  foe.attack = ""
  setMood(foe, "idle")
}

/**
 * An eraser that thinks there is too much of everything. It rubs out the ledge that it
 * goes along, with all who stand on it, and at the end what it stands on itself. Jump
 * over it, or drop: it falls after you, and lies on its back.
 */
export const rubric: FoeKind = {
  name: "Rubric",
  mark: "e",
  width: 230,
  height: HEIGHT,
  health: 42,
  weight: 1.6,
  touch: 13,
  gold: 15,
  yields: 2,
  // It drops them on their heads, or keeps the hero moving for them.
  goesWith: ["alphabite", "gavelkind", "circumspect"],
  softness: ({ mood, attack }) =>
    mood === "rest" && attack !== "" ? FLAT_SOFTNESS : 1,
  parts({ mood, moodSteps, attack, x, y, width }) {
    const isUp =
      mood === "windup" ||
      (mood === "idle" && moodSteps < GETS_UP_FOR) ||
      (mood === "strike" && moodSteps < SNAPS_FOR) ||
      (mood === "rest" && attack === "" && moodSteps < TIPS_FOR)
    if (!isUp) return []
    const isBent = mood === "windup" && moodSteps >= BENT_FROM
    const half = (isBent ? ARCH.width : width) / 2
    const top = y - ARCH.height
    return [
      {
        box: { left: x - half, right: x + half, top, bottom: y },
        hurts: false,
      },
    ]
  },
  act(foe, run) {
    switch (foe.mood) {
      case "idle":
        wait(foe, run)
        break
      case "windup":
        foe.vx = 0
        if (foe.moodSteps <= AIMED_STEPS) {
          turnToHero(foe, run)
          takeAim(foe, run)
        }
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike": {
        const left = (foe.aimX - foe.x) * foe.facing
        rub(foe, run)
        if (left <= 0 || (foe.hitWall && foe.moodSteps > 1)) stop(foe, run)
        else foe.vx = foe.facing * Math.min(RUB_SPEED, left)
        break
      }
      case "rest":
        rest(foe, run)
        break
    }
    foe.height = foe.mood === "strike" ? FLATTENED : HEIGHT
  },
}
