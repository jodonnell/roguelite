import type { Character } from "./character"
import { beam } from "./tools"

const OAK = ["#6a465c", "#745066"]

/** The dining hall. It was laid for a wedding, and has been ever since. */
export const longTable: Character = {
  isEven: true,
  hasNave: false,
  hasLamps: false,
  back(cut) {
    // What the table stands on.
    for (const x of [8.5, 16, 23.5]) {
      beam(cut, [x, 13.5, x, 14.6, x, 16], [15, 9, 14], {
        colors: OAK,
        light: 0.56,
        lead: 5,
      })
    }
  },
}
