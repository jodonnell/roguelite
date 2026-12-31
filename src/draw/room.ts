import {
  AlphaFilter,
  Container,
  Graphics,
  Rectangle,
  type Renderer,
  type TextureSource,
} from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import {
  CELL,
  type Grid,
  isSlope,
  roofIn,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  SLOPES,
} from "@/src/sim/grid"
import type { Screen } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { createCastleView } from "./castle"
import { type Alight, createAlight } from "./glass/alight"
import { createArrival } from "./glass/arrival"
import { createBurst } from "./glass/burst"
import { castleSeed, type Piece, piecesAround, planOf } from "./glass/castle"
import {
  type Light,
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
import { areSent, hasJustSent, sendSoon } from "./glass/uploads"
import { createQuality } from "./glass/quality"
import { CRACK } from "./glass/windows/crackedBell"
import { EMBERS } from "./glass/windows/gooseFields"
import { castleLight } from "./glass/nightfall"
import { createHangings } from "./hangings"
import { STAGE_WIDTH } from "./stage"
import { words } from "./words"
import { openStorage } from "@/src/session/storage"

/*
 * The room behind everything, as stained glass: unlit while it is lost, alight
 * around the places where foes fell, and full of light once it is clear. Other
 * threads paint it before the hero comes, screen by screen, and a filter shows each
 * of those that are seen.
 */

type RoomView = Readonly<{
  view: Container
  /** Has the room painted that a run begins in, and then those around it. */
  prepare: (next: Run) => void
  /** Whether all that is seen of that room at first can be shown now. */
  isReady: (run: Run) => boolean
  /** Makes what is painted ready to be shown. Called once in each frame. */
  load: () => void
  /** What is told of the light, over everything. */
  note: Container
  /** Brings what is shown one step nearer to how the room is. */
  step: (run: Run, others?: readonly Light[]) => void
  /**
   * Shows the room from this corner, or the whole castle from afar. Tells from
   * where the world is seen.
   */
  draw: (
    run: Run,
    alpha: number,
    corner: Place,
  ) => Readonly<{ scale: number; x: number; y: number }>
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
      const line = isSlope(cell) ? SLOPES[cell] : null
      const roof = roofIn(cell)
      if (line) {
        const [left, right] = line
        g.poly([
          x,
          y + left,
          x + CELL,
          y + right,
          x + CELL,
          y + CELL,
          x,
          y + CELL,
        ])
        g.fill("#17143a")
        g.moveTo(x, y + left + 9).lineTo(x + CELL, y + right + 9)
        g.stroke({ color: "#c99a35", width: 15 })
      } else if (roof) {
        const [left, right] = roof
        g.poly([x, y, x + CELL, y, x + CELL, y + right, x, y + left])
        g.fill("#17143a")
      } else if (cell === "solid") {
        g.rect(x, y, CELL + 0.5, CELL + 0.5).fill("#17143a")
        const isTop =
          row > 0 &&
          grid[row - 1][column] !== "solid" &&
          !isSlope(grid[row - 1][column])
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

type Place = Readonly<{ x: number; y: number }>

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
  /** The hero has fallen here. */
  isLost: boolean
  /** How far the boss has come in, if this is its room. */
  entrance: "none" | "crack" | "down"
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

export const createRoomView = (): RoomView => {
  const view = new Container()
  const ground = new Graphics()
  const panes = Array.from({ length: MOST_SEEN }, createPane)
  const note = words("", STAGE_WIDTH / 2, 1040, { hasEdge: true })
  note.style.fill = "#fff8e4"
  note.visible = false
  const hush = createHush()
  const hangings = createHangings()
  const castle = createCastleView()
  /** The room that the hero is in. */
  const near = new Container({
    children: [
      ground,
      ...panes.map(({ surface }) => surface),
      hangings.view,
      hush.view,
    ],
  })
  view.addChild(castle.view, near)

  const painters = createPainters()
  const quality = createQuality(openStorage())
  const lights = createLights()
  const arrival = createArrival()
  const burst = createBurst()
  const sources = new Map<string, RoomSources>()
  let shown: Shown | null = null
  let seed = 0
  let time = 0
  let noteSteps = 0
  /** How still the room is: 1 when nothing is left to fight. */
  let calm = 1

  /** The screens around the hero, and the nearest of them. */
  let aroundKey = ""
  let nextKeys: string[] = []
  /** The rooms that the hero has left with all of their color. */
  const litRooms = new Set<number>()

  /** Small pictures of the castle's screens, from when the hero is in the last one. */
  const small = new Map<Piece, TextureSource>()
  /** The screens that still have none, with their keys. */
  let toShrink: { piece: Piece; key: string }[] = []

  const forgetCastle = () => {
    castle.clear()
    for (const source of small.values()) source.destroy()
    small.clear()
    toShrink = []
  }
  const shrinkNext = () => {
    const next = toShrink.find(({ key }) => painters.get(key))
    const painted = next && painters.get(next.key)
    if (!painted) return
    const source = createSmallSource(painted)
    small.set(next.piece, source)
    sendSoon([source])
    toShrink = toShrink.filter((one) => one !== next)
  }

  const sourcesOf = (key: string, painted: Painted) => {
    const known = sources.get(key)
    if (known) return known
    const made = createRoomSources(painted)
    sources.set(key, made)
    sendSoon(Object.values(made))
    return made
  }

  /** Has the screens around painted, and forgets those that are far from here. */
  const lookAhead = (run: Run) => {
    // From the last room the whole castle may come to be seen.
    const isLast = run.at === run.castle.boss
    const pieces = piecesAround(run, isLast ? Infinity : PAINT_AHEAD)
    const nameOf = ({ room, screen }: Piece) =>
      `${room} ${screen.column} ${screen.row}`
    const newKey = pieces.map(nameOf).join()
    if (newKey === aroundKey) return
    aroundKey = newKey
    const keyFor = (piece: Piece) => keyOf(planOf(run, seed, piece))
    painters.want(pieces.map((piece) => planOf(run, seed, piece)))
    if (isLast && small.size + toShrink.length === 0) {
      toShrink = pieces.map((piece) => ({ piece, key: keyFor(piece) }))
    }
    // All that can be seen from here, and what is just behind the doors.
    const near = new Set([
      ...pieces.filter(({ room }) => room === run.at).map(keyFor),
      ...piecesAround(run, 1).map(keyFor),
    ])
    nextKeys = [...near]
    for (const [key, made] of sources) {
      // A filter holds on to the last one until it has the next.
      if (near.has(key) || panes.some(({ part }) => part?.key === key)) continue
      for (const source of Object.values(made)) source.destroy()
      sources.delete(key)
    }
  }
  /** Nothing of another castle is kept. This one may have been foreseen. */
  const beginCastle = (run: Run) => {
    const next = castleSeed(run)
    if (next !== seed) painters.forget()
    seed = next
    aroundKey = ""
  }
  const enter = (run: Run) => {
    if (shown?.run !== run) {
      beginCastle(run)
      litRooms.clear()
      forgetCastle()
    } else if (run.rooms[shown.at].color >= 1) litRooms.add(shown.at)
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
      isLost: false,
      entrance: "none",
      level: isClear ? 1 : FIGHT_LEVEL,
    }
    burst.stop()
    drawGround(ground, grid)
    ground.visible = true
    // It was ready when the hero came: then there is nothing to fade in.
    const { parts } = shown
    for (const part of parts) if (light(run, shown, part)) part.part = 1
    hang(shown)
  }

  /** Has the light of a screen worked out as soon as it is painted. */
  const light = (run: Run, now: Shown, part: Part): boolean => {
    const painted = painters.get(part.key)
    if (!painted || part.painted) return false
    const { fallen, startColor } = run.rooms[run.at]
    const alight = createAlight(painted, startColor)
    performance.mark("room painted")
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

  /** Hangs up the lamps and chains of all screens that are painted. */
  const hang = ({ parts }: Shown) =>
    hangings.show({
      lamps: parts.flatMap(({ painted, x, y }) =>
        (painted?.lamps ?? []).map((lamp) => ({
          x: lamp.x + x,
          y: lamp.y + y,
          top: lamp.top + y,
        })),
      ),
      chains: parts.flatMap(({ painted, x, y }) =>
        (painted?.chains ?? []).map((chain) => ({
          x: chain.x + x,
          top: chain.top + y,
          bottom: chain.bottom + y,
        })),
      ),
    })

  const spreadFrom = (now: Shown, { x, y }: Place, reach: number) => {
    for (const part of now.parts) {
      part.alight?.spread(x - part.x, y - part.y, reach)
    }
  }

  /**
   * The window flares up behind the boss as it lands. In the fight only the
   * crack glimmers: the boss has to be the brightest thing in the room.
   */
  const greetBoss = (run: Run, now: Shown) => {
    const boss = run.rooms[run.at].foes[0]
    const isBehind = ({ x, y }: Part) =>
      !!boss &&
      boss.x >= x &&
      boss.x < x + SCREEN_WIDTH &&
      boss.y >= y &&
      boss.y <= y + SCREEN_HEIGHT
    const { alight, painted } = now.parts.find(isBehind) ?? now.parts[0]
    if (!alight || !painted) return
    const { window } = painted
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

  const spread = (run: Run, now: Shown) => {
    const { fallen, color, lostFoes } = run.rooms[run.at]
    for (const { x, y } of fallen.slice(now.fallen)) {
      spreadFrom(now, { x, y }, SPREAD_REACH)
    }
    now.fallen = fallen.length
    if (run.ending === "fallen" && !now.isLost) {
      now.isLost = true
      const { x, y } = run.hero
      const most = Math.hypot(SCREEN_WIDTH, SCREEN_HEIGHT)
      for (const part of now.parts) {
        part.alight?.quench(x - part.x, y - part.y, NIGHTFALL.steps, most)
      }
    }
    if (run.at === run.castle.boss) greetBoss(run, now)
    if (now.isClear || color < 1) return
    now.isClear = true
    const { x, y } = fallen.at(-1) ?? run.hero
    spreadFrom(now, { x, y }, Infinity)
    if (lostFoes === 0) return
    for (const { painted, ...part } of now.parts) {
      if (!painted) continue
      const { window } = painted
      spreadFrom(now, { x: window.x + part.x, y: window.y + part.y }, Infinity)
    }
    const size = Math.min(1, 0.5 + lostFoes * 0.1)
    const isWon = run.ending === "won"
    burst.start(
      size,
      scatter(run.at, seed) < 0.5 ? -1 : 1,
      isWon ? WON_STEPS : BURST_STEPS,
    )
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
      pane.glass.showRoom(sourcesOf(part.key, painted))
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
    if (!near.visible) return
    for (const pane of panes) if (pane.part) fitScreen(pane, renderer)
    if (!hasJustSent()) quality.frame(performance.now())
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
    prepare(next) {
      beginCastle(next)
      lookAhead(next)
    },
    isReady: (run) =>
      piecesAround(run, 1)
        .filter(({ room }) => room === run.at)
        .every((piece) => {
          const key = keyOf(planOf(run, seed, piece))
          const made = sources.get(key)
          const isThere = !!made && areSent(Object.values(made))
          return isThere || painters.isHopeless(key)
        }),
    load() {
      for (const key of nextKeys) {
        const painted = sources.has(key) ? undefined : painters.get(key)
        if (painted) sourcesOf(key, painted)
      }
    },
    step(run, others = []) {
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
      lookAhead(run)
      hush.step(run)
      lights.step(run)
      arrival.step(run)
      const now = shown
      const isNew = now.parts
        .map((part) => light(run, now, part))
        .includes(true)
      if (isNew) hang(now)
      if (now.parts.every(({ alight }) => !alight)) return
      spread(run, now)
      burst.step()
      if (now.isClear) now.level = Math.min(1, now.level + LEVEL_SPEED)
      const isCalm = run.rooms[run.at].foes.length === 0
      calm += ((isCalm ? 1 : FIGHT_CALM) - calm) * CALM_SPEED
      // In a still room all of the light breathes.
      const breath = 1 + Math.sin(time / 95) * 0.07 * calm
      hangings.view.alpha = Math.min(
        Math.max(...now.parts.map(({ part }) => part)),
        arrival.part(),
      )
      hangings.step(run, castleLight(run))
      const lamps = hangings.lights()
      const door = arrival.door()
      const reach = Math.min(arrival.reach(), 1e5)
      for (const part of now.parts) {
        const pane = panes.find((one) => one.part === part)
        const { alight, painted, x, y } = part
        if (!alight || !painted) continue
        alight.turn(burst.aside())
        if (alight.step(!!pane)) pane?.glass.showAlight(alight)
        if (!pane) continue
        const { glass } = pane
        part.part = Math.min(1, part.part + 1 / APPEAR_STEPS)
        glass.setMood(
          time / 60,
          now.level * breath,
          part.part,
          burst.gain() * breath,
        )
        glass.setSun(painted.sun.x + burst.aside(), painted.sun.y)
        glass.setDoor(door.x - x, door.y - y, reach, calm * DUST)
        glass.setLights(lights.all(run, lamps, time, { x, y }, others))
      }
    },
    draw(run, alpha, corner) {
      if (shown) assign(shown, corner)
      const from = castle.camera(run, alpha, corner)
      near.alpha = castle.nearness(from.scale)
      near.visible = near.alpha > 0
      return from
    },
  }
}
