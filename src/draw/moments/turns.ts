import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { chance } from "../between"
import { GOLD, MOST_SHAKE, STONE, WHITE } from "../effects/look"
import type { Tools } from "../effects/show"
import { foeGlasses } from "../foes/index"
import { STAGE_WIDTH } from "../stage"

/** The light behind it, and dust and splinters that the blow shakes from the roof. */
const SECOND_RING = 8
const FALLS = { from: 5, apart: 3, places: 9 }

const show = (foe: Foe, { corner, ...tools }: Tools) => {
  const { beams, ring, glow, burst, after, shakeBy } = tools
  const at = { x: foe.x, y: foe.y - foe.height / 2 }
  const colors = foeGlasses[foe.kind].splinters
  beams(at, 640, [...GOLD, colors[0]], 52)
  glow(at, 460, colors[0], 34)
  after(SECOND_RING, () => ring(at, 520, [...colors, WHITE], 34))
  const { x, y, scale } = corner()
  const wide = STAGE_WIDTH / scale
  for (let i = 0; i < FALLS.places; i += 1) {
    // From the middle outwards, as the shaking spreads.
    const aside = ((i % 2 ? 1 : -1) * Math.ceil(i / 2)) / (FALLS.places - 1)
    const from = { x: x + wide * (0.5 + aside * 0.94), y: y + 20 }
    after(FALLS.from + i * FALLS.apart, () =>
      burst(from, {
        count: 4,
        inFront: 0,
        colors: [...STONE, GOLD[0]],
        vy: chance(1, 4),
        speed: 2.4,
        size: 20,
        spread: 26,
        gravity: 0.34,
        life: 74,
      }),
    )
  }
  shakeBy(MOST_SHAKE)
}

/** A boss that cracks fights on in another way: that is seen in the whole room. */
export const createTurns = () => {
  const cracks = new WeakMap<Foe, number>()
  return (run: Run, tools: Tools) => {
    for (const foe of run.rooms[run.at].foes) {
      if (!kindOf(foe.kind).isBoss) continue
      if (foe.cracks > (cracks.get(foe) ?? foe.cracks)) show(foe, tools)
      cracks.set(foe, foe.cracks)
    }
  }
}
