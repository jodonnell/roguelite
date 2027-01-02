import type { Container, PointData } from "pixi.js"
import { mix } from "../between"
import type { Glass } from "../glass/paintPart"
import { createPart, type WarmPart } from "../glass/part"
import { createSpring } from "../spring"
import type { HeroPose } from "./moves"
import type { Moment } from "./life"

/*
 * What hangs loose on a hero: ears, a mane, a beard, a skirt. Each has a place that it
 * wants to be in, comes late, and swings past it.
 */

/** Where something loose wants to be: turned, slanted to the side, and how wide. */
type Hang = Readonly<{ turn?: number; slant?: number; wide?: number }>
/** What it hangs on. */
export type Peg = "helm" | "body" | "nearLeg" | "farLeg"
export type Loose = PointData &
  Readonly<{
    glass: Glass
    on: Peg
    /** Behind what it hangs on. */
    isBehind?: boolean
    hangs: (moment: Moment, pose: HeroPose) => Hang
    stiffness?: number
    damping?: number
    /** Not seen unless this says so. */
    isShown?: (moment: Moment) => boolean
  }>

export const createLoose = (all: readonly Loose[]) => {
  const hung = all.map(({ glass, x, y, isBehind, ...one }) => {
    const part: WarmPart = createPart(glass)
    part.view.pivot.set(x, y)
    part.view.position.set(x, y)
    if (isBehind) part.view.zIndex = -1
    part.view.visible = !one.isShown
    const { stiffness = 0.22, damping = 0.76 } = one
    const [turn, slant, wide] = [0, 0, 1].map((rest) => ({
      spring: createSpring(rest, { stiffness, damping }),
      was: rest,
      now: rest,
    }))
    return { ...one, glass, part, turn, slant, wide }
  })
  return {
    parts: hung.map(({ part, glass, on }) => ({ part, glass, on })),
    hangOn(pegs: Readonly<Record<Peg, Container>>) {
      for (const { part, on } of hung) {
        if (part.view.zIndex < 0) pegs[on].sortableChildren = true
        pegs[on].addChild(part.view)
      }
    },
    /** All of it stands still, as a blow is felt. */
    hold() {
      for (const { turn, slant, wide } of hung) {
        for (const one of [turn, slant, wide]) one.was = one.now
      }
    },
    step(moment: Moment, pose: HeroPose) {
      for (const { part, hangs, isShown, turn, slant, wide } of hung) {
        const to = hangs(moment, pose)
        const aims = [to.turn ?? 0, to.slant ?? 0, to.wide ?? 1]
        ;[turn, slant, wide].forEach((one, i) => {
          one.was = one.now
          one.now = one.spring.step(aims[i])
        })
        if (isShown) part.view.visible = isShown(moment)
      }
    },
    draw(alpha: number) {
      for (const { part, turn, slant, wide } of hung) {
        part.view.rotation = mix(turn.was, turn.now, alpha)
        part.view.skew.x = mix(slant.was, slant.now, alpha)
        part.view.scale.x = mix(wide.was, wide.now, alpha)
      }
    },
  }
}
