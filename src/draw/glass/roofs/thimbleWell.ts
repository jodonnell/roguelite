import type { Character } from "../characters/character"
import { prizes, table } from "../characters/thimbleWell"

/** His stall without its tent: the wind has that. */
export const thimbleWell: Character = {
  isOpenAir: true,
  back(cut) {
    prizes(cut, 7, true)
    prizes(cut, 20, false)
    table(cut)
  },
}
