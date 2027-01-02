import type { Container, Matrix } from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import type { Grid } from "@/src/sim/grid"
import { kindOf } from "@/src/sim/stepFoes"
import { breakUp } from "./breaks/breakUp"
import { comeApart } from "./comeApart"
import type { FoeGlass } from "./foeGlass"
import type { Joint } from "./joints"

/** How it falls: which way the blow goes, and what it is, for how it comes apart. */
export type Fall = Readonly<{
  direction: number
  isFlashing?: boolean
  kind?: FoeName
  height?: number
  /** How hard the blow was, from 0 to 1. */
  force?: number
  /** How many others are falling apart now. */
  crowd?: number
}>

/** What is left of a foe glares for a moment. */
const GLARE_STEPS = 2

/**
 * Takes a foe to pieces, which fly about from then on. `flung` is where its parts are, if it
 * hasn't been painted there yet.
 */
export const fallApart = (
  glass: FoeGlass,
  view: Container,
  joints: readonly Joint[],
  {
    direction,
    isFlashing = true,
    kind,
    height = 0,
    force = 0.25,
    crowd = 0,
  }: Fall,
  flung?: Readonly<Record<string, Matrix>>,
) => {
  for (const joint of joints) {
    // With its eyes open, if it has just blinked.
    joint.lid(1)
    joint.fall()
    joint.flash(isFlashing)
  }
  // What hangs on something comes off before that does.
  const parts = joints
    .toReversed()
    .filter(({ part, view: own }) => {
      return own.visible && (part.glass ?? part.looks)
    })
    .filter(({ part }) => !part.isLost && !part.clings)
    .map((joint) => {
      joint.straighten()
      view.reparentChild(joint.view)
      if (flung) joint.view.setFromMatrix(flung[joint.name])
      const { name, view: own } = joint
      const isCommon = kind && !kindOf(kind).isBoss
      const broken = isCommon ? joint.brittleLook() : joint.brittle()
      return { name, view: own, glass: broken }
    })
    .toReversed()
  const { scatters, splinters: colors } = glass
  const broken = breakUp(parts, {
    kind,
    height,
    force,
    crowd,
    colors,
    isFlashing,
  })
  const how = { kind, direction, scatters, height, force }
  const remains = comeApart(view, broken.pieces, how)
  for (const { part, view: lost } of joints) {
    if (part.isLost) lost.removeFromParent()
  }
  let sinceFall = 0
  return {
    /** Tells whether there is anything left of it. */
    step(grid: Grid): boolean {
      sinceFall += 1
      if (sinceFall === GLARE_STEPS) {
        for (const joint of joints) joint.flash(false)
        broken.coolDown()
      }
      return remains.step(grid)
    },
  }
}
