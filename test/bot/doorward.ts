import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Hero } from "@/src/sim/hero"
import {
  CREAK_STEPS,
  SLAM_DAMAGE,
  SLAM_REACH,
  slamBox,
} from "@/src/sim/heroes/knacks/door/slam"
import type { Run } from "@/src/sim/state"

type Slam = Readonly<{ box: Box; damage: number; struck: number[] }>

/** So long until a door can be called again, about. */
const SLAM_LASTS = 40

/** Whether it fights with a door that stands somewhere. */
export const standingDoor = (run: Run, hero: Hero = run.hero) =>
  run.stats.ownAttack === "doorward" && hero.knack?.of === "doorward"
    ? hero.knack.door
    : null

/** The door in the thoughts of a bot, which must not slam in truth. */
export const doorIn = (run: Run, hero: Hero): (() => Slam | null) | null => {
  const door = standingDoor(run, hero)
  if (!door || hero.knack?.of !== "doorward") return null
  const slam = door.slam && { ...door.slam, struck: [...door.slam.struck] }
  const thought = { ...door, slam }
  hero.knack = { ...hero.knack, door: thought }
  return () => {
    const now = thought.slam
    if (!now) return null
    now.steps += 1
    if (now.steps >= SLAM_LASTS) thought.slam = null
    if (now.steps !== CREAK_STEPS) return null
    const damage = run.stats.doorDamage * SLAM_DAMAGE
    return { box: slamBox(thought), damage, struck: now.struck }
  }
}

type Spot = Readonly<{ x: number; y: number; rise: number }>

/** He waits behind his door for whoever comes after him, as the bait. */
export const spotsBehindDoor = (
  run: Run,
  spots: readonly Spot[],
  box: Box,
): Map<number, number> => {
  const found = new Map<number, number>()
  const door = standingDoor(run)
  if (!door) return found
  const way = (box.left + box.right) / 2 < door.x ? 1 : -1
  spots.forEach(({ x, y }, spot) => {
    const past = (x - door.x) * way
    if (past < SLAM_REACH || past > SLAM_REACH + 4 * CELL) return
    if (Math.abs(y - door.y) > 3 * CELL) return
    found.set(spot, Math.abs(past - SLAM_REACH - CELL) / 20)
  })
  return found
}
