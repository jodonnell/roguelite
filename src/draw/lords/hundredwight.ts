import { GOLD } from "../effects/colors"
import { WAKE_STEPS } from "@/src/sim/foes/hundredwightHeft"
import { disc } from "../foes/pieces"
import { MOONSHINE } from "../glass/windows/moonLine"
import type { LordLook } from "./look"

export const hundredwight: LordLook<"hundredwight"> = {
  deeds: {
    heave: ["Flattened", "tiny hop"],
    ounces: ["Pelted", "flying Ounces"],
    whirl: ["Swatted", "hula hoop"],
    leap: ["Sat on", "seesaw leap"],
    hang: ["Flattened", "falling moon"],
    bowl: ["Bowled out", "bowling"],
    plumb: ["Conked", "Plumb on a string"],
  },
  says: {
    comes: [
      "# made light of my",
      "# is still under my",
      "# said it couldn't hurt. My",
    ],
    pleased: ["Hm. Just like #.", "Flat. It was the same with #."],
  },
  plate: {
    says: {
      bowls: "I have taken up bowling.",
      plumb: "This is Plumb. Even I look up to Plumb.",
    },
    size: 46,
    over: 128,
    from: 8,
    until: 150,
    isAside: true,
  },
  falls: [
    "The Hundredwight went up. Nobody has seen him come down.",
    "The moon rose a little late that evening, and a little higher.",
    "It was a great weight off everybody, and off him most of all.",
  ],
  wakeSteps: WAKE_STEPS,
  glimmers: MOONSHINE,
  // It stays whole: see `moonrise.ts`.
  parting: { most: "clatters" },
  ends: "stays whole",
  /** A little weight, which is quite enough for a hat. */
  hat: ([iron, , brass, moon]) => [
    disc(0, -30, 9, 8, brass, { outer: 4, light: 1.2 }),
    {
      points: [-25, 0, -21, -15, -14, -24, 14, -24, 21, -15, 25, 0],
      colors: [iron],
      outer: 4,
      light: 1.1,
    },
    disc(0, -12, 5, 5, moon, { outer: 3, light: 1.5 }),
  ],
  called: {
    ounce: "a thrown weight",
    hoop: "a rolling hoop",
    plumb: "a weight on a line",
  },
  shots: {
    ounce: GOLD,
    hoop: GOLD,
    plumb: ["#a89ce0", "#f0ecff", "#7a68c0"],
  },
}
