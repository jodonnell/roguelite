import type { Graphics } from "pixi.js"
import { INK } from "@/src/draw/look"
import { foeWith } from "@/src/sim/foes/foe"
import { CELL, cellAt, isStoneAt, isThin } from "@/src/sim/grid"
import {
  CRASH_ASIDE,
  FLING_SPEED,
  FLING_STEPS,
  flingWay,
  GRIP_STEPS,
} from "@/src/sim/heroes/knacks/bees/lift"
import type { Run } from "@/src/sim/state"

const APART = 34
const HONEY = "#ffd45a"

type Way = Readonly<{ x: number; y: number }>

/** Drops of honey on the way that a foe would fly, and a rim where it would hit. */
const drawWay = (
  aim: Graphics,
  run: Run,
  from: Way,
  way: Way,
  far: number,
  half: number,
  /** To each side of where it comes down, it hits all. */
  reach: number,
  time: number,
) => {
  const { grid } = run.rooms[run.at]
  let [x, y] = [from.x, from.y]
  let gone = 0
  /** Its feet come through the top of a shelf there, which holds it. */
  const isOnShelf = () =>
    way.y > 0 &&
    (y + half) % CELL < 8 &&
    isThin(cellAt(grid, Math.floor(x / CELL), Math.floor((y + half) / CELL)))
  const isIn = () =>
    isOnShelf() ||
    isStoneAt(grid, x + Math.sign(way.x) * half, y) ||
    isStoneAt(grid, x, y + (way.y > 0 ? half : 0))
  while (gone < far && !isIn()) {
    x += way.x * 6
    y += way.y * 6
    gone += 6
  }
  const drift = (time * 1.6) % APART
  for (let at = half + drift; at < gone; at += APART) {
    const [dropX, dropY] = [from.x + way.x * at, from.y + way.y * at]
    const size = 5 + (at / Math.max(1, gone)) * 3
    aim
      .circle(dropX, dropY, size + 3)
      .fill({ color: INK, alpha: 0.7 })
      .circle(dropX, dropY, size)
      .fill({ color: HONEY, alpha: 0.9 })
  }
  if (gone >= far) return
  // All that stands here is hit as well.
  const foot = way.y > 0 ? Math.ceil((y + half - 8) / CELL) * CELL : y + half
  for (const [width, color] of [
    [9, INK],
    [4, HONEY],
  ] as const) {
    aim
      .moveTo(x - reach, foot - 18)
      .lineTo(x - reach, foot - 4)
      .lineTo(x - reach + 26, foot - 4)
      .moveTo(x + reach, foot - 18)
      .lineTo(x + reach, foot - 4)
      .lineTo(x + reach - 26, foot - 4)
      .stroke({ color, width, join: "round", cap: "round", alpha: 0.9 })
  }
}

export const drawAim = (aim: Graphics, run: Run, time: number) => {
  aim.clear()
  const { knack } = run.hero
  if (knack?.of !== "beekeeper" || run.ending) return
  const { lift, hung } = knack
  const foe = foeWith(run, hung?.foe ?? lift?.foe)
  if (!foe) return
  const from = { x: foe.x, y: foe.y - foe.height / 2 }
  const half = foe.height / 2
  const reach = foe.width / 2 + CRASH_ASIDE
  if (hung) {
    drawWay(aim, run, from, { x: 0, y: 1 }, 1600, half, reach, time)
    return
  }
  const isHeld = lift && lift.steps > GRIP_STEPS
  // It would only hang there.
  if (!isHeld || run.finds.has.includes("barelyUsedChandelier")) return
  const far = FLING_SPEED * FLING_STEPS
  drawWay(aim, run, from, flingWay(run.hero), far, half, reach, time)
}
