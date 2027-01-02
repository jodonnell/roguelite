import { Container, type Particle, type PointData } from "pixi.js"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import { chance, mix } from "../between"
import { quality } from "../glass/quality"
import { amongFew } from "./few"
import { createPieces } from "./pieces"
import { type BitName, type Piece, sparkSheet } from "./sheet"

/*
 * All that flies and flashes. What is large or bright lies behind the hero and
 * the foes, so that a blow lights them up and doesn't cover them. Only what is
 * small, or soon gone, flies before them.
 */

type Colors = readonly string[]

type Burst = Readonly<{
  count: number
  colors: Colors
  /** Which way most of them go, and how fast they fly apart. */
  vx?: number
  vy?: number
  speed?: number
  /** About how long they are. */
  size?: number
  gravity?: number
  /** They come from anywhere within this far from there. */
  spread?: number
  /** For about how many steps they last. */
  life?: number
  /** They have flown for so many steps already, to be seen while all stands still. */
  headStart?: number
  /** What is left of their speed after each step, if they are as light as down. */
  drag?: number
  /** What they are bits of: glass, if nothing is said. */
  bit?: BitName
  /** Only so many of them fly before the hero and the foes. */
  inFront?: number
}>

type Crack = Readonly<{
  /** The blow goes this way, and most panes point there. It is up if not told. */
  way?: number
  /** How far the longest one reaches. */
  reach: number
  colors: Colors
  count?: number
  life?: number
  isBehind?: boolean
}>

export type Sparks = Readonly<{
  /** What lies behind the hero and the foes, and what flies before them. */
  behind: Container
  front: Container
  burst: (at: PointData, how: Burst) => void
  /** Panes that stand out from where a blow lands, as cracks do in glass. */
  crack: (at: PointData, how: Crack) => void
  /** A ring of panes that opens, as far as `reach`. */
  ring: (at: PointData, reach: number, colors: Colors, life?: number) => void
  /** Light that is there at once, and fades. */
  glow: (at: PointData, reach: number, color: string, life?: number) => void
  /** Rays of light all around. */
  beams: (at: PointData, reach: number, colors: Colors, life?: number) => void
  /** Dust along the ground, to both sides or to one. */
  dust: (at: PointData, how: Omit<Burst, "colors">) => void
  /** A sliver that hangs where something fast has been. */
  streak: (at: PointData, way: number, long: number, color: string) => void
  glint: (at: PointData, size?: number, color?: string) => void
  /** A coin, or a bit of glass, that flies away, and glints as it gets there. */
  send: (at: PointData, to: PointData, color?: string) => void
  step: (grid: Grid) => void
  draw: (alpha: number) => void
  clear: () => void
}>

type Act = "fly" | "crack" | "ring" | "fade" | "puff" | "streak" | "send"

type Spark = {
  particle: Particle
  act: Act
  x: number
  y: number
  vx: number
  vy: number
  gravity: number
  turn: number
  spin: number
  /** It tumbles, and glares whenever it is flat to the eye. */
  tumble: number
  phase: number
  isGlaring: boolean
  drag: number
  /** Its two looks, if it is glass, and its color. */
  shape: number
  color: string
  wide: number
  high: number
  /** How far it goes, or where to. */
  far: number
  toX: number
  toY: number
  age: number
  life: number
  /** The ring or the star that it is a pane of. */
  whole?: Whole
}

/** A ring or a star. It has to go once two newer ones are there. */
type Whole = { left: number; isOver: boolean }

const GRAVITY = 0.62
/** Before this many, the oldest have to go. */
const MOST = 320
/**
 * Of more splinters than this in the air, those that have flown for a while are over
 * twice as soon. Those of the newest blow are as bright and as many as ever.
 */
const CROWDED = 60
const FRESH = 10
/** Light never adds up to more than this, however many blows land at once. */
const MOST_LIGHT = 1
const DUST = ["#c9c4ea", "#a49cd0", "#ded6e6"]
const COIN = "#ffd24a"
const FULL = Math.PI * 2

const easeOut = (part: number) => 1 - (1 - part) ** 3
const pick = (colors: Colors, i: number) => colors[i % colors.length]

/** A glow that reaches less far is too small to flash. */
const LARGE = 140

/** How bright flashes are: from 0, none at all, to 1. */
type Light = Readonly<{ small: () => number; large: () => number }>

