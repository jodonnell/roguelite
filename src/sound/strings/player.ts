import { createString, type StringKind, type Touch } from "./bowed"

/*
 * Somebody who plays a string. The notes say what is wanted. How it comes about is up to
 * the hands: they are never quite in time or in tune, run out of bow and have to turn
 * it, and begin to tremble only when a note has been there for a while.
 */

/** A note as it is written. */
export type Note = Readonly<{
  /** When it begins, and for how long it is held, in seconds. */
  at: number
  seconds: number
  pitch: number
  /** From 0 to 1. How loud it is at first, in the end, and at even times between. */
  loud: readonly number[]
  /** The bow goes on from the note before, and only the finger moves. */
  isBound?: boolean
  /** The finger slides here from the note before, for so many seconds. */
  slides?: number
  /** How much the hand trembles, where 1 is as usual. */
  trembles?: number
  /** In so many seconds the bow gets going. The shorter, the harder it bites. */
  bites?: number
  /** In so many it is lifted. */
  lifts?: number
  /** All of it is so much louder or softer, without being played in another way. */
  level?: number
  /** How loudly the player breathes in before it. */
  breath?: number
}>

export type Person = Readonly<{
  string: StringKind
  /** Hundredths of a half tone that it is off, and by how much it wanders. */
  off: number
  wanders: number
  /** So many seconds behind the others, and by how much that varies. */
  late: number
  uneven: number
  /** Turns of the hand in a second, and how far each goes. */
  rate: number
  cents: number
  /** How much each long note comes and goes, although nobody asked for it. */
  sways: number
  /** How much hair is heard on the string. */
  hair: number
}>

/** The strings of a violin, a viola and a cello, from thin to thick. */
export const THIN: StringKind = { bridge: 0.985, finger: 0.98, soft: 0.3 }
export const THICK: StringKind = { bridge: 0.987, finger: 0.98, soft: 0.42 }

/** How often the hands are asked what they do, in samples. */
const EVERY = 32
/** So far a bow goes, in meters, until it has to turn. */
const BOW = 0.58
/** A player is in another mood after about so many seconds. */
const MOOD_SECONDS = 2.4
/** A string that nobody bows is silent after so many seconds. */
const RINGS_FOR = 1.5
/** A bow that gets going faster than this gives a push, and not a long note. */
const SHORT = 0.06
/** So long somebody breathes in before a note. */
const BREATH_SECONDS = 0.75

const about = (random: () => number, value: number, part: number) =>
  value * (1 + (random() * 2 - 1) * part)

/** Goes from value to value in a way that has no corners. */
const smooth = (from: number, to: number, part: number) => {
  const t = Math.max(0, Math.min(1, part))
  return from + (to - from) * t * t * (3 - 2 * t)
}

/** Where it is on a way over these values, which are evenly apart. */
const along = (values: readonly number[], part: number) => {
  const at = Math.max(0, Math.min(1, part)) * (values.length - 1)
  const i = Math.min(values.length - 2, Math.floor(at))
  return smooth(values[i], values[i + 1], at - i)
}

/** Something that wanders about 0 by chance, about as far as 1. */
const createWander = (random: () => number, seconds: number, step: number) => {
  let now = 0
  let to = 0
  const pull = 1 - Math.exp(-step / seconds)
  return () => {
    to += pull * ((random() * 2 - 1) * Math.sqrt(6 / pull) - to)
    now += Math.min(1, pull * 3) * (to - now)
    return now
  }
}

type Asked = Note & Readonly<{ off: number; waits: number; deep: number }>

