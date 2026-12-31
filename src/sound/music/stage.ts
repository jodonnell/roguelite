import { type Kit, type KitName, nearest } from "./kit"
import { deep, section, solo, type Sung, voice } from "./players"

/*
 * Where the music is played: each player has a seat with its own way to the speakers,
 * and stands more or less far back in the hall.
 */

const PLAYERS = {
  violins: section,
  violas: section,
  celli: section,
  violin: solo,
  cello: solo,
  voice,
  deep,
} as const
export type PlayerName = keyof typeof PLAYERS
/** Some are struck, and the others can hold a note. */
export type SeatName = Exclude<KitName, "section"> | PlayerName

export type Struck = Readonly<{
  pitch: number
  loud: number
  /** It is damped after so many seconds, or else rings until it is over. */
  seconds?: number
}>

/** Where the music goes in: straight on, and into the hall. */
export type Doors = Readonly<{ dry: AudioNode; hall: AudioNode }>

type Seating = Readonly<{
  level: number
  /** How much of it echoes. */
  hall: number
  /** From -1, left, to 1. */
  side: number
  /** What its wood does to the sound: at so many hertz, by so many decibels. */
  body?: Body
}>
type Body = readonly (readonly [BiquadFilterType, number, number, number?])[]

/**
 * The wood of the instruments. A vibrato goes to and fro over these steep places, and
 * that is what makes a string sing.
 */
const SMALL: Body = [
  ["highpass", 170, 0],
  ["peaking", 285, 4, 4],
  ["peaking", 470, 4, 5],
  ["peaking", 700, -4, 3],
  ["peaking", 1050, 3, 5],
  ["peaking", 1600, -4, 2],
  ["peaking", 2500, 3, 1.5],
  ["highshelf", 4200, -9],
]
const LARGE: Body = [
  ["highpass", 48, 0],
  ["peaking", 105, 3, 3],
  ["peaking", 215, 4, 4],
  ["peaking", 340, -3, 3],
  ["peaking", 480, 3, 4],
  ["peaking", 950, -4, 1.5],
  ["peaking", 1900, 2, 2],
  ["highshelf", 3000, -10],
]
/** A mouth that says "oo". */
const MOUTH: Body = [
  ["highpass", 200, 0],
  ["peaking", 340, 9, 2.5],
  ["peaking", 760, 6, 4],
  ["lowpass", 1100, 0],
]

const SEATS: Readonly<Record<SeatName, Seating>> = {
  piano: { level: 1.15, hall: 0.42, side: -0.06 },
  drum: { level: 1.5, hall: 0.6, side: 0 },
  violins: { level: 0.8, hall: 0.8, side: -0.3, body: SMALL },
  violas: { level: 0.75, hall: 0.75, side: 0.08, body: SMALL },
  celli: { level: 0.85, hall: 0.65, side: 0.3, body: LARGE },
  violin: { level: 0.32, hall: 1.1, side: -0.12, body: SMALL },
  cello: { level: 0.36, hall: 0.95, side: 0.12, body: LARGE },
  voice: { level: 0.07, hall: 1.8, side: 0.2, body: MOUTH },
  deep: { level: 0.75, hall: 0.1, side: 0 },
}

/** A key that is let go is damped, but by felt that is old. */
const LET_GO_SECONDS = 0.14
/** All above this makes way for a warning, by so much. The bass goes on as it was. */
const CARVED_FROM = 260
const CARVED_BY = -9
const NOISE_SECONDS = 2

export type Stage = ReturnType<typeof createStage>

const noiseOf = (context: BaseAudioContext) => {
  const length = NOISE_SECONDS * context.sampleRate
  const buffer = context.createBuffer(1, length, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) samples[i] = Math.random() * 2 - 1
  return buffer
}

export const createStage = (
  context: BaseAudioContext,
  kit: Kit,
  { dry, hall }: Doors,
) => {
  const noise = noiseOf(context)
  const gainTo = (value: number, ...to: readonly AudioNode[]) => {
    const node = context.createGain()
    node.gain.value = value
    for (const one of to) node.connect(one)
    return node
  }
  const filterTo = (
    type: BiquadFilterType,
    hertz: number,
    options: Readonly<{ q?: number; gain?: number }>,
    to: AudioNode,
  ) => {
    const filter = context.createBiquadFilter()
    filter.type = type
    filter.frequency.value = hertz
    filter.Q.value = options.q ?? 0.7
    filter.gain.value = options.gain ?? 0
    filter.connect(to)
    return filter
  }
  const all = gainTo(1, dry)
  const toHall = gainTo(1, hall)
  // All of it goes through here, the echo as well, to make way for a warning.
  const carves = [all, toHall].map((to) =>
    filterTo("highshelf", CARVED_FROM, {}, to),
  )
  const [front, back] = carves

  const seatOf = ({ level, hall: echo, side, body = [] }: Seating) => {
    const seated = context.createStereoPanner()
    seated.pan.value = side
    seated.connect(front)
    seated.connect(gainTo(echo, back))
    return body.reduceRight<AudioNode>(
      (to, [type, hertz, gain, q]) => filterTo(type, hertz, { gain, q }, to),
      gainTo(level, seated),
    )
  }
  const names = Object.keys(SEATS) as SeatName[]
  const seats = Object.fromEntries(
    names.map((name) => [name, seatOf(SEATS[name])]),
  ) as Record<SeatName, AudioNode>
  /** Each seat has a way of its own for the notes that are held until all let go. */
  const newWays = () =>
    Object.fromEntries(
      names.map((name) => [name, gainTo(1, seats[name])]),
    ) as Record<SeatName, GainNode>
  let ways = newWays()

  return {
    /** Strikes one note. */
    strike(
      at: number,
      name: Exclude<KitName, "section">,
      { pitch, loud, seconds }: Struck,
    ) {
      if (loud <= 0) return
      const key = nearest(kit[name], pitch)
      const source = context.createBufferSource()
      source.buffer = key.buffer
      source.playbackRate.value = pitch / key.pitch
      // What is struck softly is duller too.
      source.start(at)
      const gain = gainTo(loud, ways[name])
      const dull = 500 + 3600 * loud + pitch
      const felt = filterTo("lowpass", dull, { q: 0.3 }, gain)
      gain.gain.setValueAtTime(loud, at)
      if (seconds !== undefined) {
        gain.gain.setTargetAtTime(0, at + seconds, LET_GO_SECONDS)
        source.stop(at + seconds + LET_GO_SECONDS * 7)
      }
      source.connect(felt)
    },
    /** Has somebody hold one note. */
    sing(name: PlayerName, note: Sung) {
      if (note.loud <= 0) return
      PLAYERS[name]({ context, out: ways[name], noise, kit }, note)
    },
    /** Makes way for a warning. */
    carve(at: number, seconds: number) {
      for (const { gain } of carves) {
        gain.cancelScheduledValues(at)
        gain.setTargetAtTime(CARVED_BY, at, 0.04)
        gain.setTargetAtTime(0, at + seconds, 0.35)
      }
    },
    /**
     * All bows are lifted, and so is the pedal: what sounded until now fades, and is out
     * of the way of the chord that comes.
     */
    letGo(at: number, seconds: number) {
      for (const { gain } of Object.values(ways)) {
        gain.setTargetAtTime(0, at, seconds)
      }
      ways = newWays()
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
