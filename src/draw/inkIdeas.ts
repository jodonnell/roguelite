import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { stepsToStop, WAKE_STEPS } from "@/src/sim/foes/stenotaph"
import {
  CLEAN,
  ideas,
  saidIn,
  STAYS_WINDUP,
  STOP_REACH,
  struckOut,
} from "@/src/sim/foes/stenotaphIdeas"
import { clerkOf } from "@/src/sim/foes/stenotaphMind"
import { CELL, SCREEN_HEIGHT } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, smooth } from "./between"
import { type createWords, stroke, type Word } from "./inkWords"
import { words as write } from "./words"

/*
 * What the Stenotaph has thought of for a family that he remembers: his line, written on
 * the book before he looks up, and what each of his ideas does to the page.
 */

const INK = "#7f8cff"
const DEEP = "#1a1050"
const DANGER = "#ff3a1e"
const HOT = "#ffb04a"
const PALE = "#eaf0ff"
const PAPER = "#fff0c8"

/** Where his line stands, from the top of the hall. */
const LINE_AT = 398
/** So many steps after he has begun, and so many letters in each. */
const WRITES_FROM = 8
const LETTERS = 0.8
/** It can be read for at least so long, however soon he is struck. */
const READ_FOR = WAKE_STEPS + 40
const FADES = 24

/** A word that is said before its time rings for so long. */
const RINGS = 12

type Said = { word: Word; from: number }

/** The page is as high as the hall. */
const TOP = CELL
const FLOOR = SCREEN_HEIGHT - 2 * CELL
/** The rows of a page that is struck out: no hand does that evenly. */
const ROWS = Array.from({ length: 10 }, (_, i) => ({
  y: TOP + 44 + i * 87 + Math.sin(i * 2.3) * 9,
  leans: (i % 2 ? 1 : -1) * (13 + 5 * Math.sin(i * 1.7)),
  thick: 1 + 0.22 * Math.sin(i * 4.1),
}))
/** The full stop hangs so high over the place where it is going to be. */
const HANGS = 250
const DROPS_FOR = 9

/**
 * One stroke of a broad pen from one side to the other: it is set down thick, swells,
 * and runs dry where it is lifted.
 */
const strikeRow = (
  g: Graphics,
  {
    from,
    to,
    y,
    leans,
    high,
  }: { from: number; to: number; y: number; leans: number; high: number },
  paint: { color: string; alpha: number },
) => {
  const upper: number[] = []
  const lower: number[] = []
  for (let i = 0; i <= 12; i += 1) {
    const part = i / 12
    const x = mix(from, to, part)
    const middle = y + leans * (1 - 2 * part) + Math.sin(i * 0.9 + y) * 3
    const half =
      high * (0.72 + 0.28 * Math.sin(part * 5 + y)) * (1 - 0.85 * part ** 5)
    upper.push(x, middle - half)
    lower.unshift(x, middle + half)
  }
  g.poly([...upper, ...lower]).fill(paint)
}

