import { clamp } from "@/src/sim/between"
import { type Change, hold } from "../moves"
import { acting, createTrail, hop, nearTo, pulse } from "./springs"
import { weighed } from "./weight"

/*
 * The witch: she hardly touches the ground, and is pulled along by her lantern. That hangs
 * on its crook as a lantern does, and is the last of her to come to rest.
 */

const TAPS = [52, 60, 68] as const
const leaning: Change = {
  lean: 0.07,
  bodyTurn: 0.06,
  helmTurn: 0.06,
  helmX: 7,
  ...hold(70, -26, -1.34),
  farHandX: 30,
  farHandY: -96,
  farLegX: -20,
  farLegTurn: 0.3,
  farLegY: -3,
}
const visiting = acting(
  { nearLegX: 13, farLegX: -13, farHandX: -42, farHandY: -48 },
  [
    [0, hold(56, -63, -1.52)],
    [18, { ...hold(56, -63, -1.52), helmTurn: -0.16, helmX: 3 }],
    // She brings it down to her nose.
    [34, leaning],
    [46, { ...leaning, farHandX: 44, farHandY: -112 }],
    [TAPS[0], { ...leaning, farHandX: 62, farHandY: -118 }],
    [56, { ...leaning, farHandX: 46, farHandY: -112 }],
    [TAPS[1], { ...leaning, farHandX: 62, farHandY: -118 }],
    [64, { ...leaning, farHandX: 46, farHandY: -112 }],
    [TAPS[2], { ...leaning, farHandX: 62, farHandY: -118 }],
    // They are awake. She laughs, with a hand before her mouth.
    [
      84,
      {
        ...hold(64, -46, -1.44),
        lean: -0.06,
        helmTurn: -0.13,
        farHandX: 26,
        farHandY: -84,
      },
    ],
    [
      122,
      {
        ...hold(64, -46, -1.44),
        lean: -0.05,
        helmTurn: -0.1,
        farHandX: 26,
        farHandY: -84,
      },
    ],
    [146, hold(56, -63, -1.52)],
  ],
)
/** She knocks at her lantern, and somebody in there answers. */
export const looksIn = (time: number): Change => {
  const pose = visiting(time)
  const laugh = time > 78 && time < 124 ? Math.sin(time * 0.75) : 0
  return {
    ...pose,
    bodyY: laugh * 2.2,
    helmY: laugh * 1.4,
  }
}
export const LOOKS_FOR = 150

/** Round goes the lantern over her head, and she goes up after it. */
export const twirls = (time: number): Change => {
  const up = Math.abs(Math.sin(time * 0.16))
  const round = Math.sin(time * 0.16)
  return {
    y: -up * 24,
    lean: round * 0.06,
    tall: 0.96 + up * 0.1,
    helmTurn: -0.12 - round * 0.06,
    ...hold(38 + round * 12, -126 - up * 6, -1.45 + round * 0.62),
    farHandX: -60,
    farHandY: -100 - Math.sin(time * 0.32) * 18,
    nearLegX: 12,
    nearLegTurn: -0.2 - up * 0.35,
    farLegX: -14,
    farLegY: -up * 10,
    farLegTurn: 0.3 + up * 0.7,
  }
}

/** She skips: from one foot, over a long way, onto the other. Her staff goes along. */
export const skipping = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const high = Math.abs(lift)
  const late = Math.cos(stride * 2 - 0.9)
  return {
    lean: 0.13 + swing * 0.03,
    y: -high * 17,
    tall: 0.97 + high * 0.05,
    bodyY: 4 - high * 5,
    bodyTurn: swing * 0.08,
    helmY: -late * 3,
    helmTurn: -0.03 - late * 0.05,
    ...hold(56 - swing * 9, -76 - late * 7, -1.5 + swing * 0.16),
    farHandX: -46 + swing * 22,
    farHandY: -72 - high * 12 - Math.max(0, -swing) * 10,
    nearLegX: 9 + swing * 20,
    nearLegY: -Math.max(0, lift) * 15,
    nearLegTurn: -swing * 1.15,
    farLegX: -8 - swing * 20,
    farLegY: -Math.max(0, -lift) * 15,
    farLegTurn: swing * 1.15,
  }
}

const IN_A_BLOW = /^(windup|cut|throwing|kicked)/

