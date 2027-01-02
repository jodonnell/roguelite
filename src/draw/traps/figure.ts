import { type Container, Graphics } from "pixi.js"
import type { Trap } from "@/src/sim/traps/trap"
import type { Light } from "../glass/filter"
import type { Glass } from "../glass/paintPart"
import { trapKind } from "@/src/sim/stepTraps"
import { CORE, createHot, DANGER, EDGE, RING } from "../danger/hot"
import { INK } from "../look"

/** The picture of one trap in the room. */
export type TrapFigure = Readonly<{
  /** Behind foes and the hero. */
  view: Container
  /** Before them, for what they stand in. */
  front?: Container
  /** What tells something, and comes only once the name of the room is gone. */
  sign?: Container
  /** `at` is where its moving part is in this frame, and `time` goes on in steps. */
  draw: (trap: Trap, at: number, time: number) => void
  /** What it throws light on. */
  lights?: () => readonly Light[]
}>

/** How high up the ceiling is over a place, as what hangs has to hang from it. */
type Ceiling = (x: number, y: number) => number
type IsStone = (x: number, y: number) => boolean

/** How a kind of trap looks. */
export type TrapLook = Readonly<{
  /** Painted ahead, while the hero is a door away. */
  glasses: readonly Glass[]
  create: (trap: Trap, ceiling: Ceiling, isStone: IsStone) => TrapFigure
  /** What flies from it when it is struck or strikes. */
  splinters: readonly string[]
}>

export const WARM: Light["color"] = [1, 0.72, 0.4]
export const RED: Light["color"] = [1, 0.26, 0.14]

type Points = readonly number[]

/**
 * Red glass over the place where a trap is about to hurt. It fills up with its wind-up
 * from `part` 0 to 1, so that one sees when, too.
 */
export const drawDanger = (
  g: Graphics,
  panes: readonly Points[],
  part: number,
  outline?: Points,
) => {
  const pulse = 0.5 + 0.5 * Math.sin(part * part * 26)
  panes.forEach((pane, i) => {
    const alpha = 0.1 + 0.24 * part + (i % 2 ? 0.05 : 0) + 0.08 * pulse * part
    g.poly([...pane]).fill({ color: DANGER, alpha })
    g.poly([...pane]).stroke({
      color: INK,
      width: 4,
      alpha: 0.35 + 0.35 * part,
      join: "round",
    })
  })
  for (const edge of outline ? [outline] : panes) {
    const alpha = 0.45 + 0.55 * part
    // A red edge, a dark ring and a white core, as all that hurts has.
    for (const [color, width] of [
      [EDGE, 13],
      [RING, 7],
      [CORE, 2.6],
    ] as const)
      g.poly([...edge]).stroke({ color, width, alpha, join: "round" })
  }
}

/** A box cut into panes, each about `wide`. */
export const panesIn = (
  left: number,
  top: number,
  right: number,
  bottom: number,
  wide = 46,
): Points[] => {
  const count = Math.max(1, Math.round((right - left) / wide))
  const lean = Math.min(9, (right - left) / count / 4)
  const at = (i: number, end: number) => {
    const x = left + ((right - left) * i) / count
    return i === 0 || i === count ? x : x + (i % 2 ? lean : -lean) * end
  }
  return Array.from({ length: count }, (_, i) => [
    at(i, 1),
    top,
    at(i + 1, 1),
    top,
    at(i + 1, -1),
    bottom,
    at(i, -1),
    bottom,
  ])
}

/** A rope, from above to what hangs on it. */
export const drawRope = (g: Graphics, x: number, top: number, y: number) => {
  for (const [color, width] of [
    [INK, 12],
    ["#c8a060", 5.5],
  ] as const) {
    g.moveTo(x, top).lineTo(x, y).stroke({ color, width })
  }
}

/** How much of its wind-up is over, from 0 to 1, or 0 if there is none. */
export const warningOf = ({ kind, mood, moodSteps }: Trap) =>
  mood === "windup"
    ? Math.max(0.02, Math.min(1, moodSteps / trapKind(kind).windup))
    : 0

/** The edge of all that hurts around a piece of glass, to lie behind it. */
export const redHalo = (glass: Glass): Container => {
  const { under } = createHot(glass)
  under.alpha = 0
  return under
}
