import { subs } from "./basses"
import { breaks, calmDrums, landings, rides } from "./drums"
import { ripples, stabs, tune } from "./hooks"
import { panes, ROLLING } from "./panes"
import { between, type Mood, type Piece } from "./piece"

const from =
  (start: number, end: number) =>
  ({ color }: Mood) =>
    between(start, end)(color)

/**
 * The title. It is still night in the window: one music box, and a hum. As the sun
 * rises in there the others wake up, and in the end the drums roll behind the glass.
 */
export const daybreak: Piece = {
  ...panes,
  dawns: 16,
  parts: [
    tune({
      name: "music box",
      on: "musicBox",
      line: panes.hook,
      loud: 0.36,
      rings: 3,
      heard: () => 1,
    }),
    stabs(panes.chords, ["x..............."], {
      name: "panes",
      on: "choir",
      loud: 0.16,
      rings: 7.4,
      heard: () => 1,
    }),
    calmDrums((mood) => from(0.1, 0.25)(mood) * (mood.color < 0.75 ? 0.6 : 0)),
    subs(
      [
        [
          "D2 - - - - - - -",
          "- - - - - - . .",
          "F1 - - - - - - -",
          "- - - - - - . .",
          "C2 - - - - - - -",
          "- - - - - - . .",
          "G1 - - - - - - -",
          "A1 - - - - - . .",
        ],
      ],
      (mood) => from(0.2, 0.5)(mood) * 0.8,
    ),
    ripples(panes.chords, [4, 5, 7, 6, 5, 7, 4, 5, 7, 6, 5, 7], {
      name: "ripples",
      on: "musicBox",
      loud: 0.14,
      part: 2,
      heard: from(0.4, 0.6),
    }),
    tune({
      name: "harmonica",
      on: "harmonicaHigh",
      line: panes.hook,
      loud: 0.22,
      heard: from(0.45, 0.75),
    }),
    breaks([ROLLING], ({ color }) => (color >= 0.75 ? 0.62 : 0)),
    rides("x.x.x.x.x.x.x.x.", ({ color }) => (color >= 1 ? 0.5 : 0)),
    landings,
  ],
}
