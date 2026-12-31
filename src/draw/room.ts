import {
  AlphaFilter,
  Container,
  Graphics,
  Rectangle,
  type Renderer,
  type TextureSource,
} from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import { CELL, type Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createCastleView } from "./castle"
import { type Alight, createAlight } from "./glass/alight"
import { createArrival } from "./glass/arrival"
import { createBurst } from "./glass/burst"
import { castleSeed, planOf, roomsAround } from "./glass/castle"
import {
  createGlassFilter,
  createRoomSources,
  createSmallSource,
  type RoomSources,
} from "./glass/filter"
import { createHush } from "./glass/hush"
import { NIGHTFALL } from "./glass/nightfall"
import { scatter } from "./glass/noise"
import { createLights } from "./glass/lights"
import type { Painted } from "./glass/paint"
import { createPainters, keyOf } from "./glass/painters"
import { createQuality } from "./glass/quality"
import { CRACK } from "./glass/windows/crackedBell"
import { EMBERS } from "./glass/windows/gooseFields"
import { castleLight } from "./glass/nightfall"
import { createHangings } from "./hangings"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage"
import { words } from "./words"
import { openStorage } from "@/src/session/storage"

/*
 * The room behind everything, as stained glass: unlit while it is lost, alight
 * around the places where foes fell, and full of light once it is clear. Other
 * threads paint it before the hero comes, and one filter shows it.
 */

type RoomView = Readonly<{
  view: Container
  /** Brings what is shown one step nearer to how the room is. */
  step: (run: Run) => void
  /** From where the world is seen now. */
  camera: (
    run: Run,
    alpha: number,
  ) => Readonly<{ scale: number; x: number; y: number }>
}>

/** How far light runs from where a foe fell. */
const SPREAD_REACH = 430
/** Until the room is clear, foes have to be the brightest thing in it. */
const FIGHT_LEVEL = 0.52
const LEVEL_SPEED = 0.012
/** For how many steps the glass fades in if the hero was there before it. */
const APPEAR_STEPS = 24
/** Rooms are painted when they are this many doors away. */
const PAINT_AHEAD = 2
/**
 * On screens with more pixels than the maps have, the light is worked out for no
 * more than this many, and shown larger.
 */
const MOST_WIDTH = { full: STAGE_WIDTH * 1.2, simple: STAGE_WIDTH * 0.75 }
/** What lights up of the window behind each boss. */
const GLIMMERS: Partial<Record<FoeName, typeof CRACK>> = {
  tollcrab: CRACK,
  huffkin: CRACK,
  eiderdowager: EMBERS,
}
const CRACK_REACH = 44
const CRACK_LIGHT = 0.4
/** It is over before the boss begins its first attack. */
const GREETING_STEPS = 56
/** How long the beams sweep when a room is won, and when the run is. */
const BURST_STEPS = 110
const WON_STEPS = 198
const WINDOW_REACH = 560
/** What is left of all that moves on the wall while there are foes. */
const FIGHT_CALM = 0.2
const CALM_SPEED = 0.02
/** How bright dust is in a beam. */
const DUST = 5
const NOTE_STEPS = 90

