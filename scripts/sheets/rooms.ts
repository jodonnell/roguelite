import { Rectangle } from "pixi.js"
import { createCamera } from "@/src/draw/camera"
import type { Stage } from "@/src/draw/stage"
import { createView } from "@/src/draw/view"
import { allFurniture } from "@/src/sim/furniture"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { cellAt, CELL, SCREEN_HEIGHT, SCREEN_WIDTH } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { NO_INPUT } from "@/src/sim/input"
import type { Screen } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { allGlass, nextFrame, paintAll, type Wanted } from "./glass"
import { createHands, gameWith } from "./hands"
import { createPaper, cutOut, type Paper } from "./paper"
import { runInRoom } from "./runs"

const SMALL = 0.2
/** Glass that is painted before a room is shown, as that takes long. */
const STANDS_THERE = /^(furniture|traps|things|laundry|hangings)\b/
/** What is played with is shown as large as figures are. */
const CLOSE = 0.6
const MARGIN = 70
/** For so many steps the camera is on its way, or light runs through a room. */
const WAY_STEPS = 130
const FLOOR_AT = 0.66
const APPEAR_STEPS = 30
const STILL_MS = 1200
const LIGHT_STEPS = 260
/** So many holes between the views of a room are filled. */
const MOST_HOLES = 8
/** Workers paint a screen in a second or so. */
const PAINT_MS = 90_000

/** A place to stand on, as near as can be to where the camera wants the hero. */
const placeIn = ({ rooms: [{ grid }] }: Run, { column, row }: Screen) => {
  const goal = {
    x: (column + 0.5) * SCREEN_WIDTH,
    y: (row + FLOOR_AT) * SCREEN_HEIGHT,
  }
  let best = goal
  let least = Infinity
  for (let down = row * 18 + 3; down < (row + 1) * 18; down += 1) {
    for (let across = column * 32 + 1; across < column * 32 + 31; across += 1) {
      const isFree = [1, 2].every(
        (up) => cellAt(grid, across, down - up) === "empty",
      )
      const under = cellAt(grid, across, down)
      if (!isFree || (under !== "solid" && under !== "platform")) continue
      const place = { x: (across + 0.5) * CELL, y: down * CELL }
      const far = Math.abs(place.x - goal.x) + Math.abs(place.y - goal.y)
      if (far < least) [best, least] = [place, far]
    }
  }
  return best
}

/**
 * Where the hero goes, and which way it looks, for the camera to show all of a
 * screen: to its middle, from where most is seen, and then to its corners.
 */
const PLACES = [
  { across: 0.5, down: 0.6, facing: 1 },
  { across: 0.01, down: 0.01, facing: -1 },
  { across: 0.99, down: 0.01, facing: 1 },
  { across: 0.01, down: 0.99, facing: -1 },
  { across: 0.99, down: 0.99, facing: 1 },
]
const placesIn = ({ column, row }: Screen) =>
  PLACES.map(({ across, down, facing }) => ({
    x: (column + across) * SCREEN_WIDTH,
    y: (row + down) * SCREEN_HEIGHT,
    facing,
  }))

type Place = Readonly<{ x: number; y: number; facing?: number }>
const putHero = ({ hero }: Run, { x, y, facing = 1 }: Place) =>
  Object.assign(hero, {
    x,
    y,
    wasX: x,
    wasY: y,
    vx: 0,
    vy: 0,
    facing,
    isGrounded: true,
  })

type Box = Readonly<{
  left: number
  right: number
  top: number
  bottom: number
}>
const isIn =
  ({ x, y }: Place) =>
  ({ left, right, top, bottom }: Box) =>
    x > left && x < right && y > top && y < bottom

