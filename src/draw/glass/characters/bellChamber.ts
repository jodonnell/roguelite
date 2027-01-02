import type { Character } from "./character"
import { beam, level } from "./tools"

const OAK = ["#6a4a44", "#785448", "#5e4040"]

/** Where the great bell hangs that cracked. Nothing is there beside it but its frame. */
export const bellChamber: Character = {
  isEven: true,
  hasNave: false,
  hasLamps: false,
  back(cut) {
    for (const [foot, head, under] of [
      [2.1, 3.3, 7],
      [29.9, 28.7, 25],
    ]) {
      beam(cut, [foot, 16, head, 2.6], [30, 24], {
        colors: OAK,
        light: 0.42,
        cut: level(230),
      })
      beam(cut, [(foot + head) / 2, 8, under, 2.9], 15, {
        colors: OAK,
        light: 0.38,
      })
    }
  },
}
