import type { Run } from "@/src/sim/state"
import { SHADOW_LATE } from "@/src/sim/quirks/lateShadow"
import { glassOf } from "../hero"
import { createFigure } from "../heroes/figure"
import { Container } from "pixi.js"
import type { HeroFigure } from "../look"
import type { QuirkLook } from "./look"

/** Night, with the colors of its ringer hardly to be seen in it. */
const NIGHT = 0x6464ff
const SEEN = 0.9

/** The same figure as its ringer, that is given what that one did before. */
export const lateShadow: QuirkLook = ({ burst }) => {
  const view = new Container()
  view.tint = NIGHT
  view.alpha = 0
  let figure: HeroFigure | null = null
  let weapon: Run["weapon"] = null
  let past: Run[] = []
  let last = -1

  return {
    behind: view,
    step(run) {
      if (run.events.some(({ type }) => type === "room")) past = []
      if (run.step === last) return
      last = run.step
      // What the shadow looks at must not change any more.
      const { hero, stats, events } = run
      const own = events.filter(
        ({ type }) => type === "jump" || type === "land" || type === "slam",
      )
      past.push({
        ...run,
        hero: { ...hero },
        stats,
        events: own,
        freeze: 0,
        ending: null,
      })
      if (past.length > SHADOW_LATE + 1) past.shift()
      if (past.length <= SHADOW_LATE) {
        view.alpha = 0
        return
      }
      // It takes up another weapon late, too.
      if (!figure || weapon !== past[0].weapon) {
        figure?.view.destroy({ children: true })
        figure = createFigure(glassOf(past[0]))
        view.addChild(figure.view)
        ;({ weapon } = past[0])
      }
      figure.step(past[0])
      view.alpha = Math.min(SEEN, view.alpha + 0.05)
      if (run.events.some(({ type }) => type === "echo")) {
        const { x, y, facing } = past[0].hero
        burst(
          { x: x + facing * 70, y: y - 70 },
          {
            count: 6,
            colors: ["#8a7aff", "#5a4ac8"],
            vx: facing * 9,
            speed: 5,
            size: 25,
          },
        )
      }
    },
    draw(_, alpha) {
      if (past.length > SHADOW_LATE) figure?.draw(past[0], alpha)
    },
  }
}
