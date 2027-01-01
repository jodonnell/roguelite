import { bound, dying, type Music, slid, soft } from "./written"

/*
 * Somebody comes home, not as a hero, but in time for supper. A cello alone goes up to the
 * lamp in the window and comes to rest, in major. At the end a violin waves back.
 */
export const cameHome: Music = {
  pace: 60,
  far: 0.8,
  lines: {
    cello: {
      group: "cello",
      level: 1.15,
      breaths: [0.6],
      notes: [
        [1, "D3", 1.5, [0.14, 0.28, 0.3], { bites: 0.4, trembles: 0.6 }],
        [2.5, "G3", 2.5, [0.32, 0.4, 0.34], slid(0.2)],
        [5, "A3", 1, [0.34, 0.36, 0.35], bound],
        [6, "B3", 3, [0.38, 0.48, 0.38], bound],
        [9, "C4", 1.5, [0.4, 0.45, 0.4], bound],
        [10.5, "B3", 1, [0.37, 0.36, 0.33], bound],
        [11.5, "A3", 1.9, [0.32, 0.34, 0.26], bound],
        [13.4, "G3", 8, [0.25, 0.3, 0.18, 0.12, 0.02], dying],
      ],
    },
    violin: {
      group: "violin",
      level: 0.7,
      notes: [
        [15.6, "D5", 2.2, [0.05, 0.18, 0.17], { bites: 0.9, trembles: 0.6 }],
        [17.8, "B4", 5, [0.17, 0.18, 0.1, 0.02], { ...dying, slides: 0.16 }],
      ],
    },
    violins: {
      group: "violins",
      level: 0.45,
      notes: [
        [1.3, "D4", 4.7, [0.05, 0.22, 0.2], soft],
        [6, "E4", 5.5, [0.2, 0.28, 0.25, 0.26], bound],
        [11.5, "D4", 11, [0.25, 0.26, 0.16, 0.1, 0.02], dying],
      ],
    },
    violas: {
      group: "violas",
      level: 0.5,
      notes: [
        [1.2, "B3", 4.8, [0.06, 0.22, 0.2], soft],
        [6, "G3", 5.5, [0.2, 0.28, 0.25, 0.25], bound],
        [11.5, "F#3", 1.9, [0.25, 0.26, 0.22], bound],
        [13.4, "G3", 9, [0.22, 0.24, 0.15, 0.09, 0.02], dying],
      ],
    },
    celli: {
      group: "celli",
      level: 0.6,
      notes: [
        [1.1, "G2", 4.9, [0.08, 0.24, 0.2], soft],
        [6, "E2", 3, [0.24, 0.28, 0.24], bound],
        [9, "C3", 2.5, [0.24, 0.27, 0.24], bound],
        [11.5, "D3", 1.9, [0.24, 0.26, 0.22], bound],
        [13.4, "G2", 9, [0.24, 0.26, 0.15, 0.09, 0.02], dying],
      ],
    },
  },
  deep: [],
  ground: [
    [0, "G2"],
    [6, "E2"],
    [9, "C2"],
    [11.5, "D2"],
    [13.4, "G2"],
  ],
}
