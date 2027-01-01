import { line } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Two gusts, the second right behind the first. */
export const secondWind = emblem((cut) => {
  const gust = (y: number, wide: number, colors: string[]) => {
    cut(
      limb(
        [
          -wide,
          y,
          wide * 0.35,
          y,
          wide * 0.78,
          y - 8,
          wide * 0.7,
          y - 25,
          wide * 0.36,
          y - 21,
        ],
        [3, 9, 8, 7, 4],
      ),
      {
        colors,
        light: 1.05,
        cut: strips(0, 24),
        isSoft: true,
        lead: 4.4,
        strokes: [
          line(
            [
              -wide * 0.5,
              y + 2,
              wide * 0.3,
              y + 3,
              wide * 0.84,
              y - 7,
              wide * 0.72,
              y - 24,
            ],
            2.4,
            { paint: "#1e6a8a", strength: 0.7 },
          ),
          line(
            [-wide * 0.2, y - 4, wide * 0.3, y - 4, wide * 0.6, y - 9],
            2.6,
            { paint: "#ffffff" },
          ),
        ],
      },
    )
  }
  gust(-8, 44, ["#d8fff8", "#a8f0ea", "#ffffff"])
  gust(34, 48, ["#2aa8b4", "#5fd4d4", "#1e8ea0"])
})
