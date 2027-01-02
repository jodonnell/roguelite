import { type Change, hold } from "../moves"
import { acting } from "./acting"
import type { Life } from "./life"

/*
 * The doorward: a servant to his boots, with a door on his back that rides up and down. How
 * he runs, stops and lands is in his poses.
 */

export const doorwardLife: Life = () => ({
  weight: {
    knees: 5,
    nods: 0.4,
    head: 1,
    hand: 1,
    grip: { stiffness: 0.34, damping: 0.66 },
    swings: 0.8,
    rocks: 0.3,
    thrown: 1,
    lastWord: { nearHandY: -26, nearHandX: 6 },
  },
})

/** As he stands, with the door at his back. */
export const AT_DOOR: Change = {
  ...hold(-36, -60, -Math.PI / 2 - 0.02),
  nearLegX: 14,
  farLegX: -14,
  nearHandX: 32,
  nearHandY: -44,
  farHandX: -44,
  farHandY: -60,
}

/** He draws himself up, and bows as to a guest: this way, please. */
export const bowsToYou = acting(
  {},
  [
    [0, AT_DOOR],
    [
      12,
      {
        ...AT_DOOR,
        tall: 1.08,
        bodyTurn: -0.08,
        helmTurn: -0.18,
        nearHandX: 46,
        nearHandY: -128,
      },
    ],
    [
      34,
      {
        ...AT_DOOR,
        bodyX: -8,
        bodyTurn: 0.42,
        helmTurn: 0.2,
        ...hold(-20, -74, -1.98),
        nearHandX: 66,
        nearHandY: -56,
        farHandX: -48,
      },
      12,
    ],
    [72, { ...AT_DOOR, helmTurn: -0.1 }, 16],
  ],
  10,
)

const turned: Change = {
  ...AT_DOOR,
  lean: -0.07,
  bodyTurn: -0.08,
  helmTurn: -0.2,
  nearHandX: 22,
  farHandX: -62,
  farHandY: -104,
}
const knocking = acting(
  {},
  [
    [0, AT_DOOR],
    [14, turned],
    [52, turned],
    // His ear is at it, and the rest of him is as quiet as that.
    [68, { ...turned, lean: -0.15, helmX: -14, helmTurn: -0.34 }, 14],
    [112, { ...turned, lean: -0.15, helmX: -14, helmTurn: -0.34 }],
    // Then he shrugs.
    [
      124,
      {
        ...AT_DOOR,
        tall: 1.05,
        bodyY: -5,
        helmY: 8,
        helmTurn: 0.12,
        nearHandX: 62,
        nearHandY: -74,
        farHandX: -66,
        farHandY: -76,
      },
    ],
    [146, { ...AT_DOOR, bodyY: 4, helmTurn: 0.1 }, 12],
  ],
  10,
)
/** He knocks at his own door, puts his ear to it, and nobody lets him in. */
export const knocksAtHome = (time: number): Change => {
  const isKnocking = time > 20 && time < 52
  const knock = isKnocking ? Math.abs(Math.sin((time - 20) * 0.295)) : 0
  const pose = knocking(time)
  return {
    ...pose,
    bodyTurn: (pose.bodyTurn ?? 0) + knock * 0.06,
    farHandX: (pose.farHandX ?? 0) + knock * 20,
    farHandY: (pose.farHandY ?? 0) - knock * 10,
  }
}

const searching = acting(
  {},
  [
    [0, { helmTurn: 0 }],
    [14, { lean: 0.1, helmX: 6, helmTurn: 0.22, bodyTurn: 0.06 }],
    [48, { lean: -0.06, helmX: -4, helmTurn: -0.26, bodyTurn: -0.05 }],
    [88, { lean: 0.02, bodyY: 5, helmTurn: 0.12 }],
    [134, { helmTurn: 0 }],
  ],
  10,
)
/** Where did he leave his door? He looks ahead, and up, and scratches his head. */
export const looksForIt = (time: number): Change => {
  const looks = searching(time)
  const scratches = time > 84 && time < 124 ? Math.sin(time * 0.9) * 5 : 0
  return {
    ...looks,
    ...hold(58, -58, -0.9),
    farHandX: time > 72 ? -2 + scratches : -52,
    farHandY: time > 72 ? -146 - scratches : -62,
    nearLegX: 20,
    farLegX: -18,
  }
}
