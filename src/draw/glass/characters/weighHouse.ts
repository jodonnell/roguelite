import { bricks } from "../cuts"
import type { Character } from "./character"
import { slab } from "./tools"

const SLATE = ["#2c5a7e", "#336488", "#275274"]

/**
 * The belfry where all that the castle has was weighed, over all other roofs. It is open to
 * all sides: of its walls there is only the window left that the moon has sunk into.
 */
export const weighHouse: Character = {
  isOpenAir: true,
  window: "moonLine",
  isEven: true,
  back(cut) {
    // Of its walls there are two posts left
    for (const x of [1.9, 30.1]) {
      slab(cut, [x - 0.8, 2.6, x + 0.8, 17], {
        colors: SLATE,
        light: 0.44,
        cut: bricks(120, 130, 4),
        inner: 2,
      })
    }
  },
}
