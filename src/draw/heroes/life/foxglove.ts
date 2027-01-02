import { clamp } from "@/src/sim/between"
import type { Glass } from "../../glass/paintPart"
import { type Change, hold } from "../moves"
import { acting, arm, fade, hop, nearTo } from "./acting"
import type { Life } from "./life"
import type { Loose } from "./loose"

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

export const foxgloveLife: Life = () => {
  let sinceSown = 99
  return {
    weight: {
      knees: 6,
      nods: 0.35,
      head: 0.7,
      hand: 0.7,
      grip: { stiffness: 0.3, damping: 0.68 },
      swings: 0.5,
      brakes: 8,
      turns: "on its toes",
      airy: 0.8,
      rocks: 1,
      thrown: 1,
      lastWord: { farHandY: -40, farHandX: 10 },
    },
    // She holds her light out to it, and is ready to be gone.
    ready: (time) => ({
      bodyY: 3,
      lean: -0.03,
      ...arm(6, -12, 0.2 + Math.sin(time * 0.09) * 0.03),
      farHandX: -12,
      farHandY: -22,
      farLegX: -8,
      farLegTurn: 0.3,
    }),
    face: ({ key, still }) =>
      key === "bored" && (still - 300) % 480 > TAPS[2] + 4 ? "glad" : null,
    own(pose, moment) {
      const { run, key, time, sinceLand, hard } = moment
      const felt = 0.6 + 0.4 * hard
      const { hero, ending, endingSteps } = run
      if (key === "idle" || key === "land") {
        // She holds on to her hat, which comes down on her and goes up again.
        const on = (fade(sinceLand, 11) * 0.6 + hop(sinceLand, 1, 24)) * felt
        pose.farHandX += on * 12
        pose.farHandY -= on * 66
        pose.helmY +=
          fade(sinceLand, 12) * felt * 9 - hop(sinceLand, 8, 22) * felt * 8
        pose.helmTurn -= hop(sinceLand, 8, 24) * felt * 0.08
        pose.capeTurn += hop(sinceLand, 0, 16) * felt * 0.8
      }
      if (key === "run") pose.capeTurn += 0.12
      if (key === "air" && hero.vy > 0) {
        // She hangs on it with one hand, and lets her feet swing.
        pose.bodyTurn += Math.sin(time * 0.13 - 0.5) * 0.05
        pose.helmTurn += Math.sin(time * 0.13 - 1) * 0.06
        pose.capeTurn += 0.2
      }
      if (key === "sown") sinceSown = sinceSown > 20 ? 0 : sinceSown + 1
      else if (sinceSown < 99) sinceSown += 1
      if (hero.move === "free") {
        // Off it goes, and she goes after it on one toe.
        const on = hop(sinceSown, -1, 18)
        pose.lean += on * 0.05
        pose.helmTurn +=
          fade(sinceSown, 12) * 0.16 - hop(sinceSown, 6, 22) * 0.1
        pose.farLegX -= on * 12
        pose.farLegY -= on * 10
        pose.farLegTurn += on * 0.8
        pose.weaponTurn -= on * 0.12
        pose.capeTurn += on * 0.7
      }
      if (key === "blinking") {
        // Folded up in the first step, and open like a flower in the next ones.
        const shut = fade(hero.moveSteps, 5)
        pose.tall -= shut * 0.22
        pose.helmTurn += shut * 0.2
        pose.capeTurn += hop(hero.moveSteps, 1, 9) * 0.9
        pose.farLegTurn += hop(hero.moveSteps, 1, 9) * 0.5
      }
      if (key === "hurt" || key === "flung") {
        const at = ending ? endingSteps : hero.moveSteps
        const fold = fade(at, 7)
        const open = ending ? 0 : hop(at, 3, 17)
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
    },
  }
}

const IN_A_BLOW = /^(windup|cut|throwing|kicked)/

/** So far it is along her staff to its crook. */
const CROOK = { x: 124, y: 30 }
/** Straight down from its crook, whichever way the staff points. */
export const hangingFrom = (lantern: Glass): Loose => ({
  glass: lantern,
  ...CROOK,
  on: "weapon",
  stiffness: 0.09,
  damping: 0.9,
  isLeftBehind: true,
  hangs(moment, pose, swung) {
    const { run, hero, key, time, still, aheadBy, downBy } = moment
    const at = (still - 300) % 480
    const isTapped = key === "bored" && TAPS.some((tap) => tap === at)
    const kick =
      clamp(aheadBy, -6, 6) * 0.035 +
      clamp(downBy, -12, 12) * 0.006 +
      Math.sin(time * 0.071) * 0.0035 -
      (isTapped ? 0.12 : 0)
    if (key === "lying" || key === "dark") return { kick }
    const pointing = pose.lean + pose.bodyTurn + pose.weaponTurn
    const crook = pose.weaponY + Math.sin(pointing) * CROOK.x
    // Over the ground it has no room to hang.
    const room = clamp((-crook - 50) / 40, 0, 1)
    const down = clamp(nearTo(-Math.PI / 2 - pointing, 0), -1.5, 1.5) * room
    // Straight up it is flung off her hat, and falls back on its crook.
    const struck = hero.moveSteps - run.stats.windup
    const isUp = hero.move === "swing" && hero.isHigh && struck >= 0
    return {
      // In a blow it is flung out, and comes after the staff.
      turn: IN_A_BLOW.test(key)
        ? clamp(-clamp(swung, -1, 1) * 0.9, -0.7, 0.7) + down * 0.3
        : down,
      kick,
      flung: isUp ? -1.15 * hop(struck, -3, 15) : 0,
    }
  },
})

/** Her mouth, in place of the small one that is painted under it. */
export const grin: Glass = [
  {
    points: [-9, 15, 3, 19, 16, 13, 12, 22, 3, 26, -5, 22],
    colors: ["#4a1036"],
    light: 0.8,
    outer: 2.4,
    painted: { deep: "#2a0a24" },
  },
  {
    points: [-6, 17.5, 3, 20, 13, 16, 11, 19.5, 3, 22, -4, 20],
    colors: ["#fff0d0"],
    light: 1.3,
    outer: 0,
    painted: {},
  },
]
export const gasp: Glass = [
  {
    points: [0, 17, 4, 15, 8, 17, 9, 21, 4, 25, 0, 22],
    colors: ["#4a1036"],
    light: 0.7,
    outer: 2.2,
    painted: { deep: "#2a0a24" },
  },
]
