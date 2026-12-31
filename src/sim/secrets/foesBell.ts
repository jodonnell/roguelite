import { CELL } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import { kindOf } from "@/src/sim/stepFoes"
import { shuffled, spotsIn } from "./places"
import { laidWith, over, put, type SecretKind } from "./secret"

/** Who is heavier than this isn't thrown far enough. */
const MOST_WEIGHT = 2
/** So far from where it is at home, so that one has to do something. */
const NEAREST = 3 * CELL
const FARTHEST = 8 * CELL

const canRing = ({ kind }: Foe) => {
  const { flies, weight, isBoss } = kindOf(kind)
  return !flies && !isBoss && weight <= MOST_WEIGHT
}

export const foesBell: SecretKind = {
  sign: "A bell with the likeness of a foe, which only clonks when it is struck.",
  answer:
    "Lure that foe to the bell, and strike it there. Three clonks call another if none is left.",
  lay(site) {
    const { run, keeper, rooms } = site
    for (const room of rooms) {
      const { foes } = run.rooms[room]
      for (const foe of shuffled(keeper, foes.filter(canRing))) {
        const spots = spotsIn(run, room, { aside: 1, over: 3 }).filter(
          ({ x, y }) => {
            const away = Math.abs(x - foe.homeX)
            return y === foe.homeY && away >= NEAREST && away <= FARTHEST
          },
        )
        // Not beside another of its kind, which would ring it by chance.
        const free = spots.filter(({ x, y }) =>
          foes.every(
            ({ kind, homeX, homeY }) =>
              kind !== foe.kind ||
              homeY !== y ||
              Math.abs(homeX - x) >= NEAREST,
          ),
        )
        const [place] = shuffled(keeper, free)
        if (!place) continue
        return laidWith({
          kind: "foesBell",
          room,
          foe: foe.kind,
          parts: [put(site, room, "foesBell", place)],
          keepsake: put(site, room, "keepsake", over(place)),
        })
      }
    }
    return null
  },
}
