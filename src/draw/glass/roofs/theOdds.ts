import { theOdds as stairwell } from "../characters/theOdds"
import type { Character } from "../characters/character"

/** The same wheel. What was chalked all over its wall is gone with the wall. */
export const theOdds: Character = {
  ...stairwell,
  back(cut, seed) {
    stairwell.back?.((points, glass) => {
      if (glass.lead !== 0) cut(points, glass)
    }, seed)
  },
}
