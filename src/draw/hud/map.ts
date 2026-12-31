import { Container, Graphics } from "pixi.js"
import { follow } from "./follow"
import type { Castle } from "@/src/sim/castle"
import type { Side } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"

export type Box = Readonly<{
  left: number
  top: number
  right: number
  bottom: number
}>

type MapView = Readonly<{
  view: Container
  draw: (run: Run, seconds: number) => void
  /** What it covers of the stage. */
  box: () => Box
}>

type MapOptions = Readonly<{
  /** How many rooms away it still shows one, across and down. */
  reach?: Readonly<{ x: number; y: number }>
  /** Where its left top goes, for what is to be shown. */
  lay: (shown: Readonly<{ width: number; height: number }>) => {
    x: number
    y: number
    scale: number
  }
}>

const CELL = { width: 38, height: 26 }
const STEP = { x: 54, y: 41 }
const LEAD = "#120e24"
const PATH = "#c89a3c"

const exitsOf = ({ rooms }: Castle, room: number) =>
  Object.entries(rooms[room].exits) as [Side, number][]

const placeOf = ({ rooms }: Castle, room: number) => ({
  x: rooms[room].column * STEP.x,
  y: rooms[room].row * STEP.y,
})

/** The rooms that were seen, and those behind their doors. */
const knownOf = ({ castle, rooms }: Run) =>
  castle.rooms.flatMap((_, room) =>
    rooms[room].isVisited ||
    exitsOf(castle, room).some(([, next]) => rooms[next].isVisited)
      ? [room]
      : [],
  )

/** A pane with a glint across it. */
const drawPane = (g: Graphics, x: number, y: number, colors: string[]) => {
  const { width, height } = CELL
  g.roundRect(x - 3, y - 3, width + 6, height + 6, 5).fill(LEAD)
  g.rect(x, y, width, height).fill(colors[0])
  g.poly([x + 6, y, x + 18, y, x + 6, y + height, x, y + height, x, y + 14])
  g.fill(colors[1])
}

/** Draws these rooms, and the ways between them. */
const drawRooms = (g: Graphics, run: Run, known: readonly number[]) => {
  const { castle, rooms } = run
  g.clear()
  const middle = (room: number) => {
    const { x, y } = placeOf(castle, room)
    return { x: x + CELL.width / 2, y: y + CELL.height / 2 }
  }
  for (const [color, width] of [
    [LEAD, 14],
    [PATH, 6],
  ] as const) {
    for (const room of known) {
      for (const [side, next] of exitsOf(castle, room)) {
        if (side !== "right" && side !== "bottom") continue
        if (!rooms[room].isVisited && !rooms[next].isVisited) continue
        if (!known.includes(next)) continue
        const from = middle(room)
        const to = middle(next)
        g.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({ color, width })
      }
    }
  }
  for (const room of known) {
    const { x, y } = placeOf(castle, room)
    const { isVisited, color } = rooms[room]
    const isLords = room === castle.boss
    if (isLords) drawPane(g, x, y, ["#c8324a", "#e0566a"])
    else if (!isVisited) drawPane(g, x, y, ["#383472", "#423e82"])
    else if (color >= 1) drawPane(g, x, y, ["#ffc83e", "#ffe08a"])
    else drawPane(g, x, y, ["#6c78b4", "#8a96cc"])
    if (!isLords) continue
    // The bell that hangs there
    const { x: across, y: down } = middle(room)
    g.poly(
      [-9, 6, -6, 2, -5, -5, 0, -9, 5, -5, 6, 2, 9, 6].map(
        (at, i) => at + (i % 2 ? down : across),
      ),
    ).fill("#ffe9b0")
    g.circle(across, down + 8, 2.5).fill("#ffe9b0")
  }
}

/** The rooms of a castle that are known, as panes. */
export const createMap = ({ reach, lay }: MapOptions): MapView => {
  const panes = new Graphics()
  const here = new Graphics()
  here.roundRect(-5, -5, CELL.width + 10, CELL.height + 10, 7)
  here.stroke({ color: "#ffffff", width: 4 })
  here.circle(CELL.width / 2, CELL.height / 2, 6)
  here.fill("#ffffff").stroke({ color: LEAD, width: 3 })
  const view = new Container({ children: [panes, here] })
  let drawnFor = ""
  let castle: Castle | null = null
  let corner = { x: 0, y: 0 }
  let box: Box = { left: 0, top: 0, right: 0, bottom: 0 }

  const isNear = (run: Run, room: number) => {
    if (!reach) return true
    const { column, row } = run.castle.rooms[room]
    const at = run.castle.rooms[run.at]
    return (
      Math.abs(column - at.column) <= reach.x &&
      Math.abs(row - at.row) <= reach.y
    )
  }

  const show = (run: Run) => {
    const known = knownOf(run).filter((room) => isNear(run, room))
    drawRooms(panes, run, known)
    const places = known.map((room) => placeOf(run.castle, room))
    const left = Math.min(...places.map(({ x }) => x))
    const top = Math.min(...places.map(({ y }) => y))
    const width = Math.max(...places.map(({ x }) => x)) + CELL.width - left
    const height = Math.max(...places.map(({ y }) => y)) + CELL.height - top
    const { x, y, scale } = lay({ width, height })
    view.scale.set(scale)
    corner = { x: x - left * scale, y: y - top * scale }
    box = {
      left: x,
      top: y,
      right: x + width * scale,
      bottom: y + height * scale,
    }
  }

  return {
    view,
    box: () => box,
    draw(run, seconds) {
      const isNew = castle !== run.castle
      castle = run.castle
      const now = [
        reach && run.at,
        ...run.rooms.map(({ isVisited, color }) => isVisited && color >= 1),
        ...run.rooms.map(({ isVisited }) => isVisited),
      ].join()
      if (isNew || drawnFor !== now) {
        drawnFor = now
        show(run)
      }
      const pace = isNew ? 1 : seconds
      follow(view, corner, pace)
      follow(here, placeOf(run.castle, run.at), pace)
    },
  }
}
