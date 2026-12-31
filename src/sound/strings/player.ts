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
  /** From 0 to 1. How loud it is at first, in the middle and in the end. */
  loud: readonly [number, number, number]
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
  /** How much hair is heard on the string. */
  hair: number
}>

/** The strings of a violin, a viola and a cello, from thin to thick. */
export const THIN: StringKind = { bridge: 0.985, finger: 0.98, soft: 0.3 }
export const THICK: StringKind = { bridge: 0.987, finger: 0.98, soft: 0.42 }

/** How often the hands are asked what they do, in samples. */
const EVERY = 16
/** So far a bow goes, in meters, until it has to turn. */
const BOW = 0.58
const REACH = 0.5
/** A bow that gets going faster than this gives a push, and not a long note. */
const SHORT = 0.06

const about = (random: () => number, value: number, part: number) =>
  value * (1 + (random() * 2 - 1) * part)

/** Goes from value to value in a way that has no corners. */
const smooth = (from: number, to: number, part: number) => {
  const t = Math.max(0, Math.min(1, part))
  return from + (to - from) * t * t * (3 - 2 * t)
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

/** Plays all of these notes, one after the other. What comes out has yet to go through wood. */
export const playNotes = (
  written: readonly Note[],
  person: Person,
  {
    sampleRate,
    seconds,
    random,
  }: Readonly<{
    sampleRate: number
    seconds: number
    random: () => number
  }>,
): Float32Array<ArrayBuffer> => {
  const out = new Float32Array(Math.ceil(seconds * sampleRate))
  const sound = createString(sampleRate, person.string, random)
  const step = EVERY / sampleRate
  const notes = written.map((note) => ({
    ...note,
    at: Math.max(0, note.at + person.late + (random() * 2 - 1) * person.uneven),
    off: (random() * 2 - 1) * 4,
    waits: about(random, Math.min(0.55, note.seconds * 0.3), 0.4),
    deep: about(random, 1, 0.25),
  }))
  const tune = createWander(random, 0.7, step)
  const arm = createWander(random, 0.28, step)
  const wrist = createWander(random, 0.5, step)
  const touch: Touch = {
    pitch: notes[0]?.pitch ?? 440,
    speed: 0,
    press: 0,
    place: 0.12,
  }
  let next = 0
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

  for (let i = 0; i < out.length; i += EVERY) {
    const now = i / sampleRate
    const following = notes[next]
    if (following && now >= following.at) {
      const before = notes[next - 1]
      const isBound =
        following.isBound && before && now < before.at + before.seconds + 0.3
      if (!isBound) {
        way = -way
        used = 0
      }
      pitchFrom = before ? touch.pitch : following.pitch
      next += 1
    }
    const note = notes[next - 1]
    let level = 0
    if (note) {
      const { at, bites = 0.2, lifts = 0.12 } = note
      const since = now - at
      const [first, middle, last] = note.loud
      const part = since / note.seconds
      level =
        part < REACH
          ? smooth(first, middle, part / REACH)
          : smooth(middle, last, (part - REACH) / (1 - REACH))
      if (!note.isBound) level *= smooth(0.12, 1, since / bites)
      const over = since - note.seconds
      if (over > 0) level *= Math.max(0, 1 - over / lifts)
      // The finger goes to its place, and then it feels for it.
      const goes = note.slides ?? about(random, 0.028, 0.02)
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
        (0.45 + 0.65 * level)
      // It goes down from the note further than up.
      const tremor = (Math.sin(phase) - 0.25) * person.cents * shakes
      const cents = person.off + note.off + tune() * person.wanders + tremor
      touch.pitch = 2 ** (there + cents / 1200)
    }
    // An arm is heavy, and doesn't turn at once.
    const wanted = level > 0 ? 0.035 + 0.3 * level ** 1.25 : 0
    const even = 1 + 0.07 * arm()
    used += speed * step
    if (used > BOW * (1 + 0.1 * tune())) {
      way = -way
      used = 0
    }
    turned += (1 - Math.exp(-step / 0.016)) * (way - turned)
    speed += (1 - Math.exp(-step / 0.02)) * (wanted * even - speed)
    const isShort = (note?.bites ?? 1) < SHORT
    // A short stroke on a thick string is light, or it would only scratch.
    const pressed = level > 0.004 ? (isShort ? 0.24 : 0.32) + 0.2 * level : 0
    press += (1 - Math.exp(-step / 0.022)) * (pressed - press)
    touch.speed = speed * turned
    touch.press = press * (0.6 + 0.4 * Math.abs(turned)) * (1 + 0.08 * arm())
    touch.place =
      0.165 - 0.075 * level + 0.006 * wrist() + (isShort ? 0.015 : 0)
    // Softly played, it is darker: the hair lies flat, and rounds each wave.
    soft += 0.1 * (0.1 + 0.66 * level ** 0.8 - soft)

    const end = Math.min(out.length, i + EVERY)
    const hair = person.hair * Math.abs(touch.speed) * (0.5 + press)
    for (let j = i; j < end; j += 1) {
      const raw = sound(touch)
      hiss += 0.55 * (random() * 2 - 1 - hiss)
      dark += soft * (raw + hiss * hair - dark)
      darker += soft * (dark - darker)
      // What stands still isn't heard.
      still += 0.004 * (darker - still)
      out[j] = darker - still
    }
  }
  return out
}
