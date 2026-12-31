import { dress, gem, GOLD, PEARL } from "./dress"

const SILVER = "#c8d4f4"
const RAYS = 16

/** An old moon of silver, with a ring of rays, and a diadem that slips. */
export const moonbob = dress("moonbob", {
  colors: {
    "#e39a35": SILVER,
    "#d08a2e": "#a4b0e0",
    "#ffcf4a": "#eef2ff",
    "#3a4fc0": "#6a34a8",
    "#2f3a9a": "#4a2480",
    "#4a4ad0": "#8a48c8",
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
          light: 1.35,
          outer: 4.5,
        }
      }),
    },
    diadem: {
      on: "moon",
      at: [14, -46],
      late: 0.15,
      glass: [
        {
          points: [
            -36, 6, -30, -10, -14, -8, -2, -28, 10, -9, 26, -10, 34, 6, 0, -2,
          ],
          colors: [GOLD, "#ffe890", GOLD],
          isSharp: true,
          light: 1.4,
          outer: 4,
          cut: (x) => Math.floor((x + 36) / 24),
        },
        gem(-1, -11, 5.5, "#5ad8d0"),
        gem(-29, -11, 4, PEARL),
        gem(26, -11, 4, PEARL),
      ],
    },
  },
  poses: {
    rest: { pose: { diadem: { turn: 0.3, y: 6, x: 6 } } },
  },
  fits: 0.93,
  splinters: [SILVER, "#ffe9a0", "#8a48c8", GOLD, "#ffffff"],
})
