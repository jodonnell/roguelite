import { bricks } from "../cuts"
import type { Character } from "./character"
import { gable, litWindow, roof } from "./openSky"
import { range, slab } from "./tools"

const SLATE = ["#2c5a7e", "#336488", "#275274"]
const IRON = ["#27305f", "#2e386c"]

/**
 * The belfry where all that the castle has was weighed, over all other roofs. It is open to
 * all sides: of its walls there is only the window left that the moon has sunk into.
 */
export const weighHouse: Character = {
  isOpenAir: true,
  window: "moonLine",
  back(cut) {
    roof(cut, [1, 31, 12, 17], 0.3)
    gable(cut, [3.4, 7, 5, 16])
    litWindow(cut, [3.4, 12.8, 1.3, 1.9])
    gable(cut, [28.6, 7, 5, 16])
    litWindow(cut, [28.6, 12.8, 1.3, 1.9], ["#f6a4b4", "#f08c9e"])
    for (const x of [7.5, 24.5]) {
      slab(cut, [x - 0.9, 2.6, x + 0.9, 17], {
        colors: SLATE,
        light: 0.44,
        cut: bricks(120, 130, 4),
        inner: 2,
      })
      for (const y of range(0, 1)) {
        slab(cut, [x - 1.25, 2.2 + y * 13.4, x + 1.25, 2.7 + y * 13.4], {
          colors: IRON,
          light: 0.5,
        })
      }
    }
  },
}
