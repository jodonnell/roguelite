import { BOWED, drift, type Kit, nearest } from "./kit"

/*
 * All that is bowed or sung, and the deep bass. What makes these notes live is what
 * happens while they last: they come out of nothing, get brighter as they get louder,
 * begin to tremble only after a while, and are let go.
 */

/** A note as somebody plays it. */
export type Sung = Readonly<{
  pitch: number
  /** From when and for how long it is held, in seconds of the context's clock. */
  at: number
  seconds: number
  loud: number
  /** The pitch that it comes from, if it is bound to the note before. */
  from?: number
}>

/** Where a player stands, and what it bows or breathes with. */
type Seat = Readonly<{
  context: BaseAudioContext
  out: AudioNode
  noise: AudioBuffer
  kit: Kit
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

/** Hair on a string, or air: noise around one pitch, that comes and goes. */
const breathOf = (
  { context, noise }: Seat,
  at: number,
  {
    from,
    q,
    loud,
    seconds,
  }: {
    from: number
    q: number
    loud: number
    seconds: number
  },
) => {
  const source = context.createBufferSource()
  source.buffer = noise
  source.loop = true
  const band = context.createBiquadFilter()
  band.type = "bandpass"
  band.frequency.value = from
  band.Q.value = q
  const gain = context.createGain()
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(loud, at + seconds * 0.25)
  gain.gain.setTargetAtTime(0, at + seconds * 0.3, seconds * 0.25)
  source.connect(band).connect(gain)
  source.start(at, Math.random() * 1.5)
  source.stop(at + seconds * 2)
  return gain
}

/** From so many seconds on, a note is one long bow, and else it is a pulse. */
const LONG_SECONDS = 1.2

/**
 * Two desks of a section, one to each side, who come in a little apart. They bow long
 * notes slowly, and in a pulse each note is a small push that is let go at once.
 */
export const section: Player = (seat, note) => {
  const { context, kit } = seat
  const { at, pitch, seconds, loud } = note
  const isLong = seconds >= LONG_SECONDS
  const breath = isLong
    ? {
        attack: Math.min(1.5, seconds * 0.3),
        release: 1.1,
        first: 0.7,
        last: 0.6,
      }
    : { attack: 0.055, release: 0.26, first: 1, last: 0.4 }
  const key = nearest(kit.section, pitch)
  for (const side of [-1, 1]) {
    const late = at + Math.random() * (isLong ? 0.12 : 0.025)
    const place = context.createStereoPanner()
    place.pan.value = side * 0.45
    place.connect(seat.out)
    const here = { ...seat, out: place }
    const its = { ...note, at: late, loud: about(loud, 0.12) }
    const { into, end } = bowing(here, its, breath, 800 + 5200 * loud)
    const source = context.createBufferSource()
    source.buffer = key.buffer
    source.loop = true
    source.playbackRate.value = (pitch / key.pitch) * about(1, 0.0012)
    source.connect(into)
    source.start(late, Math.random() * key.buffer.duration)
    source.stop(end)
    // The bows are set on the strings.
    const set = { from: 1500 + pitch, q: 0.6, seconds: isLong ? 0.35 : 0.08 }
    breathOf(seat, late, { ...set, loud: isLong ? 0.03 : 0.06 }).connect(into)
  }
}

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

/** One violin or cello, high above the others. It holds its notes for very long. */
export const solo: Player = (seat, note) => {
  const { at, seconds, loud, pitch, from } = note
  const breath = {
    attack: from ? 0.14 : Math.min(0.9, seconds * 0.3),
    release: 0.5,
    first: 0.6,
    last: 0.5,
  }
  const { into, end } = bowing(seat, note, breath, 700 + 3000 * loud)
  const after = Math.min(0.9, seconds * 0.35)
  alone(seat, note, end, BOWED, { rate: 5.4, cents: 15, after }).connect(into)
  const hair = { from: 1200 + pitch * 2, q: 0.5, loud: 0.035 }
  breathOf(seat, at, { ...hair, seconds: seconds * 0.9 }).connect(into)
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
