import { fan } from "../cuts"
import { ellipse } from "../shapes"
import type { Character } from "./character"
import { abyss, chimney, cutSky, roof } from "./openSky"
import { at, beam, cells, range } from "./tools"

const IRON = ["#4a6474", "#54707e", "#40586a"]
const GOLD = ["#c49a5c", "#d0a868"]
/** Each of them has a color of its own: from the north, the east, the south and the west. */
const WINDS = [
  ["#8ad4f0", "#a4e0f4"],
  ["#ffc45e", "#ffd888"],
  ["#f08a8e", "#f6a49a"],
  ["#9a7ce0", "#ae94ea"],
]
const ROSE = { x: 32, y: 5.4 }

export const vaneRoof: Character = {
  hues: {
    wall: ["#234c5e", "#2a5668", "#1e4252"],
    column: ["#4c8490", "#588e96"],
    niche: ["#34687a", "#3c7282"],
    deep: ["#16323e", "#1b3a46"],
  },
  stone: ["#2f5a62", "#38666c", "#284e56", "#407074"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  shine: { x: at(ROSE.x), y: at(ROSE.y) },
  back(cut) {
    cutSky(cut, 64, 18)
    roof(cut, [1, 15, 11.6, 17], 0.3)
    roof(cut, [20, 44, 10.4, 14.5], 0.3)
    roof(cut, [49, 63, 11.4, 14.5], 0.3)
    chimney(cut, 13.2, 10.6, 14)
    chimney(cut, 52.4, 10.2, 14)
    chimney(cut, 61, 9.8, 14)
    // The rose of the winds, wrought in iron. They were all invited.
    const [x, y] = [at(ROSE.x), at(ROSE.y)]
    for (const i of range(0, 7)) {
      // Glass between its arms, a fourth of it for each wind.
      const turns = range(0, 4).map(
        (one) => ((i + one / 4) / 8) * Math.PI * 2 + 0.16,
      )
      const edge = (far: number, all: readonly number[]) =>
        all.flatMap((turn) => [
          ROSE.x + Math.cos(turn) * far,
          ROSE.y + Math.sin(turn) * far,
        ])
      for (const [inner, outer, light] of [
        [3.3, 6.1, 0.62],
        [0.8, 3.3, 0.8],
      ]) {
        cut(cells(...edge(outer, turns), ...edge(inner, turns.toReversed())), {
          colors: WINDS[Math.floor(((i + 7) % 8) / 2)],
          light,
          unlit: 0.28,
          shines: true,
          cut: fan(x, y, 16),
          lead: 4.6,
          inner: 2.6,
        })
      }
    }
    for (const [reach, wide] of [
      [6.2, 0.4],
      [3.4, 0.28],
    ]) {
      for (const i of range(0, 23)) {
        const [a, b] = [i, i + 1].map((one) => (one / 24) * Math.PI * 2)
        beam(
          cut,
          [
            ROSE.x + Math.cos(a) * reach,
            ROSE.y + Math.sin(a) * reach,
            ROSE.x + Math.cos(b) * reach,
            ROSE.y + Math.sin(b) * reach,
          ],
          at(wide) / 2,
          { colors: IRON, light: 0.46, lead: 4 },
        )
      }
    }
    for (const i of range(0, 7)) {
      // A little askew, or its arms would look like floors
      const turn = (i / 8) * Math.PI * 2 + 0.16
      const long = i % 2 ? 4.4 : 6.9
      const [u, v] = [Math.cos(turn), Math.sin(turn)]
      cut(
        cells(
          ROSE.x + u * long,
          ROSE.y + v * long,
          ROSE.x - v * 0.42 + u,
          ROSE.y + u * 0.42 + v,
          ROSE.x + v * 0.42 + u,
          ROSE.y - u * 0.42 + v,
        ),
        {
          colors: i % 2 ? IRON : GOLD,
          light: 0.5,
          unlit: 0.7,
          lead: 5,
        },
      )
    }
    cut(ellipse(x, y, at(0.9), at(0.9), 20), {
      colors: GOLD,
      light: 0.54,
      cut: fan(x, y, 8),
    })
    // It is bolted to the roof, on two legs.
    for (const side of [-1, 1]) {
      beam(
        cut,
        [ROSE.x + side * 4.6, ROSE.y + 4, ROSE.x + side * 5.6, 12.6],
        8,
        { colors: IRON },
      )
    }
    // A jackdaw has built on a spoke that is bent.
    beam(cut, [ROSE.x - 1, ROSE.y - 0.4, 28.5, 4.1], 9, { colors: IRON })
    beam(cut, [27.6, 4.1, 29.4, 4.1], 9, { colors: IRON, light: 0.56 })
  },
  front(cut) {
    abyss(cut, [16, 20, 14, 18])
    abyss(cut, [44, 48, 14, 18])
  },
}
