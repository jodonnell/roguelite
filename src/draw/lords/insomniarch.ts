import { WAKE_STEPS } from "@/src/sim/foes/insomniarch"
import { disc } from "../foes/pieces"
import type { LordLook } from "./look"

export const insomniarch: LordLook<"insomniarch"> = {
  deeds: {
    snuff: ["Snuffed out", "candle snuffer"],
    crook: ["Hooked", "sheep hook"],
    sheep: ["Counted out", "counted sheep"],
    clocks: ["Rung up", "alarm clocks"],
    topple: ["Slept on", "forty winks"],
  },
  says: {
    comes: [
      "I heard #. Then they heard my",
      "# was loud, too. Shh. My",
      "# is asleep now. That was my",
    ],
    pleased: ["# slept so well after that.", "Tell # I envy them."],
  },
  falls: [
    "The Insomniarch is asleep. Do close the door softly.",
    "He got to three sheep. It was his best night yet.",
    "Three hundred years awake, and then somebody was quiet.",
  ],
  wakeSteps: WAKE_STEPS,
  // Its back gives way bone by bone, and its hat comes down last.
  // He goes to bed: see `bedtime.ts`.
  parting: { most: "clatters" },
  ends: "goes to bed",
  /** His nightcap, with the crown on it. */
  hat: ([, brass, cap, , gold]) => [
    {
      points: [
        -16, -3, -13, -22, -2, -38, 16, -42, 31, -30, 35, -14, 28, -13, 22, -26,
        10, -28, 15, -14, 16, -3,
      ],
      colors: [cap],
      outer: 4,
      light: 1.15,
    },
    disc(32, -11, 6, 6, gold, { outer: 3.5, light: 1.2 }),
    {
      points: [-18, 0, -21, -15, -10, -8, 0, -18, 10, -8, 21, -15, 18, 0],
      colors: [brass],
      outer: 4,
      light: 1.2,
    },
  ],
  called: {
    alarm: "an alarm clock",
    sheep: "a sheep that was being counted",
  },
  shots: {
    alarm: ["#ffc860", "#fff4dc", "#ff7a3a"],
    sheep: ["#fffdf2", "#eee6ff", "#cfdcff"],
  },
}
