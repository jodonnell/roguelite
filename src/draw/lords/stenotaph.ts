import { WAKE_STEPS } from "@/src/sim/foes/stenotaph"
import { disc } from "../foes/pieces"
import { LAMPLIGHT } from "../glass/windows/openRecord"
import { brim } from "../quirks/brim"
import type { LordLook } from "./look"

export const stenotaph: LordLook<"stenotaph"> = {
  deeds: {
    stamp: ["Filed", "rubber stamp"],
    cross: ["Crossed out", "great big X"],
    blots: ["Blotted out", "ink rain"],
    rule: ["Underlined", "ruled line"],
    bellows: ["Run over", "borrowed bellows"],
    quilt: ["Flattened", "borrowed quilt"],
    clapper: ["Knocked flat", "borrowed clapper"],
    stop: ["Ended", "full stop"],
    stays: ["Struck out", "crossed-out page"],
    echo: ["Done in", "instant replay"],
  },
  says: {
    comes: [
      "See under #: my",
      "#, deceased. Cause: my",
      "As I wrote of #: one",
    ],
    pleased: ["#, ditto.", "See above, under #."],
  },
  felled: "The Stenotaph put a full stop after #.",
  falls: [
    "The Stenotaph had the last word. It was his own.",
    "For once somebody wrote something about him.",
    "He took it all down, and then % took him down.",
  ],
  wakeSteps: WAKE_STEPS,
  glimmers: LAMPLIGHT,
  // He stays whole too, and somebody writes about him: see `lastPage.ts`.
  parting: { most: "clatters" },
  ends: "stays whole",
  /** A small stone with a round top, and a daisy that has come up on it. */
  hat: ([a, b, gold, white]) => [
    {
      points: [-19, 0, -19, -22, -13, -34, 0, -39, 13, -34, 19, -22, 19, 0],
      colors: [a, b ?? a],
      outer: 4,
      light: 1.1,
      cut: (_, y) => (y < -17 ? 0 : 1),
    },
    brim(b ?? a, 26),
    disc(-6, -42, 6, 6, white ?? a, { outer: 3, light: 1.3 }),
    disc(-6, -42, 2.6, 2.6, gold ?? a, { outer: 1.5, light: 1.4 }),
  ],
  called: {},
  shots: {},
}