const paintStop = (g: Graphics, foe: Foe, alpha: number) => {
  const { aimX: x, aimY: y, mood } = foe
  const now = foe.moodSteps + alpha
  if (mood === "windup") {
    const left = Math.max(0, (stepsToStop(foe) ?? 0) - alpha)
    const part = clamp01(now / (now + left))
    const pulse = 0.85 + 0.15 * Math.sin(now * 0.5)
    g.circle(x, y, STOP_REACH).fill({
      color: DANGER,
      alpha: 0.12 + 0.14 * part,
    })
    g.circle(x, y, STOP_REACH - 4).stroke({
      color: DANGER,
      width: 9,
      alpha: pulse,
    })
    // It gathers overhead, as large as it is going to be, and then lets go.
    const fell = clamp01(1 - left / DROPS_FOR) ** 2
    const grown = STOP_REACH * 0.8 * smooth(clamp01((part - 0.1) / 0.6))
    const at = y - HANGS * (1 - fell)
    // A thread of ink, until it lets go.
    const tail = grown * (1.5 + 0.6 * fell)
    g.moveTo(x - grown * 0.62, at - grown * 0.7)
      .quadraticCurveTo(x, at - grown, x, at - tail)
      .quadraticCurveTo(x, at - grown, x + grown * 0.62, at - grown * 0.7)
      .fill(DEEP)
    g.circle(x, at, grown).fill(DEEP)
    g.circle(x, at, grown).stroke({ color: INK, width: 6 * part })
    g.ellipse(
      x + grown * 0.32,
      at - grown * 0.4,
      grown * 0.3,
      grown * 0.16,
    ).fill({ color: PALE, alpha: 0.85 })
    return
  }
  const fades = 1 - clamp01((now - 9) / 6)
  const lands = 1.12 - 0.12 * clamp01(now / 4)
  for (const [reach, color, much] of [
    [1.08, DANGER, 0.6],
    [0.98, HOT, 0.95],
    [0.84, DEEP, 1],
  ] as const) {
    g.circle(x, y, STOP_REACH * reach * lands).fill({
      color,
      alpha: much * fades,
    })
  }
  g.ellipse(x + 26, y - 34, 26, 14).fill({ color: INK, alpha: 0.9 * fades })
}

/** The part of the page that stays, as light on paper. Nothing else is so pale. */
const paintClean = (g: Graphics, { aimX }: Foe, part: number) => {
  const half = CLEAN * smooth(part)
  const [left, right] = [aimX - half, aimX + half]
  // It is brightest at the floor, where one is to stand.
  for (let i = 0; i < 9; i += 1) {
    const [top, bottom] = [i, i + 1].map((at) => mix(TOP, FLOOR, at / 9))
    g.rect(left, top, right - left, bottom - top).fill({
      color: PAPER,
      alpha: 0.2 + 0.3 * (i / 8) ** 2,
    })
  }
  // What was written on it can still be read.
  for (let i = 0; i < 13; i += 1) {
    const y = TOP + 40 + i * 48
    const long = half * (0.62 + 0.24 * Math.sin(i * 2.7))
    g.moveTo(left + 18, y)
      .lineTo(aimX + long, y)
      .stroke({ color: DEEP, width: 6, alpha: 0.4 * part, cap: "round" })
  }
  for (const [width, color] of [
    [16, DEEP],
    [8, PAPER],
  ] as const) {
    for (const x of [left, right]) {
      g.rect(x - width / 2, TOP, width, FLOOR - TOP).fill(color)
    }
  }
  g.rect(left, FLOOR - 13, right - left, 13).fill(PAPER)
}

/** Pale arrows on the floor, from the hero to where it is safe. */
const pointThere = (g: Graphics, foe: Foe, { hero, step }: Run) => {
  const away = foe.aimX - hero.x
  const far = Math.abs(away) - CLEAN
  if (far < 0) return
  const way = Math.sign(away)
  for (let i = 0; i < 4; i += 1) {
    const x = hero.x + way * (70 + i * 44)
    if ((foe.aimX - x) * way < CLEAN) return
    const alpha = 0.45 + 0.55 * clamp01(Math.sin(step * 0.3 - i * 0.9))
    const y = hero.y - 26
    g.moveTo(x - way * 9, y - 17)
      .lineTo(x + way * 9, y)
      .lineTo(x - way * 9, y + 17)
      .stroke({ color: PAPER, width: 8, alpha, cap: "round", join: "round" })
  }
}

