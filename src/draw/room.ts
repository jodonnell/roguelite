import { isWon as isRoomWon } from "@/src/sim/room"
import {
  AlphaFilter,
  Container,
  Graphics,
  Rectangle,
  type Renderer,
  type TextureSource,
} from "pixi.js"
import { CELL, type Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Camera, createCamera, sizeOfRoom } from "./camera"
import { isSwept } from "@/src/sim/sweep"
import { createCastleView } from "./castle"
import { heldTint, holdsBack, isFought } from "./clear"
import { type Alight, createAlight } from "./glass/alight"
import { createArrival } from "./glass/arrival"
import { createBurst } from "./glass/burst"
import { isSlant, lineIn } from "./glass/cells"
import { combNow, standOnPaper } from "./glass/edges"
import { castleSeed, planOf, roomsAround } from "./glass/castle"
import { type Light, sourceOf } from "./glass/filter"
import { createHush } from "./glass/hush"
import { type Job, nameOf } from "./glass/jobs"
import { isOpenAir } from "./glass/homes"
import { type LayerName, LAYERS, tilesOf } from "./glass/layers"
import { createLights } from "./glass/lights"
import { createDread } from "./hunter/dread"
import { createBossLight } from "./glass/bossLight"
import { castleLight, NIGHTFALL } from "./glass/nightfall"
import {
  isDim,
  isInShare,
  shareOf,
  type WindowLight,
} from "./glass/windowShare"
import { scatter } from "./glass/noise"
import type { RoomFrame } from "./glass/paint"
import { createPainters, keyOf } from "./glass/painters"
import { areSent, hasJustSent, sendSoon } from "./glass/uploads"
import { quality } from "./glass/quality"
import { wonLevelOf } from "./glass/reward"
import type { RoomPlan } from "./glass/room"
import { createFarSource, createScene } from "./glass/scene"
import { createStore } from "./glass/store"
import { createWave } from "./glass/wave"
import { createWeather } from "./glass/weather"
import { createHangings } from "./hangings"
import { type MoodName, moods } from "./moods"
import { lordLookOf } from "./lords"
import type { Answer } from "./blows"
import { BOSS_STANDS } from "./moments/bossEnd"
import { hasEntered, isEntering } from "./moments/entrance"
import type { Mood } from "./moods/mood"
import { looksOf } from "./parts"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./stage"
import { words } from "./words"

/*
 * The room behind everything, as stained glass: unlit while it is lost, alight
 * around the places where foes fell, and full of light once it is clear. Other
 * threads paint it in pieces before the hero comes, and `scene.ts` shows them.
 */

type RoomView = Readonly<{
  /** The world outside, the walls and the ground. It has its own camera. */
  back: Container
  /** What lies on the ground, and is seen as the hero is. */
  middle: Container
  /** What is nearer than the hero. */
  front: Container
  /** The light from its windows, which falls on all that stands in it. */
  fall: Container
  /** The whole castle, from the place of the last room. */
  castle: Container
  /** What is said about the light, on top of all. */
  note: Container
  /** How much of the window shines, in a castle that is dark. */
  windowLight: () => WindowLight | null
  /** Has the room painted that a run begins in, and then those around it. */
  prepare: (next: Run) => unknown
  /** Whether that room can be shown now, as far as it is seen at first. */
  isReady: (run: Run) => boolean
  /**
   * Makes what is painted ready to be shown. Called once in each frame. While all
   * waits for it, frames may take longer. Tells whether this frame had to send something.
   */
  load: (renderer: Renderer, isAwaited: boolean) => boolean
  /**
   * Has all pieces painted again, as they were nowhere but on a graphics card that
   * was taken away.
   */
  restore: () => void
  /** Brings what is shown one step nearer to how the room is. */
  step: (run: Run, furniture?: readonly Light[]) => void
  /**
   * Puts all of it where it is seen from now, and tells from where that is. A
   * pixel of the stage is so many `pixels` of the screen wide.
   */
  draw: (run: Run, alpha: number, pixels: number) => Camera
  /** How far all that is no part of the fight holds back now, from 0 to 1. */
  held: () => number
  /** The middle of the window of this room, once its glass is there. */
  window: () => Place | null
  /** Its glass and its lamps answer a blow, if `blows/` asks for that. */
  answer: (to: Answer) => void
  /** How the picture draws back when the castle is won. */
  ending: (
    run: Run,
    alpha: number,
  ) => Readonly<{ scale: number; x: number; y: number }>
}>

