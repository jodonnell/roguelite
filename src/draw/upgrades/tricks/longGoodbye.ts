import { Container } from "pixi.js"
import { mix } from "@/src/draw/between"
import { createFoeFigure, type FoeFigure } from "@/src/draw/foes/figure"
import { foeGlasses } from "@/src/draw/foes/index"
import type { Foe } from "@/src/sim/foes/foe"
import { createFoe } from "@/src/sim/stepFoes"
import { type Leaving, leavingOf } from "@/src/sim/tricks/bought/longGoodbye"
import type { TrickView } from "./look"

type Shown = Readonly<{ view: Container; figure: FoeFigure; foe: Foe }>

/** How fast it goes head over heels. */
const TURNS = 0.3
const GILT = "#ffe08a"

/** Whoever has fallen flies on, turning over and over, with light behind it. */
export const createLongGoodbye = (): TrickView => {
  const before = new Container()
  const shown = new Map<Leaving, Shown>()

  const enter = (one: Leaving): Shown => {
    const foe = createFoe(one.kind, one.id, 0, 0)
    foe.y = foe.height / 2
    foe.wasY = foe.y
    foe.facing = one.way
    const figure = createFoeFigure(foeGlasses[one.kind], one.id)
    figure.step(foe, true)
    figure.draw(foe, 1)
    // It means no harm any more: no light of its own, and gilt all over.
    figure.cool()
    figure.view.tint = "#ffeec0"
    const view = new Container({ children: [figure.view] })
    before.addChild(view)
    return { view, figure, foe }
  }

  return {
    before,
    draw({ run, alpha, under }) {
      before.visible = true
      const { all } = leavingOf(run)
      for (const [one, { view, figure }] of shown) {
        if (all.includes(one)) continue
        figure.destroy()
        view.destroy({ children: true })
        shown.delete(one)
      }
      const part = run.freeze > 0 ? 1 : alpha
      for (const one of all) {
        const now = shown.get(one) ?? enter(one)
        shown.set(one, now)
        const x = mix(one.wasX, one.x, part)
        const y = mix(one.wasY, one.y, part)
        now.view.position.set(x, y)
        now.view.rotation = one.way * (one.age + part) * TURNS
        const speed = Math.hypot(one.vx, one.vy) || 1
        const long = Math.min(one.age + part, 9) * speed
        const aside = { x: -one.vy / speed, y: one.vx / speed }
        for (const [wide, strength] of [
          [0.95, 0.24],
          [0.6, 0.34],
          [0.28, 0.5],
        ]) {
          const reach = one.reach * wide
          under
            .poly([
              x + aside.x * reach,
              y + aside.y * reach,
              x - (one.vx / speed) * long,
              y - (one.vy / speed) * long,
              x - aside.x * reach,
              y - aside.y * reach,
            ])
            .circle(x, y, reach)
            .fill({ color: GILT, alpha: strength })
        }
      }
    },
  }
}
