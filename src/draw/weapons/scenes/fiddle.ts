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
const OVER = 186
const APART = 17
const SPREAD = 32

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

/** How many waves go after each other, how far apart, and how thick they are. */
const WAVES = 3
const WAVE_APART = 0.24
const THICK = 0.13
/** So many panes to a wave, and how far it bulges the way it goes. */
const PANES = 5
const BULGE = 0.16

/** Waves of sound, the first where the chord hits now and the others behind it. */
const drawChord = (drawing: Graphics, chord: Gone, age: number) => {
  const { note, facing } = chord
  const part = Math.min(1, age / CHORD_STEPS)
  const left = Math.max(0, age - CHORD_STEPS) / LEAVES_STEPS
  const alpha = (1 - left) ** 1.4
  const { left: x1, right: x2, top, bottom } = chordBox(chord, 1)
  const at = (along: number, across: number) => {
    if (note === "high") return [mix(x1, x2, across), mix(bottom, top, along)]
    const from = facing > 0 ? x1 : x2
    const to = facing > 0 ? x2 : x1
    return [mix(from, to, along), mix(top, bottom, across)]
  }
  if (note === "low") {
    drawFloor(drawing, chord, part, left)
    return
  }
  for (let wave = WAVES - 1; wave >= 0; wave -= 1) {
    const front = part - wave * WAVE_APART + left * 0.12
    if (front < 0.06) continue
    // It opens on its way, up to where it hits.
    const half = 0.5 * Math.min(1, 0.45 + front) * (1 - left * 0.3)
    const deep = THICK * (1 - wave * 0.2) * (1 - left * 0.6)
    for (let i = 0; i < PANES; i += 1) {
      const edge = (across: number, back: number) => {
        const aside = across * 2 - 1
        return at(
          Math.max(0, front - BULGE * aside ** 2 - back),
          0.5 + aside * half,
        )
      }
      const [from, to] = [i / PANES, (i + 1) / PANES]
      // It is thickest in its middle.
      const thick = (across: number) =>
        deep * (0.25 + 0.75 * Math.sin(Math.PI * across))
      const color =
        i === (PANES - 1) / 2 ? PALE : NOTE_COLORS[NOTES[(i + wave) % 3]]
      pane(
        drawing,
        [
          ...edge(from, 0),
          ...edge(to, 0),
          ...edge(to, thick(to)),
          ...edge(from, thick(from)),
        ],
        wave === 0
          ? color
          : NOTE_COLORS[NOTES[(NOTES.indexOf(note) + wave) % 3]],
        alpha * (1 - wave * 0.2),
      )
    }
  }
}

/** Splinters that spring up out of the floor, to both sides, highest where it is now. */
const FLOOR_PANES = 6
const drawFloor = (
  drawing: Graphics,
  chord: Gone,
  part: number,
  left: number,
) => {
  const { left: x1, right: x2, top, bottom } = chordBox(chord, 1)
  const middle = (x1 + x2) / 2
  const long = (x2 - x1) / 2 / FLOOR_PANES
  for (const way of [-1, 1]) {
    for (let i = 0; i < FLOOR_PANES; i += 1) {
      const since = part * FLOOR_PANES - i
      if (since <= 0) continue
      const grown = Math.min(1, since * 1.6)
      const sinks = Math.max(0, 1 - Math.max(0, since - 1.6) * 0.16)
      const high = (bottom - top) * grown * sinks * (1 - left)
      if (high < 4) continue
      const near = middle + way * long * i
      const lean = way * long * 0.55
      pane(
        drawing,
        [
          near + way * 3,
          bottom,
          near + lean * 1.2,
          bottom - high * 0.62,
          near + lean * 2.1,
          bottom - high,
          near + way * long,
          bottom,
        ],
        i % 3 === 2 ? PALE : NOTE_COLORS[NOTES[(2 - (i % 3) + 3) % 3]],
        1 - left,
      )
    }
  }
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
      const size = 15 * much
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
        .lineTo(at.x + size, at.y - 34 * much)
        .stroke({ color: INK, width: 5 })
        .moveTo(at.x + size, at.y)
        .lineTo(at.x + size, at.y - 33 * much)
        .stroke({ color: NOTE_COLORS[note], width: 2.6 })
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
