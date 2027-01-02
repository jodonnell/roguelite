/*
 * One string under a bow, step by step as in the real one. The hair drags the string
 * along until it is torn off and slips back, once in every turn of the wave. So
 * nobody has to draw how a note starts, scratches or gets brighter: that follows from how
 * fast, how hard and where the bow is.
 */

/** What the bow and the left hand do just now. */
export type Touch = {
  /** In hertz. */
  pitch: number
  /** How fast the bow goes, in meters a second. Below 0 it goes the other way. */
  speed: number
  /** How hard it presses: at 1 the string would only just still sing. */
  press: number
  /** Where it is, as a part of the string from the bridge on. */
  place: number
}

/** How the hair grips: at rest, while it slips fast, and how soon it lets go. */
const GRIPS = 0.8
const SLIPS = 0.3
const LETS_GO = 0.12
/** The hair is rough, and so its grip is never quite even. */
const ROUGH = 0.045

/**
 * So many steps are at least between the bow and an end. Any nearer, a step would be read
 * that isn't there yet, and the string would feed itself until it howls.
 */
const NEAREST = 2

const POWER = 12
const LENGTH = 1 << POWER
const MASK = LENGTH - 1

/** A wave on its way along the string and back, and what it is after so many steps. */
const createWay = () => {
  const samples = new Float32Array(LENGTH)
  let head = 0
  return {
    push(value: number) {
      head = (head + 1) & MASK
      samples[head] = value
    },
    /** What was pushed `delay` steps ago, also between two steps. */
    read(delay: number) {
      const whole = Math.floor(delay)
      const t = delay - whole
      const from = head - whole
      const a = samples[(from + 1) & MASK]
      const b = samples[from & MASK]
      const c = samples[(from - 1) & MASK]
      const d = samples[(from - 2) & MASK]
      const near = t * (t - 1)
      const far = (t + 1) * (t - 2)
      return (
        (near * ((t + 1) * d - (t - 2) * a)) / 6 +
        (far * ((t - 1) * b - t * c)) / 2
      )
    },
  }
}

export type StringKind = Readonly<{
  /** What of a wave comes back from the bridge and from the finger. */
  bridge: number
  finger: number
  /** How dull each of them makes it, from 0 to 1. */
  soft: number
}>

export const createString = (
  sampleRate: number,
  { bridge, finger, soft }: StringKind,
  random: () => number,
) => {
  const toBridge = createWay()
  const toFinger = createWay()
  // As dull as at 44100 steps a second, however many there are.
  const pole = soft ** (44100 / sampleRate)
  /** A finger moves, and never jumps. */
  const slowly = 1 / (0.12 * sampleRate)
  let atBridge = 0
  let atFinger = 0
  let isStuck = true
  let grain = 0
  /** What the ear of the player corrects: a pressed string gets a little flat. */
  let trim = 0
  let trimmed = 0
  let sinceSlip = 0
  let slips = 0
  let turns = 0

  const listen = (period: number) => {
    // It has let go once more. Over some turns that tells the true pitch.
    if (sinceSlip < period * 0.6) return
    turns += sinceSlip
    slips += 1
    sinceSlip = 0
    if (slips < 12) return
    const off = turns / slips - period
    if (Math.abs(off) < period * 0.03) trim -= off * 0.3
    trim = Math.max(-period * 0.03, Math.min(period * 0.03, trim))
    slips = 0
    turns = 0
  }

  return ({ pitch, speed, press, place }: Touch): number => {
    const period = sampleRate / pitch
    // Both ends dull the wave, and that holds it up a little.
    const held = (2 * pole) / (1 - pole)
    trimmed += slowly * (trim - trimmed)
    const around = period + trimmed - held
    const near = Math.max(NEAREST, around * place)
    const far = around - near
    const fromBridge = toBridge.read(near - 1)
    const fromFinger = toFinger.read(Math.max(NEAREST, far) - 1)
    atBridge += (1 - pole) * (fromBridge - atBridge)
    atFinger += (1 - pole) * (fromFinger - atFinger)
    const inBridge = -bridge * atBridge
    const inFinger = -finger * atFinger
    const string = inBridge + inFinger

    grain += 0.35 * (random() * 2 - 1 - grain)
    const force =
      ((press * Math.abs(speed)) / (place * (GRIPS - SLIPS))) *
      (1 + ROUGH * 2 * grain)
    const way = speed < 0 ? -1 : 1
    const lag = (speed - string) * way
    let push = 0
    sinceSlip += 1
    if (force > 1e-7) {
      const b = lag - force * SLIPS - LETS_GO
      const c = LETS_GO * (lag - force * GRIPS)
      const root = b * b + 4 * c
      const slip = root > 0 ? (b + Math.sqrt(root)) / 2 : -1
      const holds = Math.abs(lag) <= force * GRIPS
      if (isStuck ? holds : slip <= 0 && holds) {
        isStuck = true
        push = lag
      } else if (slip > 0) {
        if (isStuck) listen(period)
        isStuck = false
        push = lag - slip
      } else {
        // It is dragged from the wrong side, as when the bow has just turned.
        isStuck = false
        push = Math.sign(lag) * Math.min(Math.abs(lag), force * SLIPS)
      }
    }
    push *= way
    toBridge.push(inFinger + push)
    toFinger.push(inBridge + push)
    return atBridge
  }
}