/** How far light runs from where a foe fell. */
const SPREAD_REACH = 430
/** Until the room is clear, foes have to be the brightest thing in it. */
const FIGHT_LEVEL = 0.56
const LEVEL_SPEED = 0.012
/** How bright the world outside is in a fight, and once it is won. */
const OUTSIDE = { fight: 0.33, won: 0.92 }
/** The light from the last foe is at the window so many steps after its fall. */
const WINDOW_AFTER = 19
/** For how many steps the glass fades in if the hero was there before it. */
const APPEAR_STEPS = 24
/** Rooms are known, but not painted yet, when they are this many doors away. */
const LOOK_AHEAD = 2
/** What is so near to the picture is on the graphics card before it is seen. */
const NEAR_VIEW = 420
/** So many are sent to the graphics card in a frame that nobody plays in. */
const AWAITED_MAPS = 8
/** After so many steps it is looked again at what should be painted next. */
const LOOK_STEPS = 12
/** A blow shakes the picture by less than this. */
const SHAKEN = 60
/**
 * On screens with more pixels than the maps have, the light is worked out for no
 * more than this many, and shown larger.
 */
const MOST_WIDTH = STAGE_WIDTH * 1.2
const CRACK_REACH = 44
const CRACK_LIGHT = 0.4
/** It is over before the boss begins its first attack. */
const GREETING_STEPS = 56
const TURN_STEPS = 44
/** How long the beams sweep when a room is won, and when the run is. */
const BURST_STEPS = 110
const WON_STEPS = 198
const WINDOW_REACH = 560
/** How bright a part of the window is that somebody gave back who fell in the dark. */
const SHARE_LIGHT = 0.85
/** How the light swells when a boss has lost a third of its health. */
const THIRD = { size: 0.3, steps: 64 }
/** What is left of all that moves on the wall while there are foes. */
const FIGHT_CALM = 0.2
const CALM_SPEED = 0.02
/** How bright dust is in a beam. */
const DUST = 5
const NOTE_STEPS = 90
/** How much of the dusk of a fight light paper gets: with all of it, it would be no paper. */
const PAPER_HELD = 0.45

/** The part of the castle whose light a room has, counted from 1. What is hidden has none. */
const areaOf = (shown: Shown | null) => (shown?.plan.home ?? -1) + 1

/** What can be stood on, until the glass is there. */
const drawGround = (g: Graphics, grid: Grid, mood: Mood, isPaper: boolean) => {
  const stone = isPaper
    ? { color: "#1a1826" }
    : { color: mood.stone[0], alpha: 0.5 }
  g.clear()
  grid.forEach((cells, row) =>
    cells.forEach((cell, column) => {
      const x = column * CELL
      const y = row * CELL
      const line = lineIn(cell)
      if (line) {
        const { left, right, isRoof } = line
        const end = isRoof ? y : y + CELL
        g.poly([x, y + left, x + CELL, y + right, x + CELL, end, x, end])
        g.fill(stone)
        if (isRoof) return
        g.moveTo(x, y + left + 9).lineTo(x + CELL, y + right + 9)
        g.stroke({ color: "#c99a35", width: 15 })
      } else if (cell === "solid") {
        g.rect(x, y, CELL + 0.5, CELL + 0.5).fill(stone)
        const above = grid[row - 1]?.[column]
        const isTop = above && above !== "solid" && !isSlant(above)
        if (isTop) g.rect(x, y + 2, CELL + 0.5, 15).fill("#c99a35")
      } else if (cell === "platform") {
        g.rect(x, y + 2, CELL + 0.5, 8).fill(isPaper ? combNow() : "#9fc0d4")
      }
    }),
  )
}

type Place = RoomFrame["window"]
type Size = ReturnType<typeof sizeOfRoom>
type Known = Readonly<{ plan: RoomPlan; key: string; size: Size }>
type TileJob = Job<"tile">

type Shown = Known & {
  run: Run
  at: number
  grid: Grid
  frame: RoomFrame | null
  alight: Alight | null
  /** Its light has changed since the last frame. */
  hasNewLight: boolean
  /** All that was seen of it has been painted once. */
  isPainted: boolean
  /** Its pieces that aren't shown yet. */
  toShow: TileJob[]
  /** How many of the fallen have been seen to fall. */
  fallen: number
  /** The part of its window that those have lit, in a castle that is dark. */
  share: number
  isClear: boolean
  /** The hero has fallen here. */
  isLost: boolean
  /** How far the boss has come in, if this is its room. */
  entrance: "none" | "crack" | "down"
  /** How often the boss has cracked, once it was seen. */
  cracks: number | null
  /** In so many steps its window lights up, if it is about to. */
  toWindow: number | null
  level: number
  /** The level that it rises to once the room is won. */
  wonLevel: number
  /** How much of the glass is seen. */
  part: number
}

