import { dress, gem, gilded, GOLD, PEARL } from "./dress"

const SILVER = "#c8d4f4"
const RAYS = 9
/** It has them along its back, from its jaw to the tip over its brow. */
const FROM = 2.3
const TO = Math.PI * 2 - 1.3

/** An old moon of silver, with rays all down its back, and a diadem that slips. */
export const moonbob = dress("moonbob", {
  crown: "cap",
  colors: {
    "#ffe08a": SILVER,
    "#fff0a8": "#e4ecff",
    "#ffc45e": "#a8b8f4",
    "#fffbd8": "#fdfaff",
    "#b04a7a": "#5a4ab0",
    "#e0c0a8": "#a8a8d0",
    "#dd9a5a": "#8a90cc",
    "#ffa86a": "#c0a0f0",
    "#a8506a": "#4a3a9a",
  },
  parts: {
    rays: {
      on: "moon",
      isBehind: true,
      glass: Array.from({ length: RAYS }, (_, i) => {
        const way = FROM + (i / (RAYS - 1)) * (TO - FROM)
        const at = (far: number, aside: number) => [
          Math.cos(way + aside) * far,
          Math.sin(way + aside) * far,
        ]
        return {
          points: [
            ...at(72, -0.15),
            ...at(i % 2 ? 80 : 84, 0),
            ...at(72, 0.15),
          ],
          colors: [i % 2 ? SILVER : GOLD],
          isSharp: true,
          light: 1.2,
          outer: 4.5,
          painted: i % 2 ? { deep: "#4a3a9a", high: "#fdf6e0" } : gilded(),
        }
      }),
    },
    // Instead of its nightcap.
    cap: {
      on: "moon",
      at: [4, -50],
      late: 0.15,
      glass: [
        {
          points: [
            -36, 6, -30, -10, -14, -8, -2, -28, 10, -9, 26, -10, 34, 6, 0, -2,
          ],
          colors: [GOLD],
          isSharp: true,
          light: 1.2,
          outer: 4,
          painted: gilded(),
        },
        gem(-1, -11, 5.5, "#5ad8d0"),
        gem(-29, -11, 4, PEARL),
        gem(26, -11, 4, PEARL),
      ],
    },
    // And instead of its end, two pearls on a hook.
    tail: {
      on: "cap",
      at: [32, 4],
      late: 0.5,
      hangs: true,
      glass: [gem(0, 8, 6, PEARL)],
    },
    bobble: {
      on: "tail",
      at: [0, 15],
      late: 0.7,
      hangs: true,
      glass: [gem(0, 5, 4.5, "#5ad8d0")],
    },
  },
  poses: {
    idle: { pose: {} },
    rest: { pose: { cap: { turn: 0.3, y: 6, x: 6 } } },
  },
  glow: { color: "#8a5ae8", floor: "#d8d0ff" },
  splinters: [SILVER, "#ffe9a0", "#8a48c8", GOLD, "#fdf6e0"],
})
