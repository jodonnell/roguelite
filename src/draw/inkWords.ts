import { type Container, Graphics } from "pixi.js"
import type { Box, Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import {
  CROSS_REACH,
  FLIGHT_STEPS,
  landingAt,
  ruledBox,
  SHOCK_REACH,
} from "@/src/sim/foes/stenotaphAttacks"
import { type Book, ECHO_STEPS, foldOf, heardIn } from "@/src/sim/record"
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
/** So long after it was struck, the ink is still on its way to where it is written. */
const FLIES = 14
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
  isHis: boolean
}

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
const wordsIn = (book: Book, fold: number): Word[] => {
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
    } else words.push({ from: at, to: at, box, way, isHis: false })
  }
  for (let at = 1; at <= ECHO_STEPS; at += 1) {
    const line = heardIn(book, at, fold)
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

const writeWord = (
  g: Graphics,
  { from, box, way }: Word,
  book: Book,
  fold: number,
  time: number,
) => {
  const since = ECHO_STEPS - from
  const red = clamp01(1 - from / REDDENS)
  const isNow = from <= 1
  const dries = clamp01(since / FLIES)
  if (book.isMirrored && since < FLIES * 2) {
    // The ink goes over to the other side.
    const { x, y } = between(box)
    const part = clamp01(since / FLIES)
    const start = 2 * fold - x
    const at = mix(start, x, part)
    const back = mix(start, x, clamp01(part - 0.35))
    const alpha = 0.8 * (1 - clamp01((since - FLIES) / FLIES))
    g.moveTo(back, y)
      .lineTo(at, y)
      .stroke({ color: INK, width: 7, alpha, cap: "round" })
    g.circle(at, y, 9 * (1 - part * 0.5)).fill({ color: PALE, alpha })
  }
  const pulse = 0.85 + 0.15 * Math.sin(time * 0.5)
  const grown = 0.1 + 0.1 * red
  if (red > 0) {
    stroke(g, box, way, grown + 0.16, {
      color: DANGER,
      alpha: 0.55 * red * pulse,
    })
  }
  stroke(g, box, way, grown + 0.07, {
    color: DEEP,
    alpha: mix(0.4, 0.8, red) * dries,
  })
  const color = isNow ? PALE : red > 0.35 ? DANGER : INK
  stroke(g, box, way, grown, { color, alpha: mix(0.24, 1, red) * dries })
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

/** Both strokes of the cross, the second after the first. */
const paintCross = (
  g: Graphics,
  { aimX, aimY, mood, moodSteps }: Foe,
  alpha: number,
) => {
  const r = CROSS_REACH - 12
  const lines = [
    [aimX - r, aimY - r, aimX + r, aimY + r],
    [aimX + r, aimY - r, aimX - r, aimY + r],
  ] as const
  const now = moodSteps + alpha
  if (mood === "windup") {
    const part = clamp01(now / 26)
    lines.forEach(([x1, y1, x2, y2], i) => {
      const drawn = clamp01(part * 2 - i)
      if (drawn === 0) return
      const to = [mix(x1, x2, drawn), mix(y1, y2, drawn)] as const
      slash(g, [x1, y1, ...to], 16, { color: DANGER, alpha: 0.3 })
      slash(g, [x1, y1, ...to], 7, { color: DANGER, alpha: 0.95 })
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
    const part = clamp01(now / 20)
    const from = mix(foe.x, left, part)
    const to = mix(foe.x, right, part)
    g.rect(from, top, to - from, bottom - top).fill({
      color: DANGER,
      alpha: 0.13 + 0.07 * Math.sin(now * 0.5),
    })
    for (let x = from; x < to; x += 46) {
      g.rect(x, middle - 3, 28, 6).fill({ color: DANGER, alpha: 0.95 })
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

/** Where he comes down, and how far it shakes there. */
const paintLanding = (
  g: Graphics,
  x: number,
  y: number,
  part: number,
  time: number,
) => {
  const alpha = (0.5 + 0.45 * part) * (0.85 + 0.15 * Math.sin(time * 0.5))
  g.roundRect(x - SHOCK_REACH, y - 46, SHOCK_REACH * 2, 46, 10).fill({
    color: DANGER,
    alpha: alpha * 0.24,
  })
  g.rect(x - SHOCK_REACH, y - 9, SHOCK_REACH * 2, 11).fill({
    color: DANGER,
    alpha,
  })
  // The same round-topped stone, as it will stand there.
  const [half, tall] = [84, 226]
  const down = mix(60, 0, part)
  g.moveTo(x - half, y - 10 - down)
    .lineTo(x - half, y - tall + half - down)
    .arc(x, y - tall + half - down, half, Math.PI, 0)
    .lineTo(x + half, y - 10 - down)
    .stroke({ color: DANGER, width: 9, alpha })
}

/** What his attack is about to do, or does. */
const paintHis = (g: Graphics, foe: Foe, run: Run, alpha: number) => {
  if (foe.mood !== "windup" && foe.mood !== "strike") return
  if (foe.attack === "cross") paintCross(g, foe, alpha)
  if (foe.attack === "rule") paintRule(g, foe, alpha)
  if (foe.attack !== "stamp") return
  if (foe.mood === "windup") {
    const { x, y } = landingAt(foe, run)
    paintLanding(g, x, y, clamp01(foe.moodSteps / 60), run.step)
  } else if (foe.clerk && foe.moodSteps <= FLIGHT_STEPS) {
    const { toX, toY } = foe.clerk
    paintLanding(
      g,
      toX,
      toY,
      0.5 + foe.moodSteps / (2 * FLIGHT_STEPS),
      run.step,
    )
  }
}

/** His echo comes down where he did, and that is seen long before. */
const paintGhost = (
  g: Graphics,
  book: Book,
  run: Run,
  fold: number,
  alpha: number,
) => {
  const now = book.read?.his?.foe
  if (now && now.attack !== "stamp") paintHis(g, now, run, alpha)
  for (let at = 1; at <= 60; at += 3) {
    const foe = heardIn(book, at, fold)?.his?.foe
    if (foe?.attack !== "stamp" || foe.mood !== "strike" || !foe.clerk) continue
    if (foe.moodSteps > FLIGHT_STEPS) continue
    const { toX, toY } = foe.clerk
    paintLanding(
      g,
      toX,
      toY,
      1 - (at + FLIGHT_STEPS - foe.moodSteps) / 98,
      run.step,
    )
    return
  }
}

type Words = Readonly<{
  view: Container
  /** What is still to be heard, for whoever says it otherwise. */
  waiting: () => readonly Word[]
  step: (run: Run, book: Book | undefined) => void
  draw: (run: Run, book: Book | undefined, alpha: number) => void
}>

/** Every blow that is written down hangs in the air until it is done once more. */
export const createWords = (): Words => {
  const g = new Graphics()
  let words: Word[] = []
  let rung: { box: Box; way: Direction; steps: number } | null = null
  return {
    view: g,
    waiting: () => words,
    step(run, book) {
      words = book && !run.ending ? wordsIn(book, foldOf(run)) : []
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
      const fold = foldOf(run)
      const foe = run.rooms[run.at].foes.find(
        ({ kind }) => kind === "stenotaph",
      )
      if (!foe || foe.attack === "wake") return
      if (book.isMirrored) {
        for (let y = 70; y < 950; y += 34) {
          const strength = 0.42 + 0.16 * Math.sin(y * 0.02 - run.step * 0.06)
          g.rect(fold - 3, y, 6, 18).fill({ color: PALE, alpha: strength })
        }
      }
      paintGhost(g, book, run, fold, alpha)
      paintHis(g, foe, run, alpha)
      for (const word of words) writeWord(g, word, book, fold, run.step)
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
