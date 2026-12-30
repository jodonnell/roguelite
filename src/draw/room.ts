import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Room, Run } from "@/src/sim/state"
import { INK } from "./look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage"

/*
 * The room behind everything, in three stages: charcoal while it is lost, dots of
 * color around the places where foes fell, and paint once it is clear. All of it
 * stands in for the art to come, which needs only a room's `color`,
 * `startColor` and `fallen`.
 */

type RoomView = Readonly<{
  view: Container
  /** Brings what is shown one step nearer to how the room is. */
  step: (run: Run) => void
}>

/** How far color reaches from where a foe fell, and how fast it gets there. */
const SPREAD_REACH = 430
const SPREAD_SPEED = 12
/** Once the room is clear, it runs over the whole screen. */
const PAINT_REACH = Math.hypot(STAGE_WIDTH, STAGE_HEIGHT)
const PAINT_SPEED = 26

const BOOK_COLORS = [
  "#7d9aa8",
  "#b8876a",
  "#8fa577",
  "#b59a5a",
  "#9b7ea6",
  "#a8706e",
]
const WALL = "#d9c9a3"
const GREY_BOOKS = ["#5d5c62", "#67666c", "#55545a", "#706f74"]
const GREY_WALL = "#7b7a80"

/** The same every time for the same numbers, from 0 to 1. */
const scatter = (a: number, b: number) => {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return value - Math.floor(value)
}

const SHELF_HEIGHT = 270

/** Shelves of giant books. Calls back for each spine. */
const forEachBook = (
  seed: number,
  draw: (x: number, y: number, w: number, h: number, i: number) => void,
) => {
  let i = 0
  for (let y = SHELF_HEIGHT; y <= STAGE_HEIGHT; y += SHELF_HEIGHT) {
    for (let x = 0; x < STAGE_WIDTH; i += 1) {
      const width = 50 + scatter(i, seed) * 80
      const height = 140 + scatter(seed, i) * 95
      draw(x, y - height, width - 6, height, i)
      x += width
    }
  }
}

const drawLost = (g: Graphics, seed: number) => {
  g.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(GREY_WALL)
  forEachBook(seed, (x, y, w, h, i) => {
    g.rect(x, y, w, h).fill(GREY_BOOKS[i % GREY_BOOKS.length])
    // Strokes of charcoal.
    for (let line = 14; line < h; line += 24) {
      g.moveTo(x + 6, y + line)
        .lineTo(x + w - 6, y + line - 12)
        .stroke({ color: "#3f3e45", width: 3, alpha: 0.35 })
    }
  })
}

const drawPainted = (g: Graphics, seed: number) => {
  g.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(WALL)
  forEachBook(seed, (x, y, w, h, i) => {
    const color = BOOK_COLORS[Math.floor(scatter(i, seed + 7) * 6)]
    g.rect(x, y, w, h).fill({ color, alpha: 0.62 })
    g.rect(x + 8, y + 20, w - 16, 8).fill({ color: "#fff3cf", alpha: 0.6 })
  })
}

const DOT = 26

const drawDots = (g: Graphics, seed: number) => {
  forEachBook(seed, (x, y, w, h, i) => {
    const color = BOOK_COLORS[Math.floor(scatter(i, seed + 7) * 6)]
    for (let down = DOT / 2; down < h; down += DOT) {
      for (let across = DOT / 2; across < w; across += DOT) {
        const size = 7 + scatter(across + x, down + y) * 5
        g.circle(x + across, y + down, size).fill(color)
      }
    }
  })
}

/** What the hero stands on, clear to see at every stage. */
const drawGround = (g: Graphics, { grid }: Room) => {
  grid.forEach((cells, row) =>
    cells.forEach((cell, column) => {
      const x = column * CELL
      const y = row * CELL
      if (cell === "solid") {
        g.rect(x, y, CELL + 0.5, CELL + 0.5).fill("#4a3f4d")
        if (row > 0 && grid[row - 1][column] !== "solid") {
          g.rect(x, y, CELL + 0.5, 12).fill("#f0dfb4")
          g.rect(x, y + 12, CELL + 0.5, 5).fill(INK)
        }
      } else if (cell === "platform") {
        g.rect(x, y, CELL + 0.5, 18).fill(INK)
        g.rect(x, y, CELL + 0.5, 11).fill("#e2b56a")
      } else if (cell === "spikes") {
        for (let tip = 0; tip < 3; tip += 1) {
          const left = x + tip * 20
          g.poly([left, y + CELL, left + 10, y + 14, left + 20, y + CELL])
            .fill("#f4f0e6")
            .stroke({ color: INK, width: 3, join: "round" })
        }
      }
    }),
  )
}

export const createRoomView = (): RoomView => {
  const view = new Container()
  let shown: { run: Run; at: number; grid: Room["grid"] } | null = null
  let dots = new Graphics()
  let dotsMask = new Graphics()
  let painted = new Graphics()
  let paintedMask = new Graphics()
  /** How far the color has spread from each place, in the order they fell. */
  let spread: number[] = []
  let paint = 0
  /** Where the paint runs from: the last place to fall. */
  let source = { x: 0, y: 0 }

  const drawSpread = ({ fallen }: Room) => {
    dotsMask.clear()
    fallen.forEach(({ x, y }, i) => dotsMask.circle(x, y, spread[i]))
    if (fallen.length > 0) dotsMask.fill("white")
    dots.visible = fallen.length > 0
    paintedMask.clear().circle(source.x, source.y, paint).fill("white")
    painted.visible = paint > 0
  }

  const build = (run: Run) => {
    const room = run.rooms[run.at]
    for (const child of view.removeChildren()) child.destroy()
    dots = new Graphics()
    dotsMask = new Graphics()
    painted = new Graphics()
    paintedMask = new Graphics()
    const lost = new Graphics()
    const lasting = new Graphics()
    const ground = new Graphics()
    drawLost(lost, run.at)
    drawDots(lasting, run.at)
    // What has lasted from the runs before is a haze of dots over all of it.
    lasting.alpha = room.startColor * 1.2
    drawDots(dots, run.at)
    dots.mask = dotsMask
    drawPainted(painted, run.at)
    painted.mask = paintedMask
    drawGround(ground, room)
    view.addChild(lost, lasting, dots, dotsMask, painted, paintedMask, ground)
    // What was restored before the hero came back is there at once.
    spread = room.fallen.map(() => SPREAD_REACH)
    const isRestored = room.color >= 1 && room.lostFoes > 0
    paint = isRestored ? PAINT_REACH : 0
    source = { x: run.hero.x, y: run.hero.y }
    drawSpread(room)
  }

  return {
    view,
    step(run) {
      const room = run.rooms[run.at]
      const { grid, fallen } = room
      if (shown?.run !== run || shown.at !== run.at || shown.grid !== grid) {
        build(run)
        shown = { run, at: run.at, grid }
      }
      let isMoving = false
      fallen.forEach((_, i) => {
        const now = spread[i] ?? 0
        spread[i] = Math.min(SPREAD_REACH, now + SPREAD_SPEED)
        if (spread[i] !== now) isMoving = true
      })
      if (room.color >= 1 && paint < PAINT_REACH) {
        if (paint === 0) source = fallen.at(-1) ?? source
        paint = Math.min(PAINT_REACH, paint + PAINT_SPEED)
        isMoving = true
      }
      if (isMoving) drawSpread(room)
    },
  }
}
