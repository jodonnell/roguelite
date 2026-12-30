import {
  Container,
  FillGradient,
  Graphics,
  GraphicsContext,
  Sprite,
  Texture,
} from "pixi.js"
import type { TextureSource } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage"

/*
 * The whole castle from afar. It is seen when a run is won: the picture draws
 * back from the last room, while light runs from there through all the others.
 */

/** The steps of the ending in which the picture draws back. */
const BACK_FROM = 84
const BACK_STEPS = 96
/** Light goes on to the next room after so many steps, at most. */
const ROOM_STEPS = 13
const LIGHT_FROM = 104
/** By then it is in all of them. */
const LIGHT_TO = 204
const LIGHT_STEPS = 26
/** What is seen of a room that is still lost. */
const LOST = 0.13
/** How much of the stage the castle takes up, at most. */
const PART = 0.92
const MOST_SCALE = 0.42
/** Closer than this the last room is shown with all its light. */
const NEAR = 0.7
const FAR = 0.45

const smooth = (from: number, to: number, value: number) => {
  const part = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return part * part * (3 - 2 * part)
}

const grayOf = (light: number) => Math.round(255 * light) * 0x10101

const createGlowShape = () =>
  new GraphicsContext().circle(0, 0, STAGE_WIDTH).fill(
    new FillGradient({
      type: "radial",
      center: { x: 0.5, y: 0.5 },
      innerRadius: 0,
      outerCenter: { x: 0.5, y: 0.5 },
      outerRadius: 0.5,
      colorStops: [
        { offset: 0, color: "#ffc46aff" },
        { offset: 0.4, color: "#e07a6a70" },
        { offset: 1, color: "#8040a000" },
      ],
    }),
  )

type Tile = Readonly<{
  picture: Sprite
  /** The same once more, for more light than one picture has. */
  bright: Sprite
  glow: Graphics
  /** In which step of the ending it catches light. If it had, long ago. */
  start: number
}>

/** How many doors each room is away from the last one. */
const doorsTo = ({ castle }: Run) => {
  const doors = new Map([[castle.boss, 0]])
  for (const [room, far] of doors) {
    for (const next of Object.values(castle.rooms[room].exits)) {
      if (!doors.has(next)) doors.set(next, far + 1)
    }
  }
  return doors
}

type Camera = Readonly<{ scale: number; x: number; y: number }>
const HERE: Camera = { scale: 1, x: 0, y: 0 }

/** Where the whole castle fits on the stage, seen from its last room. */
const farOf = ({ castle }: Run): Camera => {
  const { column, row } = castle.rooms[castle.boss]
  const columns = castle.rooms.map((room) => room.column - column)
  const rows = castle.rooms.map((room) => room.row - row)
  const left = Math.min(...columns)
  const top = Math.min(...rows)
  const wide = Math.max(...columns) + 1 - left
  const high = Math.max(...rows) + 1 - top
  const scale = Math.min(MOST_SCALE, PART / Math.max(wide, high))
  return {
    scale,
    x: STAGE_WIDTH / 2 - (left + wide / 2) * STAGE_WIDTH * scale,
    y: STAGE_HEIGHT / 2 - (top + high / 2) * STAGE_HEIGHT * scale,
  }
}

export const createCastleView = () => {
  const glows = new Container()
  const pictures = new Container()
  const view = new Container({ children: [glows, pictures] })
  view.visible = false
  const glowShape = createGlowShape()
  let tiles: Tile[] = []

  const clear = () => {
    for (const { picture, bright, glow } of tiles) {
      bright.destroy()
      picture.destroy()
      glow.destroy()
    }
    tiles = []
    view.visible = false
  }

  /** `pictureOf` has the small picture of a room, if it is painted. */
  const build = (
    run: Run,
    pictureOf: (room: number) => TextureSource | undefined,
  ) => {
    clear()
    const { rooms, boss } = run.castle
    const doors = doorsTo(run)
    const roomSteps = Math.min(
      ROOM_STEPS,
      (LIGHT_TO - LIGHT_FROM) / Math.max(...doors.values()),
    )
    tiles = rooms.map(({ column, row }, room) => {
      const source = pictureOf(room)
      const picture = new Sprite(source ? new Texture({ source }) : undefined)
      picture.position.set(
        (column - rooms[boss].column) * STAGE_WIDTH,
        (row - rooms[boss].row) * STAGE_HEIGHT,
      )
      picture.setSize(STAGE_WIDTH, STAGE_HEIGHT)
      const bright = new Sprite(picture.texture)
      bright.blendMode = "add"
      bright.position.copyFrom(picture.position)
      bright.setSize(STAGE_WIDTH, STAGE_HEIGHT)
      const glow = new Graphics(glowShape)
      glow.position.set(
        picture.x + STAGE_WIDTH / 2,
        picture.y + STAGE_HEIGHT / 2,
      )
      pictures.addChild(picture, bright)
      glows.addChild(glow)
      const { isVisited, fallen, lostFoes } = run.rooms[room]
      const wasLit = isVisited && fallen.length >= lostFoes
      const start =
        wasLit || room === boss
          ? -Infinity
          : LIGHT_FROM + (doors.get(room) ?? 0) * roomSteps
      return { picture, bright, glow, start }
    })
    view.visible = true
  }

  return {
    view,
    clear,
    step(run: Run, pictureOf: (room: number) => TextureSource | undefined) {
      if (run.ending !== "won" || run.endingSteps < BACK_FROM) return
      if (tiles.length === 0) build(run, pictureOf)
      for (const { picture, bright, glow, start } of tiles) {
        const lit = smooth(0, LIGHT_STEPS, run.endingSteps - start)
        const flash =
          lit * (1 - smooth(LIGHT_STEPS, 70, run.endingSteps - start))
        picture.tint = grayOf(LOST + (1 - LOST) * lit)
        bright.alpha = lit * 0.75 + flash * 0.25
        glow.alpha = lit * 0.42 + flash * 0.5
      }
    },
    /** From where the last room and all around it are seen. */
    camera(run: Run, alpha: number): Camera {
      if (run.ending !== "won") return HERE
      const part = smooth(0, BACK_STEPS, run.endingSteps + alpha - BACK_FROM)
      if (part === 0) return HERE
      const far = farOf(run)
      const scale = far.scale ** part
      const gone = (1 - scale) / (1 - far.scale)
      return { scale, x: far.x * gone, y: far.y * gone }
    },
    /** How much is seen of the last room as it is from near. */
    nearness: (scale: number) => smooth(FAR, NEAR, scale),
  }
}
