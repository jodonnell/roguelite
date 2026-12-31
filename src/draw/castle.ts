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
import { sizeOfRoom } from "./camera"
import { doorsFrom } from "./glass/castle"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage"

/*
 * The whole castle from afar. It is seen when a run is won: the picture draws
 * back from the last room, while light runs from there through all the others.
 */

/** The steps of the ending in which the picture draws back. */
const BACK_FROM = 144
const BACK_STEPS = 96
/** Before that, health, gold and map fade out, but not until gold has come in. */
const CLEARING_STEPS = 30
/** Light goes on to the next room after so many steps, at most. */
const ROOM_STEPS = 13
const LIGHT_FROM = 164
/** By then it is in all of them. */
const LIGHT_TO = 264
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
  /** Where its room is, seen from the last one, and how large. */
  x: number
  y: number
  width: number
  height: number
  /** In which step of the ending it catches light. If it had, long ago. */
  start: number
}>

type Camera = Readonly<{ scale: number; x: number; y: number }>
const HERE: Camera = { scale: 1, x: 0, y: 0 }

/** Where the whole castle fits on the stage, seen from its last room. */
const farOf = ({ castle, rooms }: Run): Camera => {
  const { column, row } = castle.rooms[castle.boss]
  const screens = castle.rooms.flatMap((place, room) =>
    rooms[room].screens.map((screen) => ({
      column: place.column + screen.column - column,
      row: place.row + screen.row - row,
    })),
  )
  const columns = screens.map((screen) => screen.column)
  const lines = screens.map((screen) => screen.row)
  const left = Math.min(...columns)
  const top = Math.min(...lines)
  const wide = Math.max(...columns) + 1 - left
  const high = Math.max(...lines) + 1 - top
  const scale = Math.min(MOST_SCALE, PART / Math.max(wide, high))
  return {
    scale,
    x: STAGE_WIDTH / 2 - (left + wide / 2) * STAGE_WIDTH * scale,
    y: STAGE_HEIGHT / 2 - (top + high / 2) * STAGE_HEIGHT * scale,
  }
}

/** A tile is drawn this small, for so many steps, as soon as it is made. */
const PREVIEW = 1 / 200
const PREVIEW_STEPS = 4

/** How much is seen of what is shown around the picture, like the map. */
export const edgeLight = ({ ending, endingSteps }: Run, alpha: number) =>
  ending === "won"
    ? 1 - smooth(BACK_FROM - CLEARING_STEPS, BACK_FROM, endingSteps + alpha)
    : 1

export const createCastleView = () => {
  const glows = new Container()
  const pictures = new Container()
  const view = new Container({ children: [glows, pictures] })
  view.visible = false
  const glowShape = createGlowShape()
  const tiles = new Map<number, Tile>()
  let preview: { tile: Tile; steps: number } | null = null

  const clear = () => {
    for (const { picture, bright, glow } of tiles.values()) {
      bright.destroy()
      picture.destroy()
      glow.destroy()
    }
    tiles.clear()
    preview = null
    view.visible = false
  }

  /** Puts a tile where its room is, or all of it into the corner. */
  const place = (tile: Tile, scale: number) => {
    const { picture, bright, glow, x, y, width, height } = tile
    const isSmall = scale < 1
    for (const one of [picture, bright]) {
      one.position.set(isSmall ? 0 : x, isSmall ? 0 : y)
      one.setSize(width * scale, height * scale)
    }
    glow.position.set(
      (width / 2) * scale + (isSmall ? 0 : x),
      (height / 2) * scale + (isSmall ? 0 : y),
    )
    glow.scale.set(
      (scale * width) / STAGE_WIDTH,
      (scale * height) / STAGE_HEIGHT,
    )
  }

  const build = (run: Run, room: number, source: TextureSource) => {
    const { rooms, boss } = run.castle
    const doors = doorsFrom(run, run.castle.boss)
    const roomSteps = Math.min(
      ROOM_STEPS,
      (LIGHT_TO - LIGHT_FROM) / Math.max(...doors.values()),
    )
    const { isVisited, fallen, lostFoes } = run.rooms[room]
    const wasLit = isVisited && fallen.length >= lostFoes
    const picture = new Sprite(new Texture({ source }))
    const bright = new Sprite(picture.texture)
    bright.blendMode = "add"
    const { grid } = run.rooms[room]
    const tile: Tile = {
      picture,
      bright,
      glow: new Graphics(glowShape),
      x: (rooms[room].column - rooms[boss].column) * STAGE_WIDTH,
      y: (rooms[room].row - rooms[boss].row) * STAGE_HEIGHT,
      ...sizeOfRoom(grid),
      start:
        wasLit || room === boss
          ? -Infinity
          : // A room that nobody has found stays dark, for the next heir to see.
            LIGHT_FROM + (doors.get(room) ?? Infinity) * roomSteps,
    }
    pictures.addChild(picture, bright)
    glows.addChild(tile.glow)
    tiles.set(room, tile)
    return tile
  }

  const show = (tile: Tile, isShown: boolean) => {
    for (const one of [tile.picture, tile.bright, tile.glow]) {
      one.visible = isShown
    }
  }

  /**
   * Makes the tiles one by one while the hero is in the last room. Each is drawn
   * once behind the room, or the graphics card would get all of them in the one
   * frame in which the picture begins to draw back.
   */
  const prepare = (run: Run, pictures: ReadonlyMap<number, TextureSource>) => {
    if (preview) {
      preview.steps += 1
      if (preview.steps < PREVIEW_STEPS) return
      show(preview.tile, false)
      preview = null
      view.visible = false
    }
    for (const [room, source] of pictures) {
      if (tiles.has(room)) continue
      const tile = build(run, room, source)
      place(tile, PREVIEW)
      preview = { tile, steps: 0 }
      view.visible = true
      return
    }
  }

  return {
    view,
    clear,
    /** `pictures` are the small pictures of the rooms that are painted. */
    step(run: Run, pictures: ReadonlyMap<number, TextureSource>) {
      if (run.ending !== "won" || run.endingSteps < BACK_FROM) {
        prepare(run, pictures)
        return
      }
      // One that is painted only now still comes in time to be seen.
      const late = [...pictures].find(([room]) => !tiles.has(room))
      if (late) build(run, ...late)
      preview = null
      view.visible = true
      for (const tile of tiles.values()) {
        const { picture, bright, glow, start } = tile
        place(tile, 1)
        show(tile, true)
        const lit = smooth(0, LIGHT_STEPS, run.endingSteps - start)
        const flash =
          lit * (1 - smooth(LIGHT_STEPS, 70, run.endingSteps - start))
        picture.tint = grayOf(LOST + (1 - LOST) * lit)
        bright.alpha = lit * 0.75 + flash * 0.25
        glow.alpha = lit * 0.42 + flash * 0.5
      }
    },
    /**
     * How the picture draws back from the last room, which was seen like `near`
     * until then, to all of the castle.
     */
    camera(run: Run, alpha: number, near: Camera): Camera {
      if (run.ending !== "won") return HERE
      const part = smooth(0, BACK_STEPS, run.endingSteps + alpha - BACK_FROM)
      if (part === 0) return HERE
      const all = farOf(run)
      const least = all.scale / near.scale
      const far = {
        scale: least,
        x: all.x - near.x * least,
        y: all.y - near.y * least,
      }
      const scale = far.scale ** part
      const gone = (1 - scale) / (1 - far.scale)
      return { scale, x: far.x * gone, y: far.y * gone }
    },
    /** How much is seen of the last room as it is from near. */
    nearness: (scale: number) => smooth(FAR, NEAR, scale),
  }
}
