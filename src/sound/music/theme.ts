import type { Chords, Line } from "./piece"

/*
 * What all the music of the game is made of: three notes that go round and round, and a
 * fourth that is the only one that ever changes. Under them the bass steps down.
 */

/** A bar in which the notes before are still held. */
export const ON = "- - - -"
const REST = ". . . ."

const WITH_F = "A4 E5 D5 A4 E5 D5 F4 D5"
const WITH_G = "A4 E5 D5 A4 E5 D5 G4 D5"

/** The round over the twelve bars in which the bass goes down, and comes back. */
export const ROUND: Line = [
  WITH_F,
  WITH_F,
  WITH_G,
  WITH_G,
  WITH_F,
  WITH_F,
  WITH_F,
  WITH_F,
  WITH_G,
  WITH_G,
  "A4 E5 D5 A4 E5 D5 A4 D5",
  "A4 E5 A4 C#5 E5 A4 C#5 E5",
]
export const DOWN: Chords = [
  "D2 A2 D3 F3",
  "-",
  "C2 G2 C3 E3",
  "-",
  "Bb1 F2 Bb2 D3",
  "-",
  "A1 F2 C3 F3",
  "-",
  "G1 D2 G2 Bb2",
  "-",
  "A1 E2 A2 D3",
  "A1 E2 A2 C#3",
]
/** Each of its notes stays until the chord has long gone on, and then gives way. */
export const LATE: Line = [
  "F5 - - -",
  ON,
  "- - E5 -",
  ON,
  "- - D5 -",
  ON,
  "- - C5 -",
  ON,
  "- - Bb4 -",
  ON,
  "- - A4 -",
  ON,
]

/**
 * The same notes once a room is won: under them it is F major now. They get fewer until
 * it is nearly quiet, and from the seventh bar on they only come by now and then.
 */
export const HOME: Line = [
  WITH_F,
  "A4 E5 D5 A4 E5 D5 . .",
  "A4 . D5 . . . F4 .",
  "A4 . D5 . . . . .",
  "A4 . . . . . . .",
  REST,
  "A4 . E5 . D5 . . .",
  REST,
  "A4 . E5 . D5 . F4 .",
  REST,
  "A4 . E5 . D5 . . .",
  REST,
]
export const OPEN: Chords = [
  "F2 C3 F3 A3",
  "-",
  "Bb1 F2 Bb2 D3",
  "-",
  "F2 C3 F3 A3",
  "-",
  "Bb1 F2 Bb2 D3",
  "-",
  "F2 C3 F3 A3",
  "-",
  "C2 G2 C3 E3",
  "-",
]
/** After so many bars of that, a won room is as whoever walks in later finds it. */
export const HOME_LANDING = 6

/** By how much all of it is lower in another key. */
export const IN_G = 2 ** (-7 / 12)
export const IN_A = 2 ** (-5 / 12)
