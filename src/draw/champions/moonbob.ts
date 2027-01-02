import { dress, gem, gilded, GOLD, PEARL } from "./dress"

const SILVER = "#c8d4f4"
const RAYS = 16

/** An old moon of silver, with a ring of rays, and a diadem that slips. */
export const moonbob = dress("moonbob", {
  crown: "cap",
  colors: {
    "#d88a2c": SILVER,
    "#fff0a0": "#fdf6e0",
    "#8a3a34": "#5a4ab0",
    "#2c3fb4": "#6a2ca8",
    "#6aa8ff": "#d08aff",
    "#160c50": "#260a50",
  },
  parts: {
    rays: {
      on: "bob",
      isBehind: true,
      glass: Array.from({ length: RAYS }, (_, i) => {
        const way = (i / RAYS) * Math.PI * 2
        const at = (far: number, aside: number) => [
          Math.cos(way + aside) * far,
          Math.sin(way + aside) * far,
        ]
        return {
          points: [
            ...at(70, -0.17),
            ...at(i % 2 ? 83 : 88, 0),
            ...at(70, 0.17),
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
      at: [14, -46],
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
  },
  poses: {
    rest: { pose: { cap: { turn: 0.3, y: 6, x: 6 } } },
  },
  fits: 0.93,
  glow: { color: "#8a5ae8", floor: "#d8d0ff" },
  splinters: [SILVER, "#ffe9a0", "#8a48c8", GOLD, "#fdf6e0"],
})
