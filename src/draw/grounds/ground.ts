import { Container, type Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { INK } from "../look"

/** What a foe does to the floor: it lies behind all foes. */
export type Ground = Readonly<{
  view?: Container
  draw: (foe: Foe, scene: Scene) => void
  /** Only these foes are still here. */
  keep?: (foes: readonly Foe[]) => void
}>
export type Scene = Readonly<{
  /** What is drawn anew in every frame. */
  paint: Graphics
  grid: Grid
  run: Run
  time: number
  alpha: number
}>

/** These are painted larger than they are, as foes are. */
export const SCALE = 0.6
export const DANGER = "#ff3a1e"

/** Something that each foe has one of, for as long as it is here. */
export const createBelongings = <T extends Readonly<{ view: Container }>>(
  make: (foe: Foe, grid: Grid) => T,
) => {
  const all = new Map<Foe, T>()
  const view = new Container()
  return {
    view,
    of(foe: Foe, grid: Grid): T {
      const known = all.get(foe)
      if (known) return known
      const made = make(foe, grid)
      all.set(foe, made)
      view.addChild(made.view)
      return made
    },
    keep(foes: readonly Foe[]) {
      for (const [foe, made] of all) {
        if (foes.includes(foe)) continue
        made.view.destroy({ children: true })
        all.delete(foe)
      }
    },
  }
}

/** Glass with a glow of danger behind it. */
export const createDanger = (glass: Glass) => {
  const halo = createHalo(glass)
  const glow = new Container({ children: [halo] })
  const view = new Container({ children: [glow, createPart(glass).view] })
  view.scale.set(SCALE)
  return { view, glow, halo }
}

export type At = (x: number) => number

/** A strip of panes that lies along the floor. */
export const layStrip = (
  g: Graphics,
  [from, to]: readonly [number, number],
  floor: At,
  pane: number,
  thick: number,
  paint: (i: number) => { color: string; alpha?: number },
) => {
  const count = Math.max(1, Math.round((to - from) / pane))
  for (let i = 0; i < count; i += 1) {
    const [left, right] = [i, i + 1].map((at) => mix(from, to, at / count))
    const [a, b] = [floor(left + 0.01), floor(right - 0.01)]
    g.poly([left, a - thick, right, b - thick, right, b + 2, left, a + 2])
      .fill(paint(i))
      .stroke({ color: INK, width: 3.5, join: "round" })
  }
}

/** Where it will hurt, as a red strip that glows more and more. */
export const warn = (
  { paint, time }: Scene,
  [from, to]: readonly [number, number],
  floor: At,
  part: number,
) => {
  const pulse = 0.55 + 0.3 * Math.sin(time * 0.3)
  const alpha = Math.min(1, part * 2) * pulse
  const ends = [Math.min(from, to), Math.max(from, to)] as const
  layStrip(paint, ends, floor, 26, 9, () => ({ color: DANGER, alpha }))
}
