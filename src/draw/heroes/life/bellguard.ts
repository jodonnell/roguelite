import { type Change, hold } from "../moves"
import { acting, arm, fade, hop, ringing } from "./acting"
import { createSpring } from "../../spring"
import type { Life } from "./life"

/*
 * The bellguard: short legs under a great weight. Wherever he goes the bell comes later,
 * and wherever he stops it goes on.
 */

/** From when on he is bored: see `BORED_AFTER` in `moves.ts`. */
const TAPS = [40, 96] as const
const up = hold(60, -112, -1.28)
const tap = hold(55, -108, -1.86)
const knocking = acting({ bodyY: 3, farHandX: -46, farHandY: -58 }, [
  [0, hold(60, -60, -1.12)],
  [22, { ...up, helmTurn: -0.06 }],
  [34, { ...up, weaponTurn: -1.12, helmTurn: -0.1 }],
  [TAPS[0], { ...tap, helmY: 5, helmTurn: 0.06 }],
  [47, { ...up, helmTurn: 0 }],
  // And listens after it, with his head on one side.
  [64, { ...hold(64, -74, -0.9), helmTurn: -0.24, helmX: -7, lean: -0.05 }],
  [84, { ...up, weaponTurn: -1.12, helmTurn: -0.1 }],
  [TAPS[1], { ...tap, helmY: 5, helmTurn: 0.06 }],
  [103, { ...up, helmTurn: 0 }],
  [120, { ...hold(62, -66, -1), helmTurn: 0.2, helmX: 5 }],
  [128, { ...hold(62, -66, -1), helmTurn: -0.02 }],
  [136, { ...hold(62, -66, -1), helmTurn: 0.17, helmX: 5 }],
  [160, hold(60, -60, -1.12)],
])

/** He knocks at his own bell, as others do at a door. It is still in tune. */
export const knocksAtIt = (time: number): Change => {
  const pose = knocking(time)
  const hum = TAPS.reduce((sum, at) => sum + ringing(time - at, 32, 1.7), 0)
  return {
    ...pose,
    helmTurn: (pose.helmTurn ?? 0) + hum * 0.085,
    helmX: (pose.helmX ?? 0) + hum * 3,
  }
}
export const KNOCKS_FOR = 168
const PLEASED_FROM = 300 + TAPS[1]

/** The sword is behind him, in his other hand. */
const aside: Change = {
  weaponX: -46,
  weaponY: -52,
  weaponTurn: -3.3,
  farHandX: -46,
  farHandY: -52,
}
const DROPS_AT = 34
const bowing = acting(aside, [
  [0, { nearHandX: 46, nearHandY: -70 }],
  [12, { bodyTurn: 0.2, lean: 0.14, tall: 0.94, helmX: 14, helmTurn: 0.22 }],
  [
    26,
    {
      lean: 0.2,
      tall: 0.92,
      bodyTurn: 0.16,
      helmX: 21,
      helmY: 8,
      helmTurn: 0.36,
      nearHandX: 10,
      nearHandY: -46,
    },
  ],
  // It is down over his eyes.
  [
    DROPS_AT,
    { bodyY: 9, tall: 0.95, helmX: -4, helmY: 46, helmTurn: 0.08, lean: 0.03 },
  ],
  [
    56,
    { bodyY: 6, helmX: -4, helmY: 44, nearHandX: 64, nearHandY: -46, lean: 0 },
  ],
  // And up with it, a little too far.
  [
    65,
    { tall: 1.08, helmY: -30, helmTurn: -0.24, nearHandX: 54, nearHandY: -112 },
  ],
  [80, { tall: 1, helmY: 0, helmTurn: 0, nearHandX: 54, nearHandY: -80 }],
])
/** He bows to a room that he has won, and the bell goes on when he stops. */
export const bows = (time: number): Change => {
  const pose = bowing(time)
  const rings = ringing(time - DROPS_AT, 24, 0.85)
  return { ...pose, helmTurn: (pose.helmTurn ?? 0) + rings * 0.3 }
}

/** He stomps, and it rocks on him from side to side. */
export const stomping = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const bob = Math.abs(lift)
  /** Down as each foot comes down, and the bell a little later. */
  const late = Math.cos(stride * 2 - 1.1)
  return {
    lean: 0.15 + swing * 0.02,
    tall: 0.96 + bob * 0.06,
    y: -bob * 4,
    bodyX: swing * 2,
    bodyY: 7 - bob * 12,
    bodyTurn: swing * 0.07,
    helmX: 3 - late * 3,
    helmY: -late * 6,
    helmTurn: 0.02 - Math.sin(stride - 0.9) * 0.1,
    weaponX: -47 - swing * 7,
    weaponY: -57 - late * 5,
    weaponTurn: -3.42 + late * 0.12,
    farHandX: -47 - swing * 7,
    farHandY: -57 - late * 5,
    nearHandX: 42 - swing * 25,
    nearHandY: -64 - Math.max(0, -swing) * 20,
    nearLegX: 7 + swing * 19,
    nearLegY: -Math.max(0, lift) * 18,
    nearLegTurn: -swing * 0.95,
    farLegX: -7 - swing * 19,
    farLegY: -Math.max(0, -lift) * 18,
    farLegTurn: swing * 0.95,
  }
}

