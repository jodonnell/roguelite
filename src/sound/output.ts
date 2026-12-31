import { MOST_VOLUME, type Volume } from "@/src/session/volume"
import type { Synth } from "./synth"

/** Where sounds go in. Some of each echoes in the castle's halls. */
export type Output = Readonly<{
  /** How loud all of it is, and how loud the music is within it. */
  all: GainNode
  effects: GainNode
  /** The music is played dry, as its drums and its bass want no hall. */
  music: GainNode
  /** Those of its players who stand in the hall. */
  musicHall: GainNode
}>

const EFFECTS_ECHO = 0.16
/** The music stays behind the blows, which have to be heard first. */
const MUSIC_LEVEL = 0.5
const ECHO_SECONDS = 2.2
const ECHO_FADE = 3.2
/** How far to a side a sound at the edge of the room is heard. */
const PAN_REACH = 0.6

/** So much is left free for blows that fall together. */
const HEADROOM = 0.6
/** Up to here a sound is let through as it is, and from here on it is bent. */
const BENT_FROM = 0.6
/** Nothing gets louder than this: at 1, speakers would crackle. */
const CEILING = 0.96
/** What the ceiling can take, and by how many points its curve is drawn. */
const MOST_LOUD = 4
const CURVE_POINTS = 4097

/**
 * A soft ceiling. The limiter takes a moment to notice a blow, and lets the start
 * of it through.
 */
const addCeiling = (from: AudioNode, to: AudioNode) => {
  const { context } = from
  const bend = CEILING - BENT_FROM
  const curve = new Float32Array(CURVE_POINTS)
  for (let i = 0; i < CURVE_POINTS; i += 1) {
    const loud = ((i / (CURVE_POINTS - 1)) * 2 - 1) * MOST_LOUD
    const over = Math.max(0, Math.abs(loud) - BENT_FROM)
    const kept = Math.min(Math.abs(loud), BENT_FROM)
    curve[i] = Math.sign(loud) * (kept + bend * Math.tanh(over / bend))
  }
  const shaper = context.createWaveShaper()
  shaper.curve = curve
  const fit = context.createGain()
  fit.gain.value = 1 / MOST_LOUD
  from.connect(fit).connect(shaper).connect(to)
}

/** Noise that dies away, which is what a clap in a stone hall leaves behind. */
const hallOf = (context: BaseAudioContext): AudioBuffer => {
  const { sampleRate } = context
  const length = Math.floor(ECHO_SECONDS * sampleRate)
  const buffer = context.createBuffer(2, length, sampleRate)
  for (let side = 0; side < 2; side += 1) {
    const samples = buffer.getChannelData(side)
    let soft = 0
    for (let i = 0; i < length; i += 1) {
      const left = 1 - i / length
      // The later, the duller, as stone takes the high tones first.
      soft += (Math.random() * 2 - 1 - soft) * (0.12 + 0.6 * left ** 2)
      samples[i] = soft * left ** ECHO_FADE
    }
  }
  return buffer
}

export const createOutput = (context: BaseAudioContext): Output => {
  const limit = context.createDynamicsCompressor()
  limit.threshold.value = -9
  limit.ratio.value = 12
  limit.attack.value = 0.002
  limit.release.value = 0.14
  addCeiling(limit, context.destination)
  const room = context.createGain()
  room.gain.value = HEADROOM
  room.connect(limit)
  const all = context.createGain()
  // It is silent until it is told how loud to be.
  all.gain.value = 0
  all.connect(room)

  const hall = context.createConvolver()
  hall.buffer = hallOf(context)
  hall.connect(all)

  const busTo = (...ways: readonly (readonly [AudioNode, number])[]) => {
    const bus = context.createGain()
    for (const [to, level] of ways) {
      const way = context.createGain()
      way.gain.value = level
      bus.connect(way).connect(to)
    }
    return bus
  }
  return {
    all,
    effects: busTo([all, 1], [hall, EFFECTS_ECHO]),
    music: busTo([all, MUSIC_LEVEL]),
    musicHall: busTo([hall, MUSIC_LEVEL]),
  }
}

/** Squared, as each step then sounds about as large as the last. */
const gainOf = (level: number) => (level / MOST_VOLUME) ** 2
const TURN_SECONDS = 0.03

export const turnTo = (
  { all, effects, music, musicHall }: Output,
  { levels, isMuted }: Pick<Volume, "levels" | "isMuted">,
) => {
  const now = all.context.currentTime
  const loud = isMuted ? 0 : gainOf(levels.all)
  all.gain.setTargetAtTime(loud, now, TURN_SECONDS)
  for (const { gain } of [music, musicHall]) {
    gain.setTargetAtTime(gainOf(levels.music), now, TURN_SECONDS)
  }
  effects.gain.setTargetAtTime(gainOf(levels.sounds), now, TURN_SECONDS)
}

/**
 * A place to make one sound now, from -1, the left edge, to 1, the right one. It is
 * one of `crowd` that come at once, which together get only a little louder.
 */
export const synthAt = (
  context: BaseAudioContext,
  { effects }: Output,
  side: number,
  crowd = 1,
): Synth => {
  const panner = context.createStereoPanner()
  panner.pan.value = Math.max(-1, Math.min(1, side)) * PAN_REACH
  const share = context.createGain()
  share.gain.value = 1 / Math.sqrt(crowd)
  panner.connect(share).connect(effects)
  return { context, out: panner, at: context.currentTime }
}
