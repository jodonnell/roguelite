import { WAKE_STEPS } from "@/src/sim/foes/nobody"
import { brim } from "../quirks/brim"
import type { LordLook } from "./look"

export const nobody: LordLook<"nobody"> = {
  isOwnName: true,
  deeds: {
    slap: ["Patted flat", "goodnight pat"],
    sweep: ["Wiped up", "floor wipe"],
    clap: ["Applauded", "one-man applause"],
  },
  says: {
    comes: [
      "Nobody misses #. Here is my",
      "Who got #? Nobody, with my",
      "Nobody told # about my",
    ],
    pleased: ["Nobody did that to #, too.", "Nobody is sorry."],
  },
  felled: "Nobody got #. It is quite true. Look under the bed.",
  falls: [
    "Nobody was hurt. % is very sorry.",
    "Nobody lost, and everybody was glad.",
    "Who was under the bed? Nobody. He came out.",
  ],
  wakeSteps: WAKE_STEPS,
  // Nor does he: see `nobodysLamp.ts`.
  parting: { most: "clatters" },
  ends: "stays whole",
  /** The one that blew under the bed, with somebody's tag on it. */
  hat: ([a, b, band]) => [
    {
      points: [-18, -4, -20, -24, -14, -36, 0, -32, 13, -37, 20, -22, 18, -4],
      colors: [a, b ?? a],
      outer: 4,
      light: 1.1,
      cut: (x) => (x < 0 ? 0 : 1),
    },
    {
      points: [-19, -4, -19, -11, 19, -11, 19, -4],
      colors: [band ?? a],
      isSharp: true,
      outer: 3,
      light: 1.25,
    },
    brim(b ?? a, 34),
  ],
  called: {},
  shots: {},
}
