import { type Hero, swingPhase } from "@/src/sim/hero"
import { FLIT_WINDUP } from "@/src/sim/heroes/knacks/magpie"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import type { Glass, Shape } from "../glass/paintPart"
import { eyesOf, line, NIGHT } from "./faces"
import { creep, easeOut, overshoot } from "../pose"
import type { HeroGlass } from "./figure"
import { armOf, legOf } from "./limbs"
import {
  aim,
  type Change,
  type Clock,
  fallenWith,
  hold,
  type Moves,
} from "./moves"

const HOOD = ["#3466a8", "#2b5a9a"]
const WHITE = "#f4faff"
const TUNIC = "#4fae5a"
const SKIN = "#f0a878"
const RED = ["#ff4a36", "#e83a2c"]
const GOLD = "#ffcf4a"
const STEEL = ["#e4f6ff", "#cfeaf6"]
const GLOVE = "#2a3552"

/** The far hand and the knife in it. */
const holdFar = (x: number, y: number, turn: number): Change => ({
  farHandX: x,
  farHandY: y,
  farWeaponTurn: turn,
})

const crouching: Change = {
  nearLegX: 28,
  nearLegTurn: -0.2,
  farLegX: -30,
  farLegTurn: 0.12,
}

/**
 * It hops along as magpies do: its head stays behind for a moment and then darts
 * ahead, and its arms beat like wings.
 */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const hop = Math.abs(lift)
  const dart = Math.sin(stride * 2 + 0.6)
  const beat = Math.sin(stride * 2 - 0.5)
  return {
    lean: 0.27,
    y: -hop * 11,
    bodyY: 9 - hop * 7,
    helmX: dart * 8,
    helmY: -dart * 2,
    helmTurn: -0.1 + dart * 0.07,
    ...hold(-26, -78 - beat * 13, -3 + beat * 0.2),
    ...holdFar(-60, -92 - beat * 13, 3.45 - beat * 0.2),
    nearLegX: 8 + swing * 20,
    nearLegY: -Math.max(0, lift) * 17,
    nearLegTurn: -swing * 1.1,
    farLegX: -8 - swing * 20,
    farLegY: -Math.max(0, -lift) * 17,
    farLegTurn: swing * 1.1,
  }
}

/** It holds its head at one tilt, and then all at once at another. */
const TILTS = [0, 0.2, 0.2, -0.13, 0, 0.13]
const TILT_STEPS = 52
const tiltAt = (time: number) => {
  const at = Math.floor(time / TILT_STEPS)
  const part = Math.min(1, (time % TILT_STEPS) / 5)
  return mix(TILTS[at % TILTS.length], TILTS[(at + 1) % TILTS.length], part)
}

const flick = (part: number) => 1 - (1 - part) ** 4.4

/** Down on its toes with both knives behind it: here it goes. */
const setting: Change = {
  lean: -0.16,
  tall: 0.76,
  bodyY: 12,
  bodyX: -14,
  helmTurn: 0.16,
  ...hold(-34, -70, -3.3),
  ...holdFar(-58, -88, 3.5),
  nearLegX: 34,
  nearLegTurn: -0.5,
  farLegX: -36,
  farLegTurn: 0.5,
}

/** All of it is one line, with an open hand ahead. `down` is which way it goes. */
const darting = (down: number): Change => ({
  lean: 0.78 + down * 0.7,
  tall: 1.16,
  y: -16,
  bodyX: 8,
  helmX: 8,
  helmTurn: -0.5 - down * 0.4,
  ...hold(-30, -92, -2.9),
  farHandX: 52,
  farHandY: -112,
  farWeaponTurn: 3.6,
  nearLegX: -4,
  nearLegY: -4,
  nearLegTurn: 0.95,
  farLegX: -20,
  farLegY: -8,
  farLegTurn: 1.25,
})

/** It snaps at the air, as a bird does at a fly, and looks into its hand. */
const grabbing = (steps: number): Change => {
  const isBack = steps > 7
  return {
    lean: isBack ? -0.04 : 0.26,
    bodyX: isBack ? 0 : 14,
    bodyY: 7,
    helmTurn: isBack ? 0.24 : -0.1,
    ...crouching,
    ...hold(-28, -72, -3.1),
    farHandX: isBack ? 40 : 74,
    farHandY: isBack ? -66 : -94,
    farWeaponTurn: isBack ? 2.4 : 3.6,
  }
}

/** Its whole arm goes after what it has thrown, whichever way that is. */
const tossing = (ahead: number, down: number): Change => {
  const way = Math.atan2(down, Math.abs(ahead))
  return {
    lean: 0.12 + down * 0.1,
    bodyX: 10 * Math.abs(ahead),
    bodyY: 5 + down * 5,
    bodyTurn: 0.12 + down * 0.1,
    helmTurn: down * 0.3,
    ...hold(18 + Math.cos(way) * 60, -84 + Math.sin(way) * 50, way),
    ...holdFar(-62, -96, 3.6),
  }
}

