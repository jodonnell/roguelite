import { smooth } from "../../between"
import { type Change, hold } from "../moves"
import { acting, fade, hop } from "./acting"
import type { Life } from "./life"

/*
 * The magpie: nothing in it weighs much, and all of it is quick. It is still, and then
 * all at once it is somewhere else, and its tail says so.
 */

const TURN = Math.PI * 2
const crouch: Change = {
  bodyY: 7,
  nearLegX: 28,
  nearLegTurn: -0.2,
  farLegX: -30,
  farLegTurn: 0.12,
  ...hold(58, -58, -0.62),
  farHandX: -58,
  farHandY: -48,
}
const THROWS_AT = 20
const CATCHES_AT = 52
const juggling = acting(crouch, [
  [0, {}],
  [12, { bodyY: 16, tall: 0.92, farHandX: -62, farHandY: -34, helmTurn: 0.1 }],
  // Up goes one of its knives, and it looks after it.
  [
    THROWS_AT,
    {
      tall: 1.06,
      bodyY: 0,
      farHandX: -64,
      farHandY: -112,
      helmTurn: -0.34,
      helmX: -6,
    },
  ],
  [44, { bodyY: 4, farHandX: -62, farHandY: -96, helmTurn: -0.28, helmX: -5 }],
  [
    CATCHES_AT,
    { bodyY: 14, farHandX: -64, farHandY: -66, helmTurn: 0.08, helmX: 0 },
  ],
  // Who is that in the other one? It turns its head this way and that.
  [70, { ...hold(64, -88, -1.38), helmTurn: 0.14, helmX: 4 }],
  [92, { ...hold(64, -88, -1.38), helmTurn: 0.14, helmX: 4 }],
  [97, { ...hold(66, -90, -1.3), helmTurn: -0.14, helmX: 2 }],
  [118, { ...hold(66, -90, -1.3), helmTurn: -0.14, helmX: 2 }],
  [123, { ...hold(66, -84, -1.44), helmTurn: 0.1, helmX: 7 }],
  [150, {}],
])
/** It throws up a knife, catches it behind its back, and admires itself. */
export const showsOff = (time: number): Change => {
  const pose = juggling(time)
  const part = Math.min(
    1,
    Math.max(0, (time - THROWS_AT) / (CATCHES_AT - THROWS_AT)),
  )
  const high = 4 * part * (1 - part)
  return {
    ...pose,
    farSlipX: -6 * high,
    farSlipY: -74 * high,
    farWeaponTurn: 2.72 + smooth(part * 1.02) * TURN * 2 * (part < 1 ? 1 : 0),
  }
}
export const SHOWS_FOR = 156

const SPINS_FROM = 30
/** It hops from one foot to the other, and spins what it holds. */
export const struts = (time: number): Change => {
  const swing = Math.sin(time * 0.3)
  const up = Math.abs(Math.sin(time * 0.15))
  const spin = smooth((time - SPINS_FROM) / 22) * TURN
  const isSpun = time > SPINS_FROM + 22
  return {
    y: -up * 22,
    tall: 0.93 + up * 0.12,
    lean: -0.04,
    bodyY: 9 - up * 8,
    bodyTurn: -0.1 + swing * 0.05,
    helmTurn: -0.14 + Math.sin(time * 0.15) * 0.14,
    helmY: -up * 4,
    ...hold(66, -98 - swing * 14, -0.6 + swing * 0.25 - (isSpun ? 0 : spin)),
    farHandX: -66,
    farHandY: -102 - swing * 14,
    farWeaponTurn: 3.8 - swing * 0.25 + (isSpun ? 0 : spin),
    nearLegX: 20,
    nearLegY: -up * 6,
    nearLegTurn: -0.25 - up * 0.45,
    farLegX: -20,
    farLegY: -up * 3,
    farLegTurn: 0.2 + up * 0.5,
  }
}

/** So often its tail goes up, as it does in the real bird. */
const FLICKS_EVERY = 104

