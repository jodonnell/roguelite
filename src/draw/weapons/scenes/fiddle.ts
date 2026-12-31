import { Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { chordBox, CHORD_STEPS, type Note } from "@/src/sim/weapons/ways/fiddle"
import { mix, placeOf } from "../../between"
import { INK } from "../../look"
import type { Scene, WeaponLook } from "../weapon"

/** Each string has a color, as has the note that it gives. */
export const NOTE_COLORS = {
  high: "#ffe27a",
  level: "#8fece4",
  low: "#c4a8ff",
} as const
const PALE = "#fff8e0"
const NOTES = ["high", "level", "low"] as const
const LEAVES_STEPS = 9
/** Where the tune is seen, over the head, and how far apart its notes are. */
const OVER = 176
const APART = 15
const SPREAD = 26

type Gone = {
  note: Note
  x: number
  y: number
  facing: 1 | -1
  age: number
}

const pane = (
  drawing: Graphics,
  points: number[],
  color: string,
  alpha: number,
) =>
  drawing
    .poly(points)
    .fill({ color, alpha: alpha * 0.92 })
    .stroke({ color: INK, width: 5, join: "miter", alpha })

/** Panes that lean the way the chord goes, each a bit farther than the last. */
const drawChord = (drawing: Graphics, chord: Gone, age: number) => {
  const part = Math.min(1, age / CHORD_STEPS)
  const left = Math.max(0, age - CHORD_STEPS) / LEAVES_STEPS
  const { left: x1, right: x2, top, bottom } = chordBox(chord, part)
  const alpha = (1 - left) ** 1.4
  const colors = [
    NOTE_COLORS[chord.note],
    PALE,
    ...NOTES.map((n) => NOTE_COLORS[n]),
  ]
  const isUp = chord.note === "high"
  /** From 0 to 1 along its way and across it. */
  const at = (along: number, across: number) =>
    isUp
      ? [mix(x1, x2, across), mix(bottom, top, along)]
      : [
          chord.facing > 0 ? mix(x1, x2, along) : mix(x2, x1, along),
          mix(top, bottom, across),
        ]
  const lane = (
    from: number,
    to: number,
    count: number,
    seed: number,
    flip = 1,
  ) => {
    for (let i = 0; i < count; i += 1) {
      // It thins out from where it came.
      const start = Math.max(i / count, left)
      const end = (i + 0.93) / count
      if (end <= start) continue
      const point = i === count - 1 ? 1 : end
      const thin = 1 - left * 0.7
      const middle = (from + to) / 2
      const half = ((to - from) / 2) * thin
      const lean = flip * 0.035
      pane(
        drawing,
        [
          ...at(start + lean, middle - half),
          ...at(end - 0.02 + lean, middle - half),
          ...at(point, middle),
          ...at(end - 0.02 - lean, middle + half),
          ...at(start - lean, middle + half),
        ],
        colors[(i * 2 + seed) % colors.length],
        alpha,
      )
    }
  }
  if (chord.note === "low") {
    // Waves on the floor, to both sides, higher where they are now.
    const middle = (x1 + x2) / 2
    for (const way of [-1, 1]) {
      for (let i = 0; i < 5; i += 1) {
        const from = i / 5
        if (from < left) continue
        const high = (bottom - top) * (0.45 + 0.55 * ((i + 1) / 5)) * (1 - left)
        const far = (x2 - x1) / 2
        const near = middle + way * far * from
        const tip = middle + way * far * (from + 0.2)
        pane(
          drawing,
          [
            near,
            bottom,
            near + (tip - near) * 0.35,
            bottom - high,
            tip,
            bottom,
          ],
          colors[(i * 2) % colors.length],
          alpha,
        )
      }
    }
    return
  }
  lane(0.03, 0.34, 4, 1)
  lane(0.36, 0.64, 3, 0)
  lane(0.66, 0.97, 4, 2, -1)
}

const create = (): Scene => {
  const behind = new Container()
  const before = new Container()
  const waves = new Graphics()
  const tune = new Graphics()
  before.addChild(waves, tune)
  let gone: Gone | null = null
  let lastStep = -1
  const shown = { high: 0, level: 0, low: 0 }

  const drawTune = (run: Run, alpha: number) => {
    const { x, y } = placeOf(run.hero, alpha)
    tune.clear()
    NOTES.forEach((note, i) => {
      const much = shown[note]
      if (much < 0.04) return
      const at = { x: x + (i - 1) * SPREAD, y: y - OVER + (i - 1) * APART }
      const size = 11 * much
      tune
        .poly([
          at.x - size,
          at.y,
          at.x,
          at.y - size * 0.8,
          at.x + size,
          at.y,
          at.x,
          at.y + size * 0.8,
        ])
        .fill(NOTE_COLORS[note])
        .stroke({ color: INK, width: 4 })
        .moveTo(at.x + size, at.y)
        .lineTo(at.x + size, at.y - 26 * much)
        .stroke({ color: INK, width: 5 })
        .moveTo(at.x + size, at.y)
        .lineTo(at.x + size, at.y - 25 * much)
        .stroke({ color: NOTE_COLORS[note], width: 2 })
    })
  }

  return {
    behind,
    before,
    step(run) {
      const { craft } = run.hero
      if (run.events.some(({ type }) => type === "room")) gone = null
      if (run.step === lastStep || craft?.of !== "fiddle") return
      lastStep = run.step
      if (gone) gone.age += 1
      if (craft.chord && (!gone || craft.chord.age <= 1)) {
        const { note, x, y, facing, age } = craft.chord
        gone = { note, x, y, facing, age }
      }
      if (gone && gone.age >= CHORD_STEPS + LEAVES_STEPS) gone = null
      for (const note of NOTES) {
        shown[note] = mix(shown[note], craft.tune.includes(note) ? 1 : 0, 0.35)
      }
    },
    draw(run, alpha) {
      waves.clear()
      if (gone) drawChord(waves, gone, gone.age + (run.freeze > 0 ? 0 : alpha))
      drawTune(run, alpha)
    },
  }
}

export const fiddleScene: WeaponLook["scene"] = { pictures: [], create }
