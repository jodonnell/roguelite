import { Container, Graphics } from "pixi.js"
import type { Sitter } from "@/src/sim/fellows/fellows"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import { heroLooks } from "../heroes"
import { createFigure } from "../heroes/figure"

/*
 * Those of the family who are in the castle beside the hero. Each is drawn as the hero is,
 * only smaller, so that one always knows who is who.
 */

/** How large they are beside the hero. */
export const SIZE = 0.74
/** Who waits there isn't as bright, until somebody comes. */
const WAITS = 0xcfcaf0
const TURN = 0.055

type Rider = ReturnType<typeof createRider>

/** The run as it is for one of them: with its own body, and nothing that happens to others. */
const runOf = (run: Run, { ringer, hero, stats, mood }: Sitter): Run => ({
  ...run,
  ringer,
  hero,
  stats,
  weapon: null,
  events: [],
  ending: mood === "rides" && run.ending === "fallen" ? null : run.ending,
})

const createRider = (sitter: Sitter) => {
  const figure = createFigure(heroLooks[sitter.ringer.hero])
  /** It is found in the dark by that. */
  const light = new Graphics()
  for (let r = 20; r <= 150; r += 10)
    light.circle(0, -50, r).fill({ color: "#ffe0a0", alpha: 0.014 })
  light.blendMode = "add"
  const view = new Container({ children: [light, figure.view] })
  let wasTurn = 0
  let turn = 0
  return {
    view,
    step(run: Run) {
      const { hero, mood } = sitter
      wasTurn = turn
      // They sway against the way that the hero goes, and tumble as they fall.
      turn =
        mood === "flies"
          ? turn + Math.sign(hero.vx) * 0.2
          : mood === "rides"
            ? turn +
              (-run.hero.vx * TURN * 0.35 -
                turn +
                Math.sin(run.step * 0.07) * 0.03) *
                0.2
            : 0
      if (mood === "sits") wasTurn = 0
      figure.step(runOf(run, sitter))
    },
    draw(run: Run, alpha: number) {
      const { hero, room, mood } = sitter
      view.visible = room === run.at
      if (!view.visible) return
      const { x, y } = placeOf(hero, alpha)
      figure.draw(runOf(run, sitter), alpha)
      figure.view.scale.set(SIZE)
      const at = wasTurn + (turn - wasTurn) * alpha
      figure.view.rotation = at
      // It turns about its feet, or about its middle as it falls.
      const middle = mood === "flies" ? 46 : 0
      const px = x * SIZE
      const py = (y - middle / SIZE) * SIZE
      figure.view.position.set(
        x - (px * Math.cos(at) - py * Math.sin(at)),
        y - middle - (px * Math.sin(at) + py * Math.cos(at)),
      )
      figure.view.tint = mood === "sits" && !sitter.hasCalled ? WAITS : 0xffffff
      light.visible = mood === "sits"
      light.position.set(x, y)
      light.alpha = 0.8 + 0.2 * Math.sin(run.step * 0.06)
    },
  }
}

/** All who sit, ride or fall. */
export const createRiders = () => {
  const view = new Container()
  let all = new Map<Sitter, Rider>()
  return {
    view,
    step(run: Run) {
      const sitters = run.fellows?.sitters ?? []
      const now = new Map<Sitter, Rider>()
      for (const sitter of sitters) {
        const rider = all.get(sitter) ?? createRider(sitter)
        now.set(sitter, rider)
        if (!all.has(sitter)) view.addChild(rider.view)
      }
      for (const [sitter, rider] of all) {
        if (!now.has(sitter)) rider.view.destroy({ children: true })
      }
      all = now
      for (const rider of all.values()) rider.step(run)
    },
    draw(run: Run, alpha: number) {
      for (const rider of all.values()) rider.draw(run, alpha)
    },
  }
}
