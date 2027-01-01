import { fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Character } from "./character"
import { chimney, cutSky, gable, litWindow, roof } from "./openSky"
import { at, beam, cells, level, range } from "./tools"

const IRON = ["#4a6474", "#54707e", "#40586a"]
const GOLD = ["#c49a5c", "#d0a868"]
/** Where the moon hung, the sky is still lighter. */
const PALE = ["#b4d4f6", "#cfe4fa", "#9cc0ec", "#e4eefa"]
const MOON = { x: 16, y: 6.6, r: 4.9 }

/** The hook that the moon used to hang on, over the highest roof of all. */
export const ridge: Character = {
  hues: {
    wall: ["#234c5e", "#2a5668", "#1e4252"],
    column: ["#4c8490", "#588e96"],
    niche: ["#34687a", "#3c7282"],
    deep: ["#16323e", "#1b3a46"],
  },
  stone: ["#2f5a62", "#38666c", "#284e56", "#407074"],
  window: null,
  isEven: true,
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  shine: { x: at(MOON.x), y: at(MOON.y) },
  back(cut) {
    cutSky(cut, 32, 18)
    const { x, y, r } = MOON
    roof(cut, [1, 31, 11.4, 16], 0.3)
    chimney(cut, 8.6, 9.6, 14)
    gable(cut, [4, 2.3, 9, 16])
    litWindow(cut, [4, 13.6, 1.5, 2.1])
    gable(cut, [27.6, 2.7, 8.4, 16])
    litWindow(cut, [27.6, 13.4, 1.7, 2.3], ["#f6a4b4", "#f08c9e"])
    cut(ellipse(at(x), at(y), at(r), at(r), 48), {
      colors: PALE,
      light: 0.66,
      unlit: 0.4,
      shines: true,
      cut: fan(at(x), at(y), 16, [at(1.7), at(3.3)]),
      lead: 6,
      inner: 2.8,
    })
    // The cradle that it lay in. Its ends are worn bright.
    const turns = range(0, 14).map((i) => Math.PI * (0.02 + (i / 14) * 0.96))
    const on = (far: number, lift: number, all: readonly number[]) =>
      all.flatMap((turn) => [
        x + Math.cos(turn) * far,
        y + lift + Math.sin(turn) * far,
      ])
    cut(
      cells(
        ...on(r + 0.45, 0, turns),
        ...on(r - 0.1, -1.1, turns.toReversed()),
      ),
      {
        colors: IRON,
        light: 0.54,
        cut: fan(at(x), at(y), 30),
        inner: 2.6,
        lead: 6,
      },
    )
    for (const way of [-1, 1]) {
      beam(cut, [x + way * (r + 0.1), y + 0.3, x, 0.9], 5, {
        colors: IRON,
        light: 0.5,
        cut: level(34),
      })
      cut(ellipse(at(x + way * (r + 0.15)), at(y), at(0.42)), {
        colors: GOLD,
        light: 0.6,
        lead: 5,
      })
    }
    // What is left of it: a label, with what it weighed.
    beam(cut, [x, y + r + 0.2, x + 0.3, y + r + 1.1], 3, { colors: GOLD })
    cut(
      cells(
        x - 0.3,
        y + r + 1,
        x + 0.9,
        y + r + 1.1,
        x + 0.8,
        y + r + 2,
        x - 0.4,
        y + r + 1.9,
      ),
      { colors: GOLD, light: 0.56, cut: strips(1.5, 22), inner: 2, lead: 4 },
    )
  },
}
