import type { Box, Direction } from "@/src/sim/body"
import { wayOfLight } from "@/src/sim/heroes/styles/foxglove"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { cutShots } from "@/src/sim/stepShots"
import { tellCraft, type Way } from "./way"

/*
 * The fiddle has a note for each way that a light is cast: high, level and low. The same
 * note twice is sour, and begins the tune anew. Three different ones are a chord, which goes where the last of
 * them went: up, far ahead, or along the floor to both sides.
 */

export type Note = "high" | "level" | "low"
type Chord = {
  note: Note
  x: number
  y: number
  facing: Direction
  age: number
  struck: number[]
}
export type FiddleCraft = {
  of: "fiddle"
  /** The last notes, all of them different. */
  tune: Note[]
  /** That of the last light. */
  note: Note
  /** Steps since the last one. */
  since: number
  isSour: boolean
  /** This note makes the chord, as soon as it is cast. */
  isLast: boolean
  chord: Chord | null
}

const CHORD_NOTES = 3
const FORGOTTEN_STEPS = 150

export const CHORD_STEPS = 13
/** What it takes, as a part of the damage. */
const CHORD = 2.4
/** How far each of them gets, and how far to its sides. */
const LEVEL = { far: 640, half: 58 }
const HIGH = { far: 470, half: 118 }
const FLOOR = { far: 370, high: 92 }

/** That of the light that is cast now. Nobody has to be up in the air for a low one. */
const noteOf = (run: Run): Note => {
  const { y } = wayOfLight(run.hero, run.rooms[run.at].grid)
  return y < 0 ? "high" : y > 0 || run.hero.held.down ? "low" : "level"
}

/** Where a chord sounds, once so much of it is over: from 0 to 1. */
export const chordBox = (
  { note, x, y, facing }: Omit<Chord, "age" | "struck">,
  part: number,
): Box => {
  if (note === "low") {
    const far = FLOOR.far * part
    return { left: x - far, right: x + far, top: y - FLOOR.high, bottom: y }
  }
  const middle = y - 63
  if (note === "high") {
    return {
      left: x - HIGH.half,
      right: x + HIGH.half,
      top: middle - HIGH.far * part,
      bottom: middle,
    }
  }
  const front = x + facing * LEVEL.far * part
  return {
    left: Math.min(x, front),
    right: Math.max(x, front),
    top: middle - LEVEL.half,
    bottom: middle + LEVEL.half,
  }
}

const sound = (state: FiddleCraft, run: Run) => {
  const { chord } = state
  if (!chord) return
  chord.age += 1
  if (chord.age > CHORD_STEPS) {
    state.chord = null
    return
  }
  const box = chordBox(chord, chord.age / CHORD_STEPS)
  cutShots(run, box)
  hitIn(run, box, () => run.stats.damage * CHORD, {
    kind: "throw",
    struck: chord.struck,
    wayTo: ({ x }) =>
      chord.note === "level" ? chord.facing : x < chord.x ? -1 : 1,
  })
}

const create = (): FiddleCraft => ({
  of: "fiddle",
  tune: [],
  note: "level",
  since: 0,
  isSour: false,
  isLast: false,
  chord: null,
})

/** Adds a note to the tune. What went before the last one like it is forgotten. */
const play = (state: FiddleCraft, note: Note) => {
  state.isSour = state.tune.at(-1) === note
  state.tune = [...state.tune.slice(state.tune.indexOf(note) + 1), note]
  state.note = note
  state.isLast = state.tune.length === CHORD_NOTES
  state.since = 0
}

export const fiddle: Way<FiddleCraft> = {
  create,
  cuts(state, run) {
    const { hero } = run
    play(state, noteOf(run))
    const { note, tune, isSour, isLast } = state
    const { x, y, facing } = hero
    const at = { x, y: y - hero.height / 2 }
    tellCraft(run, "fiddle", isSour ? "sour" : note, at, {
      force: tune.length / CHORD_NOTES,
    })
    if (!isLast) return
    state.isLast = false
    state.tune = []
    state.chord = { note, x, y, facing, age: 0, struck: [] }
    const reach = { high: HIGH, level: LEVEL, low: FLOOR }[note].far
    tellCraft(run, "fiddle", `chord ${note}`, at, { force: 1, reach })
  },
  step(state, run) {
    sound(state, run)
    state.since += 1
    if (state.since > FORGOTTEN_STEPS) state.tune = []
  },
  hurt(state) {
    state.tune = []
  },
  enteredRoom(state) {
    state.chord = null
  },
}
