import type { FoeGlass } from "./figure"
import { disc, eyes } from "./pieces"

const PLUM = "#5a2a6e"
const GILT = "#eab13a"
const IVORY = "#f6ead0"

/** It has nothing against blood, but lives for gold. */
export const vespergilt: FoeGlass = {
  parts: {
    cloak: {
      at: [0, -100],
      glass: [
        {
          points: [-30, -70, 30, -70, 60, 100, -60, 100],
          colors: [PLUM],
        },
      ],
    },
    face: {
      on: "cloak",
      at: [0, -80],
      looks: {
        idle: [
          disc(0, 0, 30, 34, IVORY),
          ...eyes(
            {
              at: [
                [-8, 0],
                [14, 0],
              ],
              size: 7,
            },
            "calm",
          ),
        ],
      },
    },
  },
  poses: { idle: { pose: {} }, windup: { pose: {} }, strike: { pose: {} } },
  splinters: [PLUM, GILT, IVORY],
}
