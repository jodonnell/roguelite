import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Cue } from "@/src/sound/cues"
import { rankOf } from "@/src/sound/first"
import { earAt, energiesAt, WINDOW } from "./measure"
import type { Told } from "./playing"

/*
 * Finds out which warnings of a fight are drowned, and how much of the music is heard.
 * An ear tells two sounds apart if one of them stands out somewhere in its pitch: so
 * they are compared band by band, three to an octave.
 */

const STEP = 1024
const BANDS = 20
const LOWEST = 90
/** Only what is at most so many dB below its own loudest band counts. */
const COUNTS = 6
/** It has to be louder than all else there by so many dB. */
const STANDS_OUT = 3
/** A warning that is heard for less than this part of it is drowned. */
const ENOUGH = 0.5
const LONGEST_WARNING = 0.8
/** One that is broken off sooner than this, or takes no longer, tells nobody anything. */
const SHORTEST_WARNING = 0.2
/** What comes within this time is heard as one. */
const AT_ONCE_SECONDS = 0.1
/** The limiter lets all out so many samples later. */
const LATE = 264

const dB = (energy: number) => 10 * Math.log10(energy + 1e-12)
const sumOf = (all: ArrayLike<number>) =>
  Array.from(all).reduce((sum, one) => sum + one, 0)
/** The one below which this part of them is. */
const partOf = (all: readonly number[], part: number) =>
  all.toSorted((a, b) => a - b)[Math.floor((all.length - 1) * part)] ?? 0

/** How loud it is in each band, frame by frame. */
const bandsOf = (samples: Float32Array, rate: number): Float64Array[] => {
  const ears = Array.from(
    { length: WINDOW / 2 },
    (_, i) => earAt((i * rate) / WINDOW) ** 2,
  )
  const bandAt = ears.map((_, i) =>
    Math.floor(Math.log2((i * rate) / WINDOW / LOWEST) * 3),
  )
  const frames: Float64Array[] = []
  for (let from = 0; from + WINDOW < samples.length; from += STEP) {
    const bands = new Float64Array(BANDS)
    energiesAt(samples, from).forEach((energy, i) => {
      const band = bandAt[i]
      if (band >= 0 && band < BANDS) bands[band] += energy * ears[i]
    })
    frames.push(bands)
  }
  return frames
}

/** By how many dB it stands out from the others, where it does so most. */
const standsOut = (own: Float64Array, others: readonly Float64Array[]) => {
  const most = dB(Math.max(...own))
  let out = -Infinity
  own.forEach((energy, band) => {
    if (dB(energy) < most - COUNTS) return
    const other = others.reduce((sum, one) => sum + one[band], 0)
    out = Math.max(out, dB(energy) - dB(other))
  })
  return out
}

const nameOf = (cue: Cue) => {
  const { foe, attack, trap, piece, candle } = cue as Record<string, unknown>
  return [foe, attack, trap, piece, candle].filter(Boolean).join(" ")
}
const voicesOf = (cue: Cue) =>
  "voices" in cue && cue.voices !== "all" ? cue.voices : []

/** When this warning is over: when it strikes, or is broken off. */
const endOf = (told: readonly Told[], from: number, cue: Cue) => {
  const own = voicesOf(cue)
  const most = from + LONGEST_WARNING * STEPS_PER_SECOND
  for (let step = from + 1; step < most; step += 1) {
    const isOver = told[step]?.cues.some(
      (other) =>
        (other.type === "foeStrike" || other.type === "hush") &&
        (("voices" in other && other.voices === "all") ||
          voicesOf(other).some((one) => own.includes(one))),
    )
    if (isOver) return step
  }
  return most
}

export type Drowned = ReturnType<typeof findDrowned>