/** It squats on the wall as if that was the floor, on one knife and both feet. */
const clinging = (time: number): Change => ({
  lean: 0.2,
  tall: 0.94,
  bodyX: 2,
  bodyY: 5 + Math.sin(time * 0.3) * 1.5,
  bodyTurn: -0.04,
  helmTurn: tiltAt(time) - 0.3,
  ...hold(48, -60 + Math.sin(time * 0.3) * 2, -0.75),
  farHandX: -46,
  farHandY: -104,
  farWeaponTurn: 3.5,
  nearLegX: -14,
  nearLegY: 4,
  nearLegTurn: 0.95,
  farLegX: -24,
  farLegY: -10,
  farLegTurn: 1.2,
})

/** For so long its arm is seen to throw, or to take something out of the air. */
const TOSS_STEPS = 9
const HOP_LEAN: Change = { lean: 0.5, tall: 1.12 }

const legsOn = (hero: Hero, { stride, time }: Clock): Change => {
  const from = !hero.isGrounded
    ? falling(time)
    : Math.abs(hero.vx) > 1
      ? running(stride)
      : crouching
  const { nearLegX, nearLegY, nearLegTurn, farLegX, farLegY, farLegTurn } = {
    nearLegY: 0,
    farLegY: 0,
    ...from,
  }
  return { nearLegX, nearLegY, nearLegTurn, farLegX, farLegY, farLegTurn }
}

const byKnack = (run: Run, clock: Clock) => {
  const { hero, stats } = run
  const { knack } = hero
  if (knack?.of !== "magpie") return null
  const { act, lastThrow, lastPluck } = knack
  if (hero.move === "knack" && act) {
    const { steps } = act
    if (act.what === "grab") {
      const change = grabbing(steps)
      return aim(steps > 7 ? "look" : "grab", 4, overshoot, change)
    }
    if (act.what === "pulled") {
      const down = (knack.pull?.y ?? hero.y) < hero.y - 200 ? -1 : -0.3
      return aim("pulled", 3, easeOut, darting(down))
    }
    return steps <= FLIT_WINDUP
      ? aim("flit windup", 3, creep, setting)
      : aim("flit", 2, easeOut, darting(act.wayY))
  }
  if (hero.move !== "free" || swingPhase(hero, stats)) return null
  if (lastThrow.steps < TOSS_STEPS) {
    const pose = tossing(lastThrow.x, lastThrow.y)
    const name = `toss ${knack.collar.length}`
    return aim(name, 3, overshoot, pose, legsOn(hero, clock))
  }
  if (lastPluck.steps < TOSS_STEPS) {
    const { x, y } = lastPluck
    const long = Math.max(1, Math.hypot(x, y))
    const pose = tossing(x / long, y / long)
    const name = `pluck ${knack.collar.length}`
    return aim(name, 3, overshoot, pose, legsOn(hero, clock))
  }
  if (hero.cling !== 0) {
    return aim("cling", 5, overshoot, clinging(clock.time))
  }
  return hero.hopSteps > 0
    ? aim("hop off", 4, easeOut, falling(clock.time), HOP_LEAN)
    : null
}

// Its arms are spread as if it could fly.
const falling = (time: number): Change => ({
  lean: 0.12,
  ...hold(
    66,
    -108 + Math.sin(time * 0.45) * 13,
    -0.7 + Math.sin(time * 0.45 - 0.7) * 0.3,
  ),
  ...holdFar(
    -68,
    -112 + Math.sin(time * 0.45) * 13,
    3.9 - Math.sin(time * 0.45 - 0.7) * 0.3,
  ),
  nearLegX: 20,
  nearLegY: -16,
  nearLegTurn: -0.7,
  farLegX: -18,
  farLegY: -16,
  farLegTurn: 0.7,
})