export const magpieLife: Life = () => {
  let sinceDash = 99
  return {
    weight: {
      knees: 8,
      nods: 0.3,
      head: 0.6,
      hand: 0.6,
      grip: { stiffness: 0.5, damping: 0.62 },
      swings: 0.4,
      brakes: 11,
      turns: "on its toes",
      airy: 1,
      rocks: 1,
      thrown: 1,
      lastWord: { nearLegTurn: -0.5, farHandY: -14, capeTurn: 0.5 },
    },
    ready(time) {
      // It can hardly wait.
      const shift = Math.sin(time * 0.24)
      return {
        bodyY: 5 + shift * 2,
        lean: 0.1,
        helmX: 5,
        helmTurn: -0.08,
        nearLegX: 7,
        farLegX: -6,
        farLegY: -Math.max(0, shift) * 3,
        farLegTurn: 0.22,
        weaponTurn: 0.22,
        farHandY: -26,
        farWeaponTurn: 0.5,
        capeTurn: 0.34,
      }
    },
    face: ({ key, still }) =>
      key === "bored" && (still - 300) % 480 > CATCHES_AT ? "glad" : null,
    own(pose, moment) {
      const { run, key, time, sinceTurn, sinceLand, hard } = moment
      const felt = 0.6 + 0.4 * hard
      const { hero, ending, endingSteps } = run
      if (key === "idle" || key === "land") {
        // Its wings and its tail are still up there, and it folds them one after the other.
        const wings = fade(sinceLand, 18) * felt
        pose.weaponY -= wings * 14
        pose.nearHandY -= wings * 14
        pose.weaponTurn -= wings * 0.5
        pose.farHandX -= wings * 8
        pose.farHandY -= wings * 46
        pose.farWeaponTurn += wings * 0.9
        pose.capeTurn += (wings + hop(sinceLand, 10, 24) * felt * 0.6) * 0.7
        pose.helmTurn += fade(sinceLand, 11) * felt * 0.16
      }
      sinceDash = key === "dash" || key === "flit" ? 0 : sinceDash + 1
      if (hero.move === "free") {
        // Out go its wings and its tail, and that stops it.
        const flare = fade(sinceDash, 14)
        pose.lean -= flare * 0.3
        pose.farHandX -= flare * 10
        pose.farHandY -= flare * 44
        pose.farWeaponTurn += flare * 0.6
        pose.capeTurn += flare * 1
        pose.helmX += flare * 6
      }
      pose.capeTurn += fade(sinceTurn, 11) * 0.5
      if (key === "grab" || key === "look") {
        // It goes off its back foot for it, and its tail keeps it from falling over.
        const at = hero.moveSteps
        const snap = fade(at, 10)
        pose.tall += snap * 0.1
        pose.helmX += snap * 9
        pose.farLegX -= snap * 20
        pose.farLegY -= snap * 9
        pose.farLegTurn += snap * 0.9
        pose.capeTurn += snap * 0.9 + hop(at, 9, 17) * 0.5
        // Is there anything in it? First with the one eye, then with the other.
        pose.helmTurn += hop(at, 10, 24) * 0.2
        pose.bodyY += hop(at, 7, 20) * 5
      }
      const { knack } = hero
      if (knack?.of === "magpie" && hero.move === "free") {
        // The other wing goes back as far as this one goes out.
        const { steps } = knack.lastThrow
        const thrown = fade(steps, 16)
        pose.tall += thrown * 0.05
        pose.farHandY -= thrown * 16
        pose.farWeaponTurn += thrown * 0.5
        pose.farLegY -= thrown * 7
        pose.farLegTurn += thrown * 0.6
        pose.helmTurn += thrown * 0.12 - hop(steps, 6, 18) * 0.12
        pose.capeTurn += thrown * 0.8
      }
      if (key === "idle" || key === "bored") {
        const at = time % FLICKS_EVERY
        pose.capeTurn += hop(at, 0, 9) * 0.55 + hop(at, 11, 19) * 0.4
        pose.bodyTurn += hop(at, 0, 9) * 0.04
      }
      if (key === "run") pose.capeTurn += 0.1
      if (key === "air") {
        // At the top it hangs on its wings for a moment.
        const top = Math.max(0, 1 - Math.abs(hero.vy) / 7)
        pose.capeTurn += top * 0.3
        pose.farHandX -= top * 8
        pose.farHandY -= top * 10
      }
      if (key === "dash" || key === "flit") {
        const at = hero.moveSteps
        pose.lean += fade(at, 6) * 0.16
        pose.tall += fade(at, 6) * 0.14
        // One beat of its wings, and they are folded.
        const beat = fade(at, 7)
        pose.weaponTurn += beat * 1.1
        pose.weaponY += beat * 16
        pose.nearHandY += beat * 16
        pose.farHandY -= beat * 34
        pose.farWeaponTurn += beat * 1
        pose.nearLegTurn += Math.sin(at * 1.3) * 0.22
        pose.farLegTurn -= Math.sin(at * 1.3) * 0.22
        pose.capeTurn += Math.sin(at * 1.4) * 0.16
      }
      if (key === "hurt" || key === "flung") {
        const at = ending ? endingSteps : hero.moveSteps
        const fold = fade(at, 6)
        const beat = Math.sin(at * 1.15)
        const open = ending ? 0 : hop(at, 3, 16)
        // It flaps with all that it has, and it doesn't help.
        pose.bodyTurn += fold * 0.3 - 0.1
        pose.helmTurn += fold * 0.3 - open * 0.5
        pose.weaponY += beat * 20
        pose.nearHandY += beat * 20
        pose.weaponTurn += beat * 0.42
        pose.farHandY += beat * 20
        pose.farWeaponTurn -= beat * 0.42
        pose.nearLegTurn -= open * 0.35 + Math.sin(at * 0.9) * 0.2
        pose.farLegTurn += Math.sin(at * 0.9) * 0.3 - open * 0.3
        pose.capeTurn += hop(at, 1, 16) * 0.9
      }
      if (key === "lying" || key === "dark") {
        // One foot goes on for a while.
        pose.nearLegTurn -=
          hop(endingSteps, 48, 53) * 0.4 + hop(endingSteps, 56, 60) * 0.25
      }
    },
  }
}
