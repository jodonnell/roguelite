import { Container, Graphics } from "pixi.js"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { follow } from "./follow"
import type { Castle } from "@/src/sim/castle"
import { rooms as templates } from "@/src/sim/rooms"
import { type Screen, screenAt, wayOf } from "@/src/sim/rooms/template"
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

/** The hungry room, as it goes about: nothing but a mouth. */
const maw: Glass = [
  {
    points: [-15, -9, 15, -9, 17, 0, 15, 10, -15, 10, -17, 0],
    colors: ["#9a6af0", "#7a5ad0"],
    light: 1.2,
    outer: 4,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  ...[-1, 1].map((way) => ({
    points: [-13, 8, -8.5, -1, -4, 8, 0, -1, 4, 8, 8.5, -1, 13, 8].map(
      (at, i) => (i % 2 ? at * way : at),
    ),
    colors: ["#fff6dc"],
    isSharp: true,
    light: 1.5,
    outer: 1.4,
  })),
]

const CELL = { width: 38, height: 26 }
const STEP = { x: 54, y: 41 }
const LEAD = "#120e24"
const PATH = "#c89a3c"

/** Where a screen of a room is on the map. */
const placeOf = ({ rooms }: Castle, room: number, screen: Screen) => ({
  x: (rooms[room].column + screen.column) * STEP.x,
  y: (rooms[room].row + screen.row) * STEP.y,
})

/** Where the hero is on it. */
const placeOfHero = ({ castle, at, hero }: Run) =>
  placeOf(castle, at, screenAt(hero.x, hero.y - hero.height / 2))

/** The rooms that were seen, and those behind their doors. */
const knownOf = ({ castle, rooms }: Run) =>
  castle.rooms.flatMap(({ exits }, room) =>
    rooms[room].isVisited || exits.some(({ to }) => rooms[to].isVisited)
      ? [room]
      : [],
  )

/** All screens of a room as one pane, each with a glint across it. */
const drawPane = (g: Graphics, places: Screen[], colors: string[]) => {
  const { width, height } = CELL
  const isThere = (column: number, row: number) =>
    places.some((place) => place.column === column && place.row === row)
  /** Fills the gaps between them too. */
  const lay = (more: number, round: number, color: string) => {
    for (const { column, row } of places) {
      const x = column * STEP.x - more
      const y = row * STEP.y - more
      const right = isThere(column + 1, row)
      const below = isThere(column, row + 1)
      const wide = width + 2 * more
      const high = height + 2 * more
      g.roundRect(x, y, wide + (right ? STEP.x - width : 0), high, round)
      if (below) g.roundRect(x, y, wide, STEP.y + 2 * more, round)
      if (right && below && isThere(column + 1, row + 1)) {
        g.rect(x + width / 2, y + height / 2, STEP.x, STEP.y)
      }
    }
    g.fill(color)
  }
  lay(3, 5, LEAD)
  lay(0, 0.01, colors[0])
  for (const { column, row } of places) {
    const x = column * STEP.x
    const y = row * STEP.y
    g.poly([x + 6, y, x + 18, y, x + 6, y + height, x, y + height, x, y + 14])
    g.fill(colors[1])
  }
}

/** The mark of a room with traps: teeth that are about to meet. */
const drawJaws = (g: Graphics, { x, y }: { x: number; y: number }) => {
  const across = x + CELL.width / 2
  const down = y + CELL.height / 2
  for (const way of [1, -1]) {
    const teeth = [-13, 9, -9, 1.5, -4.5, 7, 0, 1.5, 4.5, 7, 9, 1.5, 13, 9]
    g.poly(teeth.map((at, i) => (i % 2 ? down + at * way : across + at)))
    g.fill(LEAD)
  }
}

/** Draws these rooms, and the ways between them. */
const drawRooms = (g: Graphics, run: Run, known: readonly number[]) => {
  const { castle, rooms } = run
  g.clear()
  for (const [color, width] of [
    [LEAD, 14],
    [PATH, 6],
  ] as const) {
    for (const room of known) {
      for (const [i, { to: next }] of castle.rooms[room].exits.entries()) {
        const { side, screen } = rooms[room].doors[i]
        if (side !== "right" && side !== "bottom") continue
        if (!rooms[room].isVisited && !rooms[next].isVisited) continue
        if (!known.includes(next)) continue
        const { x, y } = placeOf(castle, room, screen)
        const [aside, down] = wayOf(side)
        const from = { x: x + CELL.width / 2, y: y + CELL.height / 2 }
        g.moveTo(from.x, from.y)
          .lineTo(from.x + aside * STEP.x, from.y + down * STEP.y)
          .stroke({ color, width })
      }
    }
  }
  for (const room of known) {
    const { isVisited, color, screens } = rooms[room]
    const { column, row } = castle.rooms[room]
    const isLords = room === castle.boss || room === castle.lodger
    const colors = isLords
      ? ["#c8324a", "#e0566a"]
      : !isVisited
        ? ["#383472", "#423e82"]
        : color >= 1
          ? ["#ffc83e", "#ffe08a"]
          : ["#6c78b4", "#8a96cc"]
    const places = screens.map((screen) => ({
      column: column + screen.column,
      row: row + screen.row,
    }))
    drawPane(g, places, colors)
    const isTrapRoom = templates[castle.rooms[room].template].kind === "trap"
    if (isTrapRoom && isVisited) {
      drawJaws(g, placeOf(castle, room, screens[0]))
    }
    if (!isLords) continue
    // The bell that hangs there
    const { x, y } = placeOf(castle, room, screens[0])
    const across = x + CELL.width / 2
    const down = y + CELL.height / 2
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
  const guest = createPart(maw).view
  const view = new Container({ children: [panes, here, guest] })
  let drawnFor = ""
  let castle: Castle | null = null
  let corner = { x: 0, y: 0 }
  let box: Box = { left: 0, top: 0, right: 0, bottom: 0 }

  const isNear = (run: Run, room: number) => {
    if (!reach) return true
    const placesOf = (one: number) =>
      run.rooms[one].screens.map(({ column, row }) => ({
        column: column + run.castle.rooms[one].column,
        row: row + run.castle.rooms[one].row,
      }))
    return placesOf(room).some((place) =>
      placesOf(run.at).some(
        (at) =>
          Math.abs(place.column - at.column) <= reach.x &&
          Math.abs(place.row - at.row) <= reach.y,
      ),
    )
  }

  const show = (run: Run) => {
    const known = knownOf(run).filter((room) => isNear(run, room))
    drawRooms(panes, run, known)
    const places = known.flatMap((room) =>
      run.rooms[room].screens.map((screen) =>
        placeOf(run.castle, room, screen),
      ),
    )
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

  /** It is seen as soon as it is on the part of the map that is shown. */
  const drawGuest = (run: Run, pace: number) => {
    const { guest: one } = run.candles
    guest.visible = !!one && isNear(run, one.room)
    if (!one || !guest.visible) return
    const { x, y } = placeOf(
      run.castle,
      one.room,
      run.rooms[one.room].screens[0],
    )
    const isAsleep = one.sleeps > 0
    const bite = isAsleep ? 0.45 : 0.85 + 0.15 * Math.sin(run.step / 9)
    guest.scale.set(1, bite)
    guest.alpha = isAsleep ? 0.6 : 1
    follow(guest, { x: x + CELL.width / 2, y: y + CELL.height / 2 }, pace)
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
      follow(here, placeOfHero(run), pace)
      drawGuest(run, pace)
    },
  }
}