const paintStruckOut = (
  g: Graphics,
  foe: Foe,
  windup: number,
  alpha: number,
) => {
  const now = foe.moodSteps + alpha
  const isNow = foe.mood === "strike"
  const part = clamp01(now / windup)
  const fades = isNow ? 1 - clamp01((now - 8) / 7) : 1
  for (const { left, right, top, bottom } of struckOut(foe)) {
    g.rect(left, top, right - left, bottom - top).fill({
      color: DANGER,
      alpha: (isNow ? 0.34 : 0.04 + 0.12 * part) * fades,
    })
    ROWS.forEach(({ y, leans, thick }, i) => {
      // To and fro, as one strikes out what one didn't mean.
      const [from, to] = i % 2 ? [right, left] : [left, right]
      const drawn = isNow ? 1 : clamp01(part * 1.9 - (i / ROWS.length) * 0.9)
      if (drawn === 0) return
      const row = { from, to: mix(from, to, drawn), y, leans }
      if (!isNow) {
        const paint = { color: DANGER, alpha: 0.8 }
        strikeRow(g, { ...row, high: 5 * thick }, paint)
        return
      }
      const lands = mix(0.35, 1, fades) * thick
      for (const [high, color, much] of [
        [40, DANGER, 0.65],
        [31, HOT, 0.9],
        [22, DEEP, 1],
      ] as const) {
        const paint = { color, alpha: much * fades }
        strikeRow(g, { ...row, high: high * lands }, paint)
      }
    })
  }
}

/** All that a full stop is about to say, redder and redder. */
const paintDue = (g: Graphics, waiting: readonly Word[], foe: Foe) => {
  const left = stepsToStop(foe)
  if (left === null) return
  const red = clamp01(1 - left / 46)
  for (const { box, way } of waiting) {
    stroke(g, box, way, 0.34, { color: DANGER, alpha: 0.5 * red })
    stroke(g, box, way, 0.16, { color: DANGER, alpha: red })
  }
}

const paintSaid = (g: Graphics, { word: { box, way }, from }: Said) => {
  if (from > RINGS) return
  const part = from / RINGS
  for (const [thick, color] of [
    [0.46, DANGER],
    [0.32, HOT],
    [0.16, PALE],
  ] as const) {
    stroke(g, box, way, thick * part, { color, alpha: part })
  }
}

export const createIdeas = (
  fold: number,
  {
    view: usual,
    waiting,
  }: Pick<ReturnType<typeof createWords>, "view" | "waiting">,
) => {
  const behind = new Graphics()
  const g = new Graphics()
  const line = write("", fold, LINE_AT, {
    size: 58,
    color: PAPER,
    hasEdge: true,
  })
  const far = new Container({ children: [behind, line] })
  let steps = 0
  let light = 0
  let said: Said[] = []
  return {
    /** Behind all that fights, and before it. */
    far,
    view: g,
    /** Before the words are looked at anew: he may have just said all of them. */
    step(run: Run, him: Foe | undefined) {
      const { idea } = him ? clerkOf(him) : { idea: null }
      // Whoever he has a memory of comes first.
      if (him && idea && !run.revenge) {
        steps += 1
        const { line: text } = ideas[idea]
        const letters = Math.max(0, (steps - WRITES_FROM) * LETTERS)
        line.text = text.slice(0, Math.floor(letters))
      }
      const isRead = steps > READ_FOR || !him || !!run.ending
      light = clamp01(light + (idea && !isRead ? 1 : -1) / FADES)
      const hasStopped = run.events.some(
        (event) => event.type === "antic" && event.what === "stops",
      )
      said = said
        .map((one) => ({ ...one, from: one.from - 1 }))
        .filter(({ from }) => from > 0)
      if (hasStopped) {
        said = waiting().map((word) => ({
          word,
          from: RINGS + saidIn(word.from),
        }))
      }
      // They are said here, and not once more by their usual ink.
      usual.renderable = said.length === 0
    },
    draw(run: Run, him: Foe | undefined, alpha: number) {
      line.alpha = smooth(light)
      line.visible = light > 0
      g.clear()
      behind.clear()
      if (run.ending) return
      for (const one of said) paintSaid(g, one)
      if (!him || (him.mood !== "windup" && him.mood !== "strike")) return
      if (him.attack === "stop") {
        paintDue(g, waiting(), him)
        paintStop(g, him, alpha)
      }
      if (him.attack !== "stays") return
      const isNow = him.mood === "strike"
      const opens = clamp01((him.moodSteps + alpha) / 12)
      paintStruckOut(behind, him, STAYS_WINDUP - 8, alpha)
      paintClean(behind, him, isNow ? 1 : opens)
      if (!isNow) pointThere(g, him, run)
    },
  }
}
