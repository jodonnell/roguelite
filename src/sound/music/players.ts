import type { Sung } from "../strings/orchestra"

/*
 * A voice, and the deep bass. What makes these notes live is what happens while they
 * last: they come out of nothing, get brighter as they get louder, begin to tremble only
 * after a while, and are let go.
 */

/** Where a player stands, and what it bows or breathes with. */
type Seat = Readonly<{
  context: BaseAudioContext
  out: AudioNode
}>

type Player = (seat: Seat, note: Sung) => void

/** What a throat gives, before the mouth has made an "oo" of it. */
const THROAT = Array.from({ length: 20 }, (_, i) => 1 / (i + 1) ** 1.35)

const waves = new WeakMap<
  BaseAudioContext,
  Map<readonly number[], PeriodicWave>
>()
const waveOf = (context: BaseAudioContext, tones: readonly number[]) => {
  const known = waves.get(context) ?? new Map<readonly number[], PeriodicWave>()
  waves.set(context, known)
  const made =
    known.get(tones) ??
    context.createPeriodicWave(
      new Float32Array(tones.length + 1),
      Float32Array.from([0, ...tones]),
      { disableNormalization: true },
    )
  known.set(tones, made)
  return made
}

/** Something that drifts to and fro by chance, in so many turns a second. */
const drift = (seconds: number, turns: number, middle: number, far: number) => {
  const points = Math.max(2, Math.ceil(seconds * turns) + 1)
  return Float32Array.from(
    { length: points },
    () => middle + (Math.random() * 2 - 1) * far,
  )
}

/** Nobody does the same thing twice. */
const about = (value: number, part: number) =>
  value * (1 + (Math.random() * 2 - 1) * part)

type Breath = Readonly<{
  /** The seconds in which it gets loud, and in which it is let go. */
  attack: number
  release: number
  /** How much of its loudness it begins with and ends with: it swells between. */
  first: number
  last: number
}>

/**
 * A gain that does with a note what an arm does, and a filter that opens as it gets
 * louder. Both are at their height in the middle of the note.
 */
const bowing = (
  { context, out }: Seat,
  { at, seconds, loud, pitch }: Sung,
  { attack, release, first, last }: Breath,
  /** How far it is open at its loudest, in hertz above its own pitch. */
  open: number,
) => {
  const rise = Math.min(attack, seconds * 0.45)
  const top = at + Math.max(rise + 0.02, seconds * 0.5)
  const held = Math.max(top + 0.02, at + seconds)
  const end = held + release * 1.6
  const node = context.createGain()
  node.gain.setValueAtTime(0, at)
  // Not in a straight line: that is how an organ begins.
  node.gain.setTargetAtTime(loud * first, at, rise / 2.5)
  node.gain.setTargetAtTime(loud, at + rise, (top - at - rise) / 2 + 0.01)
  node.gain.setTargetAtTime(loud * last, top, (held - top) / 1.5)
  node.gain.setTargetAtTime(0, held, release / 4)
  node.connect(out)
  const bright = context.createBiquadFilter()
  bright.type = "lowpass"
  bright.Q.value = 0.3
  const { frequency } = bright
  frequency.setValueAtTime(pitch + open * 0.2, at)
  frequency.setTargetAtTime(pitch + open, at, Math.max(0.05, seconds * 0.22))
  frequency.setTargetAtTime(pitch + open * 0.45, top, (held - top) / 1.5)
  frequency.setTargetAtTime(pitch + open * 0.15, held, release / 4)
  bright.connect(node)
  return { into: bright, end }
}

/** From so many seconds on, a note is one long bow, and else it is a pulse. */
const LONG_SECONDS = 1.2

type Tremble = Readonly<{
  /** So many times a second, by so many hundredths of a half tone. */
  rate: number
  cents: number
  /** It begins after so many seconds. */
  after: number
}>

/** One tone that a single player makes, with all that a hand does to it. */
const alone = (
  { context }: Seat,
  { pitch, from, at }: Sung,
  end: number,
  tones: readonly number[],
  { rate, cents, after }: Tremble,
) => {
  const long = end - at
  const source = context.createOscillator()
  source.setPeriodicWave(waveOf(context, tones))
  // A finger that goes to the next note is heard, if only just.
  const start = from ? pitch * (from / pitch) ** 0.3 : pitch * 0.993
  source.frequency.setValueAtTime(start, at)
  source.frequency.setTargetAtTime(pitch, at, from ? 0.035 : 0.05)
  source.detune.setValueCurveAtTime(drift(long, 1.8, 0, 4), at, long)
  const vibrato = context.createOscillator()
  vibrato.frequency.setValueCurveAtTime(drift(long, 1.2, rate, 0.45), at, long)
  const depth = context.createGain()
  depth.gain.setValueAtTime(0, at)
  depth.gain.setTargetAtTime(about(cents, 0.2), at + after, 0.45)
  vibrato.connect(depth).connect(source.detune)
  const arm = context.createGain()
  arm.gain.setValueCurveAtTime(drift(long, 3, 1, 0.09), at, long)
  source.connect(arm)
  for (const one of [source, vibrato]) {
    one.start(at)
    one.stop(end)
  }
  return arm
}

/** Somebody far off, without words. */
export const voice: Player = (seat, note) => {
  const { seconds } = note
  const breath = { attack: 0.8, release: 1.2, first: 0.7, last: 0.5 }
  const { into, end } = bowing(seat, note, breath, 2600)
  for (let i = 0; i < 2; i += 1) {
    const after = Math.min(0.8, seconds * 0.4)
    const one = { ...note, at: note.at + i * 0.07 }
    alone(seat, one, end, THROAT, { rate: 5, cents: 14, after }).connect(into)
  }
}

/** Hardly more than its lowest tone, and a second one that small speakers can play. */
const DEEP = [1, 0.32, 0.12, 0.05]

/** A bass that is felt more than heard. A second one drifts against it, softly. */
export const deep: Player = (seat, note) => {
  const { context } = seat
  const { at, seconds, pitch } = note
  const isLong = seconds >= LONG_SECONDS
  const breath = isLong
    ? {
        attack: Math.min(1.2, seconds * 0.25),
        release: 1.2,
        first: 0.8,
        last: 0.7,
      }
    : { attack: 0.04, release: 0.26, first: 1, last: 0.5 }
  const { into, end } = bowing(seat, note, breath, 320)
  for (const [off, loud] of [
    [0, 0.8],
    [4, 0.16],
  ]) {
    const source = context.createOscillator()
    source.setPeriodicWave(waveOf(context, DEEP))
    source.frequency.value = pitch
    source.detune.value = off
    const share = context.createGain()
    share.gain.value = loud
    source.connect(share).connect(into)
    source.start(at)
    source.stop(end)
  }
}
