import { subs } from "./basses"
import { calmDrums } from "./drums"
import { ripples, tune } from "./hooks"
import { panes } from "./panes"
import type { Piece } from "./piece"

/** The castle's hook at half its speed, from a thing that was played too often. */
export const pages: Piece = {
  ...panes,
  pace: panes.pace * 2,
  swing: 0.2,
  parts: [
    {
      name: "dust",
      heard: () => 1,
      play(stage, at, { step, pace }, loud) {
        if (step % 8 > 0) return
        stage.hit(at, "hook", "dust", { loud: 0.5 * loud, seconds: pace * 8 })
      },
    },
    calmDrums(() => 0.65),
    subs(
      [
        [
          "D2 - - - . . D2 .",
          "D2 - - - - . . .",
          "F1 - - - . . F1 .",
          "F1 - - - - . . .",
          "C2 - - - . . C2 .",
          "C2 - - - - . . .",
          "G1 - - - . . G1 .",
          "A1 - - - - . . .",
        ],
      ],
      () => 0.6,
    ),
    tune({
      name: "music box",
      on: "musicBox",
      line: panes.hook,
      loud: 0.55,
      rings: 2,
      heard: () => 1,
    }),
    ripples(panes.chords, [1, -1, 2, -1, 3, -1, 2, -1], {
      name: "harpsichord",
      on: "harpsichord",
      loud: 0.1,
      heard: () => 1,
    }),
    tune({
      name: "harmonica",
      on: "harmonica",
      line: panes.hook,
      loud: 0.13,
      heard: () => 1,
      plays: (bar) => bar % 16 >= 8,
    }),
  ],
}
