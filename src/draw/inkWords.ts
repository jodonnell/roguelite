import { type Container, Graphics } from "pixi.js"
import type { Box, Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import {
  CROSS_REACH,
  FLIGHT_STEPS,
  ruledBox,
  SHOCK_REACH,
} from "@/src/sim/foes/stenotaphAttacks"
import { stepsToStrike } from "@/src/sim/foes/stenotaph"
import { type Book, heardIn } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { clamp01, mix } from "./between"

/** What is written, and still only written. */
const INK = "#7f8cff"
const DEEP = "#1a1050"
/** What is about to be done. */
const DANGER = "#ff3a1e"
const HOT = "#ffb04a"
const PALE = "#eaf0ff"
/** So long before it is done, a word begins to redden. */
const REDDENS = 34
/** So long after it was struck, the ink is still on its way to his pen. */
const FLIES = 16
/** A step of its own later, it is over. */
const RINGS = 9

/** Farther from there than this, or than this part of its width, a blow is written anew. */
const NEAR = 60
const NEAR_PART = 0.7

/** One blow, which hurts in more than one step. */
export type Word = {
  /** Steps until it begins, and until it ends. */
  from: number
  to: number
  box: Box
  way: Direction
}

type Point = Readonly<{ x: number; y: number }>

const join = (a: Box, b: Box): Box => ({
  left: Math.min(a.left, b.left),
  right: Math.max(a.right, b.right),
  top: Math.min(a.top, b.top),
  bottom: Math.max(a.bottom, b.bottom),
})

const between = (a: Box): { x: number; y: number } => ({
  x: (a.left + a.right) / 2,
  y: (a.top + a.bottom) / 2,
})

/** All blows that are still to be heard, each as one. */
const wordsIn = (book: Book): Word[] => {
  const words: Word[] = []
  const add = (boxes: readonly Box[], at: number, way: Direction) => {
    if (boxes.length === 0) return
    const box = boxes.reduce(join)
    const last = words.at(-1)
    // What is thrown is written once for each piece of its way.
    const near = Math.max(NEAR, (box.right - box.left) * NEAR_PART)
    const isNear = last && Math.abs(between(last.box).x - between(box).x) < near
    if (last && last.to === at - 1 && isNear) {
      last.to = at
      last.box = join(last.box, box)
    } else words.push({ from: at, to: at, box, way })
  }
  for (let at = 1; at <= book.after; at += 1) {
    const line = heardIn(book, at)
    if (line) add(line.blows, at, line.hero.facing)
  }
  return words
}

/** A stroke of a broad pen, bent into the box that it hurts in. */
export const stroke = (
  g: Graphics,
  { left, right, top, bottom }: Box,
  way: Direction,
  thick: number,
  paint: { color: string; alpha: number },
) => {
  const [near, far] = way > 0 ? [left, right] : [right, left]
  const middle = (top + bottom) / 2
  const wide = (far - near) * thick
  g.moveTo(near, top)
    .quadraticCurveTo(far + (far - near) * 0.62, middle, near, bottom)
    .quadraticCurveTo(far + (far - near) * 0.62 - wide * 2, middle, near, top)
    .fill(paint)
}

/** A blow flies to his pen, as he takes it down. */
const takeWord = (g: Graphics, { box }: Word, since: number, pen: Point) => {
  const { x, y } = between(box)
  const at = (part: number) => {
    const gone = clamp01(part) ** 1.5
    const lift = Math.sin(gone * Math.PI) * 70
    return [mix(x, pen.x, gone), mix(y, pen.y, gone) - lift] as const
  }
  const part = since / FLIES
  const alpha = 0.9 * clamp01((1 - part) * 4)
  for (const [width, color] of [
    [13, DEEP],
    [7, INK],
  ] as const) {
    g.moveTo(...at(part - 0.3))
    for (const back of [0.2, 0.1, 0]) g.lineTo(...at(part - back))
    g.stroke({ color, width, alpha, cap: "round", join: "round" })
  }
  g.circle(...at(part), 8).fill({ color: PALE, alpha })
}

/** Just before it is done once more, it shines up where that is going to be. */
const writeWord = (g: Graphics, { from, box, way }: Word, time: number) => {
  const red = clamp01(1 - from / REDDENS)
  if (red === 0) return
  const isNow = from <= 1
  const pulse = 0.85 + 0.15 * Math.sin(time * 0.5)
  const grown = 0.1 + 0.1 * red
  stroke(g, box, way, grown + 0.16, {
    color: DANGER,
    alpha: 0.55 * red * pulse,
  })
  stroke(g, box, way, grown + 0.07, { color: DEEP, alpha: 0.8 * red })
  const color = isNow ? PALE : red > 0.35 ? DANGER : INK
  stroke(g, box, way, grown, { color, alpha: red })
}

const slash = (
  g: Graphics,
  [x1, y1, x2, y2]: readonly [number, number, number, number],
  width: number,
  paint: { color: string; alpha?: number },
) => {
  // Thick in its middle, as the pen is pressed down there.
  const long = Math.hypot(x2 - x1, y2 - y1)
  const [ox, oy] = [
    (-(y2 - y1) / long) * (width / 2),
    ((x2 - x1) / long) * (width / 2),
  ]
  const at = (part: number, side: number, much: number) => [
    mix(x1, x2, part) + ox * side * much,
    mix(y1, y2, part) + oy * side * much,
  ]
  g.poly([
    ...at(0, 1, 0.25),
    ...at(0.2, 1, 0.85),
    ...at(0.5, 1, 1),
    ...at(0.8, 1, 0.8),
    ...at(1, 1, 0.15),
    ...at(1, -1, 0.15),
    ...at(0.8, -1, 0.8),
    ...at(0.5, -1, 1),
    ...at(0.2, -1, 0.85),
    ...at(0, -1, 0.25),
  ]).fill(paint)
}

/** So long he only notices, and writes nothing. */
const NOTICES = 7
/** So many steps before he strikes, what he has written begins to swell. */
const SWELLS = 38

/** How full of ink it is, from 0 to 1. */
const fullOf = (foe: Foe, alpha: number) =>
  clamp01(1 - (stepsToStrike(foe) - alpha) / SWELLS) ** 1.6

/** Both strokes of the cross, the second after the first. */
const paintCross = (g: Graphics, foe: Foe, alpha: number) => {
  const { aimX, aimY, mood, moodSteps } = foe
  const r = CROSS_REACH - 12
  const lines = [
    [aimX - r, aimY - r, aimX + r, aimY + r],
    [aimX + r, aimY - r, aimX - r, aimY + r],
  ] as const
  const now = moodSteps + alpha
  if (mood === "windup") {
    const part = clamp01((now - NOTICES) / 22)
    // It is a thin line, and then it fills with ink, until it can't hold any more.
    const full = fullOf(foe, alpha)
    lines.forEach(([x1, y1, x2, y2], i) => {
      const drawn = clamp01(part * 2 - i)
      if (drawn === 0) return
      const to = [mix(x1, x2, drawn), mix(y1, y2, drawn)] as const
      slash(g, [x1, y1, ...to], 16 + 24 * full, { color: DEEP, alpha: 0.75 })
      slash(g, [x1, y1, ...to], 8 + 18 * full, { color: INK, alpha: 0.95 })
      slash(g, [x1, y1, ...to], 12 * full, { color: PALE, alpha: full })
    })
    return
  }
  const fades = 1 - clamp01((now - 9) / 5)
  for (const [width, color, much] of [
    [78, DANGER, 0.5],
    [60, HOT, 0.95],
    [42, DEEP, 1],
    [12, INK, 0.8],
  ] as const) {
    for (const way of lines) {
      slash(g, way, width * mix(0.4, 1, fades), { color, alpha: much * fades })
    }
  }
}

const paintRule = (g: Graphics, foe: Foe, alpha: number) => {
  const { left, right, top, bottom } = ruledBox(foe)
  const middle = (top + bottom) / 2
  const now = foe.moodSteps + alpha
  if (foe.mood === "windup") {
    // It is drawn from him to both sides, and then only waits.
    const part = clamp01((now - NOTICES) / 20)
    if (part === 0) return
    const from = mix(foe.x, left, part)
    const to = mix(foe.x, right, part)
    const full = fullOf(foe, alpha)
    for (const [high, color, much] of [
      [13 + 17 * full, DEEP, 0.75],
      [6 + 14 * full, INK, 0.95],
      [9 * full, PALE, full],
    ] as const) {
      g.roundRect(from, middle - high / 2, to - from, high, high / 2).fill({
        color,
        alpha: much,
      })
    }
    return
  }
  const fades = 1 - clamp01((now - 8) / 5)
  for (const [high, color, much] of [
    [54, DANGER, 0.45],
    [40, HOT, 0.95],
    [24, DEEP, 1],
    [6, INK, 0.9],
  ] as const) {
    // One stroke of a broad pen: it swells, and thins out at both ends.
    const half = (high / 2) * mix(0.35, 1, fades)
    const upper: number[] = []
    const lower: number[] = []
    for (let i = 0; i <= 24; i += 1) {
      const x = mix(left, right, i / 24)
      const swells = 0.84 + 0.16 * Math.sin(i * 1.7 + high)
      const thick = half * swells * Math.min(1, 0.2 + i / 2, 0.2 + (24 - i) / 2)
      upper.push(x, middle - thick)
      lower.unshift(x, middle + thick)
    }
    g.poly([...upper, ...lower]).fill({ color, alpha: much * fades })
  }
}

/** His shadow, where he comes down: it is as wide as it shakes there. */
const paintLanding = (g: Graphics, x: number, y: number, part: number) => {
  const wide = SHOCK_REACH * mix(0.45, 1, part)
  g.ellipse(x, y - 3, wide, 16 * mix(0.6, 1, part)).fill({
    color: DEEP,
    alpha: 0.45 + 0.5 * part,
  })
}

/** What his attack is about to do, or does. */
const paintHis = (g: Graphics, foe: Foe, alpha: number) => {
  const { attack, mood, moodSteps, clerk } = foe
  if (mood !== "windup" && mood !== "strike") return
  if (attack === "cross") paintCross(g, foe, alpha)
  if (attack === "rule") paintRule(g, foe, alpha)
  if (attack !== "stamp" || mood !== "strike" || !clerk) return
  if (moodSteps > FLIGHT_STEPS) return
  paintLanding(g, clerk.toX, clerk.toY, moodSteps / FLIGHT_STEPS)
}

type Words = Readonly<{
  view: Container
  /** What is still to be heard, for whoever says it otherwise. */
  waiting: () => readonly Word[]
  step: (run: Run, book: Book | undefined) => void
  draw: (run: Run, book: Book | undefined, alpha: number) => void
}>

/** Every blow that he takes down, and then where it is done once more. */
export const createWords = (): Words => {
  const g = new Graphics()
  let words: Word[] = []
  let rung: { box: Box; way: Direction; steps: number } | null = null
  return {
    view: g,
    waiting: () => words,
    step(run, book) {
      words = book && !run.ending ? wordsIn(book) : []
      const read = book?.read
      if (read && read.blows.length > 0) {
        const box = read.blows.reduce(join)
        rung = { box, way: read.hero.facing, steps: RINGS }
      } else if (rung) {
        rung = rung.steps > 1 ? { ...rung, steps: rung.steps - 1 } : null
      }
    },
    draw(run, book, alpha) {
      g.clear()
      if (!book || run.ending) return
      const foe = run.rooms[run.at].foes.find(
        ({ kind }) => kind === "stenotaph",
      )
      if (!foe || foe.attack === "wake") return
      const own = book.read?.his?.foe
      if (own) paintHis(g, own, alpha)
      paintHis(g, foe, alpha)
      const pen = { x: foe.x + foe.facing * 46, y: foe.y - 120 }
      for (const word of words) {
        const since = book.after - word.from + alpha
        if (since < FLIES) takeWord(g, word, since, pen)
        else writeWord(g, word, run.step)
      }
      if (!rung) return
      const part = rung.steps / RINGS
      for (const [thick, color] of [
        [0.42, DANGER],
        [0.3, HOT],
        [0.16, PALE],
      ] as const) {
        stroke(g, rung.box, rung.way, thick * part, { color, alpha: part })
      }
    },
  }
}
