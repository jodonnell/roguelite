import type { Run } from "@/src/sim/state"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import {
  goTo,
  inRoom,
  isRoused,
  joins,
  otherOf,
  settle,
  thud,
  type Turn,
} from "./duet"
import { type Foe, setMood } from "./foe"
import { ropeOf, SLAPS, TURN_STEPS } from "./ropeShape"

/*
 * An idea of Huffkin and Dame Treble's, for a family that has beaten them before: each
 * goes to a wall, and they turn a skipping rope as long as the hall, with the hero in
 * it. Nobody gets out of it, but everybody can skip. Whoever does until they are done
 * has it wind around the two: it pulls them together right there, and they are bound.
 */

const TO_WALL_SPEED = 19
const FROM_WALL = { huffkin: CELL + 92, treble: CELL + 66 }
const THERE_WITHIN = 4

const ROUSED_TURN_STEPS = 54
const TURNS = 3
/** Whose feet are at least so high skips over it. */
const ROPE_THICK = 30
const ROPE_DAMAGE = 18

const TANGLE_SPEED = 38
const TANGLED_APART = 132
/** So far before the eyes of the hero, who would hide them otherwise. */
const TANGLED_AHEAD = 140
/** Both are bound for so long, which is more than any quarrel of theirs lasts. */
const KNOT_STEPS = 92
/** They get there in any case, whatever is in their way. */
const TANGLE_STEPS = 60

const turnSteps = (foe: Foe, run: Run) =>
  isRoused(foe, run) ? ROUSED_TURN_STEPS : TURN_STEPS

/** Where one of them stands to turn it: whoever is on the left keeps to the left. */
const placeOf = (foe: Foe, other: Foe) => {
  const isLeft = foe.x === other.x ? foe.kind === "huffkin" : foe.x < other.x
  const far = foe.kind === "treble" ? FROM_WALL.treble : FROM_WALL.huffkin
  return isLeft ? far : SCREEN_COLUMNS * CELL - far
}

const toWall = (foe: Foe, run: Run): boolean => {
  const other = otherOf(foe, run)
  if (!other || !joins(other, "rope")) {
    foe.attack = "ready"
    return false
  }
  settle(foe)
  const place = placeOf(foe, other)
  foe.facing = place < (SCREEN_COLUMNS * CELL) / 2 ? 1 : -1
  goTo(foe, place, TO_WALL_SPEED)
  const isThere = Math.abs(place - foe.x) < THERE_WITHIN
  if (isThere) foe.vx = 0
  const isOtherThere =
    Math.abs(placeOf(other, foe) - other.x) < THERE_WITHIN ||
    other.mood === "windup"
  return isThere && isOtherThere && foe.isGrounded && other.isGrounded
}

/** Its hero has skipped to the end: the rope winds around both, and pulls. */
const tangle = (run: Run, both: readonly Foe[]) => {
  const [him] = both
  const at = inRoom(run.hero.x + run.hero.facing * TANGLED_AHEAD)
  for (const foe of both) {
    setMood(foe, "strike")
    foe.attack = "tangle"
    foe.aimY = at
  }
  run.events.push({
    type: "antic",
    foe: "huffkin",
    what: "tangled",
    // That is where they are heard of next.
    x: at,
    y: him.y - him.height / 2,
  })
}

const strikeRope = (foe: Foe, run: Run): boolean => {
  settle(foe)
  foe.vx = 0
  const { hero } = run
  const other = otherOf(foe, run)
  if (!other || other.attack !== "rope" || other.mood === "rest") return true
  // She only holds on to her end.
  if (foe.kind === "treble") return false
  if (foe.moodSteps === 1) foe.aimY = turnSteps(foe, run)
  const turn = foe.aimY
  // Each time it is heard as it goes up behind the hero.
  if (foe.moodSteps % turn === 1 && foe.moodSteps < TURNS * turn) {
    const { x, y } = foe
    run.events.push({ type: "antic", foe: "huffkin", what: "whirls", x, y })
  }
  if (foe.moodSteps % turn === 0) {
    run.events.push({
      type: "antic",
      foe: "huffkin",
      what: "slaps",
      x: hero.x,
      y: foe.y,
    })
  }
  if (ropeOf(foe).isDown && hero.y > foe.y - ROPE_THICK) {
    const { health } = hero
    const by = { foe }
    // It comes from before the hero, and trips it up.
    const from = hero.x + hero.facing * CELL
    const isMet = hurtHero(run, ROPE_DAMAGE, from, by)
    if (isMet && hero.health < health) {
      foe.aimY = 0
      setMood(other, "rest")
      return true
    }
    if (isMet) tangle(run, [foe, other])
  }
  if (foe.moodSteps > TURNS * turn + SLAPS.after) tangle(run, [foe, other])
  return false
}

const strikeTangle = (foe: Foe, run: Run): boolean => {
  settle(foe)
  const other = otherOf(foe, run)
  if (!other || other.attack !== "tangle") {
    foe.aimY = 0
    return true
  }
  const isLeft = foe.x === other.x ? foe.kind === "huffkin" : foe.x < other.x
  goTo(foe, foe.aimY + ((isLeft ? -1 : 1) * TANGLED_APART) / 2, TANGLE_SPEED)
  const isTogether = Math.abs(other.x - foe.x) < TANGLED_APART + THERE_WITHIN
  if (!isTogether && foe.moodSteps < TANGLE_STEPS) return false
  thud(foe, run, (foe.x + other.x) / 2)
  for (const one of [foe, other]) {
    Object.assign(one, { aimY: 0, vx: 0, attack: "knot" })
    setMood(one, "rest")
  }
  return false
}

/** What each of them does of it. */
export const ROPE_TURNS: Readonly<Record<string, Turn>> = {
  /** Skip, each time that it comes down. Or jump on him, while he can't let go. */
  rope: {
    windupSteps: 48,
    restSteps: 30,
    approach: toWall,
    strike: strikeRope,
  },
  /** It hurts nobody: they are only pulled. */
  tangle: { windupSteps: 0, restSteps: 0, strike: strikeTangle },
  knot: { windupSteps: 0, restSteps: KNOT_STEPS, strike: () => true },
}
