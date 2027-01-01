import { Container } from "pixi.js"
import type { Shot } from "@/src/sim/shots"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { DANGER, hotGlass } from "../danger/hot"

/** Shots are painted larger than they are, as foes are. */
export const SCALE = 0.7
export const FRIENDLY = "#d9ff7a"

/** It goes out over so many steps, so that it is seen when that will be. */
export const DYING_STEPS = 50

export type ShotView = Readonly<{
  view: Container
  /** What only this look does, drawn where the shot is. */
  draw: (shot: Shot, age: number) => void
}>

export const withHalo = (glass: Glass, color: string) => {
  const halo = createHalo(glass)
  halo.tint = color
  return new Container({ children: [halo, createPart(glass).view] })
}

/** What flies: as hot as all that hurts, or with the glow of whoever has sent it. */
export const shotGlass = (
  glass: Glass,
  glow: string,
  heart?: readonly number[],
) => (glow === DANGER ? hotGlass(glass, heart) : withHalo(glass, glow))

/** Points where it flies. */
export const turnAhead = (view: Container, { vx, vy }: Shot) => {
  view.rotation = Math.atan2(vy, vx)
}