export const findDrowned = (
  told: readonly Told[],
  /** What comes out, and of that only the warnings, the music and all else. */
  [mix, ...parts]: readonly Float32Array[],
  rate: number,
  lead: number,
  /** How loud the parts would come out if nothing turned them down. */
  gain: number,
) => {
  const [warnings, music, others] = parts.map((one) => bandsOf(one, rate))
  const frameAt = (step: number) =>
    Math.round(((lead + step / STEPS_PER_SECOND) * rate) / STEP)
  const warned = told.flatMap(({ cues }, step) =>
    cues
      .filter((cue) => rankOf(cue) === "warning")
      .map((cue) => {
        const until = endOf(told, step, cue)
        const [first, last] = [frameAt(step), frameAt(until)]
        const all = warnings.slice(first, last).map(sumOf)
        const most = Math.max(...all)
        const frames = all
          .map((loud, i) => ({ loud, at: first + i }))
          .filter(({ loud }) => dB(loud) > dB(most) - 15)
        const outOf = (masks: readonly Float64Array[][]) =>
          frames.map(({ at }) =>
            standsOut(
              warnings[at],
              masks.map((mask) => mask[at]),
            ),
          )
        const heardIn = (masks: readonly Float64Array[][]) =>
          outOf(masks).filter((out) => out > STANDS_OUT).length /
          (frames.length || 1)
        const around = told
          .slice(Math.max(0, step - 9), until)
          .flatMap((one) => one.cues)
          .filter((one) => rankOf(one) === "other" && one.type !== "hush")
          .map(({ type }) => type)
        return {
          name: nameOf(cue),
          at: step / STEPS_PER_SECOND,
          seconds: (until - step) / STEPS_PER_SECOND,
          loud: dB(most),
          out: partOf(outOf([music, others]), 0.5),
          heard: heardIn([music, others]),
          overMusic: heardIn([music]),
          overOthers: heardIn([others]),
          around,
        }
      }),
  )
  const fair = warned.filter(
    ({ at, seconds }) =>
      seconds >= SHORTEST_WARNING &&
      (at + seconds) * STEPS_PER_SECOND <= told.length,
  )

  const busy = told.map(({ cues }) =>
    cues.filter(({ type }) => type !== "hush").map(({ type }) => type),
  )
  const atOnce = busy.map((_, step) =>
    busy.slice(step, step + AT_ONCE_SECONDS * STEPS_PER_SECOND).flat(),
  )
  const most = atOnce.toSorted((a, b) => b.length - a.length)[0]
  const musicOut = music
    .map((own, at) => standsOut(own, [warnings[at], others[at]]))
    .filter((_, at) => sumOf(music[at]) > 1e-9)
  const levels = [warnings, music, others].map((one) =>
    one.map((bands) => dB(sumOf(bands))),
  )
  const bent: { loud: number; down: number }[] = []
  for (let from = 0; from + STEP < mix.length; from += STEP) {
    let [is, would] = [0, 0]
    for (let i = from; i < from + STEP; i += 1) {
      is += (mix[i + LATE] ?? 0) ** 2
      would += ((parts[0][i] + parts[1][i] + parts[2][i]) * gain) ** 2
    }
    bent.push({ loud: dB(would / STEP), down: dB(would) - dB(is) })
  }
  // The limiter also turns all up by a little, which shows where it has nothing to do.
  const usual = partOf(
    bent.filter(({ loud }) => loud > -50 && loud < -35).map(({ down }) => down),
    0.5,
  )
  const turnedDown = bent
    .filter(({ loud }) => loud > -35)
    .map(({ down }) => down - usual)
  return {
    warned: fair,
    musicHeard:
      musicOut.filter((out) => out > 0).length / (musicOut.length || 1),
    musicLevel: partOf(levels[1], 0.5),
    othersLevel: partOf(levels[2], 0.9),
    warningsLevel: partOf(
      fair.map(({ loud }) => loud),
      0.5,
    ),
    mostAtOnce: most,
    crowded: atOnce.filter(({ length }) => length >= 6).length / told.length,
    turnedDown: partOf(turnedDown, 0.95),
    turnedDownMost: partOf(turnedDown, 0.999),
    peak: mix.reduce((top, one) => Math.max(top, Math.abs(one)), 0),
  }
}

const percent = (part: number) => `${Math.round(part * 100)}%`.padStart(5)

/** All of it as a table, and the warnings that were drowned. */
export const tell = (fights: readonly (readonly [string, Drowned])[]) => {
  const rows = fights.map(([name, one]) => {
    const { warned } = one
    const lost = warned.filter(({ heard }) => heard < ENOUGH).length
    return [
      name.padEnd(22),
      String(warned.length).padStart(4),
      String(lost).padStart(4),
      partOf(
        warned.map(({ out }) => out),
        0.5,
      )
        .toFixed(0)
        .padStart(5),
      partOf(
        warned.map(({ out }) => out),
        0.1,
      )
        .toFixed(0)
        .padStart(5),
      percent(one.musicHeard),
      one.musicLevel.toFixed(0).padStart(5),
      one.warningsLevel.toFixed(0).padStart(5),
      one.othersLevel.toFixed(0).padStart(5),
      String(one.mostAtOnce.length).padStart(4),
      one.turnedDown.toFixed(1).padStart(5),
      one.turnedDownMost.toFixed(1).padStart(5),
      one.peak.toFixed(2),
    ].join(" ")
  })
  const all = fights.flatMap(([, { warned }]) => warned)
  const lost = all.filter(({ heard }) => heard < ENOUGH)
  const byName = Map.groupBy(all, ({ name }) => name)
  const worst = [...byName]
    .map(([name, ones]) => ({
      name,
      count: ones.length,
      lost: ones.filter(({ heard }) => heard < ENOUGH).length,
      byMusic: ones.filter(({ overMusic }) => overMusic < ENOUGH).length,
      byOthers: ones.filter(({ overOthers }) => overOthers < ENOUGH).length,
      out: partOf(
        ones.map(({ out }) => out),
        0.5,
      ),
      loud: partOf(
        ones.map(({ loud }) => loud),
        0.5,
      ),
    }))
    .toSorted((a, b) => b.lost - a.lost || a.out - b.out)
  const drowners = Map.groupBy(
    lost.flatMap(({ around }) => [...new Set(around)]),
    (type) => type,
  )
  return [
    `${"".padEnd(22)} warn lost   mid  weak music  mus  warn  else once down most peak`,
    ...rows,
    `\n${lost.length} of ${all.length} warnings are drowned`,
    `by the music alone ${all.filter(({ overMusic }) => overMusic < ENOUGH).length}, by all else alone ${all.filter(({ overOthers }) => overOthers < ENOUGH).length}`,
    "\nWarning, how often, drowned, by music, by others, dB it stands out, dB(A)",
    ...worst.map(({ name, count, lost: gone, byMusic, byOthers, out, loud }) =>
      [
        name.padEnd(26),
        count,
        gone,
        byMusic,
        byOthers,
        out.toFixed(0),
        loud.toFixed(0),
      ].join("\t"),
    ),
    "\nHeard while one is drowned",
    ...[...drowners]
      .map(([type, ones]) => [type, ones.length] as const)
      .toSorted((a, b) => b[1] - a[1])
      .slice(0, 16)
      .map(([type, count]) => `${count}\t${type}`),
  ].join("\n")
}
