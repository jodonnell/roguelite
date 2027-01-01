import { sinOf } from "@/src/sim/angles"
import { boxOf, overlaps } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { blowStats } from "@/src/sim/hero"
import type { ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { isCutting } from "@/src/sim/tricks"
import type { Quirk } from "./quirk"

/** A soap bubble. Its middle is at x, y. */
export type Bubble = {
  id: number
  x: number
  y: number
  wasX: number
  wasY: number
  vx: number
  vy: number
  radius: number
  age: number
  /** What it has caught. */
  holds: ShotLook | null
}

const EACH_SWING = 4
const MOST = 14
const LASTS = 190
/** With something in it, it only gets out of the way. */
const LASTS_HOLDING = 70
const RADII = [29, 21, 34, 24]
/** How fast they fly off, slow down and rise. */
const FLIES = 7
const SLOWS = 0.94
const RISES = 0.55
const RISES_HOLDING = 3
/** They are wide open for what flies into them. */
const CATCHES = 6
/** What a blade could cut as well, and what isn't part of a trick of its thrower. */
const LIGHT: readonly ShotLook[] = [
  ...(["blot", "chip", "drop", "ember", "fluff"] as const),
  ...(["note", "pip", "quaver", "quill", "seed", "star"] as const),
]

const blow = (run: Run, bubbles: Bubble[]) => {
  const { hero, stats, step } = run
  const reach = Math.min(200, blowStats(hero, stats).reach)
  for (let i = 0; i < EACH_SWING; i += 1) {
    // They leave the weapon all along it, the first one next to the hand.
    const part = 0.35 + (i / EACH_SWING) * 0.6
    const x = hero.x + hero.facing * reach * part
    const y = hero.y - hero.height * 0.55 - ((i * 37 + step) % 50) + 15
    if (isStoneAt(run.rooms[run.at].grid, x, y)) continue
    bubbles.push({
      id: step * EACH_SWING + i,
      x,
      y,
      wasX: x,
      wasY: y,
      vx: hero.facing * FLIES * (0.5 + part),
      vy: -2.5 + i * 1.1,
      radius: RADII[(i + step) % RADII.length],
      age: 0,
      holds: null,
    })
  }
  bubbles.splice(0, bubbles.length - MOST)
}

const drift = (bubble: Bubble) => {
  bubble.wasX = bubble.x
  bubble.wasY = bubble.y
  bubble.age += 1
  const rises = bubble.holds ? RISES_HOLDING : RISES
  bubble.vx *= SLOWS
  bubble.vy += (-rises - bubble.vy) * (1 - SLOWS)
  bubble.x += bubble.vx + sinOf(bubble.age * 0.07 + bubble.id) * 0.5
  bubble.y += bubble.vy
}

const boxAround = ({ x, y, radius }: Bubble) => {
  const far = radius + CATCHES
  return { left: x - far, right: x + far, top: y - far, bottom: y + far }
}

const catchShots = (run: Run, bubble: Bubble) => {
  if (bubble.holds) return
  const box = boxAround(bubble)
  const shot = run.shots.find(
    (one) =>
      !one.isFriendly && LIGHT.includes(one.look) && overlaps(box, boxOf(one)),
  )
  if (!shot) return
  run.shots = run.shots.filter((one) => one !== shot)
  bubble.holds = shot.look
  bubble.age = LASTS - LASTS_HOLDING
  const { x, y } = bubble
  run.events.push({ type: "caught", x, y })
}

const isWhole = ({ rooms, at }: Run, { x, y, age, radius }: Bubble) => {
  const { grid } = rooms[at]
  const isInside = x > 0 && x < grid[0].length * CELL && y > 0
  return isInside && age < LASTS && !isStoneAt(grid, x, y - radius * 0.5)
}

export const neverRinsed: Quirk = {
  name: "Never Quite Rinsed",
  blurb: "Your swings leave soap bubbles. Small shots get stuck inside.",
  step(run) {
    const bubbles = (run.odd.bubbles ??= [])
    if (isCutting(run)) blow(run, bubbles)
    for (const bubble of bubbles) {
      drift(bubble)
      catchShots(run, bubble)
    }
    run.odd.bubbles = bubbles.filter((one) => isWhole(run, one))
  },
  react({ odd, events }) {
    if (events.some(({ type }) => type === "room")) odd.bubbles = []
  },
}
