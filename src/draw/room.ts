import {
  AlphaFilter,
  Container,
  Graphics,
  Rectangle,
  type Renderer,
  RendererType,
} from "pixi.js"
import { CELL, type Grid, SCREEN_HEIGHT, SCREEN_WIDTH } from "@/src/sim/grid"
import type { Screen } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import type { Camera } from "./camera"
import { type Alight, createAlight } from "./glass/alight"
import { castleSeed, type Piece, piecesAround, planOf } from "./glass/castle"
import {
  createGlassFilter,
  createRoomSources,
  type RoomSources,
} from "./glass/filter"
import { createHush } from "./glass/hush"
import { createLights } from "./glass/lights"
import type { Painted } from "./glass/paint"
import { createPainters, keyOf } from "./glass/painters"
import { createQuality } from "./glass/quality"
import { STAGE_WIDTH } from "./stage"
import { words } from "./words"

/*
 * The room behind everything, as stained glass: unlit while it is lost, alight
 * around the places where foes fell, and full of light once it is clear. Other
 * threads paint it before the hero comes, screen by screen, and a filter shows each
 * of those that are seen.
 */

type RoomView = Readonly<{
  view: Container
  /** What is told of the light, over everything. */
  note: Container
  /** Brings what is shown one step nearer to how the room is. */
  step: (run: Run) => void
  /** Finds out which screens of the room are seen now. */
  draw: (alpha: number) => void
}>

/** How far light runs from where a foe fell. */
const SPREAD_REACH = 430
/** Until the room is clear, foes have to be the brightest thing in it. */
const FIGHT_LEVEL = 0.52
const LEVEL_SPEED = 0.012
/** For how many steps the glass fades in if the hero was there before it. */
const APPEAR_STEPS = 24
/** Screens are painted when they are this many screens away. */
const PAINT_AHEAD = 2
/**
 * On screens with more pixels than the maps have, the light is worked out for no
 * more than this many, and shown larger.
 */
const MOST_WIDTH = { full: STAGE_WIDTH * 1.2, simple: STAGE_WIDTH * 0.75 }
const NOTE_STEPS = 90
/** Where four screens meet, a part of each of them is seen. */
const MOST_SEEN = 4
/** The picture is shaken by less than this. */
const SHAKEN = 40

/** What can be stood on, until the glass is there. */
const drawGround = (g: Graphics, grid: Grid) => {
  g.clear()
  g.rect(0, 0, grid[0].length * CELL, grid.length * CELL).fill("#0d0c26")
  grid.forEach((cells, row) =>
    cells.forEach((cell, column) => {
      const x = column * CELL
      const y = row * CELL
      if (cell === "solid") {
        g.rect(x, y, CELL + 0.5, CELL + 0.5).fill("#17143a")
        const isTop = row > 0 && grid[row - 1][column] !== "solid"
        if (isTop) g.rect(x, y + 2, CELL + 0.5, 15).fill("#c99a35")
      } else if (cell === "platform") {
        g.rect(x, y + 2, CELL + 0.5, 14).fill("#c99a35")
      } else if (cell === "spikes") {
        g.poly([x, y + CELL, x + CELL / 2, y + 18, x + CELL, y + CELL])
        g.fill("#c92c55")
      }
    }),
  )
}

/** One screen of the room that is shown. */
type Part = {
  key: string
  /** Its top left corner in the room. */
  x: number
  y: number
  painted: Painted | null
  alight: Alight | null
  /** How much of the glass is seen. */
  part: number
}

type Shown = {
  run: Run
  at: number
  grid: Grid
  parts: readonly Part[]
  /** How many of the fallen have been seen to fall. */
  fallen: number
  isClear: boolean
  level: number
}

const cornerOf = ({ column, row }: Screen) => ({
  x: column * SCREEN_WIDTH,
  y: row * SCREEN_HEIGHT,
})

/** Shows one screen of glass at a time, whichever it is given. */
const createPane = () => {
  const glass = createGlassFilter()
  /** It shows the light larger if that was worked out for fewer pixels. */
  const enlarge = new AlphaFilter({ alpha: 1 })
  enlarge.clipToViewport = false
  const surface = new Container()
  surface.visible = false
  return { glass, enlarge, surface, part: null as Part | null }
}
type Pane = ReturnType<typeof createPane>

