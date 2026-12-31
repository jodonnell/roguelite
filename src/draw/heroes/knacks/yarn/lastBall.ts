import type { Container, Graphics, PointData } from "pixi.js"
import { CELL, cellAt, isSlope, isThin, slantAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { mix } from "../../../between"
import { drawThread } from "./rope"

/** From its middle to the floor. */
const RADIUS = 18.5
/** The same in its glass. */
const GLASS_RADIUS = 25
const PULL = 0.9
const SLOWS = 0.982
/** How far it gets before all of it is unwound. */
const LONG = 560
/** What is left of it then. */
const LEFT = 0.62
const HOLDS_AT = 12
/** The thread lies in lazy waves, a bend after so much of it. */
const BEND = 26
const WAVE = 5

/** The floor below a place, as far as it needs to be known. */
const floorBelow = (run: Run, x: number, y: number) => {
  const { grid } = run.rooms[run.at]
  const column = Math.floor(x / CELL)
  const first = Math.floor(y / CELL)
  for (let row = first; row < first + 4; row += 1) {
    const slope = slantAt(grid, x, row * CELL)
    const cell = cellAt(grid, column, row)
    if (slope !== null && isSlope(cell)) return slope
    if (cell === "solid" || isThin(cell)) return row * CELL
  }
  return Infinity
}

/** Rounds the bends of a line. */
const smooth = (points: readonly PointData[]): PointData[] =>
  points.flatMap((to, i) => {
    if (i === 0) return [to]
    const from = points[i - 1]
    return [0.25, 0.5, 0.75, 1].map((part) => ({
      x: mix(from.x, to.x, part),
      y: mix(from.y, to.y, (1 - Math.cos(part * Math.PI)) / 2),
    }))
  })

/**
 * When she has fallen, her ball of yarn rolls away from her, as they do, and
 * gets smaller all the way. She doesn't let go of the end.
 */
export const createLastBall = () => {
  let ball: { x: number; y: number; vx: number; vy: number } | null = null
  let was: PointData = { x: 0, y: 0 }
  /** Where the thread lies on the floor behind it. */
  let laid: PointData[] = []
  let turn = 0
  let gone = 0
  return {
    step(run: Run, bag: PointData) {
      if (run.ending !== "fallen") {
        ball = null
        return
      }
      if (!ball) {
        ball = { x: bag.x, y: bag.y, vx: run.hero.facing * 9, vy: -8 }
        laid = [{ x: run.hero.x, y: run.hero.y - 5 }]
        turn = 0
        gone = 0
      }
      was = { x: ball.x, y: ball.y }
      const size = RADIUS * mix(1, LEFT, gone / LONG)
      const ahead = ball.x + ball.vx + Math.sign(ball.vx) * size
      const { grid } = run.rooms[run.at]
      const [column, row] = [ahead, ball.y].map((at) => Math.floor(at / CELL))
      const isWall = cellAt(grid, column, row) === "solid"
      if (isWall) ball.vx *= -0.4
      else ball.x += ball.vx
      ball.vy += PULL
      ball.y += ball.vy
      const floor = floorBelow(run, ball.x, was.y) - size
      if (ball.y >= floor) {
        ball.y = floor
        // It hops a little less each time.
        ball.vy = ball.vy > 4 ? -ball.vy * 0.42 : 0
        ball.vx *= SLOWS
        if (Math.abs(ball.vx) < 0.25 || gone >= LONG) ball.vx *= 0.8
      }
      gone = Math.min(LONG, gone + Math.abs(ball.x - was.x))
      turn += (ball.x - was.x) / size
      const last = laid[laid.length - 1]
      if (Math.abs(ball.x - last.x) < BEND + size || floor === Infinity) return
      const up = laid.length % 2 ? 0 : WAVE
      const x = last.x + Math.sign(ball.x - last.x) * BEND
      laid.push({ x, y: floorBelow(run, x, was.y) - 5 - up })
    },
    draw(run: Run, view: Container, thread: Graphics, alpha: number) {
      if (!ball) return
      const x = mix(was.x, ball.x, alpha)
      const y = mix(was.y, ball.y, alpha)
      view.position.set(x, y)
      view.rotation = turn
      view.scale.set((RADIUS / GLASS_RADIUS) * mix(1, LEFT, gone / LONG))
      const high = RADIUS * 0.5
      // She is thrown back after it has left her, and holds on.
      const hand = { x: run.hero.x, y: run.hero.y - HOLDS_AT }
      const bends = Math.max(1, Math.floor(Math.abs(laid[0].x - hand.x) / BEND))
      const slack = Array.from({ length: bends }, (_, i) => ({
        x: mix(hand.x, laid[0].x, i / bends),
        y: mix(hand.y, laid[0].y, i / bends) + (i % 2 ? WAVE : 0),
      }))
      const all = [...slack, ...laid, { x, y: y + high }]
      drawThread(thread, smooth(all), 0, 0.8)
    },
  }
}
