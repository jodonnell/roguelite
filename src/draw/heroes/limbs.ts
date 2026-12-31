import { type Gem, gem } from "../glass/jewel"
import type { Glass, Shape } from "../glass/paintPart"

const sleeveOf = (wide: number): readonly number[] => [
  -10,
  -11 * wide,
  12,
  -13 * wide,
  40,
  -10 * wide,
  40,
  10 * wide,
  12,
  13 * wide,
  -10,
  11 * wide,
]
const MITT = [35, -8, 46, -11, 57, -6, 59, 4, 50, 11, 37, 9]
const LEG = [-11, -8, 11, -8, 12, 18, -13, 18]
const BOOT = [-13, 13, 12, 13, 27, 23, 30, 36, 27, 40, -12, 40]
const atElbow: Shape["cut"] = (x) => (x < 14 ? 0 : 1)

/** A sleeve that gets thinner, and a mitt at its end. */
export const armOf = (sleeve: string, hand: string, wide = 1): Glass => [
  { points: sleeveOf(wide), colors: [sleeve], cut: atElbow },
  { points: MITT, colors: [hand] },
]

/** A leg, and a boot in the same color or in another. */
export const legOf = (boot: string, leg = boot): Glass => [
  { points: LEG, colors: [leg] },
  { points: BOOT, colors: [boot] },
]

/** The same, cut from stones. */
export const gemArm = (sleeve: Gem, hand: Gem, wide = 1): Glass => [
  gem(sleeveOf(wide), sleeve, { cut: atElbow }),
  gem(MITT, hand),
]
export const gemLeg = (boot: Gem, leg = boot): Glass => [
  gem(LEG, leg),
  gem(BOOT, boot),
]
