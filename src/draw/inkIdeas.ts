import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { stepsToStop, WAKE_STEPS } from "@/src/sim/foes/stenotaph"
import {
  CLEAN,
  ideas,
  saidIn,
  STOP_REACH,
  struckOut,
} from "@/src/sim/foes/stenotaphIdeas"
import { clerkOf } from "@/src/sim/foes/stenotaphMind"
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
const LINE_AT = 384
/** So many steps after he has begun, and so many letters in each. */
const WRITES_FROM = 8
const LETTERS = 0.8
/** It can be read for at least so long, however soon he is struck. */
const READ_FOR = WAKE_STEPS + 40
const FADES = 24

/** A word that is said before its time rings for so long. */
const RINGS = 12

type Said = { word: Word; from: number }

/** The rows of a page that is struck out, from the top of the hall. */
const ROWS = Array.from({ length: 9 }, (_, i) => 118 + i * 98)

/** One long stroke of the pen that swells in its middle, never quite level. */
const strikeRow = (
  g: Graphics,
  { from, to, y, high }: { from: number; to: number; y: number; high: number },
  paint: { color: string; alpha: number },
) => {
  const leans = Math.sin(y) * 16
  g.moveTo(from, y - leans)
    .quadraticCurveTo((from + to) / 2, y - high, to, y + leans)
    .quadraticCurveTo((from + to) / 2, y + high, from, y - leans)
    .fill(paint)
}

const paintStop = (g: Graphics, foe: Foe, alpha: number) => {
  const { aimX: x, aimY: y, mood } = foe
  const now = foe.moodSteps + alpha
  if (mood === "windup") {
    const left = Math.max(0, (stepsToStop(foe) ?? 0) - alpha)
    const part = clamp01(now / (now + left))
    const pulse = 0.85 + 0.15 * Math.sin(now * 0.5)
    // The ink gathers, and is as large as the ring just as it falls.
    g.circle(x, y, STOP_REACH).fill({
      color: DANGER,
      alpha: 0.12 + 0.12 * part,
    })
    g.circle(x, y, STOP_REACH * part * 0.94).fill({ color: DEEP, alpha: 0.34 })
    g.circle(x, y, STOP_REACH - 4).stroke({
      color: DANGER,
      width: 9,
      alpha: pulse,
    })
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
const paintClean = (g: Graphics, foe: Foe, part: number, light: number) => {
  const [left, right] = [foe.aimX - CLEAN, foe.aimX + CLEAN]
  const { y } = foe
  const wide = (right - left) * smooth(part)
  g.rect(foe.aimX - wide / 2, 60, wide, y - 60).fill({
    color: PAPER,
    alpha: 0.2 * light,
  })
  g.rect(foe.aimX - wide / 2, y - 12, wide, 12).fill({
    color: PAPER,
    alpha: 0.95 * light,
  })
  for (const side of [-1, 1]) {
    g.rect(foe.aimX + (side * wide) / 2 - 4, 60, 8, y - 60).fill({
      color: PAPER,
      alpha: 0.9 * light,
    })
  }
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
  const part = isNow ? 1 : clamp01(now / windup)
  const fades = isNow ? 1 - clamp01((now - 9) / 6) : 1
  for (const { left, right, top, bottom } of struckOut(foe)) {
    // He begins at the edges of the page, and comes nearer.
    const isLeft = left < foe.aimX
    const [edge, near] = isLeft ? [left, right] : [right, left]
    g.rect(left, top, right - left, bottom - top).fill({
      color: DANGER,
      alpha: (isNow ? 0.3 : 0.04 + 0.1 * part) * fades,
    })
    ROWS.forEach((y, i) => {
      const drawn = clamp01(part * 1.9 - (i / ROWS.length) * 0.75)
      if (drawn === 0) return
      const row = { from: edge, to: mix(edge, near, drawn), y }
      if (!isNow) {
        strikeRow(g, { ...row, high: 7 }, { color: DANGER, alpha: 0.75 })
        return
      }
      for (const [high, color, much] of [
        [84, DANGER, 0.6],
        [58, HOT, 0.95],
        [36, DEEP, 1],
      ] as const) {
        strikeRow(
          g,
          { ...row, high: high * mix(0.4, 1, fades) },
          {
            color,
            alpha: much * fades,
          },
        )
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
      if (him && idea) {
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
      const now = him.moodSteps + alpha
      const isNow = him.mood === "strike"
      paintClean(behind, him, isNow ? 1 : clamp01(now / 12), 1)
      paintStruckOut(isNow ? g : behind, him, 70, alpha)
      if (!isNow) pointThere(g, him, run)
    },
  }
}
