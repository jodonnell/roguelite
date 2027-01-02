import type { ShotLook } from "@/src/sim/shots"
import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { SCALE, type ShotView, shotGlass } from "./shotView"

/*
 * What champions make of the room: it flies, lies or grows there.
 */

const mortar = { deep: "#3a2a80", high: "#efe6ff", round: 12 }

/** A stone of the ceiling, with a carved flower and a crack in it. */
const masonry: Glass = [
  {
    points: [-42, -30, -8, -36, 40, -32, 44, 4, 36, 32, 4, 38, -36, 32, -44, 2],
    colors: ["#a59ad0"],
    isSharp: true,
    light: 1.2,
    outer: 6.5,
    painted: {
      ...mortar,
      strokes: [
        line([-30, -20, 28, -22, 32, 20], 3, { paint: "light" }),
        line([-10, -34, -2, -16, -12, -2, 2, 14, -4, 36], 4),
        line([2, 14, 20, 20], 3),
      ],
    },
  },
]

export const realmShotGlass = [masonry]

type RealmLook = "masonry"

export const realmShots: Readonly<
  Record<Extract<ShotLook, RealmLook>, (glow: string) => ShotView>
> = {
  masonry(glow) {
    const view = shotGlass(masonry, glow)
    return {
      view,
      draw({ waits = 0, vy }, age) {
        const isLoose = age < waits
        view.rotation = isLoose
          ? Math.sin(age * 1.1) * 0.05 * (1 + age / waits)
          : Math.min(0.3, vy * 0.012)
        const big = Math.min(1, 0.5 + age / 10)
        view.scale.set(SCALE * 1.25 * big)
      },
    }
  },
}
