import { type Gem, gem } from "../glass/jewel"
import type { Glass, Shape } from "../glass/paintPart"
import { HOLLOW, lit, RAMPS } from "../glass/stones"
import type { HeroGlass } from "./figure"
import { gemArm, gemLeg } from "./limbs"

/** All of his lead is dark: only what is gold on him is gold. */
const HELM: Gem = {
  ramp: RAMPS.brass,
  heart: [16, -66, 72, 0.32],
  spark: [-10, -90],
  bevel: 5,
  isPlain: true,
}
const LIP: Gem = { ramp: RAMPS.bronze, bevel: 4, isPlain: true }
const GOLD: Gem = { ramp: RAMPS.gold, bevel: 3.5, isPlain: true }
const TEAL: Gem = {
  ramp: RAMPS.emerald,
  heart: [6, -46, 44, 0.3],
  isPlain: true,
}
const LEATHER: Gem = { ramp: RAMPS.smoke, bevel: 3, isPlain: true }
const BOOT: Gem = { ...LEATHER, light: 0.62, bevel: 4 }
const HAND: Gem = { ramp: RAMPS.flesh, style: "dome", light: 0.45 }
const CAPE: Gem = { ramp: RAMPS.brass, light: 0.62, bevel: 4, isPlain: true }
const STEEL: Gem = {
  ramp: RAMPS.moon,
  light: 0.62,
  bevel: 5,
  shine: 1.3,
  spark: [140, -8],
  isPlain: true,
}

const eye = (points: readonly number[]): Shape =>
  gem(points, lit(RAMPS.amber), { isSharp: true, outer: 2 })

/** The big bronze bell that he wears, with a crack in it. */
const helm: Glass = [
  gem(
    [
      -11, -104, -15, -126, 4, -138, 23, -126, 19, -104, 9, -104, 11, -121, 4,
      -126, -4, -121, -2, -104,
    ],
    GOLD,
  ),
  gem(
    [-50, -14, -42, -60, -28, -96, 4, -108, 36, -96, 50, -60, 57, -14],
    HELM,
    { cut: (x, y) => (y < -64 ? 0 : 3) + (x < -20 ? 0 : x < 30 ? 1 : 2) },
  ),
  gem(
    [
      -31, -88, -28, -87, -31, -78, -25, -72, -29, -63, -31, -64, -28, -72, -34,
      -78,
    ],
    HOLLOW,
    { isSharp: true, outer: 2 },
  ),
  gem([-66, 4, -52, -17, 4, -10, 58, -17, 74, 4, 4, 12], LIP, {
    cut: (x) => Math.floor(x / 27),
  }),
  gem([-6, -58, 56, -58, 58, -31, -8, -29], HOLLOW),
]

export const bellguard: HeroGlass = {
  helm,
  eyes: {
    calm: [
      eye([-21, -8, -7, -9, -6, 7, -20, 8]),
      eye([8, -9, 21, -8, 20, 8, 8, 7]),
    ],
    tired: [
      eye([-22, 3, -7, -3, -6, 7, -20, 8]),
      eye([8, -3, 21, 3, 20, 8, 8, 7]),
    ],
    fierce: [
      eye([-25, -8, -4, -1, -6, 8, -22, 7]),
      eye([5, -1, 23, -8, 21, 7, 7, 8]),
    ],
    hurt: [
      eye([-24, -10, -5, 0, -24, 10, -22, 4, -14, 0, -22, -4]),
      eye([23, -10, 5, 0, 23, 10, 21, 4, 14, 0, 21, -4]),
    ],
  },
  body: [
    gem([-34, -66, 34, -66, 42, -16, 34, 6, -32, 6, -40, -16], TEAL, {
      cut: (x) => (x < -8 ? 1 : 2),
    }),
    gem([-41, -23, 41, -23, 40, -8, -40, -8], LEATHER, { isSharp: true }),
    gem([-10, -27, 11, -27, 11, -4, -10, -4], GOLD, { isSharp: true }),
  ],
  nearArm: gemArm(TEAL, HAND),
  farArm: gemArm({ ...TEAL, light: 0.36 }, HAND),
  nearLeg: gemLeg(BOOT),
  farLeg: gemLeg({ ...BOOT, light: 0.42 }),
  cape: [
    gem(
      [
        0, -18, 26, -25, 54, -26, 92, -37, 82, -14, 108, -3, 84, 8, 95, 31, 57,
        24, 26, 23, 0, 16,
      ],
      CAPE,
      { isSharp: true, cut: (x, y) => Math.floor((x + y * 0.25) / 29) },
    ),
  ],
  weapon: [
    gem([-20, 0, -13, -9, -4, 0, -13, 9], GOLD),
    gem([-8, -5, 16, -5, 16, 5, -8, 5], LEATHER, { isSharp: true }),
    // A blade like a leaf, with a nick in it.
    gem(
      [
        22, -15, 60, -18, 92, -20, 98, -12, 106, -20, 126, -20, 150, -15, 170,
        4, 150, 17, 122, 21, 22, 19,
      ],
      STEEL,
      { isSharp: true, cut: (_, y) => (y < 1 ? 1 : 2) },
    ),
    gem([12, -34, 26, -31, 26, 31, 12, 34], GOLD, { isSharp: true }),
  ],
  weaponLength: 170,
  bladeLight: ["#fff2b8", "#ffd45a", "#ffe48a"],
  ownColors: ["#ffcf4a", "#23a59a", "#e39a35", "#ffb52e"],
}
