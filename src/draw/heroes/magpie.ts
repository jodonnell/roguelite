import { mix } from "../between"
import { type Gem, gem } from "../glass/jewel"
import type { Glass, Shape } from "../glass/paintPart"
import { stare } from "../glass/stares"
import { HOLLOW, lit, RAMPS } from "../glass/stones"
import type { HeroGlass } from "./figure"
import { gemArm, gemLeg } from "./limbs"
import { type Change, fallenWith, hold, type Moves } from "./moves"

const HOOD: Gem = {
  ramp: RAMPS.sapphire,
  light: 0.6,
  heart: [14, -60, 66, 0.4],
  bevel: 6,
}
/** Black feathers shine green when light falls on them. */
const SHEEN: Gem = { ramp: RAMPS.peacock, light: 0.52, bevel: 4 }
const DEEP: Gem = { ramp: RAMPS.sapphire, light: 0.48, bevel: 5 }
const WHITE: Gem = { ramp: RAMPS.moon, light: 0.66, bevel: 4 }
const GOLD: Gem = { ramp: RAMPS.gold, bevel: 3, isPlain: true }
const GLOVE: Gem = {
  ramp: RAMPS.dusk,
  style: "dome",
  light: 0.36,
  isPlain: true,
}
const BOOT: Gem = { ramp: RAMPS.smoke, light: 0.6, bevel: 4, isPlain: true }
const HOSE: Gem = { ramp: RAMPS.dusk, light: 0.36, isPlain: true }

const EYES = {
  at: [
    [-13, 0],
    [13, 0],
  ],
  across: 8.5,
  down: 9.5,
  ramp: ["#5a9ae0", "#c4ecff", "#f4fdff", "#ffffff"],
  calm: "sly",
} as const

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

const moves: Partial<Moves> = {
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
  // Its arms are spread as if it could fly.
  falling: (time) => ({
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
  }),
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
  gem([-14, -6, 14, -6, 14, 6, -14, 6], HOSE, { isSharp: true, outer: 4 }),
  gem(
    [
      18, -9, 44, -7, 72, -13, 96, -26, 114, -30, 104, -8, 84, 8, 54, 15, 18,
      10,
    ],
    { ...WHITE, bevel: 6, shine: 1.3, spark: [98, -22] },
    { cut: (x) => (x < 62 ? 0 : 1) },
  ),
  gem([10, -18, 21, -17, 21, 18, 10, 18], GOLD, { isSharp: true, outer: 4 }),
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
    gem(
      [
        ...place(-9, 24),
        ...place(9, 24),
        ...place(14, long - 22),
        ...place(9, long - 8),
        ...place(-9, long - 8),
        ...place(-14, long - 22),
      ],
      at % 2 ? SHEEN : DEEP,
      { isSharp: true, outer: 4 },
    ),
    gem(
      [
        ...place(-11, long - 14),
        ...place(0, long - 19),
        ...place(11, long - 14),
        ...place(0, long + 2),
      ],
      WHITE,
      { isSharp: true, outer: 3.5 },
    ),
  ]
}

/** A thief in a hood, with a collar of feathers, a long tail and two knives. */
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
    gem(
      [
        -30, 2, -52, -22, -54, -58, -34, -90, 4, -102, 40, -90, 58, -58, 56,
        -22, 38, 2, 4, 8,
      ],
      HOOD,
      // One great pane behind, and a small one over and under the face.
      { cut: (x, y) => (x + (y + 45) ** 2 / 95 < 2 ? 0 : y < -45 ? 1 : 2) },
    ),
    gem([-16, -64, 24, -78, 54, -68, 59, -36, 47, -7, 8, -4, -17, -30], SHEEN, {
      outer: 4,
    }),
    gem(
      [-8, -62, 24, -70, 50, -62, 53, -36, 44, -14, 8, -12, -10, -34],
      HOLLOW,
    ),
    // There is always a bit of a smile.
    gem([17, -25, 27, -21, 41, -29, 33, -18, 23, -18], lit(RAMPS.moon, 0.7), {
      outer: 1,
    }),
  ],
  // The tip of the hood.
  hat: [
    gem(
      [26, 6, 16, -16, -8, -28, -44, -24, -60, -12, -40, -12, -26, -2, -28, 8],
      HOOD,
    ),
    gem([-60, -12, -44, -24, -28, -28, -29, -10, -40, -12], WHITE, {
      outer: 3.5,
    }),
  ],
  eyes: {
    calm: stare(EYES, "calm"),
    tired: stare(EYES, "tired"),
    fierce: stare(EYES, "fierce"),
    hurt: stare(EYES, "shut"),
  },
  // Four thin points of light.
  gleam: [
    gem(
      [0, -19, 4, -4, 19, 0, 4, 4, 0, 19, -4, 4, -19, 0, -4, -4],
      lit(RAMPS.amber),
      { isSharp: true, outer: 2.5 },
    ),
  ],
  body: [
    gem([-26, -60, 26, -60, 30, -14, 26, 6, -26, 6, -30, -14], SHEEN),
    gem([-31, -24, 31, -24, 31, -13, -31, -13], GOLD, {
      isSharp: true,
      outer: 4,
    }),
  ],
  nearArm: gemArm(DEEP, GLOVE, 0.85),
  farArm: gemArm({ ...DEEP, light: 0.28 }, GLOVE, 0.85),
  nearLeg: gemLeg(BOOT, HOSE),
  farLeg: gemLeg({ ...BOOT, light: 0.42 }, HOSE),
  // It has a tail like the bird: green, and white at its end.
  cape: [
    gem(
      [
        0, -11, 24, -16, 52, -13, 80, -22, 106, -20, 92, -4, 108, 14, 78, 14,
        50, 15, 24, 12, 0, 11,
      ],
      { ...SHEEN, light: 0.55 },
      { isSharp: true, cut: (x, y) => Math.floor((x + y * 0.3) / 36) },
    ),
    gem([76, -21, 106, -20, 92, -4, 108, 14, 76, 14], WHITE, { isSharp: true }),
  ],
  weapon: knife,
  farWeapon: knife,
  weaponLength: 112,
  bladeLight: ["#e2f6ff", "#9fdcff", "#ffffff"],
  ownColors: ["#3683e6", "#22b6b4", "#ffd35a", "#e8f4ff"],
}