const moves: Partial<Moves> = {
  knack: byKnack,
  // It is never quite still.
  idle: (time) => {
    const breath = Math.sin(time * 0.1)
    return {
      bodyY: 7 + breath * 2,
      helmTurn: tiltAt(time),
      ...crouching,
      ...hold(58, -58 + breath * 2, -0.62 + Math.sin(time * 0.1 - 0.8) * 0.06),
      ...holdFar(-58, -48 + breath * 2, 2.72 + breath * 0.05),
    }
  },
  running,
  stride: 200,
  rising: {
    lean: 0.3,
    ...hold(-20, -74, -3.05),
    ...holdFar(-60, -88, 3.35),
    nearLegX: 22,
    nearLegY: -20,
    nearLegTurn: -0.9,
    farLegX: -16,
    farLegY: -4,
    farLegTurn: 1,
  },
  falling,
  dashing: {
    lean: 0.58,
    tall: 0.8,
    y: -9,
    helmTurn: -0.35,
    ...hold(-34, -74, -3),
    ...holdFar(-60, -92, 3.3),
    nearLegX: 4,
    nearLegY: -8,
    nearLegTurn: 0.9,
    farLegX: -20,
    farLegY: -12,
    farLegTurn: 1.3,
  },
  // One knife, and then the other.
  swings: [
    {
      windup: {
        lean: -0.05,
        bodyY: 6,
        bodyTurn: -0.12,
        ...hold(8, -112, -2.6),
        ...holdFar(-58, -60, 2.75),
      },
      cuts: [
        {
          lean: 0.16,
          bodyX: 16,
          bodyY: 6,
          bodyTurn: 0.1,
          ...crouching,
          ...hold(78, -72, -0.1),
          ...holdFar(-62, -88, 2.9),
        },
        {
          lean: 0.14,
          bodyX: 30,
          bodyY: 6,
          bodyTurn: 0.08,
          ...crouching,
          nearLegX: 44,
          ...hold(-2, -98, -2.5),
          ...holdFar(44, -84, -0.3),
        },
      ],
      ease: flick,
    },
    {
      windup: {
        lean: -0.02,
        tall: 0.92,
        bodyY: 8,
        bodyTurn: -0.12,
        ...hold(-26, -62, -3.35),
        ...holdFar(-52, -112, 3.7),
      },
      cuts: [
        {
          lean: 0.1,
          bodyX: 16,
          ...crouching,
          ...hold(72, -94, -0.6 - Math.PI * 2),
          ...holdFar(-46, -122, 3.8),
        },
        {
          lean: 0.18,
          tall: 0.92,
          bodyX: 30,
          bodyY: 6,
          bodyTurn: 0.08,
          ...crouching,
          nearLegX: 44,
          ...hold(-16, -72, -3.1 - Math.PI * 2),
          ...holdFar(44, -76, Math.PI * 2 - 0.2),
        },
      ],
      ease: flick,
    },
  ],
  plungeWindup: {
    tall: 0.86,
    ...hold(26, -122, 1.1),
    ...holdFar(-22, -122, 2),
    nearLegX: 20,
    nearLegY: -20,
    nearLegTurn: -0.9,
    farLegX: -12,
    farLegY: -16,
    farLegTurn: 0.8,
  },
  plunging: {
    tall: 1.12,
    ...hold(24, -66, Math.PI / 2 - 0.06),
    ...holdFar(-20, -66, Math.PI / 2 + 0.06),
    nearLegX: 14,
    nearLegY: -26,
    nearLegTurn: -0.8,
    farLegX: -8,
    farLegY: -22,
    farLegTurn: 0.8,
  },
  // On both knives and both feet.
  slammed: {
    tall: 0.92,
    bodyY: 14,
    ...hold(62, -78, Math.PI / 2 - 0.1),
    ...holdFar(-58, -78, Math.PI / 2 + 0.1),
    nearLegX: 34,
    nearLegTurn: -0.6,
    farLegX: -32,
    farLegTurn: 0.6,
  },
  // One knife before it, and one behind.
  fallen: fallenWith([60, -18, 0.02], [-215, -18, Math.PI], 0.12),
  // It struts, and spreads its wings.
  proud: (time) => {
    const beat = Math.sin(time * 0.3)
    return {
      y: -Math.abs(Math.sin(time * 0.15)) * 20,
      bodyTurn: -0.1,
      helmTurn: -0.12,
      ...hold(66, -100 - beat * 14, -0.6 + beat * 0.25),
      ...holdFar(-66, -104 - beat * 14, 3.8 - beat * 0.25),
    }
  },
  // Two hops, and then it looks at itself in its knife.
  bored: (time) => {
    const hops = time < 44 ? Math.abs(Math.sin((time / 22) * Math.PI)) : 0
    const looks = Math.min(1, Math.max(0, (time - 48) / 8))
    return {
      y: -hops * 24,
      tall: 1 + hops * 0.05,
      bodyY: 7,
      nearLegTurn: -0.2 - hops * 0.4,
      farLegTurn: 0.12 + hops * 0.4,
      helmTurn: looks * (time % 40 < 20 ? 0.16 : -0.1),
      ...hold(58 + looks * 8, -58 - looks * 28, -0.62 - looks * 0.75),
      ...holdFar(-58, -48 - hops * 24, 2.72 + hops * 0.5),
    }
  },
  boredSteps: 130,
}

