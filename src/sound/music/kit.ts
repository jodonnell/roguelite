import { pitchOf } from "../scale"
import { noise, type Synth, tone } from "../synth"

/*
 * All that is struck, and strings that many play together. Each of these is made once, as the game starts, from
 * tones and noises like every other sound, and is then only played back: a note of the
 * piano has some twenty tones, and each of them dies away at a pace of its own.
 */

type Recipe = Readonly<{
  /** The notes that are made. Those between are played from the nearest. */
  roots: readonly string[]
  /** How long the first of them rings, and the last. */
  seconds: readonly [number, number]
  /** It can be held for ever, as its end leads back to its start. */
  goesRound?: boolean
  make: (synth: Synth, pitch: number, seconds: number) => void
}>

type Partial = Readonly<{
  pitch: number
  loud: number
  /** In so many seconds it falls to about a third. */
  fade: number
  attack?: number
}>

/** No tone is made that is higher than this: it would only hiss. */
const HIGHEST = 7000

/** One tone, which dies away as a string or a bell does: at once, and for long. */
const ring = (
  { context, out, at }: Synth,
  seconds: number,
  { pitch, loud, fade, attack = 0.004 }: Partial,
) => {
  if (pitch > HIGHEST || loud < 0.0008) return
  const source = context.createOscillator()
  source.frequency.value = pitch
  const gain = context.createGain()
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(loud, at + attack)
  gain.gain.setTargetAtTime(0, at + attack, fade)
  const end = at + Math.min(seconds, fade * 7)
  // So that nothing clicks where it is cut off.
  gain.gain.setTargetAtTime(0, end - 0.12, 0.03)
  source.connect(gain).connect(out)
  source.start(at)
  source.stop(end)
}

const upTo = (count: number) => Array.from({ length: count }, (_, i) => i + 1)

/**
 * A small piano with felt between its hammers and its strings. Each note has two
 * strings, which were tuned long ago: they drift apart and beat slowly.
 */
const piano = (synth: Synth, pitch: number, seconds: number) => {
  const stiff = 0.00025 * (pitch / 220) ** 0.8
  const long = 2.6 * (220 / pitch) ** 0.42
  for (const n of upTo(18)) {
    const high = n * pitch * Math.sqrt(1 + stiff * n * n)
    const struck = Math.abs(Math.sin(Math.PI * n * 0.13)) / 0.4
    const loud = (struck / n ** 1.15) * Math.exp(-high / 1500)
    const fade = long / (1 + 0.28 * (n - 1))
    const attack = 0.006
    ring(synth, seconds, { pitch: high, loud, fade: fade * 0.35, attack })
    const after = { loud: loud * 0.42, fade, attack }
    ring(synth, seconds, { pitch: high * 1.0006, ...after })
    ring(synth, seconds, { pitch: high * 0.9995, ...after })
  }
  // The felt, and the wood that the hammer sits in.
  const wood = { filter: "lowpass", attack: 0.004 } as const
  noise(synth, { ...wood, from: 260, length: 0.06, loud: 0.32 })
  noise(synth, { from: 900, q: 0.6, attack: 0.006, length: 0.03, loud: 0.035 })
}

/** The overtones of a string that is bowed, from the lowest up. */
export const BOWED = Array.from({ length: 40 }, (_, i) => 1 / (i + 1) ** 1.05)

/** Something that drifts to and fro by chance, in so many turns a second. */
export const drift = (
  seconds: number,
  turns: number,
  middle: number,
  far: number,
) => {
  const points = Math.max(2, Math.ceil(seconds * turns) + 1)
  return Float32Array.from(
    { length: points },
    () => middle + (Math.random() * 2 - 1) * far,
  )
}

const PLAYERS = 7
/** So much of the end is laid over the start, for the sound to go round. */
const SEAM_SECONDS = 1

/**
 * Seven who bow the same note, each a little out of tune in a way of their own, with
 * their own vibrato, their own arm and their own rosin. This is only what lasts of it:
 * how a note begins, swells and ends is up to whoever plays it.
 */
const section = (synth: Synth, pitch: number, seconds: number) => {
  const { context, out, at } = synth
  const count = Math.min(BOWED.length, Math.floor(9000 / pitch))
  const wave = context.createPeriodicWave(
    new Float32Array(count + 1),
    Float32Array.from([0, ...BOWED.slice(0, count)]),
    { disableNormalization: true },
  )
  const end = at + seconds
  for (const n of upTo(PLAYERS)) {
    const off = ((n - 1) / (PLAYERS - 1)) * 2 - 1
    const source = context.createOscillator()
    source.setPeriodicWave(wave)
    source.frequency.value = pitch
    source.detune.setValueCurveAtTime(
      drift(seconds, 1.6, off * 8, 5),
      at,
      seconds,
    )
    const vibrato = context.createOscillator()
    vibrato.frequency.setValueCurveAtTime(
      drift(seconds, 1, 5.3 + off * 0.5, 0.5),
      at,
      seconds,
    )
    const depth = context.createGain()
    depth.gain.setValueCurveAtTime(drift(seconds, 0.8, 8, 6), at, seconds)
    vibrato.connect(depth).connect(source.detune)
    // An arm is never quite even, and the string is brighter when it presses.
    const bright = context.createBiquadFilter()
    bright.type = "lowpass"
    bright.Q.value = 0.2
    const middle = 3000 + pitch * 2
    bright.frequency.setValueCurveAtTime(
      drift(seconds, 2.2, middle, middle * 0.4),
      at,
      seconds,
    )
    const arm = context.createGain()
    arm.gain.setValueCurveAtTime(drift(seconds, 2.6, 0.1, 0.035), at, seconds)
    source.connect(bright).connect(arm).connect(out)
    for (const one of [source, vibrato]) {
      // Each starts at another place, or all their first waves would be one.
      one.start(at)
      one.stop(end)
    }
  }
  const hair = { attack: 0.01, hold: seconds, length: 0.05 }
  noise(synth, { ...hair, from: 1900 + pitch, q: 0.5, loud: 0.016 })
  noise(synth, { ...hair, from: 4800, q: 0.7, loud: 0.009 })
}

