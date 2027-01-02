import type { Character } from "./character"
import { beam } from "./tools"

const TIMBER = ["#6a5248", "#785c4e", "#5e4842"]

/** Under the roof, where the down of the castle dries. She looks out at who still flies. */
export const dryingLoft: Character = {
  isEven: true,
  hasNave: false,
  hasLamps: false,
  back(cut) {
    // The roof comes down to the wall here
    for (const [foot, head] of [
      [1, 7.4],
      [31, 24.6],
    ]) {
      beam(cut, [foot, 7.2, head, 1], 22, { colors: TIMBER, light: 0.42 })
    }
  },
}