/** Views may leave a hole between them. This finds a place in one, if any. */
const findHole = (screens: readonly Screen[], shown: readonly Box[]) => {
  for (const screen of screens) {
    for (let y = CELL / 2; y < SCREEN_HEIGHT; y += CELL) {
      for (let x = CELL / 2; x < SCREEN_WIDTH; x += CELL) {
        const from = {
          x: screen.column * SCREEN_WIDTH + x,
          y: screen.row * SCREEN_HEIGHT + y,
        }
        if (!shown.some(isIn(from))) return { screen, from }
      }
    }
  }
  return null
}

/** All of the foes of a room fall where they are. */
const winRoom = ({ rooms: [room] }: Run) => {
  const { foes } = room
  room.fallen =
    foes.length > 0 ? foes.map(({ x, y }) => ({ x, y })) : [{ x: 960, y: 540 }]
  room.foes = []
  room.siege = null
  room.color = 1
}

/** How bright a picture is, from 0 to 255, where there is something. */
const brightnessOf = (canvas: HTMLCanvasElement) => {
  const [width, height] = [canvas.width / 8, canvas.height / 8].map(Math.round)
  const small = new OffscreenCanvas(width, height).getContext("2d")!
  small.imageSmoothingQuality = "high"
  small.drawImage(canvas, 0, 0, width, height)
  const { data } = small.getImageData(0, 0, width, height)
  let [sum, count] = [0, 0]
  for (let i = 0; i < data.length; i += 4) {
    const light = 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]
    if (light < 1) continue
    sum += light
    count += 1
  }
  return Math.round(sum / Math.max(1, count))
}