/** A large drum under a cloth, far away: it is felt more than heard. */
const drum = (synth: Synth, pitch: number) => {
  tone(synth, {
    from: pitch * 1.35,
    to: pitch,
    attack: 0.012,
    length: 0.75,
    loud: 0.8,
  })
  tone(synth, { from: pitch * 1.59, attack: 0.01, length: 0.4, loud: 0.28 })
  tone(synth, { from: pitch * 2.14, attack: 0.008, length: 0.26, loud: 0.16 })
  const skin = { filter: "lowpass", attack: 0.006 } as const
  noise(synth, { ...skin, from: 340, length: 0.09, loud: 0.34 })
}

const RECIPES = {
  piano: {
    roots: [
      "A1",
      "D2",
      "G2",
      "C3",
      "F3",
      "Bb3",
      "Eb4",
      "Ab4",
      "C#5",
      "F#5",
      "B5",
      "E6",
    ],
    seconds: [6, 2],
    make: piano,
  },
  section: {
    roots: ["C2", "G2", "D3", "A3", "E4", "B4", "F#5", "C#6"],
    seconds: [6, 4.5],
    goesRound: true,
    make: section,
  },
  drum: { roots: ["D2"], seconds: [1.3, 1.3], make: drum },
} satisfies Record<string, Recipe>

export type KitName = keyof typeof RECIPES
type Key = Readonly<{ pitch: number; buffer: AudioBuffer }>
/** Each instrument as the notes that were made of it. */
export type Kit = Readonly<Record<KitName, readonly Key[]>>

/** None of these has high tones to lose, and all of it takes a third less room. */
const SAMPLE_RATE = 32000
/** As loud as this is the loudest moment of each note, so that all are even. */
const EVEN = 0.5

const evenly = (samples: Float32Array) => {
  const most = samples.reduce((max, one) => Math.max(max, Math.abs(one)), 1e-6)
  const { length } = samples
  const buffer = new AudioBuffer({ length, sampleRate: SAMPLE_RATE })
  buffer.copyToChannel(
    samples.map((one) => (one * EVEN) / most),
    0,
  )
  return buffer
}

/** Lays the end over the start, so that nobody hears where it goes round. */
const goRound = (samples: Float32Array, seam: number) => {
  const length = samples.length - seam
  const round = samples.slice(0, length)
  for (let i = 0; i < seam; i += 1) {
    const turn = (i / seam) * (Math.PI / 2)
    round[i] =
      samples[i] * Math.sin(turn) + samples[length + i] * Math.cos(turn)
  }
  return round
}

/** Makes one note, away from where the game runs. */
const makeKey = async (
  root: string,
  seconds: number,
  { make, goesRound = false }: Recipe,
): Promise<Key> => {
  const seam = goesRound ? SEAM_SECONDS * SAMPLE_RATE : 0
  const length = Math.ceil(seconds * SAMPLE_RATE) + seam
  const context = new OfflineAudioContext(1, length, SAMPLE_RATE)
  const pitch = pitchOf(root)
  make(
    { context, out: context.destination, at: 0 },
    pitch,
    length / SAMPLE_RATE,
  )
  const made = await context.startRendering()
  const samples = made.getChannelData(0)
  return { pitch, buffer: evenly(goesRound ? goRound(samples, seam) : samples) }
}

/**
 * Makes them all, one after the other: a context that has to wait for hundreds of tones
 * takes far longer than many small ones.
 */
export const makeKit = async (): Promise<Kit> => {
  const kit = new Map<string, readonly Key[]>()
  for (const [name, recipe] of Object.entries<Recipe>(RECIPES)) {
    const keys: Key[] = []
    const { roots } = recipe
    const [first, last] = recipe.seconds
    for (const [i, root] of roots.entries()) {
      const part = i / Math.max(1, roots.length - 1)
      keys.push(await makeKey(root, first + (last - first) * part, recipe))
    }
    kit.set(name, keys)
  }
  return Object.fromEntries(kit) as Kit
}

/** The note that has to be bent least to get to this pitch. */
export const nearest = (keys: readonly Key[], pitch: number): Key =>
  keys.reduce((best, key) =>
    Math.abs(Math.log(key.pitch / pitch)) <
    Math.abs(Math.log(best.pitch / pitch))
      ? key
      : best,
  )
