import { Container } from "pixi.js"
import { createPart } from "@/src/draw/glass/part"
import { firmHandshake as clasp } from "@/src/draw/upgrades/firmHandshake"
import { shakenOf } from "@/src/sim/tricks/bought/firmHandshake"
import type { TrickView } from "./look"

/** For so many steps it is seen. */
const SHAKES = 34

/** Two gloves meet where the strike was met, and shake on it. */
export const createFirmHandshake = (): TrickView => {
  const before = new Container({ children: [createPart(clasp).view] })
  return {
    before,
    draw({ run, now }) {
      const { x, y, at } = shakenOf(run)
      const old = now - at
      before.visible = old >= 0 && old < SHAKES
      if (!before.visible) return
      const comes = Math.min(1, old / 4)
      const goes = Math.min(1, (SHAKES - old) / 9)
      const shake = Math.sin(old * 0.62) * Math.exp(-old / 16)
      before.position.set(
        x + run.hero.facing * 26,
        y - 62 + shake * 20 - (1 - goes) * 24,
      )
      before.scale.set((1.5 - 0.4 * comes) * run.hero.facing, 1.5 - 0.4 * comes)
      before.rotation = shake * 0.16
      before.alpha = goes
    },
  }
}
