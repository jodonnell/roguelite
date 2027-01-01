import { pane, starOf } from "@/src/draw/finds/look"
import { type Cut, strips } from "@/src/draw/glass/cuts"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { box, limb } from "@/src/draw/glass/shapes"
import { isOfWeapon, type Print } from "@/src/sim/gear/arms"
import { armOf } from "./armed"
import { METALS, pictureOf } from "./index"

/*
 * A blueprint: a sheet of blue glass between two rods of its tier's metal, on which a
 * piece is drawn in lead. It is nothing but blue, so that nobody takes it for the piece.
 */

const ROD = { wide: 98, y: 106, thick: 13 }
/** The piece is smaller than where it is worn, as there is writing around it. */
const DRAWN = { size: 0.82, y: -9 }
const SEA = ["#1f4fb4", "#2860cc", "#1a449e", "#2456bc"]
/** What the panes of the piece become, the darkest first. */
const INKS = ["#5f9df0", "#86bbff", "#b4d8ff", "#e2f1ff"]
const CHALK = "#dff0ff"

const brightness = (color: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16))
  return (0.3 * r + 0.59 * g + 0.11 * b) / 255
}
const inkOf = (color: string) =>
  INKS[Math.min(INKS.length - 1, Math.floor(brightness(color) * INKS.length))]

/** One pane of a piece, as it is drawn on the sheet. */
const drawn = ({ points, colors, cut, ...shape }: Shape): Shape => {
  const { size, y: down } = DRAWN
  const moved: Cut | undefined =
    cut && ((x, y) => cut(x / size, (y - down) / size))
  return {
    isSharp: shape.isSharp,
    points: points.map((at, i) => at * size + (i % 2 ? down : 0)),
    colors: colors.map(inkOf),
    light: 1.15,
    outer: 7,
    inner: 3.5,
    ...(moved && { cut: moved }),
  }
}

/** The sheet is ruled in squares, as who draws on it has to measure. */
const SQUARE = 46
const ruled: Cut = (x, y) =>
  Math.floor((x + SQUARE / 2) / SQUARE) +
  Math.floor((y + SQUARE / 2) / SQUARE) * 31 +
  900

const chalk = (points: readonly number[], thick = 2): Shape =>
  pane(limb(points, [thick]), CHALK, { light: 1.25, outer: 0, inner: 0 })

/** How wide it is to be, with a mark at each end, as on any plan. */
const measures: Glass = [
  chalk([-56, 80, 56, 80]),
  chalk([-56, 73, -56, 87]),
  chalk([56, 73, 56, 87]),
]

const rod = (y: number, metal: readonly string[]): Glass => [
  pane(box(-ROD.wide, y - ROD.thick, ROD.wide * 2, ROD.thick * 2), metal, {
    isSharp: true,
    light: 1.25,
    cut: strips(0, 49),
  }),
]

/** One stud for lead, and one more for each finer tier. */
const studs = (tier: number, metal: readonly string[]): Glass =>
  Array.from({ length: tier + 1 }, (_, i) => {
    const x = (i - tier / 2) * 32
    return pane(starOf(x, ROD.y, 17, 8, 4), metal[1], {
      isSharp: true,
      light: 1.6,
      outer: 5,
    })
  })

const painted = new Map<string, Glass>()

/** The blueprint of a piece in its tier, or of a weapon. It is the same one each time. */
export const printOf = (print: Print): Glass => {
  const { tier } = print
  const isWeapon = isOfWeapon(print)
  const key = `${isWeapon ? print.weapon : print.piece} ${tier}`
  const known = painted.get(key)
  if (known) return known
  const metal = METALS[tier]
  const glass: Glass = [
    pane(box(-86, -104, 172, 208), SEA, {
      isSharp: true,
      light: 1.05,
      outer: 9,
      inner: 1.6,
      cut: ruled,
    }),
    ...measures,
    ...(isWeapon ? armOf(print.weapon) : pictureOf(print)).map(drawn),
    ...rod(-ROD.y, metal),
    ...rod(ROD.y, metal),
    ...studs(tier, metal),
  ]
  painted.set(key, glass)
  return glass
}
