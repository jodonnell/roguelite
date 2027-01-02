import type { PieceName } from "@/src/sound/music"
import type { Cue } from "@/src/sound/cues"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { earAt, energiesAt, WINDOW } from "./measure"
import type { Told } from "./playing"

/*
 * Each area of the castle while nobody fights: made without a game, so that the air, the
 * music and the steps can be heard, and measured, each by itself.
 */

type Heard = "air" | "music" | "steps"

export const PIECES: readonly PieceName[] = [
  "castle",
  "quietFloor",
  "underRoof",
  "overRoofs",
  "whereWritten",
]
/** How it is turned up when the game is played for the first time. */
export const FIRST_VOLUME = { all: 8, music: 8, sounds: 10 }
/** In seconds: so many feet come down, and then it jumps, lands, and stands still. */
export const WALK = { feet: 13, apart: 0.28, falls: 0.5, rests: 1.9 } as const
/** A foot comes down every so many steps. */
const STRIDE = 17
/** It walks for so long out of so many steps, and jumps at the end. */
const WALKS = [200, 330] as const

const feet = (part: number, i: number): Cue[] => {
  const hero = "bellguard"
  const at = i % WALKS[1]
  if (at === WALKS[0]) return [{ type: "land", side: 0, hero, part, fall: 0.6 }]
  if (at > WALKS[0] - 30 || at % STRIDE !== 0) return []
  const isLeft = (at / STRIDE) % 2 === 0
  return [{ type: "footstep", side: 0, hero, part, isLeft }]
}

export const tellArea = (
  part: number,
  seconds: number,
  heard: readonly Heard[],
): Told[] =>
  Array.from({ length: seconds * STEPS_PER_SECOND }, (_, i) => ({
    score: heard.includes("music")
      ? { piece: PIECES[part], part: 0, weight: 0, color: 1 }
      : null,
    air: heard.includes("air") ? { part, loud: 1, isCalm: true } : null,
    cues: heard.includes("steps") ? feet(part, i) : [],
  }))

const FRAME = WINDOW
const BANDS = 24
const LOWEST = 80
const dB = (energy: number) => 10 * Math.log10(energy + 1e-12)

/** How loud it is, frame by frame, in each third of an octave, as an ear hears it. */
const framesOf = (samples: Float32Array, rate: number) => {
  const ears = Array.from(
    { length: WINDOW / 2 },
    (_, i) => earAt((i * rate) / WINDOW) ** 2,
  )
  const frames: number[][] = []
  for (let from = 0; from + WINDOW < samples.length; from += FRAME) {
    const bands = Array.from({ length: BANDS }, () => 0)
    energiesAt(samples, from).forEach((energy, i) => {
      const band = Math.floor(Math.log2((i * rate) / WINDOW / LOWEST) * 3)
      if (band >= 0 && band < BANDS) bands[band] += energy * ears[i]
    })
    frames.push(bands)
  }
  return frames
}
const sumOf = (all: readonly number[]) => all.reduce((sum, one) => sum + one, 0)
const meanOf = (all: readonly number[]) => sumOf(all) / all.length
/** From -1 to 1, how much two rows of numbers go up and down together. */
const together = (a: readonly number[], b: readonly number[]) => {
  const [x, y] = [meanOf(a), meanOf(b)]
  const both = sumOf(a.map((one, i) => (one - x) * (b[i] - y)))
  const wide = (all: readonly number[], mean: number) =>
    Math.sqrt(sumOf(all.map((one) => (one - mean) ** 2)))
  return both / (wide(a, x) * wide(b, y) || 1)
}

/** What can be told of a minute of an area. */
export const measureArea = (sides: readonly Float32Array[], rate: number) => {
  const [left, right] = sides
  const both = left.map((one, i) => (one + right[i]) / 2)
  const frames = framesOf(both, rate).slice(Math.ceil((3 * rate) / FRAME))
  const louds = frames.map(sumOf)
  const sorted = louds.toSorted((a, b) => a - b)
  const at = (part: number) =>
    dB(sorted[Math.floor(part * (sorted.length - 1))])
  const colors = Array.from({ length: BANDS }, (_, band) =>
    dB(meanOf(frames.map((frame) => frame[band]))),
  )
  const centre = sumOf(colors.map((one, i) => 10 ** (one / 10) * (i + 0.5)))
  const all = sumOf(colors.map((one) => 10 ** (one / 10)))
  // A loop would be as loud as before again after its length, in each band at once.
  const rows = frames.map((frame) => dB(sumOf(frame) + 1e-10))
  const perSecond = rate / FRAME
  let comesRound = { much: 0, after: 0 }
  for (let lag = Math.ceil(1.5 * perSecond); lag < rows.length / 2; lag += 1) {
    const much = together(rows.slice(lag), rows.slice(0, -lag))
    if (much > comesRound.much) comesRound = { much, after: lag / perSecond }
  }
  return {
    mean: dB(meanOf(louds)),
    soft: at(0.1),
    usual: at(0.5),
    loud: at(0.98),
    pitch: LOWEST * 2 ** (centre / all / 3),
    colors,
    comesRound,
  }
}
/** So much softer than its loudest pitch, one is hardly heard. */
const UNHEARD = 30
/** By how many dB two areas differ at the usual pitch, as if both were as loud. */
export const apart = (a: readonly number[], b: readonly number[]) => {
  const [x, y] = [a, b].map((all) => {
    const most = Math.max(...all)
    return all.map((one) => Math.max(one - most, -UNHEARD))
  })
  return Math.sqrt(meanOf(x.map((one, i) => (one - y[i]) ** 2)))
}
