import { Container } from "pixi.js"
import type { Shot } from "@/src/sim/shots"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"

/** Shots are painted larger than they are, as foes are. */
export const SCALE = 0.7
/** Whatever hurts the hero has the glow of a warning around it. */
export const DANGER = "#ff3a1e"
export const FRIENDLY = "#d9ff7a"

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

/** Points where it flies. */
export const turnAhead = (view: Container, { vx, vy }: Shot) => {
  view.rotation = Math.atan2(vy, vx)
}