/** A run that is about to begin, in which room, and from where that is seen. */
type Foreseen = Readonly<{ run: Run; at: number; view: Camera }>

type Middle = Readonly<{ x: number; y: number }>

/** All pieces of a room, those first that are near to where it is seen from. */
const tilesAround = (
  { plan, key, size }: Known,
  { x, y }: Middle,
  reach = Infinity,
): TileJob[] => {
  const jobs = (Object.keys(LAYERS) as LayerName[]).flatMap((layer) => {
    const { pace } = LAYERS[layer]
    const middle = {
      x: STAGE_WIDTH / 2 + (x - STAGE_WIDTH / 2) * pace,
      y: STAGE_HEIGHT / 2 + (y - STAGE_HEIGHT / 2) * pace,
    }
    return tilesOf(layer, size).map((area, tile) => {
      const aside =
        Math.abs(area.x + area.width / 2 - middle.x) - area.width / 2
      const above =
        Math.abs(area.y + area.height / 2 - middle.y) - area.height / 2
      const far = Math.max(
        aside - STAGE_WIDTH / 2,
        above - STAGE_HEIGHT / 2,
        // In the picture, the ground comes first: one stands on it.
        layer === "ground" ? -2 : layer === "front" ? 0 : -1,
      )
      return { far, job: { kind: "tile", plan, key, layer, tile } as TileJob }
    })
  })
  return jobs
    .filter(({ far }) => far < reach)
    .sort((a, b) => a.far - b.far)
    .map(({ job }) => job)
}

/** From where a room is seen first by who comes in through this door. */
const firstViewOf = (run: Run, room: number, size: Size): Middle => {
  const way = run.castle.rooms[room].exits.findIndex(({ to }) => to === run.at)
  const door = run.rooms[room].doors[way]?.box
  const at = door
    ? { x: (door.left + door.right) / 2, y: (door.top + door.bottom) / 2 }
    : { x: size.width / 2, y: size.height / 2 }
  const within = (value: number, half: number, all: number) =>
    Math.max(half, Math.min(Math.max(half, all - half), value))
  return {
    x: within(at.x, STAGE_WIDTH / 2, size.width),
    y: within(at.y, STAGE_HEIGHT / 2, size.height),
  }
}

