import { type Box, boxOf, holdStill, overlaps } from "./body"
import type { Foe } from "./foes/foe"
import { CELL, cellAt } from "./grid"
import { hurtFoe, hurtHero } from "./hurt"
import type { Shot, ShotLook } from "./shots"
import type { Run } from "./state"
import { boxesOf } from "./stepFoes"

/** From how near a firefly finds a foe, and how sharply it turns to it. */
const SEEK_WITHIN = 620
const SEEK_TURN = 0.14

const UNCUT: readonly ShotLook[] = ["bell", "knell", "puddle", "wave"]

const burst = (run: Run, shot: Shot) => {
  run.shots = run.shots.filter((other) => other !== shot)
  const { x, look } = shot
  const y = shot.y - shot.height / 2
  run.events.push({ type: "burst", x, y, shot: look })
}

/** Bursts the shots that a swing meets. Nothing stops a bell, a wave, burning wax or a sound. */
export const cutShots = (run: Run, box: Box) => {
  for (const shot of run.shots) {
    const isSafe = shot.isFriendly || UNCUT.includes(shot.look)
    if (!isSafe && overlaps(box, boxOf(shot))) burst(run, shot)
  }
}

const isInWall = (run: Run, { x, y, height }: Shot) => {
  const { grid } = run.rooms[run.at]
  const row = Math.floor((y - height / 2) / CELL)
  return cellAt(grid, Math.floor(x / CELL), row) === "solid"
}

/** Whether it has left by a door, and won't fall back in as from the ceiling. */
const isGone = (run: Run, shot: Shot) => {
  const { grid } = run.rooms[run.at]
  const { left, right, top } = boxOf(shot)
  return right < 0 || left > grid[0].length * CELL || top > grid.length * CELL
}

const FULL_TURN = 1

/**
 * Turns a shot towards the nearest foe that it hasn't hit yet, and that `isMeant`.
 * Tells whether there is any.
 */
const seekFoe = (
  run: Run,
  shot: Shot,
  turn: number,
  isMeant: (x: number) => boolean,
): boolean => {
  const wayTo = (foe: Foe) => {
    const x = foe.x - shot.x
    const y = foe.y - foe.height / 2 - (shot.y - shot.height / 2)
    return { x, y, distance: Math.hypot(x, y) }
  }
  const [way] = run.rooms[run.at].foes
    .filter(({ id }) => !shot.struck.includes(id))
    .map(wayTo)
    .filter(({ x, distance }) => isMeant(x) && distance < SEEK_WITHIN)
    .sort((a, b) => a.distance - b.distance)
  if (!way) return false
  const speed = Math.hypot(shot.vx, shot.vy)
  const distance = Math.max(1, way.distance)
  shot.vx += ((way.x / distance) * speed - shot.vx) * turn
  shot.vy += ((way.y / distance) * speed - shot.vy) * turn
  return true
}

/** Sends a shot on to another foe, wherever that is, if it still can. */
const flyOn = (run: Run, shot: Shot): boolean => {
  if (shot.helpings === 0) return false
  if (!seekFoe(run, shot, FULL_TURN, () => true)) return false
  shot.helpings -= 1
  shot.age = 0
  return true
}

/** Tells whether it hit something, and has come to its end there. */
const hitFoe = (run: Run, shot: Shot): boolean => {
  const { foes } = run.rooms[run.at]
  const foe = foes.find(
    (one) =>
      !shot.struck.includes(one.id) &&
      boxesOf(one).some((box) => overlaps(box, boxOf(shot))),
  )
  if (!foe) return false
  shot.struck.push(foe.id)
  // What stands still throws a foe back to where it came from.
  const way = shot.vx || foe.x - shot.x
  hurtFoe(run, foe, shot.damage, way < 0 ? -1 : 1)
  return !flyOn(run, shot)
}
const hitHero = (run: Run, shot: Shot): boolean =>
  overlaps(boxOf(run.hero), boxOf(shot)) &&
  hurtHero(run, shot.damage, shot.wasX)

export const stepShots = (run: Run) => {
  for (const shot of run.shots) {
    holdStill(shot)
    shot.age += 1
    if (shot.look === "firefly") {
      seekFoe(run, shot, SEEK_TURN, (x) => x * shot.vx > 0)
    }
    shot.vx += shot.drift ?? 0
    shot.vy += shot.gravity
    shot.x += shot.vx
    shot.y += shot.vy
    const hasHit = shot.isFriendly ? hitFoe(run, shot) : hitHero(run, shot)
    if ((hasHit && !shot.goesOn) || isInWall(run, shot)) burst(run, shot)
    else if (!shot.isFriendly && isGone(run, shot)) {
      run.shots = run.shots.filter((other) => other !== shot)
    } else if (shot.lasts && shot.age > shot.lasts) burst(run, shot)
  }
}
