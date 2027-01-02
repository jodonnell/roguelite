import { WHITE } from "../effects/colors"
import { WAKE_STEPS } from "@/src/sim/foes/butlerfly"
import { disc } from "../foes/pieces"
import { brim } from "../quirks/brim"
import type { LordLook } from "./look"

export const butlerfly: LordLook<"butlerfly"> = {
  deeds: {
    china: ["Served", "flying china"],
    cloche: ["Bowled over", "silver dome"],
    lid: ["Kept warm", "silver lid"],
    napkin: ["Flicked off", "folded napkin"],
    above: ["Waited on", "dinner from above"],
    cloth: ["Cleared away", "tablecloth trick"],
    pudding: ["Had for dessert", "burning pudding"],
    soup: ["Scalded", "spilled soup"],
    tray: ["Beaten at tennis", "silver tray"],
  },
  says: {
    comes: [
      "# sent nothing back. Here is my",
      "# had seconds of my",
      "Compliments of #: my",
    ],
    pleased: ["# didn't finish, either.", "I laid a place next to #."],
  },
  falls: [
    "The Butlerfly sat down. It was the first time.",
    "Dinner is over. Nobody has to come any more.",
    "He broke the whole set, and slept very well.",
  ],
  wakeSteps: WAKE_STEPS,
  parting: {
    most: "clatters",
    but: { sails: ["nearFore", "nearHind", "farFore", "farHind", "napkin"] },
  },
  ends: "sits down",
  /** The dome of a dinner for one. */
  hat: ([, plum, , bow, metal]) => [
    disc(0, -31, 5, 5, bow, { outer: 3, light: 1.3 }),
    {
      points: [-23, -4, -20, -18, -10, -27, 10, -27, 20, -18, 23, -4],
      colors: [metal],
      outer: 4,
      light: 1.25,
    },
    brim(plum, 27),
  ],
  called: {
    broth: "hot soup",
    plate: "a flying plate",
    pudding: "a burning pudding",
    splash: "a splash of hot soup",
    tray: "a silver tray",
  },
  shots: {
    broth: ["#ff9a3a", "#ffd88a", "#e8502c"],
    plate: ["#ffffff", "#8ab0ff", "#fff0d8"],
    pudding: ["#b06a3a", "#ffcf7a", "#f08a4a"],
    splash: ["#ff9a3a", "#ffd88a", "#e8502c"],
    tray: ["#dfe8ff", "#a8b8ec", WHITE],
  },
}
