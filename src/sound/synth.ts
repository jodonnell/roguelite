/*
 * What every sound and every instrument is made of. Nothing is recorded: there are
 * tones, filtered noise and bells, and all else is put together from these.
 */

/** Where and when a sound is made. */
export type Synth = Readonly<{
  context: BaseAudioContext
  out: AudioNode
  /** When it starts, in seconds of the context's own clock. */
  at: number
  /** All its times are this much of what they say, if it hurries. */
  pace?: number
  /** All its pitches are this much of what they say, so that it varies a little. */
  tune?: number
}>

type Shape = Readonly<{
  /** It starts this many seconds later. */
  after?: number
  /** The seconds that it takes to get loud. */
  attack?: number
  /** The seconds that it stays loud. */
  hold?: number
  /** The seconds that it takes to fade, after that. */
  length: number
  loud: number
}>

type Tone = Shape &
  Readonly<{
    type?: OscillatorType
    /** Its pitch in hertz, and what that slides to by the end. */
    from: number
    to?: number
    /** Takes off what is higher than this. */
    cutoff?: number
    /** Its pitch goes up and down so many times a second, by so many hertz. */
    wobble?: Readonly<{ rate: number; depth: number }>
  }>

type Note = Readonly<{
  pitch: number
  length: number
  loud: number
  after?: number
}>

type Noise = Shape &
  Readonly<{
    filter?: "bandpass" | "lowpass" | "highpass"
    /** The pitch around which it is let through, and what that slides to. */
    from: number
    to?: number
    /** The higher, the more it whistles. */
    q?: number
  }>

/** What is left of a sound at the end of its length. Then it is let go. */
const LEFT = 0.04
/** How long that takes, as a part of the length. */
const LET_GO = 0.3
const NOISE_SECONDS = 2
/** A band lets so little through that it has to be made louder. */
const BAND_GAIN = 2.3

/** So that a sound that is heard all the time is never quite the same. */
export const vary = (value: number, part = 0.05) =>
  value * (1 + (Math.random() * 2 - 1) * part)

export const later = (synth: Synth, seconds: number): Synth => ({
  ...synth,
  at: synth.at + seconds * (synth.pace ?? 1),
})

/** The same place, where all lasts so many times as long. */
export const slower = (synth: Synth, times: number): Synth => ({
  ...synth,
  pace: (synth.pace ?? 1) * times,
})

/** The same place, where all sounds are this much of what they say. */
export const softer = (synth: Synth, part: number): Synth => {
  const gain = synth.context.createGain()
  gain.gain.value = part
  gain.connect(synth.out)
  return { ...synth, out: gain }
}

/** A gain can't fade from nothing, so what is silent isn't played at all. */
const isHeard = ({ loud }: Shape) => loud > 0

/** A gain that gets loud and fades, from `start` to `end`. */
const shaped = (
  { context, out, at, pace = 1 }: Synth,
  { after = 0, attack = 0.004, hold = 0, length, loud }: Shape,
) => {
  const start = at + after * pace
  const loudest = start + attack * pace
  const held = loudest + hold * pace
  const faded = held + length * pace
  const end = faded + length * pace * LET_GO
  const node = context.createGain()
  node.gain.setValueAtTime(0, start)
  node.gain.linearRampToValueAtTime(loud, loudest)
  node.gain.setValueAtTime(loud, held)
  node.gain.exponentialRampToValueAtTime(loud * LEFT, faded)
  node.gain.linearRampToValueAtTime(0, end)
  node.connect(out)
  return { node, start, end }
}

const filterOf = (
  context: BaseAudioContext,
  type: BiquadFilterType,
  frequency: number,
  q = 0.7,
) => {
  const filter = context.createBiquadFilter()
  filter.type = type
  filter.frequency.value = frequency
  filter.Q.value = q
  return filter
}

const slide = (
  param: AudioParam,
  from: number,
  to: number,
  start: number,
  end: number,
) => {
  param.setValueAtTime(from, start)
  if (to !== from) param.exponentialRampToValueAtTime(to, end)
}

export const tone = (synth: Synth, options: Tone) => {
  const { type = "sine", from, to = from, cutoff, wobble } = options
  const { context, tune = 1 } = synth
  if (!isHeard(options)) return
  const { node, start, end } = shaped(synth, options)
  const source = context.createOscillator()
  source.type = type
  slide(source.frequency, from * tune, to * tune, start, end)
  if (cutoff) {
    source.connect(filterOf(context, "lowpass", cutoff)).connect(node)
  } else source.connect(node)
  if (wobble) {
    const wobbler = context.createOscillator()
    const depth = context.createGain()
    wobbler.frequency.value = wobble.rate
    depth.gain.value = wobble.depth
    wobbler.connect(depth).connect(source.frequency)
    wobbler.start(start)
    wobbler.stop(end)
  }
  source.start(start)
  source.stop(end)
}

const noises = new WeakMap<BaseAudioContext, AudioBuffer>()
/** The same two seconds of noise for all, each time from another place in it. */
const noiseOf = (context: BaseAudioContext): AudioBuffer => {
  const made = noises.get(context)
  if (made) return made
  const { sampleRate } = context
  const buffer = context.createBuffer(1, NOISE_SECONDS * sampleRate, sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1
  noises.set(context, buffer)
  return buffer
}

export const noise = (synth: Synth, options: Noise) => {
  const { filter = "bandpass", from, to = from, q = 1 } = options
  const { context, tune = 1 } = synth
  if (!isHeard(options)) return
  const loud = options.loud * (filter === "bandpass" ? BAND_GAIN : 1)
  const { node, start, end } = shaped(synth, { ...options, loud })
  const source = context.createBufferSource()
  source.buffer = noiseOf(context)
  source.loop = true
  const through = filterOf(context, filter, from * tune, q)
  slide(through.frequency, from * tune, to * tune, start, end)
  source.connect(through).connect(node)
  source.start(start, Math.random() * NOISE_SECONDS)
  source.stop(end)
}

/** The tones of a bar of metal, which has no ring of a bell to it. */
const BAR_TONES = [
  [1, 1, 1],
  [2.76, 0.45, 0.5],
  [5.4, 0.16, 0.22],
] as const

export const bar = (synth: Synth, { pitch, length, loud, after }: Note) => {
  for (const [high, part, long] of BAR_TONES) {
    const shape = { after, length: length * long, loud: loud * part }
    tone(synth, { from: pitch * high, attack: 0.002, ...shape })
  }
}

/** The tones of a cast bell: how high, how loud and how long each of them is. */
const BELL_TONES = [
  [0.5, 0.35, 1],
  [1, 0.6, 0.8],
  [1.19, 0.4, 0.62],
  [1.5, 0.22, 0.5],
  [2, 0.4, 0.42],
  [2.52, 0.22, 0.26],
  [3.01, 0.16, 0.2],
  [4.17, 0.12, 0.12],
] as const

/** A bell. The one that is `bent` is cracked, and rings a little sour. */
export const bell = (
  synth: Synth,
  { pitch, length, loud, after, bent = 0 }: Note & Readonly<{ bent?: number }>,
) => {
  BELL_TONES.forEach(([high, part, long], i) => {
    const from = pitch * high * (1 + (i % 2 ? bent : -bent))
    tone(synth, {
      from,
      after,
      attack: 0.002,
      length: length * long,
      loud: loud * part,
    })
  })
}
