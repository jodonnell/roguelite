import type { Strings } from "../strings"
import { GROUP_NAMES, type GroupName, type Sung } from "../strings/orchestra"
import { type Kit, type KitName, nearest } from "./kit"
import { deep, voice } from "./players"

/*
 * Where the music is played: each player has a seat with its own way to the speakers,
 * and stands more or less far back in the hall.
 */

/** These hold a note without a string. */
const PLAYERS = { voice, deep } as const
type PlayerName = keyof typeof PLAYERS | GroupName
/** Some are struck, and the others can hold a note. */
export type SeatName = KitName | PlayerName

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
  // The players know themselves where they sit, and have bodies of wood of their own.
  violins: { level: 0.62, hall: 1.2, side: 0 },
  violas: { level: 0.62, hall: 1.15, side: 0 },
  celli: { level: 0.8, hall: 1, side: 0 },
  violin: { level: 0.75, hall: 0.8, side: 0 },
  cello: { level: 0.85, hall: 0.75, side: 0 },
  voice: { level: 0.07, hall: 1.8, side: 0.2, body: MOUTH },
  deep: { level: 0.75, hall: 0.1, side: 0 },
}

/** A key that is let go is damped, but by felt that is old. */
const LET_GO_SECONDS = 0.14
/** A bow is off the string after so many times as long as it takes to fade to a third. */
const LIFTS = 2.5
/** All above this makes way for a warning, by so much. The bass goes on as it was. */
const CARVED_FROM = 260
const CARVED_BY = -9

export type Stage = ReturnType<typeof createStage>

export const createStage = (
  context: BaseAudioContext,
  kit: Kit,
  strings: Strings,
  { dry, hall }: Doors,
) => {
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
  for (const name of GROUP_NAMES) strings.groups[name].connect(seats[name])
  /** Each seat has a way of its own for the notes that are held until all let go. */
  const newWays = () =>
    Object.fromEntries(
      names.map((name) => [name, gainTo(1, seats[name])]),
    ) as Record<SeatName, GainNode>
  let ways = newWays()

  return {
    /** Strikes one note. */
    strike(at: number, name: KitName, { pitch, loud, seconds }: Struck) {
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
      if (name === "voice" || name === "deep") {
        PLAYERS[name]({ context, out: ways[name] }, note)
      } else strings.tell({ group: name, note })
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
      strings.tell({ at, lifts: seconds * LIFTS })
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