export const createRoomView = (camera: Camera): RoomView => {
  const view = new Container()
  const ground = new Graphics()
  const panes = Array.from({ length: MOST_SEEN }, createPane)
  const note = words("", STAGE_WIDTH / 2, 1040, { hasEdge: true })
  note.style.fill = "#fff8e4"
  note.visible = false
  const hush = createHush()
  view.addChild(ground, ...panes.map(({ surface }) => surface), hush.view)

  const painters = createPainters()
  const quality = createQuality(localStorage)
  const lights = createLights()
  const sources = new Map<string, RoomSources>()
  /** The maps that the graphics card doesn't have yet. */
  let toUpload: RoomSources[keyof RoomSources][] = []
  let shown: Shown | null = null
  let seed = 0
  let time = 0
  let noteSteps = 0

  /** The screens around the hero, and the nearest of them. */
  let aroundKey = ""
  let nextKeys: string[] = []
  /** The rooms of this run that have been alight: they stay so. */
  const litRooms = new Set<number>()
  /** Only WebGL can show the glass. */
  let isPlain = false

  const sourcesOf = (key: string, painted: Painted) => {
    const known = sources.get(key)
    if (known) return known
    const made = createRoomSources(painted)
    sources.set(key, made)
    toUpload.push(...Object.values(made))
    return made
  }

  /** Has the screens around painted, and forgets those that are far from here. */
  const lookAhead = (run: Run) => {
    const pieces = piecesAround(run, PAINT_AHEAD)
    const nameOf = ({ room, screen }: Piece) =>
      `${room} ${screen.column} ${screen.row}`
    const newKey = pieces.map(nameOf).join()
    if (newKey === aroundKey) return
    aroundKey = newKey
    painters.want(pieces.map((piece) => planOf(run, seed, piece)))
    // All that can be seen from here, and what is just behind the doors.
    const near = new Set([
      ...pieces
        .filter(({ room }) => room === run.at)
        .map((piece) => keyOf(planOf(run, seed, piece))),
      ...piecesAround(run, 1).map((piece) => keyOf(planOf(run, seed, piece))),
    ])
    nextKeys = [...near]
    for (const [key, made] of sources) {
      // A filter holds on to the last one until it has the next.
      if (near.has(key) || panes.some(({ part }) => part?.key === key)) continue
      for (const source of Object.values(made)) source.destroy()
      toUpload = toUpload.filter((source) => !source.destroyed)
      sources.delete(key)
    }
  }
  const enter = (run: Run) => {
    if (shown?.run !== run) {
      painters.forget()
      litRooms.clear()
      seed = castleSeed(run)
    }
    aroundKey = ""
    const { grid, fallen, color, screens } = run.rooms[run.at]
    const isClear = litRooms.has(run.at) || (color >= 1 && fallen.length > 0)
    shown = {
      run,
      at: run.at,
      grid,
      parts: screens.map((screen) => ({
        ...cornerOf(screen),
        key: keyOf(planOf(run, seed, { room: run.at, screen })),
        painted: null,
        alight: null,
        part: 0,
      })),
      fallen: fallen.length,
      isClear,
      level: isClear ? 1 : FIGHT_LEVEL,
    }
    drawGround(ground, grid)
    ground.visible = true
    // It was ready when the hero came: then there is nothing to fade in.
    for (const part of shown.parts) if (light(run, shown, part)) part.part = 1
  }

  /** Has the light of a screen worked out as soon as it is painted. */
  const light = (run: Run, now: Shown, part: Part): boolean => {
    const painted = painters.get(part.key)
    if (!painted || part.painted || isPlain) return false
    const { fallen, startColor } = run.rooms[run.at]
    const alight = createAlight(painted, startColor)
    part.painted = painted
    part.alight = alight
    // What came alight before the hero was here is so at once.
    if (now.isClear) alight.settle(0, 0, Infinity)
    else {
      for (const { x, y } of fallen.slice(0, now.fallen)) {
        alight.settle(x - part.x, y - part.y, SPREAD_REACH)
      }
    }
    return true
  }

  const spread = (run: Run, now: Shown) => {
    const { fallen, color } = run.rooms[run.at]
    const spreadFrom = (x: number, y: number, reach: number) => {
      for (const part of now.parts) {
        part.alight?.spread(x - part.x, y - part.y, reach)
      }
    }
    for (const { x, y } of fallen.slice(now.fallen)) {
      spreadFrom(x, y, SPREAD_REACH)
    }
    now.fallen = fallen.length
    if (now.isClear || color < 1) return
    now.isClear = true
    litRooms.add(run.at)
    const { x, y } = fallen.at(-1) ?? run.hero
    spreadFrom(x, y, Infinity)
  }

  /** Gives each screen that is seen a pane to be shown in. */
  const assign = (now: Shown, corner: { x: number; y: number }) => {
    const isSeen = ({ x, y }: Part) =>
      Math.abs(x - corner.x) < SCREEN_WIDTH &&
      Math.abs(y - corner.y) < SCREEN_HEIGHT
    const seen = now.parts.filter(isSeen).slice(0, MOST_SEEN)
    for (const pane of panes) {
      if (pane.part && !seen.includes(pane.part)) pane.part = null
    }
    for (const part of seen) {
      const { alight, painted } = part
      if (!alight || !painted) continue
      if (panes.some((pane) => pane.part === part)) continue
      const pane = panes.find((one) => !one.part)
      if (!pane) continue
      pane.part = part
      pane.surface.position.set(part.x, part.y)
      pane.glass.showRoom(sourcesOf(part.key, painted), painted.sun)
      pane.glass.showAlight(alight)
    }
    // Where it is shaken, a little of the next screen is seen, which has no pane.
    ground.visible =
      now.parts.length > 1 ||
      seen.some(({ painted, part }) => !painted || part < 1)
    // The part of each that is in the picture is all that is worked out.
    for (const { surface, part } of panes) {
      surface.visible = !!part
      if (!part) continue
      const left = Math.max(0, corner.x - part.x - SHAKEN)
      const top = Math.max(0, corner.y - part.y - SHAKEN)
      const right = corner.x - part.x + SCREEN_WIDTH + SHAKEN
      const bottom = corner.y - part.y + SCREEN_HEIGHT + SHAKEN
      surface.filterArea = new Rectangle(
        left,
        top,
        Math.min(SCREEN_WIDTH, right) - left,
        Math.min(SCREEN_HEIGHT, bottom) - top,
      )
    }
  }

  /** Where a pane is on the screen, and for how many pixels to work it out. */
  const fitScreen = (
    { glass, enlarge, surface }: Pane,
    { resolution }: Renderer,
  ) => {
    const { filterArea: area } = surface
    if (!area) return
    const corner = surface.toGlobal({ x: area.x, y: area.y })
    const scale =
      (surface.toGlobal({ x: area.x + STAGE_WIDTH, y: area.y }).x - corner.x) /
      STAGE_WIDTH
    const chosen = quality.quality()
    const wide = STAGE_WIDTH * scale
    const fitting = Math.min(resolution, MOST_WIDTH[chosen] / wide)
    const filter = glass.filters[chosen]
    const isEnlarged = fitting < resolution
    filter.resolution = fitting
    enlarge.resolution = fitting
    const filters = isEnlarged ? [filter, enlarge] : [filter]
    if (
      surface.filters?.length !== filters.length ||
      surface.filters[0] !== filter
    ) {
      surface.filters = filters
    }
    // Pixi begins a filter at a whole pixel.
    const from = (at: number) => Math.floor(at * fitting) / fitting - at
    glass.setFrame(
      from(corner.x) + area.x * scale,
      from(corner.y) + area.y * scale,
      scale,
    )
  }

  view.onRender = (renderer: Renderer) => {
    isPlain = renderer.type !== RendererType.WEBGL
    const shownPanes = panes.filter(({ part }) => part)
    if (shownPanes.length === 0) return
    for (const pane of shownPanes) fitScreen(pane, renderer)
    // One map in a frame is little enough not to be felt.
    const next = toUpload.shift()
    if (next) renderer.texture.initSource(next)
    else quality.frame(performance.now())
  }

  addEventListener("keydown", ({ code, repeat }) => {
    if (code !== "KeyG" || repeat) return
    quality.chooseNext()
    note.text = `Light: ${quality.choice()}`
    noteSteps = NOTE_STEPS
  })

  return {
    view,
    note,
    step(run) {
      time += 1
      noteSteps = Math.max(0, noteSteps - 1)
      note.visible = noteSteps > 0
      const { grid } = run.rooms[run.at]
      if (shown?.run !== run || shown.at !== run.at || shown.grid !== grid) {
        enter(run)
      }
      if (!shown) return
      lookAhead(run)
      hush.step(run)
      lights.step(run)
      for (const key of nextKeys) {
        const painted = sources.has(key) ? undefined : painters.get(key)
        if (painted) sourcesOf(key, painted)
      }
      const now = shown
      for (const part of now.parts) light(run, now, part)
      spread(run, now)
      if (now.isClear) now.level = Math.min(1, now.level + LEVEL_SPEED)
      const lamps = now.parts.flatMap(({ painted, x, y }) =>
        (painted?.lamps ?? []).map((lamp) => ({
          x: lamp.x + x,
          y: lamp.y + y,
        })),
      )
      for (const part of now.parts) {
        const pane = panes.find((one) => one.part === part)
        const { alight, painted, x, y } = part
        if (!alight || !painted) continue
        if (alight.step(!!pane)) pane?.glass.showAlight(alight)
        if (!pane) continue
        part.part = Math.min(1, part.part + 1 / APPEAR_STEPS)
        pane.glass.setMood(time / 60, now.level, part.part)
        pane.glass.setLights(lights.all(run, lamps, time, { x, y }))
      }
    },
    draw(alpha) {
      if (shown) assign(shown, camera.at(alpha))
    },
  }
}