/** A dark and a lit picture of each room that is wanted. */
export const layRooms = async (
  stage: Stage,
  papers: Readonly<{ rooms: Paper | null; play: Paper | null }>,
  { isWanted, isMine }: Wanted,
  part?: number,
) => {
  const { app, root } = stage
  const view = createView(stage, createHands(), true)
  // What is shown at the edge of the screen has nothing to do with the room.
  const [, ofRun, pages] = root.children
  for (const one of [...ofRun.children.slice(1), pages]) one.renderable = false
  /** In which room each thing to play with is shown: in the first that has it. */
  const shownIn = new Map<string, RoomName>()
  for (const name of Object.keys(rooms) as RoomName[]) {
    const { furniture = {}, traps: here = [] } = rooms[name] as {
      furniture?: Record<number, string>
      traps?: { kind: string }[]
    }
    const kinds = [
      ...Object.values(furniture),
      ...here.map(({ kind }) => kind),
    ].filter((kind) => isWanted(kind) && !shownIn.has(kind))
    for (const kind of kinds) shownIn.set(kind, name)
  }
  const names = (Object.keys(rooms) as RoomName[]).filter((name) =>
    papers.rooms ? isWanted(name) : [...shownIn.values()].includes(name),
  )
  if (names.length > 0) {
    await paintAll(
      stage,
      allGlass()
        .filter(({ name }) => STANDS_THERE.test(name))
        .map(({ glass }) => glass),
    )
  }
  for (const [number, name] of names.entries()) {
    if (!isMine(number)) continue
    const all = Object.keys(heroes) as HeroName[]
    const run = runInRoom(name, all[number % all.length], number, part)
    const game = gameWith({ name: "run", run, isPaused: false, bought: [] })
    const [room] = run.rooms
    const wide = room.grid[0].length * CELL
    const high = room.grid.length * CELL
    const pictures = [false, true].map((isLit) => {
      const canvas = document.createElement("canvas")
      canvas.width = wide
      canvas.height = high
      const context = canvas.getContext("2d")!
      return { canvas, context, isLit }
    })
    // A step of the rules sets everything up, and then all stands still.
    Object.assign(run.hero, placeIn(run, room.screens[0]))
    stepRun(run, NO_INPUT)
    run.events = []
    const camera = createCamera()
    const step = (times: number) => {
      for (let i = 0; i < times; i += 1) {
        run.step += 1
        camera.step(run)
        view.step(game.screen)
      }
    }
    const isPainted = () => {
      view.draw(game, 1)
      app.render()
      return performance.getEntriesByName("room painted").length > 0
    }
    for (const { canvas, context, isLit } of pictures) {
      if (isLit) {
        winRoom(run)
        step(LIGHT_STEPS)
      }
      const views: { screen: Screen; from: Place }[] = PLACES.flatMap((_, i) =>
        room.screens.map((screen) => ({ screen, from: placesIn(screen)[i] })),
      )
      const most = views.length + MOST_HOLES
      const shown: Box[] = []
      // More are added while it goes through them.
      for (const [i, { screen, from }] of views.entries()) {
        const hole =
          i === views.length - 1 && i < most
            ? findHole(room.screens, shown)
            : null
        if (hole) views.push(hole)
        if (i >= room.screens.length && shown.some(isIn(from))) continue
        putHero(run, from)
        step(WAY_STEPS)
        // With a new grid the hero comes in anew, and it is told again when all that
        // is seen from here is painted.
        performance.clearMarks("room painted")
        room.grid = [...room.grid]
        step(1)
        const until = performance.now() + PAINT_MS
        while (!isPainted() && performance.now() < until) {
          step(1)
          await nextFrame()
        }
        // What is painted late, such as furniture and foes, needs frames.
        const isFirst = i < room.screens.length && !isLit
        const still = performance.now() + (isFirst ? STILL_MS : 0)
        do {
          step(1)
          view.draw(game, 1)
          await nextFrame()
        } while (performance.now() < still)
        step(APPEAR_STEPS)
        // The camera is where it has to be, and the hero goes where it can stand.
        putHero(run, placeIn(run, screen))
        view.draw(game, 1)
        app.render()
        const { x, y, scale } = camera.at(1)
        const [across, down] = [STAGE_WIDTH / scale, STAGE_HEIGHT / scale]
        const [left, top] = [x - across / 2, y - down / 2]
        // The middles lie on top, as the hero is whole there.
        context.globalCompositeOperation = "destination-over"
        context.drawImage(app.canvas, left, top, across, down)
        shown.push({ left, right: left + across, top, bottom: top + down })
      }
      const whole = new Rectangle(0, 0, wide, high)
      papers.rooms?.add(
        number,
        `${name}${part === undefined ? "" : ` in ${part}`}${isLit ? ", won" : ""}: ${brightnessOf(canvas)}`,
        cutOut(canvas, whole, SMALL),
      )
    }
    if (!papers.play) continue
    const things = [
      ...room.pieces.map(({ kind, id }) => {
        const piece = room.pieces.find((one) => one.id === id)!
        const boxes = allFurniture()[kind] as {
          boxes?: (
            p: typeof piece,
            r: Run,
          ) => { left: number; right: number; top: number; bottom: number }[]
        }
        const [box] = boxes.boxes?.(piece, run) ?? []
        return {
          kind: kind as string,
          box: box ?? {
            left: piece.x - 90,
            right: piece.x + 90,
            top: piece.y - 150,
            bottom: piece.y + 30,
          },
        }
      }),
      ...room.traps.map(({ kind, box }) => ({ kind: kind as string, box })),
    ]
    for (const { kind, box } of things) {
      if (shownIn.get(kind) !== name) continue
      shownIn.delete(kind)
      const left = Math.max(0, box.left - MARGIN)
      const top = Math.max(0, box.top - MARGIN)
      const frame = new Rectangle(
        left,
        top,
        Math.min(wide, box.right + MARGIN, left + 900) - left,
        Math.min(high, box.bottom + MARGIN, top + 700) - top,
      )
      for (const { canvas, isLit } of pictures) {
        papers.play.add(
          number,
          `${kind} (${name}${isLit ? ", won" : ""})`,
          cutOut(canvas, frame, CLOSE),
        )
      }
    }
  }
}
export const papersFor = (isRooms: boolean) => ({
  rooms: isRooms ? createPaper("rooms") : null,
  play: createPaper("play"),
})
