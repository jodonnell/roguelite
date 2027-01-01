import { Container, Graphics } from "pixi.js"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { createHunterMark } from "../hunter/mark"
import { follow } from "./follow"
import { createMapGlass, type MapLook } from "./mapGlass"
import { createArrows } from "./waysLeft"
import { keysOf } from "@/src/sim/candles/keys"
import type { Castle } from "@/src/sim/castle"
import { NO_WAY_BACK } from "@/src/sim/doors"
import { isEntrance } from "@/src/sim/entrance"
import { waysHomeOf } from "@/src/sim/homeward"
import { rooms as templates } from "@/src/sim/rooms"
import { type Screen, screenAt, wayOf } from "@/src/sim/rooms/template"
import type { Room, Run } from "@/src/sim/state"

export type Box = Readonly<{
  left: number
  top: number
  right: number
  bottom: number
}>

type MapView = Readonly<{
  view: Container
  /** `pace` is how soon it follows the hero: in a second, or at once from 1 on. */
  draw: (run: Run, seconds: number, pace?: number) => void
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
const STEP = { x: 64, y: 52 }
const LEAD = "#120e24"
const PATH = "#c89a3c"
/** The way to a room that nobody has been in. */
const NEW_PATH = "#fff2c4"

/** Where a screen of the castle goes, by its place among all of them. */
const cornerOf = ({ column, row }: Screen) => ({
  x: column * STEP.x,
  y: row * STEP.y,
})

/** The screens of a room, by their places in the castle. */
const screensOf = ({ castle, rooms }: Run, room: number): Screen[] => {
  const { column, row } = castle.rooms[room]
  return rooms[room].screens.map((screen) => ({
    column: column + screen.column,
    row: row + screen.row,
  }))
}

/** The screen that the hero is in. */
const placeOfHero = ({ castle, rooms, at, hero }: Run): Screen => {
  const seen = screenAt(hero.x, hero.y - hero.height / 2)
  const { column, row } = castle.rooms[at]
  // On its way through a door it is outside for a moment.
  const isIn = rooms[at].screens.some(
    (one) => one.column === seen.column && one.row === seen.row,
  )
  const screen = isIn ? seen : rooms[at].screens[0]
  return { column: column + screen.column, row: row + screen.row }
}

/** Whether somebody has a key to the door of the boss there: see `candles/`. */
const hasKey = (run: Run, room: number) =>
  keysOf(run).some((key) => key.room === room && !key.isFound)

/** Whether what was promised is in there: the hat, or who has it on. */
const hasHat = ({ vow }: Run, room: number) =>
  !!vow && !vow.isKept && (vow.place ?? vow.foe)?.room === room

/** The mark of that room: a hat, as it may be anybody's. */
const drawHat = (g: Graphics, across: number, down: number) => {
  for (const [more, color] of [
    [3, LEAD],
    [0, "#ffe08a"],
  ] as const) {
    g.roundRect(
      -8 - more + across,
      down - 9 - more,
      16 + 2 * more,
      15 + more,
      3,
    )
    g.roundRect(
      -15 - more + across,
      down + 4 - more,
      30 + 2 * more,
      5 + 2 * more,
      3,
    )
    g.fill(color)
  }
  g.rect(across - 8, down, 16, 3.5).fill("#d8405a")
}

/** The rooms that were seen, those behind their doors, and those with a key in them. */
const knownOf = (run: Run) => {
  const { castle, rooms } = run
  return castle.rooms.flatMap(({ exits }, room) =>
    rooms[room].isVisited ||
    exits.some(({ to }) => rooms[to].isVisited) ||
    hasKey(run, room)
      ? [room]
      : [],
  )
}

/** The mark of a room with a key in it. */
const drawKey = (g: Graphics, { x, y }: { x: number; y: number }) => {
  const [across, down] = [x + CELL.width / 2 - 7, y + CELL.height / 2]
  for (const [more, color] of [
    [2.5, LEAD],
    [0, "#4fe6dc"],
  ] as const) {
    const lay = (left: number, top: number, wide: number, high: number) =>
      g.rect(left - more, top - more, wide + 2 * more, high + 2 * more)
    g.circle(across, down, 6.5 + more)
    lay(across + 5, down - 2, 17, 4)
    lay(across + 12, down, 3.5, 7)
    lay(across + 18.5, down, 3.5, 7)
    g.fill(color)
  }
  g.circle(across, down, 2.4).fill(LEAD)
}

/** All screens of a room as one pane, with a glint across each. */
const drawPane = (
  g: Graphics,
  screens: readonly Screen[],
  colors: string[],
) => {
  const { width, height } = CELL
  const gap = { x: STEP.x - width, y: STEP.y - height }
  const isThere = (column: number, row: number) =>
    screens.some((one) => one.column === column && one.row === row)
  for (const [more, color] of [
    [3, LEAD],
    [0, colors[0]],
  ] as const) {
    for (const screen of screens) {
      const { x, y } = cornerOf(screen)
      const { column, row } = screen
      const wide = isThere(column + 1, row) ? gap.x : 0
      const high = isThere(column, row + 1) ? gap.y : 0
      const lay = (across: number, down: number) =>
        g
          .roundRect(
            x - more,
            y - more,
            width + across + more * 2,
            height + down + more * 2,
            more ? 5 : 0.01,
          )
          .fill(color)
      lay(wide, 0)
      lay(0, high)
      if (wide && high && isThere(column + 1, row + 1)) lay(wide, high)
    }
  }
  for (const screen of screens) {
    const { x, y } = cornerOf(screen)
    g.poly([x + 6, y, x + 18, y, x + 6, y + height, x, y + height, x, y + 14])
    g.fill(colors[1])
  }
}

type MapGlass = ReturnType<typeof createMapGlass>

/** The same room as leaded glass: a pane for each screen, and more where they join. */
const layPane = (
  glass: MapGlass,
  screens: readonly Screen[],
  look: MapLook,
) => {
  const isThere = (column: number, row: number) =>
    screens.some((one) => one.column === column && one.row === row)
  for (const screen of screens) {
    const { column, row } = screen
    const { x, y } = cornerOf(screen)
    const seed = Math.abs(column * 5 + row * 11)
    const [right, down] = [x + CELL.width, y + CELL.height]
    const [hasRight, hasDown] = [
      isThere(column + 1, row),
      isThere(column, row + 1),
    ]
    glass.lay("screen", { x, y }, look, seed)
    if (hasRight) glass.lay("join", { x: right, y }, look, seed + 3)
    if (hasDown) glass.lay("screen", { x, y: down }, look, seed + 5)
    if (hasRight && hasDown && isThere(column + 1, row + 1))
      glass.lay("join", { x: right, y: down }, look, seed + 6)
  }
}

/** In plain paint, for the little map, and in glass. */
const PAINTS: Readonly<Record<MapLook, [string, string]>> = {
  lords: ["#c8324a", "#e0566a"],
  unseen: ["#383472", "#423e82"],
  won: ["#ffc83e", "#ffe08a"],
  open: ["#6c78b4", "#8a96cc"],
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

/** Whether a room will shut its gates, or has. Once it is won, they stay open. */
const isLocked = ({ siege }: Room) => !!siege && siege.state !== "won"

/** The mark of such a room: two swords, as one has to fight there. */
export const drawSwords = (g: Graphics, across: number, down: number) => {
  for (const [more, color] of [
    [2.2, LEAD],
    [0, "#fff2dc"],
  ] as const) {
    for (const way of [-1, 1]) {
      // Along the blade, from its tip up to the pommel, and how far beside that.
      const at = (along: number, aside: number) => [
        across + way * (11 - along - aside) * 0.9,
        down - 11 + along - aside,
      ]
      const shape = (...places: [number, number][]) =>
        g.poly(places.flatMap(([along, aside]) => at(along, aside))).fill(color)
      shape(
        [-more * 1.4, 0],
        [3, 1.5 + more],
        [22 + more, 1.5 + more],
        [22 + more, -1.5 - more],
        [3, -1.5 - more],
      )
      shape(
        [14.5 - more, 5 + more],
        [17 + more, 5 + more],
        [17 + more, -5 - more],
        [14.5 - more, -5 - more],
      )
    }
  }
}

/** The mark of a way home: the house that stands beside the gold that is safe there. */
export const drawHome = (g: Graphics, across: number, down: number) => {
  g.poly(
    [-13, 1, 0, -11, 13, 1, 9, 1, 9, 11, -9, 11, -9, 1].map((at, i) =>
      i % 2 ? down + at : across + at,
    ),
  )
    .fill("#fff2dc")
    .stroke({ color: LEAD, width: 3, join: "round", alignment: 0 })
  g.rect(across - 3, down + 3, 6, 8).fill("#e0813a")
}

/**
 * The mark of the hall of a lord: its great door, which looks at one for as long as it
 * is shut, and is dark within once it has been opened.
 */
const drawGreatDoor = (g: Graphics, screen: Screen, isOpen: boolean) => {
  const { x, y } = cornerOf(screen)
  const across = x + CELL.width / 2
  const foot = y + CELL.height - 2
  const arch = (half: number, top: number, color: string) =>
    g
      .moveTo(across - half, foot)
      .lineTo(across - half, top + half)
      .arc(across, top + half, half, Math.PI, 0)
      .lineTo(across + half, foot)
      .closePath()
      .fill(color)
  arch(12, y - 5, LEAD)
  arch(10, y - 3, "#ffe9b0")
  arch(7, y, LEAD)
  if (isOpen) return
  arch(5.5, y + 1.5, "#ffc83e")
  g.rect(across - 0.9, y + 2, 1.8, foot - y - 2).fill(LEAD)
  for (const way of [-1, 1]) {
    g.circle(across + way * 3.1, y + 10.5, 1.7).fill(LEAD)
  }
}

/**
 * The mark of where one came in: a front door with its round window, and the evening in
 * both. It is no room, and so it stands on the map without a pane of its own.
 */
const drawFrontDoor = (g: Graphics, screen: Screen) => {
  const { x, y } = cornerOf(screen)
  const across = x + CELL.width / 2
  const foot = y + CELL.height + 2
  const arch = (half: number, high: number, color: string) =>
    g
      .moveTo(across - half, foot)
      .lineTo(across - half, foot - high + half)
      .arc(across, foot - high + half, half, Math.PI, 0)
      .lineTo(across + half, foot)
      .closePath()
      .fill(color)
  arch(15, 36, LEAD)
  arch(12.5, 33.5, "#ffb45a")
  g.rect(across - 12.5, foot - 21, 25, 21).fill("#3f8c9c")
  g.rect(across - 13, foot - 22.5, 26, 3).fill(LEAD)
  g.rect(across - 1, foot - 20, 2, 20).fill(LEAD)
  for (const way of [-1, 1]) {
    g.moveTo(across, foot - 21)
      .lineTo(across + way * 7, foot - 32)
      .stroke({ color: LEAD, width: 1.8 })
    g.circle(across + way * 4, foot - 9.5, 1.6).fill("#ffe9b0")
  }
}

/** Draws these rooms, and the ways between them. */
const drawRooms = (
  ways: Graphics,
  glass: MapGlass | null,
  marks: Graphics,
  run: Run,
  known: readonly number[],
) => {
  const { castle, rooms } = run
  ways.clear()
  marks.clear()
  glass?.clear()
  const g = marks
  const middle = (screen: Screen) => {
    const { x, y } = cornerOf(screen)
    return { x: x + CELL.width / 2, y: y + CELL.height / 2 }
  }
  for (const isLead of [true, false]) {
    for (const room of known) {
      castle.rooms[room].exits.forEach(({ to: next }, i) => {
        const { side, screen } = rooms[room].doors[i]
        // All ways but those out of a hidden room are drawn from their other end.
        const isFirst = side === "right" || side === "bottom"
        if (!isFirst && castle.rooms[room].exits[i].by !== NO_WAY_BACK) return
        if (!rooms[room].isVisited && !rooms[next].isVisited) return
        if (!known.includes(next)) return
        const [right, down] = wayOf(side)
        const column = castle.rooms[room].column + screen.column
        const row = castle.rooms[room].row + screen.row
        const from = middle({ column, row })
        const to = middle({ column: column + right, row: row + down })
        const isNew = !rooms[room].isVisited || !rooms[next].isVisited
        const color = isLead ? LEAD : isNew ? NEW_PATH : PATH
        const width = (isLead ? 8 : 0) + (isNew ? 10 : 6)
        ways.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({ color, width })
      })
    }
  }
  for (const room of known) {
    const screens = screensOf(run, room)
    if (isEntrance(run, room)) {
      drawFrontDoor(g, screens[0])
      continue
    }
    const { isVisited, color } = rooms[room]
    const isLords = room === castle.boss || room === castle.lodger
    const look =
      isLords && color < 1
        ? "lords"
        : !isVisited
          ? "unseen"
          : color >= 1
            ? "won"
            : "open"
    drawPane(ways, screens, PAINTS[look])
    if (glass) layPane(glass, screens, look)
    const { kind } = templates[castle.rooms[room].template]
    if (kind === "trap" && isVisited && room !== run.at)
      drawJaws(g, cornerOf(screens[0]))
    const { x: across, y: down } = middle(screens[0])
    if (kind === "nook") {
      // Somebody lives there, and has something to say.
      g.roundRect(across - 9, down - 8, 18, 12, 4).fill(LEAD)
      g.poly([across - 5, down + 2, across + 2, down + 2, across - 6, down + 9])
      g.fill(LEAD)
    }
    // Where the hero is, its own mark is enough.
    if (room !== run.at) {
      const isHomeward = waysHomeOf(run).some((way) => way.room === room)
      if (hasKey(run, room)) drawKey(g, cornerOf(screens[0]))
      else if (hasHat(run, room)) drawHat(g, across, down)
      else if (isLocked(rooms[room])) drawSwords(g, across, down)
      else if (isHomeward && isVisited) drawHome(g, across, down)
    }
    if (!isLords || room === run.at) continue
    const door = run.lordDoors.find(({ to }) => to === room)
    drawGreatDoor(g, screensOf(run, room)[0], door?.state === "open")
  }
}

/** The rooms of a castle that are known, as panes. */
export const createMap = ({ reach, lay }: MapOptions): MapView => {
  const ways = new Graphics()
  const marks = new Graphics()
  // The little one is too small for more than plain paint.
  const glass = reach
    ? null
    : createMapGlass(CELL, {
        width: STEP.x - CELL.width,
        height: STEP.y - CELL.height,
      })
  const here = new Graphics()
  here.roundRect(-5, -5, CELL.width + 10, CELL.height + 10, 7)
  here.stroke({ color: "#ffffff", width: 4 })
  here.circle(CELL.width / 2, CELL.height / 2, 6)
  here.fill("#ffffff").stroke({ color: LEAD, width: 3 })
  const arrows = createArrows(CELL, STEP, !reach)
  const guest = createPart(maw).view
  const hunter = createHunterMark()
  const view = new Container({
    children: [
      ways,
      ...(glass ? [glass.view] : []),
      marks,
      here,
      guest,
      hunter.view,
      arrows.view,
    ],
  })
  let drawnFor = ""
  let castle: Castle | null = null
  let corner = { x: 0, y: 0 }
  let box: Box = { left: 0, top: 0, right: 0, bottom: 0 }

  const isNear = (run: Run, room: number) => {
    // A key is shown however far away it is, or nobody would know where to go.
    if (!reach || hasKey(run, room)) return true
    const at = placeOfHero(run)
    return screensOf(run, room).some(
      ({ column, row }) =>
        Math.abs(column - at.column) <= reach.x &&
        Math.abs(row - at.row) <= reach.y,
    )
  }

  const show = (run: Run) => {
    const known = knownOf(run).filter((room) => isNear(run, room))
    drawRooms(ways, glass, marks, run, known)
    arrows.show(run, known)
    const places = known.flatMap((room) => screensOf(run, room).map(cornerOf))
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
    const { x, y } = cornerOf(screensOf(run, one.room)[0])
    const isAsleep = one.sleeps > 0
    const bite = isAsleep ? 0.45 : 0.85 + 0.15 * Math.sin(run.step / 9)
    guest.scale.set(1, bite)
    guest.alpha = isAsleep ? 0.6 : 1
    follow(guest, { x: x + CELL.width / 2, y: y + CELL.height / 2 }, pace)
  }

  /** Between the room of the hunter and the next one, so that it is seen to come. */
  const drawHunter = (run: Run, pace: number) => {
    const room = hunter.step(run)
    if (room === null) return
    const one = run.hunter?.foe
    const screen = one && screenAt(one.x, one.y - one.height / 2)
    const all = screensOf(run, room)
    const { column, row } = run.castle.rooms[room]
    const own = all.find(
      (other) =>
        other.column === column + (screen?.column ?? 0) &&
        other.row === row + (screen?.row ?? 0),
    )
    const { x, y } = cornerOf(own ?? all[0])
    hunter.view.visible = isNear(run, room)
    follow(hunter.view, { x: x + CELL.width / 2, y: y + CELL.height / 2 }, pace)
  }

  return {
    view,
    box: () => box,
    draw(run, seconds, wanted = seconds) {
      const isNew = castle !== run.castle
      castle = run.castle
      const now = [
        run.at,
        reach && Object.values(placeOfHero(run)),
        ...run.rooms.map(({ isVisited, color }) => isVisited && color >= 1),
        ...run.rooms.map(({ isVisited }) => isVisited),
        ...run.rooms.map(isLocked),
        run.vow?.isKept,
        ...keysOf(run).map(({ isFound }) => isFound),
        ...run.lordDoors.map(({ state }) => state),
      ].join()
      if (isNew || drawnFor !== now) {
        drawnFor = now
        show(run)
      }
      const pace = isNew ? 1 : wanted
      follow(view, corner, pace)
      follow(here, cornerOf(placeOfHero(run)), pace)
      drawGuest(run, pace)
      drawHunter(run, pace)
      arrows.draw(run, seconds)
    },
  }
}