export const createSparks = (font: string, light: Light): Sparks => {
  const sheet = sparkSheet(font)
  const under = createPieces(sheet.pane)
  const shine = createPieces(sheet.glow)
  const over = createPieces(sheet.pane)
  shine.view.blendMode = "add"
  type Layer = typeof under
  const layers = [under, shine, over]
  let sparks: Spark[] = []
  /** How much light there is behind the fight now. */
  let shining = 0

  const add = (
    layer: Layer,
    act: Act,
    piece: Piece,
    { x, y }: PointData,
    rest: Partial<Spark> & Pick<Spark, "color" | "life">,
  ) => {
    const particle = layer.add(piece, rest.color)
    // It isn't seen until it is drawn in its place.
    particle.alpha = 0
    sparks.push({
      particle,
      act,
      x,
      y,
      vx: 0,
      vy: 0,
      gravity: 0,
      turn: 0,
      spin: 0,
      tumble: 0,
      phase: 0,
      isGlaring: false,
      drag: 1,
      shape: -1,
      wide: 1,
      high: 1,
      far: 0,
      toX: 0,
      toY: 0,
      age: 0,
      ...rest,
    })
  }

  /** Something loud of so many panes. */
  const wholeOf = (count: number): Whole => {
    const whole = { left: count, isOver: false }
    amongFew({
      isOver: () => whole.left <= 0,
      end() {
        whole.isOver = true
      },
    })
    return whole
  }

  const glint = (at: PointData, size = 1, color = "#ffffff") =>
    add(over, "fade", sheet.glint, at, {
      color,
      life: 9,
      wide: size,
      high: size,
      spin: 0.05,
      turn: chance(-0.3, 0.3),
    })

  const draw = (spark: Spark, alpha: number) => {
    const { particle, act, life, wide, high, far } = spark
    const age = Math.min(life, spark.age + alpha)
    const part = age / life
    const { x, y, vx, vy, spin } = spark
    let turn = spark.turn + spin * alpha
    let atX = x + vx * alpha
    let atY = y + vy * alpha
    let across = wide
    let down = high
    let seen = 1
    switch (act) {
      case "fly": {
        const flat = Math.abs(Math.cos(spark.phase + spark.tumble * age))
        const left = Math.min(1, (1 - part) * 2.6)
        const isGlaring = spark.shape >= 0 && flat > 0.95
        if (isGlaring !== spark.isGlaring) {
          spark.isGlaring = isGlaring
          const looks = isGlaring ? sheet.glares : sheet.splinters
          particle.texture = looks[spark.shape].texture
          particle.tint = isGlaring ? "#ffffff" : spark.color
        }
        across = wide * left
        down = high * left * (0.35 + 0.65 * flat)
        break
      }
      case "crack": {
        // It shoots out at once, and is drawn thin from its root.
        const out = far * easeOut(part)
        atX = x + Math.cos(turn) * out
        atY = y + Math.sin(turn) * out
        // Longest and sharpest in its first moments, so that a blow snaps.
        const snap = 1 - Math.min(1, age / 3)
        across = wide * (1 + snap * 0.35) * (1 - part * 0.35)
        down = high * (1 + snap * 0.2) * (1 - part) ** 0.75
        break
      }
      case "ring": {
        const out = far * easeOut(part)
        atX = x + Math.cos(turn) * out
        atY = y + Math.sin(turn) * out
        turn += Math.PI / 2
        across = wide * (0.3 + 0.7 * easeOut(part)) * (1 - part * 0.4)
        down = high * (1 - part) ** 0.8
        // It tells how far something reached, and is no louder than what it reached.
        seen = 0.8 - 0.5 * part
        break
      }
      case "fade": {
        const left = (1 - part) ** 1.5
        seen = left
        across = wide * (0.8 + 0.2 * left)
        down = high * (0.8 + 0.2 * left)
        break
      }
      case "puff": {
        const size = Math.sin(Math.PI * Math.min(1, 0.25 + part * 0.75))
        across = wide * size
        down = high * size
        seen = 0.7 * (1 - part * 0.5)
        break
      }
      case "streak":
        across = wide * (1 - part * 0.5)
        down = high * (1 - part)
        break
      case "send": {
        // Up and out first, and then home, faster and faster.
        const on = part ** 2.2
        const lift = Math.sin(part * Math.PI) * 90
        atX = mix(x + vx * age * (1 - on), spark.toX, on)
        atY = mix(y - lift, spark.toY, on)
        across = wide * (0.25 + 0.75 * Math.abs(Math.cos(age * 0.45)))
        break
      }
    }
    particle.x = atX
    particle.y = atY
    particle.rotation = turn
    particle.scaleX = across
    particle.scaleY = down
    particle.alpha = spark.whole?.isOver ? 0 : seen
  }

  const move = (spark: Spark, grid: Grid, isCrowded: boolean) => {
    const isOld = spark.act === "fly" && spark.age >= FRESH
    spark.age += isCrowded && isOld ? 2 : 1
    spark.turn += spark.spin
    if (spark.act === "fly") {
      spark.vx *= 0.97 * spark.drag
      spark.vy = spark.vy * 0.985 * spark.drag + spark.gravity
      if (spark.vy > 0 && isStoneAt(grid, spark.x, spark.y + spark.vy)) {
        spark.vy *= -0.38
        spark.vx *= 0.6
        spark.spin *= -0.5
        spark.tumble *= 0.6
      }
    } else if (spark.act === "puff" || spark.act === "streak") {
      spark.vx *= 0.9
      spark.vy = spark.vy * 0.9 + spark.gravity
    }
    if (spark.act === "send") {
      if (spark.age === spark.life) {
        glint({ x: spark.toX, y: spark.toY }, 0.8, "#fff2b8")
      }
      return
    }
    spark.x += spark.vx
    spark.y += spark.vy
  }

  const remove = (isGone: (spark: Spark) => boolean) => {
    const gone = new Set<Particle>()
    const kept: Spark[] = []
    for (const spark of sparks) {
      if (isGone(spark)) {
        gone.add(spark.particle)
        if (spark.whole) spark.whole.left -= 1
      } else kept.push(spark)
    }
    if (gone.size === 0) return
    sparks = kept
    for (const layer of layers) layer.drop((particle) => gone.has(particle))
  }

  return {
    behind: new Container({ children: [shine.view, under.view] }),
    front: new Container({ children: [over.view] }),
    burst(
      { x, y },
      {
        count,
        colors,
        vx = 0,
        vy = 0,
        speed = 9,
        size = 26,
        gravity = GRAVITY,
        life = 32,
        spread = 0,
        headStart = 0,
        drag = 1,
        bit = "splinter",
        inFront = count,
      },
    ) {
      for (let i = 0; i < count * quality.sparks(); i += 1) {
        const way = Math.random() * FULL
        const fast = chance(0.2, 1) * speed
        const across = vx * chance(0.3, 1.3) + Math.cos(way) * fast
        const down = vy * chance(0.3, 1.3) + Math.sin(way) * fast
        const isGlass = bit === "splinter"
        const isHot = bit === "spark"
        const shape = isGlass
          ? Math.floor(Math.random() * sheet.splinters.length)
          : -1
        const piece = isGlass ? sheet.splinters[shape] : sheet.bits[bit]
        // A few large ones among many small ones look like broken glass.
        const big = (size / 40) * (0.6 + 0.8 * Math.random() ** 2)
        const at = {
          x: x + chance(-spread, spread) + across * headStart,
          y: y + chance(-spread, spread) + down * headStart,
        }
        const layer = i < inFront ? over : under
        add(layer, "fly", piece, at, {
          color: pick(colors, i),
          life: Math.round(chance(0.6, 1.3) * life),
          vx: across,
          vy: down,
          gravity,
          drag,
          // A spark flies with its tip ahead, and doesn't turn over.
          turn: isHot ? Math.atan2(down, across) : way,
          spin: isHot ? 0 : chance(-0.3, 0.3) * drag ** 4,
          tumble: isHot ? 0 : chance(0.14, 0.36) * drag ** 4,
          phase: isHot ? 0 : chance(0.6, 2.5),
          shape,
          wide: big,
          high: big,
        })
      }
    },
    crack(
      at,
      { way = -Math.PI / 2, reach, colors, count = 9, life = 11, isBehind },
    ) {
      // One that is there already makes way, or quick blows become a heap.
      remove(
        ({ act, x, y }) =>
          act === "crack" && Math.hypot(x - at.x, y - at.y) < reach * 0.45,
      )
      const whole = wholeOf(count)
      for (let i = 0; i < count; i += 1) {
        const turn = way + ((i + chance(-0.3, 0.3)) / count) * FULL
        const isAhead = Math.cos(turn - way)
        // Long ones and short ones by turns, and the longest where it goes.
        const long =
          reach * (0.62 + 0.38 * isAhead) * (i % 2 ? 0.62 : 1) * chance(0.85, 1)
        const wide = long / 62
        add(isBehind ? under : over, "crack", sheet.petal, at, {
          color: pick(colors, i),
          life,
          whole,
          age: 1,
          turn,
          far: long * 0.42,
          wide,
          high: Math.min(1.1, 0.35 + wide * 0.45),
        })
      }
    },
    ring(at, reach, colors, life = 17) {
      const count = Math.max(8, Math.round((reach * FULL) / 74))
      const from = Math.random() * FULL
      const wide = ((reach * FULL) / count / 54) * 0.95
      const whole = wholeOf(count)
      for (let i = 0; i < count; i += 1) {
        add(under, "ring", sheet.pane, at, {
          color: pick(colors, i),
          life,
          whole,
          age: 2,
          turn: from + (i / count) * FULL,
          far: reach,
          wide,
          // Slim, as a broad ring on the ground says that something lands there.
          high: 0.5 + reach / 480,
        })
      }
    },
    glow(at, reach, color, life = 14) {
      const wanted = reach < LARGE ? light.small() : light.large()
      const bright = Math.min(wanted, MOST_LIGHT - shining)
      if (bright <= 0.05) return
      shining += bright * 0.4
      // A little of its color, as light on a dark wall soon turns white.
      const big = (reach / 64) * (0.5 + 0.5 * bright)
      add(shine, "fade", sheet.glow, at, {
        color,
        life,
        wide: big,
        high: big,
      })
    },
    beams(at, reach, colors, life = 26) {
      if (light.small() < 0.5) return
      const count = 12
      const from = Math.random() * FULL
      for (let i = 0; i < count; i += 1) {
        const wide = (reach / 100) * chance(0.7, 1.1)
        add(shine, "fade", sheet.beam, at, {
          color: pick(colors, i),
          life,
          turn: from + ((i + chance(0, 0.5)) / count) * FULL,
          spin: 0.004,
          wide,
          high: (reach / 100) * chance(0.6, 1.3),
        })
      }
    },
    dust(
      { x, y },
      { count, vx = 0, vy = -0.6, speed = 4, size = 24, life = 26 },
    ) {
      for (let i = 0; i < count * quality.sparks(); i += 1) {
        const side = vx === 0 ? (i % 2 ? 1 : -1) : Math.sign(vx)
        const fast = Math.abs(vx) + chance(0.25, 1) * speed
        const big = (size / 18) * chance(0.5, 1)
        const at = { x: x + side * chance(6, 38), y: y - chance(3, 11) }
        add(under, "puff", sheet.crumb, at, {
          color: pick(DUST, i),
          life: Math.round(chance(0.6, 1.2) * life),
          vx: side * fast,
          vy: vy * chance(0.2, 1.6),
          gravity: -0.03,
          turn: Math.random() * FULL,
          spin: side * chance(0.02, 0.12),
          wide: big,
          high: big,
        })
      }
    },
    streak(at, way, long, color) {
      add(under, "streak", sheet.sliver, at, {
        color,
        life: 13,
        turn: way,
        wide: long / 68,
        high: chance(0.9, 1.7),
      })
    },
    glint,
    send(at, { x, y }, color = COIN) {
      add(under, "send", sheet.coin, at, {
        color,
        life: Math.round(chance(26, 34)),
        vx: chance(-3, 3),
        toX: x,
        toY: y,
      })
    },
    step(grid) {
      shining = Math.max(0, shining - 0.05)
      // Those that glints come from may go in this step, so all move first.
      const isCrowded = sparks.length > CROWDED
      for (const spark of sparks.slice()) move(spark, grid, isCrowded)
      const tooMany = sparks.length - MOST
      let i = 0
      remove(({ age, life, whole }) => {
        i += 1
        return age >= life || i <= tooMany || !!whole?.isOver
      })
    },
    draw(alpha) {
      for (const spark of sparks) draw(spark, alpha)
    },
    clear() {
      shining = 0
      remove(() => true)
    },
  }
}