export const bellguardLife: Life = () => {
  /** It is never quite where his head is. */
  const bell = createSpring(0, { stiffness: 0.16, damping: 0.82 })
  return {
    weight: {
      knees: 11,
      nods: 0.55,
      head: 0.7,
      hand: 0.7,
      grip: { stiffness: 0.36, damping: 0.58 },
      swings: 0.5,
      brakes: 13,
      turns: "on its toes",
      airy: 1,
      rocks: 1,
      thrown: 1,
      lastWord: { nearLegTurn: -0.45, nearHandY: -10 },
    },
    ready: (time) => ({
      bodyY: 4,
      lean: 0.045,
      nearLegX: 9,
      farLegX: -9,
      farLegTurn: 0.18,
      ...arm(6, 0, 0.24 + Math.sin(time * 0.11) * 0.05),
      farHandX: -10,
      farHandY: -16,
    }),
    face: ({ key, still }) =>
      key === "bored" && (still - 300) % 480 > PLEASED_FROM - 300
        ? "glad"
        : null,
    own(pose, moment) {
      const { run, key, time, sinceTurn, sinceLand, hard } = moment
      const felt = 0.6 + 0.4 * hard
      const { hero, ending, endingSteps } = run
      if (key === "idle" || key === "land") {
        // His free hand goes to the floor, and his bell comes down over his eyes.
        const down = fade(sinceLand, 18) * felt
        pose.farHandX += down * 12
        pose.farHandY += down * 34
        pose.helmY += down * 7
        pose.helmTurn += ringing(sinceLand, 26, 0.55) * felt * 0.16
      }
      if (key === "air" && hero.vy > 3) {
        // Nothing about him is made for this.
        pose.nearLegTurn += Math.sin(time * 0.55) * 0.3
        pose.farLegTurn -= Math.sin(time * 0.55) * 0.3
        pose.farHandY += Math.sin(time * 0.55 - 1) * 9
      }
      if (sinceTurn === 0) bell.set(-0.34)
      if (key !== "dash") pose.helmTurn += bell.step(0)
      if (key === "idle") {
        // He breathes, and that lifts it off his shoulders each time.
        pose.helmTurn += Math.sin(time * 0.065 - 1.3) * 0.03
        pose.helmY -= Math.max(0, Math.sin(time * 0.065 - 0.5)) * 4
      }
      if (key === "under the bell") {
        // It has come down with a clang. Then he looks out from under it.
        pose.helmTurn += ringing(hero.moveSteps + 1, 16, 1.1) * 0.2
        pose.tall -= fade(hero.moveSteps, 8) * 0.13
        // His feet are busy under the rim, and it rocks on them.
        const patter = Math.sin(hero.moveSteps * 0.75)
        pose.bodyTurn += patter * 0.045
        pose.helmTurn += Math.sin(hero.moveSteps * 0.75 - 0.9) * 0.05
        pose.nearLegX += patter * 9
        pose.farLegX -= patter * 9
        const peeks = Math.max(0, Math.sin(hero.moveSteps * 0.16 - 2))
        pose.helmY -= peeks * 13
        pose.helmTurn -= peeks * 0.09
      }
      if (key === "sliding") {
        pose.helmTurn += Math.sin(hero.moveSteps * 0.9) * 0.09
        pose.helmY -= Math.abs(Math.sin(hero.moveSteps * 0.45)) * 6
        pose.capeTurn += Math.sin(hero.moveSteps * 0.9 - 1) * 0.25
      }
      if (key === "dash") {
        // Short legs, and far too fast for them.
        const step = hero.moveSteps * 1.15
        pose.helmX += 12 * fade(hero.moveSteps, 10)
        pose.lean += fade(hero.moveSteps, 7) * 0.13
        pose.tall += fade(hero.moveSteps, 7) * 0.1
        pose.bodyY += Math.sin(step * 2) * 3.5
        pose.helmY += Math.sin(step * 2 - 1.2) * 5
        pose.helmTurn += Math.sin(step * 2 - 1.6) * 0.06
        pose.capeTurn += Math.sin(step * 2 - 2) * 0.22
        // As he stops, it goes on.
        bell.set(0.24)
        pose.nearLegTurn += Math.sin(step) * 0.75
        pose.farLegTurn -= Math.sin(step) * 0.75
        pose.nearLegY -= Math.max(0, Math.cos(step)) * 8
        pose.farLegY -= Math.max(0, -Math.cos(step)) * 8
        pose.weaponTurn += Math.sin(step - 1) * 0.07
      }
      if (key === "hurt" || key === "flung") {
        const at = ending ? endingSteps : hero.moveSteps
        // First he folds around it, and then all of him is thrown open.
        const fold = fade(at, 7)
        const open = ending ? 0 : hop(at, 3, 17)
        pose.bodyTurn += fold * 0.34 - open * 0.08
        pose.helmTurn += fold * 0.3 + ringing(at, 20, 0.75) * 0.34
        pose.helmY -= open * 20
        pose.nearLegTurn -= open * 0.5 - fold * 0.5
        pose.farLegTurn -= open * 0.75
        pose.farHandX -= open * 14
        pose.farHandY += fold * 46 - open * 6
        pose.weaponTurn += fold * 0.5 - open * 0.55
        pose.lean -= open * 0.1
      }
      if (key === "lying" || key === "dark") {
        const at = endingSteps - 14
        // The bell comes off his head a little, and rolls until it sits.
        pose.helmY -= hop(at, 9, 24) * 26 + Math.min(1, at / 20) * 8
        pose.helmTurn += ringing(at - 10, 44, 0.42) * 0.3
        pose.weaponTurn -= hop(at, 10, 21) * 0.1
      }
      if (key === "slam") pose.helmTurn += ringing(sinceLand, 24, 0.9) * 0.14
    },
  }
}
