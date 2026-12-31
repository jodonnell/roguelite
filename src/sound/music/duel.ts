import { beats, farewell, hold, pulse, tune } from "./hands"
import { type Chords, inPhase, type Line, type Mood, type Piece } from "./piece"
import { ON } from "./theme"

/** The bass steps down here too, but by the smallest steps that there are. */
const CHORDS: Chords = [
  "D2 A2 D3 F3",
  "-",
  "C#2 A2 E3 G3",
  "-",
  "C2 G2 E3 G3",
  "-",
  "B1 G2 D3 F3",
  "-",
  "Bb1 G2 D3 G3",
  "-",
  "A1 E2 A2 D3",
  "A1 E2 A2 C#3",
]
const LATE: Line = [
  "F5 - - -",
  ON,
  "- - E5 -",
  ON,
  ON,
  ON,
  "- - D5 -",
  ON,
  ON,
  ON,
  ON,
  "- - C#5 -",
]
const WITH_F = "A3 E4 D4 A3 E4 D4 F3 D4"
const WITH_G = "A3 E4 D4 A3 E4 D4 G3 D4"
/** The round, an octave lower than in the castle. */
const ROUND: Line = [
  WITH_F,
  WITH_F,
  "A3 E4 C#4 A3 E4 C#4 G3 C#4",
  "A3 E4 C#4 A3 E4 C#4 G3 C#4",
  "G3 E4 C4 G3 E4 C4 G3 C4",
  "G3 E4 C4 G3 E4 C4 G3 C4",
  WITH_F,
  WITH_F,
  WITH_G,
  WITH_G,
  "A3 E4 D4 A3 E4 D4 A3 D4",
  "A3 E4 A3 C#4 E4 A3 C#4 E4",
]

const onceTurned = (times: number) =>
  inPhase("fight", ({ turn }) => (turn >= times ? 1 : 0))
const grows = ({ force }: Mood) => 0.8 + 0.2 * force

/**
 * The boss. It is as slow as all the rest, but wider and lower, and each time that the
 * fight turns more of them play.
 */
export const duel: Piece = {
  pace: 60 / 58 / 4,
  sway: [1, 1, 1, 1.02],
  fights: [0, 4, 0, 8],
  landing: 0,
  round: ROUND,
  chords: CHORDS,
  parts: [
    // It isn't there yet.
    hold({
      name: "something waits",
      on: "deep",
      chords: ["D1 A1", "-"],
      which: [0, 1],
      loud: 0.6,
      heard: inPhase("calm"),
    }),
    tune({
      name: "one high note",
      on: "violins",
      line: ["A5 - - -", ON],
      loud: 0.3,
      heard: inPhase("calm"),
    }),
    tune({
      name: "piano low",
      on: "piano",
      line: ROUND,
      loud: 0.72,
      rings: 3,
      heard: inPhase("fight"),
    }),
    hold({
      name: "piano deep",
      on: "piano",
      chords: CHORDS,
      which: [0, 1],
      loud: 0.75,
      heard: inPhase("fight"),
    }),
    hold({
      name: "deep",
      on: "deep",
      chords: CHORDS,
      which: [0],
      loud: 0.85,
      heard: inPhase("fight"),
    }),
    pulse({
      name: "celli pulse",
      on: "celli",
      chords: CHORDS,
      which: [0, 1],
      marks: ["X.x.x.x.X.x.x.x."],
      loud: 1.2,
      heard: inPhase("fight", grows),
    }),
    pulse({
      name: "violas pulse",
      on: "violas",
      chords: CHORDS,
      which: [2, 3],
      marks: ["X.x.x.x.x.x.x.x."],
      loud: 1,
      joins: [-2, 3],
      heard: inPhase("fight", grows),
    }),
    tune({
      name: "violins",
      on: "violins",
      line: LATE,
      loud: 0.75,
      joins: [-2, 4],
      heard: inPhase("fight", grows),
    }),
    beats({
      name: "boom",
      marks: ["X.......x.......", "X.......x...o..."],
      part: 0.75,
      loud: 0.95,
      heard: inPhase("fight"),
    }),
    // It has turned once.
    tune({
      name: "violins high",
      on: "violins",
      line: LATE,
      part: 2,
      loud: 0.72,
      heard: onceTurned(1),
    }),
    hold({
      name: "all the celli",
      on: "celli",
      chords: CHORDS,
      which: [0, 2],
      loud: 0.62,
      heard: onceTurned(1),
    }),
    // And once more.
    pulse({
      name: "violins pulse",
      on: "violins",
      chords: CHORDS,
      which: [2, 3],
      part: 2,
      marks: ["X.x.x.x.x.x.x.x."],
      loud: 0.75,
      heard: onceTurned(2),
    }),
    tune({
      name: "piano above",
      on: "piano",
      line: ROUND,
      part: 4,
      loud: 0.5,
      rings: 3,
      heard: onceTurned(2),
    }),
    tune({
      name: "far voice",
      on: "voice",
      line: LATE,
      loud: 0.7,
      heard: onceTurned(2),
    }),
    farewell(),
  ],
}
