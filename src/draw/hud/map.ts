import { Container, Graphics } from "pixi.js"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { createHunterMark } from "../hunter/mark"
import { follow } from "./follow"
import { DANGER, LEAD, mapColors } from "./mapColors"
import { createMapGlass } from "./mapGlass"
import { hasKey, roomsOnMap, signOf } from "./mapRooms"
import {
  CELL,
  cornerOf,
  glassOf,
  type Pane,
  panesOf,
  rimOf,
  STEP,
} from "./mapShape"
import { createSign } from "./mapSigns"
import { createArrows } from "./waysLeft"
import type { Castle } from "@/src/sim/castle"
import { NO_WAY_BACK } from "@/src/sim/doors"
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

/** How wide the edge of a room is that nobody has been in, and the ways between rooms. */
const RIM = 3.6
const WAY = 9
const OUTLINE = 3.2

const middleOf = (screen: Screen) => {
  const { x, y } = cornerOf(screen)
  return { x: x + CELL.width / 2, y: y + CELL.height / 2 }
}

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

/** All of these, larger by so much on all sides. */
const fillPanes = (
  g: Graphics,
  panes: readonly Pane[],
  color: number | string,
  more = 0,
) => {
  for (const { x, y, width, height } of panes) {
    g.rect(x - more, y - more, width + 2 * more, height + 2 * more).fill(color)
  }
}

type Layers = Readonly<{
  ways: Graphics
  glass: ReturnType<typeof createMapGlass> | null
  signs: Container
}>

/** The ways between rooms, each once. One that leads off the map ends halfway. */
const drawWays = (
  g: Graphics,
  { castle, rooms, part }: Run,
  shown: readonly number[],
) => {
  const { bright, deep } = mapColors(part)
  const lay = (isLead: boolean) => {
    for (const room of shown) {
      castle.rooms[room].exits.forEach(({ to: next, by }, i) => {
        const { side, screen } = rooms[room].doors[i]
        const isOn = shown.includes(next)
        // All ways but those out of a hidden room are drawn from their other end.
        const isFirst = side === "right" || side === "bottom"
        if (isOn && !isFirst && by !== NO_WAY_BACK) return
        const isNew = !rooms[room].isVisited || !rooms[next].isVisited
        if (!rooms[room].isVisited && !rooms[next].isVisited) return
        const [right, down] = wayOf(side)
        const from = middleOf({
          column: castle.rooms[room].column + screen.column,
          row: castle.rooms[room].row + screen.row,
        })
        const far = isOn ? 1 : 0.56
        const color = isLead ? LEAD : isNew ? bright : deep
        const width = WAY + (isLead ? 2 * OUTLINE : 0)
        g.moveTo(from.x, from.y)
          .lineTo(from.x + right * STEP.x * far, from.y + down * STEP.y * far)
          .stroke({ color, width })
      })
    }
  }
  lay(true)
  lay(false)
}

/** Draws these rooms, and the ways between them. */
const drawRooms = (
  { ways: g, glass, signs }: Layers,
  run: Run,
  shown: readonly number[],
) => {
  g.clear()
  glass?.clear()
  for (const one of signs.removeChildren()) one.destroy()
  const colors = mapColors(run.part)
  drawWays(g, run, shown)
  const hero = placeOfHero(run)
  for (const room of shown) {
    const screens = screensOf(run, room)
    const panes = panesOf(screens)
    const sign = signOf(run, room)
    const isSolid = sign === "boss" || run.rooms[room].isVisited
    const color =
      sign === "boss"
        ? DANGER
        : room === run.at || !isSolid
          ? colors.bright
          : colors.deep
    fillPanes(g, panes, LEAD, OUTLINE)
    fillPanes(g, panes, isSolid ? color : colors.empty)
    if (!isSolid) fillPanes(g, rimOf(screens, RIM), color)
    else if (glass) for (const pane of glassOf(screens)) glass.lay(pane, color)
    // Where the hero is, its own mark is enough.
    const [{ column, row }] = screens
    if (!sign || (column === hero.column && row === hero.row)) continue
    const mark = createSign(sign)
    mark.position.copyFrom(middleOf(screens[0]))
    signs.addChild(mark)
  }
}

/** The rooms of a castle that are known, as panes. */
export const createMap = ({ reach, lay }: MapOptions): MapView => {
  const ways = new Graphics()
  const signs = new Container()
  // The little one is too small for more than plain paint.
  const glass = reach ? null : createMapGlass(CELL)
  const here = new Graphics().circle(CELL.width / 2, CELL.height / 2, 8)
  here.fill("#ffffff").stroke({ color: LEAD, width: 5, alignment: 0 })
  const arrows = createArrows(CELL, STEP, !reach)
  const guest = createPart(maw).view
  const hunter = createHunterMark()
  const view = new Container({
    children: [
      ways,
      ...(glass ? [glass.view] : []),
      arrows.view,
      signs,
      here,
      guest,
      hunter.view,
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
    const known = roomsOnMap(run).filter((room) => isNear(run, room))
    drawRooms({ ways, glass, signs }, run, known)
    arrows.show(run)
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
        Object.values(placeOfHero(run)),
        ...run.rooms.map(({ isVisited }) => isVisited),
        ...run.rooms.map((_, room) => signOf(run, room)),
        !!run.way?.isOpen,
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
