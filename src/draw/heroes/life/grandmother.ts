import { type Change, hold, once } from "../moves"
import { acting } from "./acting"
import type { Life } from "./life"

/* The grandmother: as straight as her needles, and as quick. Only her shawl is ever late. */

export const grandmotherLife: Life = () => ({
  weight: {
    knees: 4,
    nods: 0.3,
    head: 0.7,
    hand: 0.9,
    grip: { stiffness: 0.42, damping: 0.64 },
    swings: 0.8,
    rocks: 0,
    thrown: 1,
    lastWord: { farHandY: -40, farHandX: -6 },
  },
})

/** As she stands, with nothing to do. */
const STANDS: Change = {
  ...hold(62, -66, -0.98),
  farHandX: -46,
  farHandY: -46,
  nearLegX: 15,
  farLegX: -13,
}

const sights: Change = {
  ...STANDS,
  bodyTurn: 0.05,
  helmX: 7,
  helmTurn: 0.17,
  ...hold(56, -112, -0.04),
  farHandX: 84,
  farHandY: -118,
}
// The rapier goes into the other hand meanwhile.
const pushes: Change = {
  ...STANDS,
  bodyTurn: -0.04,
  helmTurn: -0.07,
  weaponX: -46,
  weaponY: -58,
  weaponTurn: -1.95,
  farHandX: -46,
  farHandY: -58,
  nearHandX: 55,
  nearHandY: -112,
}
const sighting = acting(
  {},
  [
    [0, STANDS],
    [16, sights, 12],
    [58, sights],
    [64, { ...sights, helmTurn: -0.08, helmX: -3, farHandX: 104 }, 5],
    [84, { ...STANDS, ...hold(70, -84, -1.4), helmTurn: -0.1 }],
    [104, pushes, 14],
    [136, pushes],
    [150, STANDS, 12],
  ],
  10,
)
/** She looks along the rapier with one eye, flicks it straight, and pushes up her glasses. */
export const looksAlong = (time: number): Change => {
  const pose = sighting(time)
  // The blade sings for a while after the flick.
  const since = time - 60
  const sings = since > 0 && since < 24 ? Math.sin(since * 1.7) : 0
  // Once, and again, as they never stay there.
  const nudge = once((time - 102) / 12) + once((time - 120) / 12)
  return {
    ...pose,
    weaponTurn: (pose.weaponTurn ?? 0) + sings * 0.05 * (1 - since / 24),
    nearHandY: (pose.nearHandY ?? 0) - nudge * 9,
    helmTurn: (pose.helmTurn ?? 0) - nudge * 0.07,
  }
}