/** Somebody at a string. What comes out has yet to go through wood. */
export const createPlayer = (
  person: Person,
  sampleRate: number,
  random: () => number,
) => {
  const sound = createString(sampleRate, person.string, random)
  const step = EVERY / sampleRate
  /** How much of the way the arm and the hand go in one step. */
  const [turns, speeds, presses] = [0.016, 0.02, 0.022].map(
    (seconds) => 1 - Math.exp(-step / seconds),
  )
  /** What is to be played yet, and what is played now or was the last. */
  let coming: Asked[] = []
  let note: Asked | undefined
  let lifted = Infinity
  let liftsIn = 0
  const tune = createWander(random, 0.7, step)
  const arm = createWander(random, 0.28, step)
  const wrist = createWander(random, 0.5, step)
  const mood = createWander(random, MOOD_SECONDS, step)
  const color = createWander(random, MOOD_SECONDS, step)
  const touch: Touch = { pitch: 440, speed: 0, press: 0, place: 0.12 }
  let phase = random() * 6
  let way = random() < 0.5 ? 1 : -1
  let turned = way
  let used = 0
  let speed = 0
  let press = 0
  let dark = 0
  let darker = 0
  let still = 0
  let hiss = 0
  let soft = 0.2
  let pitchFrom = touch.pitch
  let goes = 0.03
  let silentFor = 1
  let level = 1
  let air = 0
  let deeper = 0

  /** Air through a nose: noise that is neither high nor low, and swells. */
  const breathe = (
    out: Float32Array,
    from: number,
    to: number,
    now: number,
  ) => {
    const [next] = coming
    if (!next?.breath) return
    const part = 1 - (next.at - now) / BREATH_SECONDS
    if (part <= 0 || part >= 1) return
    const loud = next.breath * Math.sin(Math.PI * part ** 1.6) ** 2
    for (let i = from; i < to; i += 1) {
      air += 0.22 * (random() * 2 - 1 - air)
      deeper += 0.05 * (air - deeper)
      out[i] += (air - deeper) * loud
    }
  }

  const begin = (following: Asked, now: number) => {
    const isBound =
      following.isBound && note && now < note.at + note.seconds + 0.3
    if (!isBound) {
      way = -way
      used = 0
    }
    pitchFrom = note ? touch.pitch : following.pitch
    goes = following.slides ?? about(random, 0.028, 0.5)
    if (following.at > lifted) lifted = Infinity
    note = isBound ? following : { ...following, isBound: false }
  }

  const fill = (out: Float32Array, from: number, to: number, now: number) => {
    while (coming.length > 0 && now >= coming[0].at) begin(coming.shift()!, now)
    breathe(out, from, to, now)
    let loud = 0
    if (note) {
      const { at, bites = 0.2, lifts = 0.12 } = note
      const since = now - at
      loud = along(note.loud, since / note.seconds)
      loud *= Math.max(0.4, 1 + person.sways * mood())
      if (!note.isBound) loud *= smooth(0.12, 1, since / bites)
      const over = since - note.seconds
      if (over > 0) loud *= Math.max(0, 1 - over / lifts)
      if (now > lifted) loud *= Math.max(0, 1 - (now - lifted) / liftsIn)
      // The finger goes to its place, and then it feels for it.
      const there = smooth(
        Math.log2(pitchFrom),
        Math.log2(note.pitch),
        (since + (note.slides ? goes * 0.45 : 0)) / goes,
      )
      phase += 2 * Math.PI * step * person.rate * (1 + 0.1 * wrist())
      const shakes =
        smooth(0, 1, (since - note.waits) / 0.9) *
        (note.trembles ?? 1) *
        note.deep *
        Math.max(0.2, 1 + 0.4 * color()) *
        (0.45 + 0.65 * loud)
      // It goes down from the note further than up.
      const tremor = (Math.sin(phase) - 0.25) * person.cents * shakes
      const cents = person.off + note.off + tune() * person.wanders + tremor
      touch.pitch = 2 ** (there + cents / 1200)
    }
    // An arm is heavy, and doesn't turn at once.
    const wanted = loud > 0 ? 0.035 + 0.3 * loud ** 1.25 : 0
    const even = 1 + 0.07 * arm()
    used += speed * step
    if (used > BOW * (1 + 0.1 * tune())) {
      way = -way
      used = 0
    }
    turned += turns * (way - turned)
    speed += speeds * (wanted * even - speed)
    const isShort = (note?.bites ?? 1) < SHORT
    // A short stroke on a thick string is light, or it would only scratch.
    const pressed = loud > 0.004 ? (isShort ? 0.24 : 0.32) + 0.2 * loud : 0
    press += presses * (pressed - press)
    touch.speed = speed * turned
    touch.press = press * (0.6 + 0.4 * Math.abs(turned)) * (1 + 0.08 * arm())
    touch.place = 0.165 - 0.075 * loud + 0.012 * wrist() + (isShort ? 0.015 : 0)
    // Softly played, it is darker: the hair lies flat, and rounds each wave.
    soft += 0.18 * (0.1 + 0.66 * loud ** 0.8 - soft)

    level += speeds * ((note?.level ?? 1) - level)
    const hair = person.hair * Math.abs(touch.speed) * (0.5 + press)
    for (let j = from; j < to; j += 1) {
      const raw = sound(touch)
      hiss += 0.55 * (random() * 2 - 1 - hiss)
      dark += soft * (raw + hiss * hair - dark)
      darker += soft * (dark - darker)
      // What stands still isn't heard.
      still += 0.004 * (darker - still)
      out[j] += (darker - still) * level
    }
    silentFor = loud > 0 ? 0 : silentFor + (to - from) / sampleRate
  }

  return {
    /** Asks for a note, which begins later than all that were asked for before. */
    ask(wanted: Note) {
      const planned =
        wanted.at + person.late + (random() * 2 - 1) * person.uneven
      // Nobody is so early as to be cut off with what was before.
      const at = lifted < Infinity ? Math.max(planned, lifted + 0.001) : planned
      coming.push({
        ...wanted,
        at,
        off: (random() * 2 - 1) * 4,
        waits: about(random, Math.min(0.55, wanted.seconds * 0.3), 0.4),
        deep: about(random, 1, 0.25),
      })
    },
    /** Lifts the bow at this time, and forgets what else was asked for. */
    lift(at: number, seconds: number) {
      coming = coming.filter((one) => one.at < at)
      lifted = at
      liftsIn = seconds
    },
    /** Adds what is heard from `now` on to these samples, if there is anything. */
    play(out: Float32Array, now: number): boolean {
      // The string has rung out long ago, and there is nothing to work out.
      const end = now + out.length / sampleRate
      if (silentFor > RINGS_FOR && !(coming[0]?.at - BREATH_SECONDS < end)) {
        return false
      }
      for (let i = 0; i < out.length; i += EVERY) {
        fill(out, i, Math.min(out.length, i + EVERY), now + i / sampleRate)
      }
      return true
    },
  }
}