/** What can be stood on, until the glass is there. */
const drawGround = (g: Graphics, grid: Grid) => {
  g.clear().rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill("#0d0c26")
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

type Place = Painted["window"]

type Shown = {
  run: Run
  at: number
  grid: Grid
  key: string
  painted: Painted | null
  alight: Alight | null
  /** How many of the fallen have been seen to fall. */
  fallen: number
  isClear: boolean
  /** The hero has fallen here. */
  isLost: boolean
  /** How far the boss has come in, if this is its room. */
  entrance: "none" | "crack" | "down"
  level: number
  /** How much of the glass is seen. */
  part: number
}

export const createRoomView = (): RoomView => {
  const view = new Container()
  const ground = new Graphics()
  const surface = new Container()
  const note = words("", STAGE_WIDTH / 2, 1040, { hasEdge: true })
  note.style.fill = "#fff8e4"
  note.visible = false
  const hush = createHush()
  const hangings = createHangings()
  const castle = createCastleView()
  /** The room that the hero is in. */
  const near = new Container({
    children: [ground, surface, hangings.view, hush.view],
  })
  view.addChild(castle.view, near, note)

  const glass = createGlassFilter()
  /** It shows the light larger if that was worked out for fewer pixels. */
  const enlarge = new AlphaFilter({ alpha: 1 })
  enlarge.clipToViewport = false
  surface.filterArea = new Rectangle(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
  surface.visible = false

  const painters = createPainters()
  const quality = createQuality(openStorage())
  const lights = createLights()
  const arrival = createArrival()
  const burst = createBurst()
  const sources = new Map<string, RoomSources>()
  /** The maps that the graphics card doesn't have yet. */
  let toUpload: TextureSource[] = []
  let shown: Shown | null = null
  let seed = 0
  let time = 0
  let noteSteps = 0
  /** How still the room is: 1 when nothing is left to fight. */
  let calm = 1

  /** The rooms behind the doors, and the one that the filter shows. */
  let nextKeys: string[] = []
  let boundKey = ""
  /** The rooms that the hero has left with all of their color. */
  const litRooms = new Set<number>()

  /** Small pictures of the rooms, from when the hero is in the last one. */
  const small = new Map<number, TextureSource>()
  /** The rooms that still have none, with their keys. */
  let toShrink: { room: number; key: string }[] = []

  const forgetCastle = () => {
    castle.clear()
    for (const source of small.values()) source.destroy()
    toUpload = toUpload.filter((source) => !source.destroyed)
    small.clear()
    toShrink = []
  }
  const shrinkNext = () => {
    const next = toShrink.find(({ key }) => painters.get(key))
    const painted = next && painters.get(next.key)
    if (!painted) return
    const source = createSmallSource(painted)
    small.set(next.room, source)
    // Its tile is drawn soon, so it must not wait behind the others.
    toUpload.unshift(source)
    toShrink = toShrink.filter((one) => one !== next)
  }

  const sourcesOf = (key: string, painted: Painted) => {
    const known = sources.get(key)
    if (known) return known
    const made = createRoomSources(painted)
    sources.set(key, made)
    toUpload.push(...Object.values(made))
    return made
  }

  /** Has the rooms around painted, and forgets those that are far from here. */
  const lookAhead = (run: Run) => {
    // From the last room the whole castle may come to be seen.
    const isLast = run.at === run.castle.boss
    const around = roomsAround(run, isLast ? Infinity : PAINT_AHEAD).map(
      (room) => ({ room, plan: planOf(run, seed, room) }),
    )
    painters.want(around.map(({ plan }) => plan))
    if (isLast) {
      toShrink = around.map(({ room, plan }) => ({ room, key: keyOf(plan) }))
    }
    const near = new Set(
      roomsAround(run, 1).map((room) => keyOf(planOf(run, seed, room))),
    )
    nextKeys = [...near]
    for (const [key, made] of sources) {
      // The filter holds on to the last one until it has the next.
      if (near.has(key) || key === boundKey) continue
      for (const source of Object.values(made)) source.destroy()
      toUpload = toUpload.filter((source) => !source.destroyed)
      sources.delete(key)
    }
  }
  const enter = (run: Run) => {
    if (shown?.run !== run) {
      painters.forget()
      litRooms.clear()
      forgetCastle()
      seed = castleSeed(run)
    } else if (run.rooms[shown.at].color >= 1) litRooms.add(shown.at)
    const { grid, fallen, color } = run.rooms[run.at]
    const isClear = litRooms.has(run.at) || (color >= 1 && fallen.length > 0)
    shown = {
      run,
      at: run.at,
      grid,
      key: keyOf(planOf(run, seed, run.at)),
      painted: null,
      alight: null,
      fallen: fallen.length,
      isClear,
      isLost: false,
      entrance: "none",
      level: isClear ? 1 : FIGHT_LEVEL,
      part: 0,
    }
    burst.stop()
    drawGround(ground, grid)
    ground.visible = true
    surface.visible = false
    hangings.view.visible = false
    lookAhead(run)
    show(run, shown)
    // It was ready when the hero came: then there is nothing to fade in.
    if (shown.painted) shown.part = 1
  }

  /** Shows the glass as soon as it is painted. */
  const show = (run: Run, now: Shown) => {
    const painted = painters.get(now.key)
    if (!painted || now.painted) return
    const { fallen, startColor } = run.rooms[run.at]
    const alight = createAlight(painted, startColor)
    now.painted = painted
    now.alight = alight
    // What came alight before the hero was here is so at once.
    if (now.isClear) alight.settle(0, 0, Infinity)
    else {
      for (const { x, y } of fallen.slice(0, now.fallen)) {
        alight.settle(x, y, SPREAD_REACH)
      }
    }
    glass.showRoom(sourcesOf(now.key, painted))
    boundKey = now.key
    glass.showAlight(alight)
    surface.visible = true
    hangings.show(painted)
    hangings.view.visible = true
  }

  /**
   * Its window flares up behind the boss as it lands. In the fight only the
   * crack glimmers: the boss has to be the brightest thing in the room.
   */
  const greetBoss = (run: Run, now: Shown, alight: Alight, window: Place) => {
    const boss = run.rooms[run.at].foes[0]
    if (now.entrance === "none") {
      now.entrance = "crack"
      for (const { x, y } of GLIMMERS[boss?.kind] ?? []) {
        alight.spread(window.x + x, window.y + y, CRACK_REACH, CRACK_LIGHT)
      }
    }
    if (now.entrance === "down" || !boss) return
    // One comes down on the floor, and another gets up from it and says so.
    const isWaking = boss.attack === "wake"
    const hasSpoken = run.events.some(({ type }) => type === "honk")
    if (isWaking ? !hasSpoken : !boss.isGrounded) return
    now.entrance = "down"
    // If it has begun to fight already, the window stays dark.
    if (boss.attack && !isWaking) return
    alight.flare(window.x, window.y, WINDOW_REACH, GREETING_STEPS)
    burst.start(0.5, 1, GREETING_STEPS)
  }

  const spread = (run: Run, now: Shown, alight: Alight, window: Place) => {
    const { fallen, color, lostFoes } = run.rooms[run.at]
    for (const { x, y } of fallen.slice(now.fallen)) {
      alight.spread(x, y, SPREAD_REACH)
    }
    now.fallen = fallen.length
    if (run.ending === "fallen" && !now.isLost) {
      now.isLost = true
      const { x, y } = run.hero
      alight.quench(x, y, NIGHTFALL.steps)
    }
    if (run.at === run.castle.boss) greetBoss(run, now, alight, window)
    if (now.isClear || color < 1) return
    now.isClear = true
    const { x, y } = fallen.at(-1) ?? run.hero
    alight.spread(x, y, Infinity)
    if (lostFoes === 0) return
    alight.spread(window.x, window.y, Infinity)
    const size = Math.min(1, 0.5 + lostFoes * 0.1)
    const isWon = run.ending === "won"
    burst.start(
      size,
      scatter(run.at, seed) < 0.5 ? -1 : 1,
      isWon ? WON_STEPS : BURST_STEPS,
    )
  }

  /** Where the stage is on the screen, and for how many pixels to work it out. */
  const fitScreen = ({ resolution }: Renderer) => {
    const corner = view.toGlobal({ x: 0, y: 0 })
    const scale =
      (view.toGlobal({ x: STAGE_WIDTH, y: 0 }).x - corner.x) / STAGE_WIDTH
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
    glass.setFrame(from(corner.x), from(corner.y), scale)
  }

  view.onRender = (renderer: Renderer) => {
    if (!surface.visible || !near.visible) return
    fitScreen(renderer)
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
    camera(run, alpha) {
      const camera = castle.camera(run, alpha)
      near.alpha = castle.nearness(camera.scale)
      near.visible = near.alpha > 0
      return camera
    },
    step(run) {
      time += 1
      noteSteps = Math.max(0, noteSteps - 1)
      note.visible = noteSteps > 0
      const { grid } = run.rooms[run.at]
      if (shown?.run !== run || shown.at !== run.at || shown.grid !== grid) {
        enter(run)
      }
      if (!shown) return
      if (toShrink.length > 0) shrinkNext()
      castle.step(run, small)
      show(run, shown)
      hush.step(run)
      lights.step(run)
      arrival.step(run)
      for (const key of nextKeys) {
        const painted = sources.has(key) ? undefined : painters.get(key)
        if (painted) sourcesOf(key, painted)
      }
      const { alight, painted } = shown
      if (!alight || !painted) return
      spread(run, shown, alight, painted.window)
      burst.step()
      alight.turn(burst.aside())
      if (alight.step()) glass.showAlight(alight)
      if (shown.isClear) shown.level = Math.min(1, shown.level + LEVEL_SPEED)
      shown.part = Math.min(1, shown.part + 1 / APPEAR_STEPS)
      ground.visible = shown.part < 1
      const isCalm = run.rooms[run.at].foes.length === 0
      calm += ((isCalm ? 1 : FIGHT_CALM) - calm) * CALM_SPEED
      // In a still room all of the light breathes.
      const breath = 1 + Math.sin(time / 95) * 0.07 * calm
      glass.setMood(
        time / 60,
        shown.level * breath,
        shown.part,
        burst.gain() * breath,
      )
      glass.setSun(painted.sun.x + burst.aside(), painted.sun.y)
      hangings.view.alpha = Math.min(shown.part, arrival.part())
      hangings.step(run, castleLight(run))
      const { x, y } = arrival.door()
      glass.setDoor(x, y, Math.min(arrival.reach(), 1e5), calm * DUST)
      glass.setLights(lights.all(run, hangings.lights(), time))
    },
  }
}