export const createRoomView = (): RoomView => {
  const ground = new Graphics()
  const scene = createScene()
  const weather = createWeather()
  scene.weather.addChild(weather.view)
  scene.ground.addChild(ground)
  const { back, front, fall } = scene
  back.filterArea = new Rectangle(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
  const note = words("", STAGE_WIDTH / 2, 1040, { hasEdge: true })
  note.style.fill = "#fff8e4"
  note.visible = false
  const hush = createHush()
  const hangings = createHangings()
  const castle = createCastleView()
  const edge = new Graphics()
  const middle = new Container({ children: [hangings.view, hush.view] })

  /** It shows the light larger if that was worked out for fewer pixels. */
  const enlarge = new AlphaFilter({ alpha: 1 })
  enlarge.clipToViewport = false

  const painters = createPainters()
  const store = createStore(painters)
  const lights = createLights()
  const dreadOf = createDread()
  /** How much light the hunter leaves to the room. */
  let dread = 1
  const arrival = createArrival()
  const burst = createBurst()
  const wave = createWave()
  const bossLight = createBossLight()
  const camera = createCamera()
  let seen: Camera = camera.at(1)
  let shown: Shown | null = null
  let seed = 0
  let time = 0
  let noteSteps = 0
  let lookSteps = 0
  /** How far there is a fight, that the room holds back for. */
  let fight = 0
  /** How far it did so as the last foe fell. */
  let dusk = 0
  /** How still the room is: 1 when nothing is left to fight. */
  let calm = 1

  /** The rooms of this castle, as they are painted. */
  const known = new Map<number, Known>()
  const frames = new Map<string, RoomFrame>()
  /** The world outside, for each mood that was seen. */
  const outsides = new Map<string, TextureSource>()
  let outside: MoodName | null = null
  /** The rooms that the hero has left with all of their color. */
  const litRooms = new Set<number>()

  /** Small pictures of the rooms, from when the hero is in the last one. */
  const small = new Map<number, TextureSource>()
  /** What is wanted besides pieces of rooms. */
  let others: Job[] = []
  /** The run that comes next, while the pages before it are shown. */
  let foreseen: Foreseen | null = null

  const knownOf = (run: Run, room: number): Known => {
    const found = known.get(room)
    if (found) return found
    const plan = planOf(run, seed, room)
    const made = { plan, key: keyOf(plan), size: sizeOfRoom(plan.grid) }
    known.set(room, made)
    return made
  }

  const forgetCastle = () => {
    castle.clear()
    for (const source of small.values()) source.destroy()
    small.clear()
    known.clear()
    frames.clear()
    painters.forget()
  }
  /** Lets go of the skies that aren't over this castle. The one that is shown stays. */
  const forgetOutsides = ({ part }: Run) => {
    const { moods } = looksOf(part)
    for (const [name, source] of outsides) {
      if (moods.some((mood) => name.includes(mood))) continue
      if (scene.isFar(source)) continue
      source.destroy()
      outsides.delete(name)
    }
  }
  /** Nothing of another castle is kept. This one may have been foreseen. */
  const beginCastle = (run: Run) => {
    const next = castleSeed(run)
    if (next !== seed) {
      forgetCastle()
      forgetOutsides(run)
    }
    seed = next
  }

  /**
   * Has painted what is near, and lets go of what is far from here. Tells which
   * pieces of this room aren't shown yet. Before a run, only what is seen of its first
   * room is urgent.
   */
  const lookAhead = (
    run: Run,
    now: Known,
    from: Middle,
    toShow: readonly TileJob[] = [],
    isBefore = false,
  ): TileJob[] => {
    const wanted: Job[] = []
    const frameOf = ({ plan, key }: Known) => {
      if (!frames.has(key)) wanted.push({ kind: "frame", plan, key })
    }
    const outsideOf = (one: Known) => {
      for (const job of outsidesOf(one)) {
        if (!outsides.has(nameOf(job))) wanted.push(job)
      }
    }
    const isLast = run.at === run.castle.boss
    const next = roomsAround(run, 1).slice(1)
    const far = roomsAround(run, isLast ? Infinity : LOOK_AHEAD).slice(
      1 + next.length,
    )
    const behind = next.map((room) => {
      const one = knownOf(run, room)
      return {
        one,
        tiles: tilesAround(one, firstViewOf(run, room, one.size), 0),
      }
    })
    const here = tilesAround(now, from)
    const inView = tilesAround(now, from, NEAR_VIEW).length
    const order = [
      ...here.slice(0, inView),
      ...behind.flatMap(({ tiles }) => tiles),
      ...here.slice(inView),
    ]
    const missing = store.want(order, scene.dropTile)
    frameOf(now)
    outsideOf(now)
    const urgent = new Set(here.slice(0, inView))
    const isUrgent = (job: TileJob) => urgent.has(job)
    wanted.push(...missing.filter(isUrgent))
    const first = wanted.length
    for (const { one } of behind) {
      frameOf(one)
      outsideOf(one)
    }
    wanted.push(...missing.filter((job) => !isUrgent(job)))
    for (const room of far) frameOf(knownOf(run, room))
    if (isLast) {
      // From the last room the whole castle may come to be seen.
      for (const room of [run.at, ...next, ...far]) {
        const { plan, key } = knownOf(run, room)
        if (!small.has(room)) wanted.push({ kind: "small", plan, key })
      }
    }
    others = wanted.filter(({ kind }) => kind !== "tile")
    painters.want(wanted, isBefore ? first : undefined)
    // Pieces that were let go of have to be shown again when they are back.
    const waiting = new Set(toShow.map(nameOf))
    const back = here.filter((job) => {
      const name = nameOf(job)
      return !scene.hasTile(name) && !waiting.has(name) && !empty.has(name)
    })
    return [...toShow, ...back]
  }

  const outsidesOf = ({ plan: { mood, outside = mood } }: Known) =>
    (["sky", "land"] as const).map((part) => ({
      kind: "far" as const,
      mood: outside,
      part,
    }))

  /** Whether all that is seen of a room from here can be shown. */
  const isPainted = (one: Known, from: Middle): boolean => {
    const { plan, key } = one
    const frame = { kind: "frame", plan, key } as const
    return (
      (frames.has(key) || painters.isHopeless(frame)) &&
      outsidesOf(one).every((job) => {
        const source = outsides.get(nameOf(job))
        return source ? areSent([source]) : painters.isHopeless(job)
      }) &&
      tilesAround(one, from, 0).every(
        (job) =>
          store.get(nameOf(job)) !== undefined || painters.isHopeless(job),
      )
    )
  }
  /** Pieces with nothing in them. */
  const empty = new Set<string>()

  /** Takes what is painted, but for the pieces of rooms. */
  const collect = (run: Run) => {
    store.collect()
    others = others.filter((job) => {
      if (!painters.has(job)) return true
      if (job.kind === "frame") {
        const frame = painters.take(job)
        if (frame) frames.set(job.key, frame)
      } else if (job.kind === "far") {
        const pixels = painters.take(job)
        if (!pixels) return false
        const source = createFarSource(pixels)
        outsides.set(nameOf(job), source)
        sendSoon([source])
      } else if (job.kind === "small") {
        const picture = painters.take(job)
        const room = run.castle.rooms.findIndex(
          (_, i) => knownOf(run, i).key === job.key && !small.has(i),
        )
        if (!picture || room < 0) return false
        const { pixels, width, height } = picture
        const source = sourceOf(pixels, width, height)
        source.autoGenerateMipmaps = true
        small.set(room, source)
        sendSoon([source])
      }
      return false
    })
  }

  /** Shows the world outside of this room, once it is painted. */
  const showOutside = (one: Known) => {
    const { mood } = one.plan
    const next = one.plan.outside ?? mood
    if (outside === next) return
    const sources = outsidesOf(one).map(
      (job) => [job.part, outsides.get(nameOf(job))] as const,
    )
    if (sources.some(([, source]) => !source)) return
    for (const [part, source] of sources)
      if (source) scene.showFar(part, source)
    outside = next
  }

  /** Shows the pieces that the graphics card has by now. */
  const showTiles = (now: Shown) => {
    now.toShow = now.toShow.filter((job) => {
      const name = nameOf(job)
      const painted = store.get(name)
      if (painted === undefined) return true
      if (painted) {
        const area = tilesOf(job.layer, now.size)[job.tile]
        scene.addTile(name, job.layer, area, painted)
      } else empty.add(name)
      return false
    })
  }

  const prepare = (next: Run): Foreseen => {
    beginCastle(next)
    const first = createCamera()
    first.step(next)
    foreseen = { run: next, at: next.at, view: first.at(1) }
    lookAhead(next, knownOf(next, next.at), foreseen.view, [], true)
    return foreseen
  }

  const enter = (run: Run) => {
    foreseen = null
    if (shown?.run !== run) {
      beginCastle(run)
      litRooms.clear()
    } else if (run.rooms[shown.at].color >= 1) litRooms.add(shown.at)
    const { grid, fallen, color } = run.rooms[run.at]
    const isClear = litRooms.has(run.at) || (color >= 1 && fallen.length > 0)
    const here = knownOf(run, run.at)
    shown = {
      ...here,
      run,
      at: run.at,
      grid,
      frame: null,
      alight: null,
      hasNewLight: false,
      isPainted: false,
      toShow: [],
      fallen: fallen.length,
      share: 0,
      isClear,
      isLost: false,
      entrance: "none",
      cracks: null,
      toWindow: null,
      level: isClear ? 1 : FIGHT_LEVEL,
      wonLevel: 1,
      part: 0,
    }
    burst.stop()
    wave.begin(isClear)
    bossLight.forget()
    empty.clear()
    scene.showRoom(here.size, scatter(run.at, seed + 3) < 0.5)
    const mood: Mood = moods[here.plan.mood]
    standOnPaper(!!here.plan.isPaper)
    drawGround(ground, here.plan.grid, mood, !!here.plan.isPaper)
    ground.visible = true
    hangings.view.visible = false
    weather.show(moods[here.plan.outside ?? here.plan.mood].weather)
    outside = null
    shown.toShow = lookAhead(run, here, seen)
    show(run, shown)
    // It was ready when the hero came: then there is nothing to fade in.
    if (shown.frame) shown.part = 1
    standIn(shown)
  }

  /** Hides the holes that pieces of the far wall leave until they come. */
  const standIn = ({ toShow, size, plan }: Shown) => {
    // Out of doors there is no wall, and the sky is there already.
    if (isOpenAir(plan.home)) return
    for (const job of toShow) {
      if (job.layer !== "wall") continue
      const area = tilesOf(job.layer, size)[job.tile]
      scene.addCurtain(nameOf(job), area, moods[plan.mood].deep[0])
    }
  }

  /** Shows the glass as soon as it is painted. */
  const show = (run: Run, now: Shown) => {
    showOutside(now)
    const frame = frames.get(now.key)
    if (!frame) return
    if (!now.frame) {
      const { fallen, startColor } = run.rooms[run.at]
      const alight = createAlight(frame, startColor)
      now.frame = frame
      now.alight = alight
      // Paper is as bright as it gets: more of it would glare.
      now.wonLevel = now.plan.isPaper ? 1 : wonLevelOf(frame)
      if (now.isClear) now.level = now.wonLevel
      // What came alight before the hero was here is so at once.
      if (now.isClear) alight.settle(0, 0, Infinity)
      else {
        for (const { x, y } of fallen.slice(0, now.fallen)) {
          alight.settle(x, y, SPREAD_REACH)
        }
      }
      scene.showAlight(alight, frame.airColumns)
      hangings.show(frame)
      hangings.view.visible = true
    }
    showTiles(now)
  }

  /**
   * Its window flares up behind the boss as it lands. In the fight only the
   * crack glimmers: the boss has to be the brightest thing in the room.
   */
  const greetBoss = (run: Run, now: Shown, alight: Alight, window: Place) => {
    const boss = run.rooms[run.at].foes[0]
    if (now.entrance === "none") {
      now.entrance = "crack"
      for (const { x, y } of (boss && lordLookOf(boss.kind)?.glimmers) ?? []) {
        alight.spread(window.x + x, window.y + y, CRACK_REACH, CRACK_LIGHT)
      }
    }
    const cracks = Math.max(
      0,
      ...run.rooms[run.at].foes.map((foe) => foe.cracks),
    )
    // It flares up again whenever the boss turns to another way of fighting.
    now.cracks ??= cracks
    const isQuarrel = run.events.some(({ type }) => type === "quarrel")
    if (cracks > now.cracks || isQuarrel) {
      alight.flare(window.x, window.y, WINDOW_REACH, TURN_STEPS)
      burst.start(0.4, -1, TURN_STEPS)
    }
    now.cracks = Math.max(now.cracks, cracks)
    if (now.entrance === "down" || !boss) return
    if (!hasEntered(boss, run)) return
    now.entrance = "down"
    // If it has begun to fight already, the window stays dark.
    if (boss.attack && !isEntering(boss)) return
    alight.flare(window.x, window.y, WINDOW_REACH, GREETING_STEPS)
    burst.start(0.5, 1, GREETING_STEPS)
  }

  /** Whoever falls in the dark gives a part of the window back. */
  const lightShare = (
    run: Run,
    now: Shown,
    alight: Alight,
    { x, y }: Place,
  ) => {
    if (!isDim(run)) return
    const isLord = run.at === run.castle.boss || run.at === run.castle.lodger
    const share = Math.max(isLord ? bossLight.part() : 0, shareOf(run))
    if (share <= now.share) return
    now.share = share
    alight.spread(x, y, WINDOW_REACH, SHARE_LIGHT, (aside, down) =>
      isInShare(aside, down, share),
    )
  }

  const spread = (run: Run, now: Shown, alight: Alight, window: Place) => {
    const { fallen, color, lostFoes } = run.rooms[run.at]
    for (const { x, y } of fallen.slice(now.fallen)) {
      alight.spread(x, y, SPREAD_REACH)
    }
    now.fallen = fallen.length
    lightShare(run, now, alight, window)
    // The first is swept out, for which there has to be some light.
    if (run.ending === "fallen" && !now.isLost && !isSwept(run)) {
      now.isLost = true
      const { x, y } = run.hero
      alight.quench(x, y, NIGHTFALL.steps)
    }
    if (run.at === run.castle.boss || run.at === run.castle.lodger) {
      greetBoss(run, now, alight, window)
      if (bossLight.step(run, alight, window)) {
        burst.start(THIRD.size, 1, THIRD.steps)
      }
    }
    if (now.isClear || color < 1) return
    now.isClear = true
    dusk = fight * holdsBack() * (now.plan.isPaper ? PAPER_HELD : 1)
    const { x, y } = fallen.at(-1) ?? run.hero
    alight.spread(x, y, Infinity)
    if (lostFoes === 0) {
      wave.start(x, y, 0)
      return
    }
    // Lights fly there from the last foe: it is lit as they arrive.
    wave.hold()
    now.toWindow = WINDOW_AFTER + (run.ending === "won" ? BOSS_STANDS : 0)
  }

  /** Light bursts in through the window. */
  const light = (run: Run, now: Shown, alight: Alight, window: Place) => {
    if (now.toWindow === null) return
    now.toWindow -= 1
    if (now.toWindow > 0) return
    now.toWindow = null
    const { lostFoes } = run.rooms[run.at]
    alight.spread(window.x, window.y, Infinity)
    const size = Math.min(1, 0.5 + lostFoes * 0.1)
    const isWon = run.ending === "won"
    wave.start(window.x, window.y, size)
    burst.start(
      size,
      scatter(run.at, seed) < 0.5 ? -1 : 1,
      isWon ? WON_STEPS : BURST_STEPS,
    )
  }

  /** For how many pixels to work out the light. */
  const fitScreen = ({ resolution }: Renderer) => {
    const corner = back.toGlobal({ x: 0, y: 0 })
    const scale =
      (back.toGlobal({ x: STAGE_WIDTH, y: 0 }).x - corner.x) / STAGE_WIDTH
    const fitting = Math.min(resolution, MOST_WIDTH / (STAGE_WIDTH * scale))
    scene.setQuality(quality.quality(), quality.hasWonLight())
    enlarge.resolution = fitting
    const isEnlarged = fitting < resolution
    if (isEnlarged !== !!back.filters?.length) {
      back.filters = isEnlarged ? [enlarge] : []
    }
  }

  back.onRender = (renderer: Renderer) => {
    if (!back.visible) return
    fitScreen(renderer)
  }

  addEventListener("keydown", ({ code, repeat }) => {
    if (code !== "KeyG" || repeat) return
    quality.chooseNext()
    note.text = `Light: ${quality.choice()}`
    noteSteps = NOTE_STEPS
  })

  return {
    back,
    middle,
    front,
    fall,
    castle: new Container({ children: [castle.view, edge] }),
    note,
    prepare,
    windowLight() {
      if (!shown?.frame) return null
      const { x, y } = shown.frame.window
      return { x, y, reach: WINDOW_REACH, share: shown.share }
    },
    isReady(run) {
      // It may be another run than the one that was foreseen.
      const isForeseen = foreseen?.run === run && foreseen.at === run.at
      const { view } = isForeseen && foreseen ? foreseen : prepare(run)
      return isPainted(knownOf(run, run.at), view)
    },
    restore() {
      store.want([], scene.dropTile)
      if (foreseen) prepare(foreseen.run)
      lookSteps = LOOK_STEPS
    },
    load(renderer, isAwaited) {
      painters.goOn()
      if (!shown) scene.tellNext(renderer)
      if (foreseen) collect(foreseen.run)
      const urgent = foreseen
        ? tilesAround(knownOf(foreseen.run, foreseen.run.at), foreseen.view, 0)
        : (shown?.toShow ?? [])
      const names = urgent.map(nameOf)
      // One map in a frame is little enough not to be felt.
      const isSending = hasJustSent() || store.upload(renderer, names)
      for (let i = 1; i < AWAITED_MAPS && isAwaited; i += 1) {
        if (!store.upload(renderer, names)) break
      }
      return isSending
    },
    held: () => fight * holdsBack(),
    window: () => shown?.frame?.window ?? null,
    answer({ x, y, reach, steps, light: most, sway }) {
      if (!shown) return
      const { width, height } = shown.size
      const all = Math.hypot(width, height)
      shown.alight?.ripple(x, y, Math.min(reach, all), steps, most)
      hangings.sway(sway)
    },
    ending(run, alpha) {
      const { x, y, scale } = seen
      const near = {
        scale,
        x: STAGE_WIDTH / 2 - x * scale,
        y: STAGE_HEIGHT / 2 - y * scale,
      }
      castle.view.scale.set(scale)
      castle.view.position.set(near.x, near.y)
      const from = castle.camera(run, alpha, near)
      // From afar nothing is seen around the last room but the other rooms.
      const isFar = from.scale < 1
      if (isFar && shown) {
        const { width, height } = shown.size
        const [x0, y0] = [near.x, near.y]
        edge
          .clear()
          .rect(x0, y0, width * scale, height * scale)
          .fill("#fff")
      }
      edge.visible = isFar
      back.mask = isFar ? edge : null
      const nearness = castle.nearness(from.scale)
      for (const one of [back, middle, front, fall]) {
        one.alpha = nearness
        one.visible = nearness > 0
      }
      return from
    },
    draw(run, alpha, pixels) {
      const now = camera.at(alpha)
      // On whole pixels of the screen, or the glass would shimmer as it goes by.
      const whole = (value: number, half: number) => {
        const fine = now.scale * pixels
        return (Math.round(value * fine - half) + half) / fine
      }
      seen = {
        ...now,
        x: whole(now.x, ((STAGE_WIDTH / 2) * pixels) % 1),
        y: whole(now.y, ((STAGE_HEIGHT / 2) * pixels) % 1),
      }
      if (shown?.hasNewLight && shown.alight && shown.frame) {
        shown.hasNewLight = false
        scene.showAlight(shown.alight, shown.frame.airColumns)
      }
      const held = fight * holdsBack()
      const dim = held * (shown?.plan.isPaper ? PAPER_HELD : 1)
      // Where the light of a won room has not been yet, it is as dark as it was.
      scene.hold(dim, wave.at(), wave.keepsDusk() ? dusk : null)
      const settled = wave.isOver() ? 1 - fight : 0
      scene.setArea(areaOf(shown), settled, wave.keepsDusk())
      hush.draw(run)
      hangings.view.tint = heldTint(held)
      // Out of doors the clouds are all over the screen, and not in a window.
      const isOpen = isOpenAir(shown?.plan.home)
      weather.view.tint = isOpen ? heldTint(held) : "#ffffff"
      // At the end the whole room is seen from afar, and a blow shakes it.
      scene.look(seen, run.ending ? Infinity : SHAKEN)
      const light = shown?.isClear ? 1 : 0.55
      weather.draw(seen, light * castleLight(run))
      return seen
    },
    step(run, furniture = []) {
      time += 1
      noteSteps = Math.max(0, noteSteps - 1)
      note.visible = noteSteps > 0
      camera.step(run)
      const { grid } = run.rooms[run.at]
      if (shown?.run !== run || shown.at !== run.at || shown.grid !== grid) {
        seen = camera.at(1)
        enter(run)
        fight = isFought(run) ? 1 : 0
      }
      if (!shown) return
      fight += ((isFought(run) ? 1 : 0) - fight) * CALM_SPEED
      castle.step(run, small)
      collect(run)
      lookSteps += 1
      if (lookSteps >= LOOK_STEPS) {
        lookSteps = 0
        shown.toShow = lookAhead(run, shown, seen, shown.toShow)
        standIn(shown)
      }
      show(run, shown)
      scene.step()
      dread = dreadOf(run)
      lights.step(run)
      arrival.step(run)
      if (run.freeze === 0) weather.step()
      ground.visible = shown.toShow.some(({ layer }) => layer === "ground")
      if (!shown.isPainted && isPainted(shown, seen)) {
        shown.isPainted = true
        performance.mark("room painted")
      }
      const { alight, frame } = shown
      if (!alight || !frame) return
      spread(run, shown, alight, frame.window)
      light(run, shown, alight, frame.window)
      burst.step()
      wave.step()
      alight.turn(burst.aside())
      if (alight.step()) shown.hasNewLight = true
      if (shown.isClear) {
        shown.level = Math.min(shown.wonLevel, shown.level + LEVEL_SPEED)
      }
      shown.part = Math.min(1, shown.part + 1 / APPEAR_STEPS)
      const here = run.rooms[run.at]
      const isCalm = isRoomWon(here)
      const { coming = [], gates = [] } = here.siege ?? {}
      calm += ((isCalm ? 1 : FIGHT_CALM) - calm) * CALM_SPEED
      // In a still room all of the light breathes.
      const breath = 1 + Math.sin(time / 95) * 0.07 * calm
      const won = Math.min(1, (shown.level - FIGHT_LEVEL) / (1 - FIGHT_LEVEL))
      const { mood, outside: beyond = mood } = shown.plan
      const far = moods[beyond].outsideLight ?? OUTSIDE
      scene.setMood(
        time / 60,
        shown.level * breath * wave.dip() * (0.45 + 0.55 * dread),
        shown.part,
        burst.gain() * breath * dread,
        (far.fight + (far.won - far.fight) * won) * castleLight(run),
      )
      scene.setSun(frame.sun.x + burst.aside(), frame.sun.y)
      hangings.view.alpha = Math.min(shown.part, arrival.part())
      hangings.step(run, castleLight(run) * dread)
      const { x, y } = arrival.door()
      scene.setDoor(x, y, Math.min(arrival.reach(), 1e5), calm * DUST)
      const lamps = hangings.lights()
      scene.setLights(
        lights.all(run, lamps, frame.lanterns, time, furniture, dread),
      )
      const shut = gates.map(({ left, right, top, bottom }) => ({
        x: (left + right) / 2,
        y: bottom,
        width: right - left,
        height: bottom - top,
      }))
      const bodies = [run.hero, ...here.foes, ...coming, ...shut, ...run.shots]
      scene.setBodies(bodies)
    },
  }
}
