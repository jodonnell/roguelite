import { Container, Graphics } from "pixi.js"
import { follow } from "./follow"
import type { Castle } from "@/src/sim/castle"
import type { Side } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"

type MapView = Readonly<{
  view: Container
  draw: (run: Run, seconds: number) => void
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

/** A small map, whose right top stays in its corner while it grows. */
export const createMap = (right: number, top: number): MapView => {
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
  return {
    view,
    draw(run, seconds) {
      const isNew = castle !== run.castle
      castle = run.castle
      const now = run.rooms
        .map(({ isVisited, color }) => (isVisited ? color >= 1 : ""))
        .join()
      if (isNew || drawnFor !== now) {
        drawnFor = now
        const known = knownOf(run)
        drawRooms(panes, run, known)
        const places = known.map((room) => placeOf(run.castle, room))
        corner = {
          x: right - CELL.width - Math.max(...places.map(({ x }) => x)),
          y: top - Math.min(...places.map(({ y }) => y)),
        }
      }
      const at = placeOf(run.castle, run.at)
      const pace = isNew ? 1 : seconds
      follow(view, corner, pace)
      follow(here, at, pace)
    },
  }
}
