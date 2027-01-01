import { line } from "@/src/draw/glass/brush"
import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A garter of thorns, with a bow, as one is dressed after all. */
export const brambleGarters = emblem((cut) => {
  const thorn = { colors: ["#d8f09a"], light: 1.1, lead: 3.4 }
  for (let i = 0; i < 9; i += 1) {
    const turn = (i / 9) * Math.PI * 2 + 0.35
    const [x, y] = [Math.cos(turn), Math.sin(turn)]
    const at = (far: number, aside: number) => [
      x * far - y * aside,
      6 + y * far + x * aside,
    ]
    cut([...at(30, -7), ...at(49, 3), ...at(30, 7)], thorn)
  }
  cut(ellipse(0, 6, 36, 36), {
    colors: ["#3f8a3a", "#52a046", "#357a34"],
    light: 0.95,
    cut: fan(0, 6, 9),
    strokes: Array.from(
      { length: 9 },
      (_, i) => (i / 9) * Math.PI * 2 + 0.7,
    ).map((turn) =>
      line(
        [
          Math.cos(turn) * 25,
          6 + Math.sin(turn) * 25,
          Math.cos(turn + 0.3) * 32,
          6 + Math.sin(turn + 0.3) * 32,
        ],
        3.6,
        { paint: "#c8f090" },
      ),
    ),
  })
  cut(ellipse(0, 6, 21, 21), {
    colors: ["#2a2f7a"],
    light: 0.5,
    lead: 4,
  })
  const bow = { colors: ["#ff5a7a", "#ff7c94"], light: 1.05, lead: 4 }
  cut([0, -28, -28, -46, -32, -16], { ...bow, cut: strips(0.4, 18) })
  cut([0, -28, 28, -46, 32, -16], { ...bow, cut: strips(-0.4, 18) })
  cut(limb([-2, -26, -14, -2], [4, 5]), bow)
  cut(limb([2, -26, 14, -2], [4, 5]), bow)
  cut(ellipse(0, -28, 8, 8, 12), bow)
})
