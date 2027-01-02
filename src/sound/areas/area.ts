import type { Synth } from "../synth"

/** Air that never stops: noise, which drifts by chance and so never comes round again. */
export type Bed = Readonly<{
  filter: "bandpass" | "lowpass"
  /** Its pitch, and by what part of that it strays. */
  from: number
  strays: number
  /** The higher, the more it whistles. */
  q: number
  /** As loud as this at most, and at least this part of it. */
  loud: number
  sinks: number
  /** It takes so many seconds to get from one to the next, about. */
  drifts: number
  /** From -1, the left, to 1. */
  side: number
}>

/** Something small that is heard now and then, somewhere in the room. */
type Happening = Readonly<{
  play: (synth: Synth) => void
  /** How often it comes, next to the others. */
  often: number
}>

/** What the floor makes of a foot. All but `gives` are parts of what stone makes of it. */
export type Ground = Readonly<{
  /** How high and how long the sole is heard. */
  sole: number
  long: number
  loud: number
  /** How much there is of the heel, which is low. */
  heel: number
  /** What the floor says itself. `fall` is null for a step, and from 0 to 1 for a landing. */
  gives: (synth: Synth, weight: number, fall: number | null) => void
}>

export type Area = Readonly<{
  /** Measured, for it to stay behind the music, as far as in the others: `npm run sounds areas`. */
  loud: number
  beds: readonly Bed[]
  happenings: readonly Happening[]
  /** So many seconds go by from one of them to the next. */
  apart: readonly [least: number, most: number]
  ground: Ground
}>

export const between = (least: number, most: number) =>
  least + Math.random() * (most - least)
export const among = (least: number, most: number) =>
  Math.floor(between(least, most + 1))
