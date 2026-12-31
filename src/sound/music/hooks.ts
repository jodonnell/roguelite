import { pitchOf } from "../scale"
import type { HitName } from "./kit"
import { type Line, noteAt, type Part, type Piece } from "./piece"

/*
 * What one hums afterwards, on things of glass, brass and tin.
 */

type Heard = Part["heard"]
type Tune = Readonly<{
  name: string
  on: HitName
  line: Line
  heard: Heard
  loud: number
  /** How much higher or lower it is played than it is written. */
  part?: number
  side?: number
  /** In which of every so many bars it is played, if not in all. */
  plays?: (bar: number) => boolean
  /** It rings on for so much longer than it is written. */
  rings?: number
}>

const vary = (value: number) => value * (0.94 + Math.random() * 0.12)

export const tune = (options: Tune): Part => {
  const { name, on, line, heard, loud, part = 1, side } = options
  const { plays = () => true, rings = 1.1 } = options
  return {
    name,
    heard,
    play(stage, at, moment, share) {
      if (!plays(moment.bar)) return
      const note = noteAt(line, moment)
      if (!note) return
      const seconds = note.steps * moment.pace * rings
      const pitch = note.pitch * part
      const hit = { loud: vary(loud * share), pitch, seconds, side }
      stage.hit(at, "hook", on, hit)
    },
  }
}

type Chords = Piece["chords"]

/** The whole chord at once, at these steps of each bar. */
export const stabs = (
  chords: Chords,
  marks: readonly string[],
  options: Omit<Tune, "line">,
): Part => {
  const { name, on, heard, loud, part = 1, side } = options
  const { plays = () => true, rings = 1 } = options
  return {
    name,
    heard,
    play(stage, at, { bar, step, pace }, share) {
      if (!plays(bar) || marks[bar % marks.length][step] !== "x") return
      const [, ...upper] = chords[bar % chords.length]
      for (const note of upper) {
        const pitch = pitchOf(note) * part
        const hit = { pitch, seconds: rings * pace * 2, side }
        stage.hit(at, "hook", on, { loud: vary(loud * share), ...hit })
      }
    },
  }
}

/** The chord note by note, up and down in threes, so that it never sits still. */
export const ripples = (
  chords: Chords,
  way: readonly number[],
  options: Omit<Tune, "line">,
): Part => {
  const { name, on, heard, loud, part = 1 } = options
  const { plays = () => true, rings = 2 } = options
  return {
    name,
    heard,
    play(stage, at, { bar, step, pace }, share) {
      if (!plays(bar)) return
      const which = way[(bar * 16 + step) % way.length]
      if (which < 0) return
      const chord = chords[bar % chords.length]
      const octave = 2 ** Math.floor(which / chord.length)
      const pitch = pitchOf(chord[which % chord.length]) * octave * part
      const side = step % 2 ? 0.35 : -0.35
      const seconds = rings * pace
      const hit = { loud: vary(loud * share), pitch, seconds, side }
      stage.hit(at, "hook", on, hit)
    },
  }
}
