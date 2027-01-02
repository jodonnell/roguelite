import type { Screen } from "@/src/session/game"
import { scoreOf } from "../music/score"
import type { Output } from "../output"
import { type Synth, vary } from "../synth"
import { type Area, type Bed, between } from "./area"
import { areas } from "./index"

/*
 * The air of each area, for when nobody fights. It is made anew all the time, by chance,
 * so nothing in it comes round. It goes out with the sounds, and so makes way for warnings.
 */

/** What is to be heard of it now. */
export type Air = Readonly<{
  part: number
  loud: number
  /** Nobody fights, so small things may be heard as well. */
  isCalm: boolean
}>

/** What is left of it in a fight, as the hunter comes, and while the game is paused. */
const FOUGHT = 0.3
const HUNTED = 0.4
const PAUSED = 0.4

/** The air where the hero is, or null for none: on pages, with a lord, and at the end. */
export const airOf = (screen: Screen): Air | null => {
  if (screen.name !== "run" || screen.run.ending) return null
  const score = scoreOf(screen)
  // Only what is played in the castle itself may be closed. A lord has the hall for itself.
  if (!score?.closes) return null
  const isFought = score.weight > 0
  const looms = score.hunted?.looms ?? 0
  const loud =
    (isFought ? FOUGHT : 1 - looms * (1 - HUNTED)) *
    (screen.isPaused ? PAUSED : 1)
  const isCalm = !isFought && looms < 1 && !screen.isPaused
  return { part: screen.run.part, loud, isCalm }
}

/** Long enough for nobody to know it again, as it also drifts. */
const NOISE_SECONDS = 9
const noises = new WeakMap<BaseAudioContext, AudioBuffer>()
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

const startBed = (context: BaseAudioContext, bed: Bed, out: AudioNode) => {
  const source = context.createBufferSource()
  source.buffer = noiseOf(context)
  source.loop = true
  source.playbackRate.value = vary(0.9, 0.12)
  const filter = context.createBiquadFilter()
  filter.type = bed.filter
  filter.frequency.value = bed.from
  filter.Q.value = bed.q
  const gain = context.createGain()
  gain.gain.value = bed.loud * between(bed.sinks, 1)
  const panner = context.createStereoPanner()
  panner.pan.value = bed.side
  source.connect(filter).connect(gain).connect(panner).connect(out)
  source.start(0, Math.random() * NOISE_SECONDS)
  let driftsAt = 0
  return {
    drift(now: number) {
      if (now < driftsAt) return
      const seconds = vary(bed.drifts, 0.5)
      driftsAt = now + seconds
      const loud = bed.loud * between(bed.sinks, 1)
      gain.gain.setTargetAtTime(loud, now, seconds / 2.5)
      const from = vary(bed.from, bed.strays)
      filter.frequency.setTargetAtTime(from, now, seconds / 2.5)
    },
    stop: (at: number) => source.stop(at),
  }
}

/** Somewhere in the room: to a side, and the further away the softer and duller. */
const somewhere = (context: BaseAudioContext, out: AudioNode): Synth => {
  const far = Math.random()
  const panner = context.createStereoPanner()
  panner.pan.value = between(-0.8, 0.8)
  const dull = context.createBiquadFilter()
  dull.type = "lowpass"
  dull.frequency.value = 4200 - far * 2600
  const gain = context.createGain()
  gain.gain.value = 1 - far * 0.5
  panner.connect(dull).connect(gain).connect(out)
  return { context, out: panner, at: context.currentTime + 0.02 }
}

/** One of them by chance, but never what was there just before. */
export const pickOther = <One extends { often: number }>(
  all: readonly One[],
  last: One | null,
): One => {
  const others = all.filter((one) => one !== last)
  let left = Math.random() * others.reduce((sum, { often }) => sum + often, 0)
  return others.find(({ often }) => (left -= often) < 0) ?? others[0]
}

/** On coming in, something is heard as soon as this, to tell where one is. */
const FIRST_SECONDS = 1.5
/** And after a fight it takes a moment. */
const AGAIN_SECONDS = 2.5
/** It goes sooner than it comes. */
const COMES_SECONDS = 1.6
const GOES_SECONDS = 0.35
/** By then nothing is left of it. */
const GONE_SECONDS = 3

const startArea = (
  context: BaseAudioContext,
  { ranks }: Output,
  { beds, happenings, apart, loud: level }: Area,
) => {
  const gain = context.createGain()
  gain.gain.value = 0
  gain.connect(ranks.other)
  const lasting = beds.map((bed) => startBed(context, bed, gain))
  let last: (typeof happenings)[number] | null = null
  let nextAt = context.currentTime + FIRST_SECONDS
  let loud = 0
  const turn = (to: number) => {
    if (to === loud) return
    const seconds = to > loud ? COMES_SECONDS : GOES_SECONDS
    gain.gain.setTargetAtTime(to * level, context.currentTime, seconds)
    loud = to
  }
  return {
    step(air: Air) {
      const now = context.currentTime
      turn(air.loud)
      for (const bed of lasting) bed.drift(now)
      if (!air.isCalm) nextAt = Math.max(nextAt, now + AGAIN_SECONDS)
      if (now < nextAt) return
      last = pickOther(happenings, last)
      last.play(somewhere(context, gain))
      nextAt = now + between(...apart)
    },
    stop() {
      turn(0)
      for (const bed of lasting) bed.stop(context.currentTime + GONE_SECONDS)
    },
  }
}

/** Is told all the time what is to be heard of the air. */
export const createAir = (context: BaseAudioContext, output: Output) => {
  let here: { part: number; area: ReturnType<typeof startArea> } | null = null
  return (air: Air | null) => {
    if (here && here.part !== air?.part) {
      here.area.stop()
      here = null
    }
    if (!air) return
    const { part } = air
    here ??= { part, area: startArea(context, output, areas[part] ?? areas[0]) }
    here.area.step(air)
  }
}
