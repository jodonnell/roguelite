import type { Synth } from "./synth"

/** Where sounds go in. Some of each echoes in the castle's halls. */
export type Output = Readonly<{
  /** How loud all of it is, and how loud the music is within it. */
  all: GainNode
  effects: GainNode
  music: GainNode
}>

const EFFECTS_ECHO = 0.16
const MUSIC_ECHO = 0.42
/** The music stays behind the blows, which have to be heard first. */
const MUSIC_LEVEL = 0.5
const ECHO_SECONDS = 2.2
const ECHO_FADE = 3.2
/** How far to a side a sound at the edge of the room is heard. */
const PAN_REACH = 0.6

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
  limit.connect(context.destination)
  const all = context.createGain()
  all.connect(limit)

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
  return {
    all,
    effects: busWith(1, EFFECTS_ECHO),
    music: busWith(MUSIC_LEVEL, MUSIC_ECHO),
  }
}

/** A place to make one sound now, from -1, the left edge, to 1, the right one. */
export const synthAt = (
  context: BaseAudioContext,
  { effects }: Output,
  side: number,
): Synth => {
  const panner = context.createStereoPanner()
  panner.pan.value = Math.max(-1, Math.min(1, side)) * PAN_REACH
  panner.connect(effects)
  return { context, out: panner, at: context.currentTime }
}
