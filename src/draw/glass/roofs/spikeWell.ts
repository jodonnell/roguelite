import { spikeWell as court } from "../characters/spikeWell"
import type { Character } from "../characters/character"

/** The same rose, but the sky over its court is the one that is there. */
export const spikeWell: Character = {
  ...court,
  shine: undefined,
  back(cut, seed) {
    court.back?.((points, glass) => {
      if (!glass.shines) cut(points, glass)
    }, seed)
  },
}
