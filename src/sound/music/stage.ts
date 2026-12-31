import type { HitName, Kit } from "./kit"
import { rootOf } from "./kit"

/*
 * Where the music is played: four places to stand, each with its own way to the
 * speakers. The drums are bent a little, so that they stick together. The kick pushes
 * bass and hooks aside, which is what makes it all breathe.
 */

type Place = "drums" | "sub" | "bass" | "hook"

export type Hit = Readonly<{
  loud: number
  /** The hertz it is to have, for all that has a pitch. */
  pitch?: number
  /** How fast it is played, for all that has none. */
  rate?: number
  /** It starts this many seconds later. */
  after?: number
  /** It is let go after so many seconds, if it isn't over by then. */
  seconds?: number
  /** From -1, left, to 1. */
  side?: number
}>

/** Where the music goes in: straight on, and into the hall. */
export type Doors = Readonly<{ dry: AudioNode; hall: AudioNode }>

const LEVELS: Readonly<Record<Place, number>> = {
  drums: 0.8,
  sub: 0.52,
  bass: 0.98,
  hook: 0.44,
}
const HOOK_IN_HALL = 0.42
const DRUMS_IN_HALL = 0.05
const ECHO_LEVEL = 0.34
const ECHO_AGAIN = 0.38
/** How far the kick pushes the others down, and how soon they are back. */
const PUSHED = { sub: 0.55, bass: 0.35, hook: 0.68 } as const
const BACK_SECONDS = 0.055
const LET_GO_SECONDS = 0.02
/** A veil lies over the drums while a room is lost. */
const VEILED = 900
const CLEAR = 18000
/** Where warnings are, and what the music leaves out there while one is heard. */
const CARVED_AT = 1300
const CARVED_BY = -8

export type Stage = ReturnType<typeof createStage>

export const createStage = (
  context: BaseAudioContext,
  kit: Kit,
  { dry, hall }: Doors,
) => {
  const gainTo = (value: number, ...to: readonly AudioNode[]) => {
    const node = context.createGain()
    node.gain.value = value
    for (const one of to) node.connect(one)
    return node
  }
  const all = gainTo(1, dry)
  const toHall = gainTo(1, hall)
  const carve = context.createBiquadFilter()
  carve.type = "peaking"
  carve.frequency.value = CARVED_AT
  carve.Q.value = 0.5
  carve.connect(all)

  const veil = context.createBiquadFilter()
  veil.type = "lowpass"
  veil.frequency.value = VEILED
  veil.connect(carve)
  veil.connect(gainTo(DRUMS_IN_HALL, toHall))
  const glue = context.createWaveShaper()
  glue.curve = Float32Array.from({ length: 1025 }, (_, i) => {
    const loud = (i / 1024) * 2 - 1
    return Math.tanh(1.5 * loud) / Math.tanh(1.5)
  })
  glue.connect(veil)

  const pushed = {
    sub: gainTo(1, all),
    bass: gainTo(1, carve),
    hook: gainTo(1, carve, gainTo(HOOK_IN_HALL, toHall)),
  }
  const echo = context.createDelay(1)
  const thin = context.createBiquadFilter()
  thin.type = "bandpass"
  thin.frequency.value = 1700
  thin.Q.value = 0.4
  echo.connect(thin)
  thin.connect(gainTo(ECHO_AGAIN, echo))
  thin.connect(pushed.hook)
  const places: Readonly<Record<Place, GainNode>> = {
    drums: gainTo(LEVELS.drums, glue),
    sub: gainTo(LEVELS.sub, pushed.sub),
    bass: gainTo(LEVELS.bass, pushed.bass),
    hook: gainTo(LEVELS.hook, pushed.hook, gainTo(ECHO_LEVEL, echo)),
  }

  return {
    /** Plays one thing at a time of the context's own clock. */
    hit(at: number, place: Place, name: HitName | "crashBack", hit: Hit) {
      const { loud, pitch, rate = 1, after = 0, seconds, side } = hit
      if (loud <= 0) return
      const start = at + after
      const source = context.createBufferSource()
      source.buffer = kit[name]
      const root = name === "crashBack" ? null : rootOf(name)
      source.playbackRate.value = root && pitch ? pitch / root : rate
      const gain = context.createGain()
      gain.gain.setValueAtTime(loud, start)
      if (seconds !== undefined) {
        gain.gain.setTargetAtTime(0, start + seconds, LET_GO_SECONDS)
      }
      source.connect(gain)
      if (side) {
        const panner = context.createStereoPanner()
        panner.pan.value = side
        gain.connect(panner).connect(places[place])
      } else gain.connect(places[place])
      source.start(start)
      if (seconds !== undefined)
        source.stop(start + seconds + LET_GO_SECONDS * 6)
    },
    /** A kick makes room for itself. */
    push(at: number, hard = 1) {
      for (const [name, { gain }] of Object.entries(pushed)) {
        const low = PUSHED[name as keyof typeof PUSHED]
        gain.setTargetAtTime(1 - (1 - low) * hard, at, 0.004)
        gain.setTargetAtTime(1, at + 0.045, BACK_SECONDS)
      }
    },
    /** From 0, where the drums are heard as through a wall, to 1. */
    unveil(at: number, clear: number, seconds: number) {
      const hertz = VEILED * (CLEAR / VEILED) ** clear
      veil.frequency.setTargetAtTime(hertz, at, seconds)
    },
    /** The echo comes after so many seconds, which goes with the beat. */
    echoAfter(at: number, seconds: number) {
      echo.delayTime.setValueAtTime(seconds, at)
    },
    /** Makes way for a warning. */
    carve(at: number, seconds: number) {
      carve.gain.cancelScheduledValues(at)
      carve.gain.setTargetAtTime(CARVED_BY, at, 0.02)
      carve.gain.setTargetAtTime(0, at + seconds, 0.12)
    },
    /** Lets all of it be heard again, or fades it. */
    fade(at: number, loud: number, seconds: number) {
      for (const { gain } of [all, toHall]) {
        gain.cancelScheduledValues(at)
        gain.setTargetAtTime(loud, at, seconds)
      }
    },
  }
}
