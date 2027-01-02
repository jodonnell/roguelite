import { disc } from "../foes/pieces"
import { DRAFT } from "../glass/windows/windOrgan"
import { brim } from "../quirks/brim"
import type { LordLook } from "./look"

export const huffkin: LordLook<"huffkin"> = {
  isOwnName: true,
  deeds: {
    barge: ["Bounced", "belly barge"],
    puffs: ["Dusted off", "dusty cough"],
    chord: ["Blown over", "big oompah"],
    flop: ["Sat on", "belly flop"],
    pogo: ["Trampled", "organ-pipe pogo"],
    rope: ["Tripped up", "skipping rope"],
    umbrella: ["Rained off", "musical rain"],
  },
  says: {
    comes: [
      "Knew a #, once. Then came my",
      "# never saw it coming: my",
      "By request of the late #, my",
    ],
    pleased: ["Ha! Just like #!", "Dame! It worked again!"],
  },
  felled: "Huffkin huffed, and # was puffed right out of the castle.",
  plate: {
    says: {
      rope: "This time, you skip!",
      umbrella: "Make it rain, Dame! I brought this.",
    },
    size: 38,
    over: 96,
    from: 26,
    until: 134,
  },
  falls: [
    "Huffkin was out of breath, for good this time.",
    "The bellows sighed. It was the last sigh in them.",
    "He had huffed. It had not been enough.",
  ],
  glimmers: DRAFT,
  // Too much wind, and nobody has tied him.
  lasts: {
    steps: 94,
    shows(at, _, { after, dust, shakeBy }) {
      const floor = { x: at.x, y: at.y + 60 }
      after(36, () => dust(floor, { count: 14, vy: 2, speed: 13, spread: 60 }))
      after(75, () => {
        dust(floor, { count: 12, vy: -2, speed: 10, spread: 130 })
        shakeBy(14)
      })
    },
  },
  parting: { most: "clatters", but: { springs: ["lid"] }, apart: 1 },
  /** The top of a pair of bellows, with its folds. */
  hat: ([a, b, c, d]) => [
    {
      points: [
        -21, 0, -25, -7, -18, -13, -22, -20, -12, -29, 12, -29, 22, -20, 18,
        -13, 25, -7, 21, 0,
      ],
      colors: [a, b ?? a],
      outer: 4,
      light: 1.1,
      cut: (_, y) => Math.floor(-y / 9),
    },
    brim(c ?? a, 27),
    disc(0, -33, 7, 6, d ?? c ?? a, { outer: 3, light: 1.3 }),
  ],
  called: {
    puff: "a ball of dust",
  },
  shots: {
    puff: ["#d8b8e0", "#a88ab8", "#f0dcf4"],
  },
}
