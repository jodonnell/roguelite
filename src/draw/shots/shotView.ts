import { Container } from "pixi.js"
import type { Shot } from "@/src/sim/shots"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { DANGER, hotGlass } from "../danger/hot"

/** Shots are painted larger than they are, as foes are. */
export const SCALE = 0.7
export const FRIENDLY = "#d9ff7a"

export type ShotView = Readonly<{
  view: Container
  /** What only this look does, drawn where the shot is. */
  draw: (shot: Shot, age: number) => void
}>

const LABEL = "shot glass"
const glasses = new WeakMap<Container, Glass>()

/** So that it is known into what this breaks. */
export const breaksInto = (view: Container, glass: Glass) => {
  view.label = LABEL
  glasses.set(view, glass)
  return view
}

/** All the glass that is seen of a shot, and where each lies. */
export const glassIn = (
  view: Container,
): readonly Readonly<{ part: Container; glass: Glass }>[] =>
  [view, ...view.getChildrenByLabel(LABEL, true)].flatMap((part) => {
    const glass = glasses.get(part)
    return glass ? [{ part, glass }] : []
  })

export const withHalo = (glass: Glass, color: string) => {
  const halo = createHalo(glass)
  halo.tint = color
  const view = new Container({ children: [halo, createPart(glass).view] })
  return breaksInto(view, glass)
}

/** What flies: as hot as all that hurts, or with the glow of whoever has sent it. */
export const shotGlass = (glass: Glass, glow: string) =>
  glow === DANGER ? breaksInto(hotGlass(glass), glass) : withHalo(glass, glow)

/** Points where it flies. */
export const turnAhead = (view: Container, { vx, vy }: Shot) => {
  view.rotation = Math.atan2(vy, vx)
}
