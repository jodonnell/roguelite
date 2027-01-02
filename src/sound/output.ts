import type { Rank } from "./first"
import { MOST_VOLUME, type Volume } from "@/src/session/volume"
import type { Synth } from "./synth"

/** Where sounds go in. Some of each echoes in the castle's halls. */
export type Output = Readonly<{
  /** How loud all of it is, and how loud the music is within it. */
  all: GainNode
  effects: GainNode
  /** The parts of the effects, by what makes way for what. */
  ranks: Readonly<Record<Rank, GainNode>>
  /** All that is neither a warning nor a hurt hero goes on through this. */
  rest: GainNode
  music: GainNode
}>

const EFFECTS_ECHO = 0.16
/** The music has a hall of its own, in `music/stage.ts`. */
const MUSIC_ECHO = 0
/** The music stays behind the blows, which have to be heard first. */
const MUSIC_LEVEL = 0.5
const ECHO_SECONDS = 2.2
const ECHO_FADE = 3.2
/** How far to a side a sound at the edge of the room is heard. */
const PAN_REACH = 0.6
/** A warning comes from further out, so that one hears which way to look. */
const WARNING_REACH = 0.9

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

  const busWith = (level: number, echo: number) => {
    const bus = context.createGain()
    const dry = context.createGain()
    const wet = context.createGain()
    dry.gain.value = level
    wet.gain.value = level * echo
    bus.connect(dry).connect(all)
    bus.connect(wet).connect(hall)
    return bus
  }
  const effects = busWith(1, EFFECTS_ECHO)
  const partOf = (bus: GainNode) => {
    const part = context.createGain()
    part.connect(bus)
    return part
  }
  const rest = partOf(effects)
  return {
    all,
    effects,
    ranks: {
      hurt: partOf(effects),
      warning: partOf(effects),
      other: partOf(rest),
    },
    rest,
    music: busWith(MUSIC_LEVEL, MUSIC_ECHO),
  }
}

/** Squared, as each step then sounds about as large as the last. */
const gainOf = (level: number) => (level / MOST_VOLUME) ** 2
const TURN_SECONDS = 0.03

export const turnTo = (
  { all, effects, music }: Output,
  { levels, isMuted }: Pick<Volume, "levels" | "isMuted">,
) => {
  const now = all.context.currentTime
  const loud = isMuted ? 0 : gainOf(levels.all)
  all.gain.setTargetAtTime(loud, now, TURN_SECONDS)
  music.gain.setTargetAtTime(gainOf(levels.music), now, TURN_SECONDS)
  effects.gain.setTargetAtTime(gainOf(levels.sounds), now, TURN_SECONDS)
}

/**
 * What is left of them while the hero cries out. A warning is only a little softer, and
 * goes on right after it.
 */
const LEFT = { warning: 0.4, other: 0.25 } as const
const MAKES_WAY_SECONDS = 0.22

/** All others are turned down for a moment. */
export const makeWay = ({ ranks }: Output, at: number) => {
  for (const rank of ["warning", "other"] as const) {
    const { gain } = ranks[rank]
    gain.cancelScheduledValues(at)
    gain.setTargetAtTime(LEFT[rank], at, 0.012)
    gain.setTargetAtTime(1, at + MAKES_WAY_SECONDS, 0.08)
  }
}

/** What is left of the rest as a warning begins: so little less that nobody notices. */
const LEFT_TO_WARN = 0.4
export const WARNS_SECONDS = 0.35

/** The rest is turned down a little, for a warning to be made out. */
export const makeWayToWarn = ({ rest: { gain } }: Output, at: number) => {
  gain.cancelScheduledValues(at)
  gain.setTargetAtTime(LEFT_TO_WARN, at, 0.02)
  gain.setTargetAtTime(1, at + WARNS_SECONDS, 0.1)
}

/** For so long it is silent before a heavy blow is heard. It is seen at once. */
export const BREATH_SECONDS = 0.05
const LEFT_OF_BREATH = 0.06

/** All but warnings, a hurt hero and the music falls silent for an instant. */
export const holdBreath = ({ rest: { gain } }: Output, at: number) => {
  gain.cancelScheduledValues(at)
  gain.setTargetAtTime(LEFT_OF_BREATH, at, 0.004)
  gain.setTargetAtTime(1, at + BREATH_SECONDS - 0.006, 0.002)
}

/**
 * A place to make one sound now, from -1, the left edge, to 1, the right one. Of what
 * comes in a crowd, each gets only its `share`.
 */
export const synthAt = (
  context: BaseAudioContext,
  { ranks }: Output,
  side: number,
  { share = 1, rank = "other" }: { share?: number; rank?: Rank } = {},
): Synth => {
  const panner = context.createStereoPanner()
  const reach = rank === "warning" ? WARNING_REACH : PAN_REACH
  panner.pan.value = Math.max(-1, Math.min(1, side)) * reach
  const part = context.createGain()
  part.gain.value = share
  panner.connect(part).connect(ranks[rank])
  return { context, out: panner, at: context.currentTime }
}