export const foxgloveLife = weighed(() => {
  const lantern = createTrail(0.09, 0.9)
  let sinceSown = 99
  let wasSpeed = 0
  let wasFall = 0
  let wasPointing = -Math.PI / 2
  return {
    knees: 6,
    nods: 0.35,
    grip: { stiffness: 0.3, damping: 0.68 },
    brakes: 8,
    airy: 0.8,
    ready(pose, much, time) {
      // She holds her light out to it, and is ready to be gone.
      pose.bodyY += 3 * much
      pose.lean -= 0.03 * much
      pose.weaponX += 6 * much
      pose.nearHandX += 6 * much
      pose.weaponY -= 12 * much
      pose.nearHandY -= 12 * much
      pose.weaponTurn += (0.2 + Math.sin(time * 0.09) * 0.03) * much
      pose.farHandX -= 12 * much
      pose.farHandY -= 22 * much
      pose.farLegX -= 8 * much
      pose.farLegTurn += 0.3 * much
    },
    isGlad: ({ doing, still }) =>
      doing === "bored" && (still - 300) % 480 > TAPS[2] + 4,
    own(pose, { run, doing, time, still, sinceTurn }, { since, hard }) {
      const { hero, ending, endingSteps } = run
      if (doing === "idle" || doing === "land") {
        // She holds on to her hat, which comes down on her and goes up again.
        const on = (pulse(since, 9) * 0.6 + hop(since, 1, 24)) * hard
        pose.farHandX += on * 12
        pose.farHandY -= on * 66
        pose.helmY += pulse(since, 10) * hard * 9 - hop(since, 8, 22) * hard * 8
        pose.helmTurn -= hop(since, 8, 24) * hard * 0.08
        pose.capeTurn += hop(since, 0, 16) * hard * 0.8
      }
      if (doing === "run") pose.capeTurn += 0.12
      if (doing === "air" && hero.vy > 0) {
        // She hangs on it with one hand, and lets her feet swing.
        pose.bodyTurn += Math.sin(time * 0.13 - 0.5) * 0.05
        pose.helmTurn += Math.sin(time * 0.13 - 1) * 0.06
        pose.capeTurn += 0.2
      }
      if (doing === "sown") sinceSown = sinceSown > 20 ? 0 : sinceSown + 1
      else if (sinceSown < 99) sinceSown += 1
      if (hero.move === "free") {
        // Off it goes, and she goes after it on one toe.
        const on = hop(sinceSown, -1, 18)
        pose.lean += on * 0.05
        pose.helmTurn +=
          pulse(sinceSown, 10) * 0.16 - hop(sinceSown, 6, 22) * 0.1
        pose.farLegX -= on * 12
        pose.farLegY -= on * 10
        pose.farLegTurn += on * 0.8
        pose.weaponTurn -= on * 0.12
        pose.capeTurn += on * 0.7
      }
      if (doing === "blinking") {
        // Folded up in the first step, and open like a flower in the next ones.
        const shut = pulse(hero.moveSteps, 4)
        pose.tall -= shut * 0.22
        pose.helmTurn += shut * 0.2
        pose.capeTurn += hop(hero.moveSteps, 1, 9) * 0.9
        pose.farLegTurn += hop(hero.moveSteps, 1, 9) * 0.5
      }
      if (doing === "hurt" || doing === "flung") {
        const at = ending ? endingSteps : hero.moveSteps
        const fold = pulse(at, 6)
        const open = hop(at, 3, 17)
        pose.bodyTurn += fold * 0.3 - open * 0.1
        pose.helmTurn += fold * 0.34 - open * 0.22
        // Her hat all but leaves her.
        pose.helmY -= open * 7
        pose.nearLegTurn -= open * 0.55 - fold * 0.4
        pose.farLegTurn -= open * 0.5
        pose.farHandX += fold * 40 - open * 8
        pose.farHandY += fold * 30 - open * 10
        pose.weaponTurn += fold * 0.35 + open * 0.4
        pose.capeTurn += open * 1
        pose.lean -= open * 0.1
      }
      const isDown = doing === "lying" || doing === "dark"
      if (isDown) {
        const at = endingSteps - 14
        // She comes down as a leaf does, and bounces like one.
        pose.y -= hop(at, 11, 25) * 15
        pose.helmTurn -= hop(at, 10, 28) * 0.2
        pose.nearLegTurn -= hop(at, 9, 27) * 0.9
        pose.farLegTurn -= hop(at, 13, 31) * 0.8
        pose.farHandY -= hop(at, 10, 30) * 26
        pose.capeTurn += hop(at, 10, 30) * 0.5
      }

      const pointing = pose.lean + pose.bodyTurn + pose.weaponTurn
      const ahead = hero.vx * hero.facing
      if (sinceTurn === 0) {
        lantern.set(-lantern.now())
        wasSpeed = -wasSpeed
      }
      const by = clamp(ahead - wasSpeed, -6, 6)
      const fall = hero.isGrounded ? 0 : hero.vy
      const jolt = clamp(fall - wasFall, -12, 12)
      const swung = clamp(nearTo(pointing - wasPointing, 0), -1, 1)
      wasSpeed = ahead
      wasFall = fall
      wasPointing = pointing
      const draft = Math.sin(time * 0.071) * 0.0035
      lantern.kick(by * 0.035 + jolt * 0.006 + draft)
      const at = (still - 300) % 480
      if (doing === "bored" && TAPS.some((tap) => tap === at)) {
        lantern.kick(-0.12)
      }
      // Straight down from its crook, whichever way the staff points.
      const crook = pose.weaponY + Math.sin(pointing) * 124
      // Over the ground it has no room to hang.
      const room = clamp((-crook - 50) / 40, 0, 1)
      const down = clamp(nearTo(-Math.PI / 2 - pointing, 0), -1.5, 1.5) * room
      if (isDown) lantern.follow(0)
      else if (IN_A_BLOW.test(doing)) {
        // It is flung out, and comes after the staff.
        lantern.follow(clamp(-swung * 0.9, -0.7, 0.7) + down * 0.3)
      } else lantern.follow(down)
      pose.hangTurn += clamp(lantern.now(), -1.9, 1.9)
      // Straight up it is flung off her hat, and falls back on its crook.
      const struck =
        hero.move === "swing" ? hero.moveSteps - run.stats.windup : -1
      if (hero.isHigh && struck >= 0)
        pose.hangTurn -= hop(struck, -3, 15) * 1.15
    },
  }
})