/** A knife like the beak of a bird. */
const knife: Glass = [
  {
    points: [-14, -6, 14, -6, 14, 6, -14, 6],
    colors: ["#7a3f2a"],
    isSharp: true,
    outer: 4,
  },
  {
    points: [
      18, -9, 44, -7, 72, -13, 96, -26, 114, -30, 104, -8, 84, 8, 54, 15, 18,
      10,
    ],
    colors: STEEL,
    light: 1.1,
    cut: (x) => (x < 62 ? 0 : 1),
  },
  {
    points: [10, -18, 21, -17, 21, 18, 10, 18],
    colors: [GOLD],
    isSharp: true,
    outer: 4,
  },
]

/** One of seven in its collar, dark with a white tip. They hang like a fan. */
const feather = (at: number): Shape[] => {
  const turn = at * 0.31
  const place = (aside: number, along: number) => [
    6 + Math.sin(turn) * along + Math.cos(turn) * aside,
    -44 + Math.cos(turn) * along - Math.sin(turn) * aside,
  ]
  const long = 96 - Math.abs(at) * 3
  return [
    {
      points: [
        ...place(-9, 24),
        ...place(9, 24),
        ...place(14, long - 22),
        ...place(9, long - 8),
        ...place(-9, long - 8),
        ...place(-14, long - 22),
      ],
      colors: [at % 2 ? "#2f7fb8" : "#264c94"],
      isSharp: true,
      outer: 4,
    },
    {
      points: [
        ...place(-11, long - 14),
        ...place(0, long - 19),
        ...place(11, long - 14),
        ...place(0, long + 2),
      ],
      colors: [WHITE],
      isSharp: true,
      light: 1.4,
      outer: 3.5,
    },
  ]
}

/** A thief in a hood, with a collar of feathers, a red scarf and two knives. */
export const magpie: HeroGlass = {
  moves,
  anatomy: {
    scale: 0.69,
    neck: { x: 8, y: -90, turn: 0 },
    hat: { x: 2, y: -92 },
    eyes: { x: 24, y: -44 },
    nearShoulder: { x: 20, y: -76 },
    farShoulder: { x: -20, y: -76 },
    cape: { x: -22, y: -90 },
    hanging: [1.5, 1.15, 1.3, 1.6, 1.35].map((by) => Math.PI / 2 + by),
  },
  collar: [-3, 3, -2, 2, -1, 1, 0].flatMap(feather),
  helm: [
    {
      points: [
        -30, 2, -52, -22, -54, -58, -34, -90, 4, -102, 40, -90, 58, -58, 56,
        -22, 38, 2, 4, 8,
      ],
      colors: HOOD,
      cut: (x, y) => (y < -76 ? 0 : x < -14 ? 1 : 2),
    },
    {
      points: [-8, -62, 24, -70, 50, -62, 53, -36, 44, -14, 8, -12, -10, -34],
      colors: [NIGHT],
      light: 0.5,
    },
    {
      points: [-4, -28, 24, -25, 50, -30, 43, -12, 24, -6, 6, -10],
      colors: [SKIN],
      outer: 3.5,
    },
    line([16, -17, 28, -14, 41, -20, 29, -11]),
  ],
  // The tip of the hood.
  hat: [
    {
      points: [
        26, 6, 16, -16, -8, -28, -44, -24, -60, -12, -40, -12, -26, -2, -28, 8,
      ],
      colors: HOOD,
      cut: (x) => (x < -18 ? 0 : 1),
    },
  ],
  eyes: eyesOf({ apart: 13, across: 9.5, down: 9.5, shut: WHITE }),
  // Four thin points of light.
  gleam: [
    {
      points: [0, -19, 4, -4, 19, 0, 4, 4, 0, 19, -4, 4, -19, 0, -4, -4],
      colors: ["#fff6b0"],
      isSharp: true,
      light: 1.9,
      outer: 2.5,
    },
  ],
  body: [
    {
      points: [-26, -60, 26, -60, 30, -14, 26, 6, -26, 6, -30, -14],
      colors: [TUNIC],
      cut: (x) => (x < 0 ? 0 : 1),
    },
    {
      points: [-31, -24, 31, -24, 31, -13, -31, -13],
      colors: [GOLD],
      isSharp: true,
      outer: 4,
    },
  ],
  nearArm: armOf("#5abc64", GLOVE, 0.85),
  farArm: armOf("#2f7d44", GLOVE, 0.85),
  nearLeg: legOf("#a06438", "#3a4f86"),
  farLeg: legOf("#7a4a2a", "#2c3c68"),
  cape: [
    {
      points: [
        0, -11, 24, -16, 52, -13, 80, -22, 106, -20, 92, -4, 108, 14, 78, 14,
        50, 15, 24, 12, 0, 11,
      ],
      colors: RED,
      isSharp: true,
      cut: (x, y) => Math.floor((x + y * 0.3) / 36),
    },
  ],
  weapon: knife,
  farWeapon: knife,
  weaponLength: 112,
  bladeLight: ["#e2f6ff", "#9fdcff", "#ffffff"],
  ownColors: [HOOD[0], WHITE, RED[0], TUNIC],
}
