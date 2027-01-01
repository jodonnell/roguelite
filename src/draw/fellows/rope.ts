import { Container, Graphics } from "pixi.js"
import type { HeroName } from "@/src/sim/heroes"
import { GOES, LANDS, PULL_STEPS } from "@/src/sim/fellows/relief"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import { washing } from "../furniture/washBasket"
import { createPart } from "../glass/part"
import { drawHero } from "../hero"
import { INK } from "../look"

/*
 * The rope that comes down to a hero who holds up, and the washing basket on it: somebody
 * comes down in it, and somebody goes up.
 */

const ROPE = "#f0d8a4"
const LONG = 1400
const KNOT = 190
/** The rope hangs so far ahead of the hero, and its end so high. */
const AHEAD = 46
const END = 150

/** A basket on a rope, with one of the family in it. Its foot is at 0, 0. */
const createBasket = () => {
  const ropes = new Graphics()
  for (const [color, width] of [
    [INK, 15],
    [ROPE, 7],
  ] as const) {
    ropes.moveTo(-70, -56).lineTo(0, -KNOT).lineTo(70, -56)
    ropes.moveTo(0, -KNOT).lineTo(0, -LONG)
    ropes.stroke({ color, width, join: "round" })
  }
  const who = new Container({ y: -22 })
  const wicker = createPart(washing).view
  const view = new Container({
    children: [ropes, who, wicker],
    visible: false,
  })
  let shown: HeroName | null = null
  return {
    view,
    put(hero: HeroName, facing: number) {
      who.scale.x = facing
      if (shown === hero) return
      shown = hero
      for (const old of who.removeChildren()) old.destroy({ children: true })
      who.addChild(drawHero(hero))
    },
  }
}

export const createRope = () => {
  const line = new Graphics()
  const basket = createBasket()
  const ring = new Graphics()
  const view = new Container({ children: [line, basket.view, ring] })
  let from = { x: 0, y: 0 }
  return {
    view,
    draw(run: Run, alpha: number) {
      const { fellows, hero } = run
      view.visible = fellows?.name === "relief"
      if (!fellows || !view.visible) return
      const { x, y } = placeOf(hero, alpha)
      const pulled = Math.min(1, fellows.pulled / PULL_STEPS)
      line.visible = pulled > 0
      ring.visible = pulled > 0
      if (pulled > 0) {
        // It shakes the more, the nearer they are up there.
        const at = x + hero.facing * AHEAD
        const end = y - END - (1 - Math.min(1, pulled * 2.4)) * 420
        const sway = Math.sin(run.step * 0.9) * 7 * pulled
        line.clear()
        for (const [color, width] of [
          [INK, 15],
          [ROPE, 7],
        ] as const) {
          line
            .moveTo(at, y - LONG)
            .quadraticCurveTo(at - sway * 2, y - 500, at + sway, end)
            .stroke({ color, width })
        }
        line
          .circle(at + sway, end, 12)
          .fill(ROPE)
          .stroke({ color: INK, width: 5 })
        ring
          .clear()
          .arc(x, y - 196, 25, 0, Math.PI * 2)
          .stroke({ color: INK, width: 15 })
        ring.beginPath()
        ring
          .arc(
            x,
            y - 196,
            25,
            -Math.PI / 2,
            -Math.PI / 2 + pulled * Math.PI * 2,
          )
          .stroke({ color: "#ffd45e", width: 8 })
      }
      const { coming } = fellows
      basket.view.visible = coming !== null
      if (!coming) return
      const steps = coming.steps + alpha
      if (steps < LANDS) {
        from = { x, y }
        basket.put(coming.ringer.hero, hero.facing)
        const up = 1 - steps / LANDS
        basket.view.position.set(x, y - 1150 * up)
        basket.view.rotation = 0
        return
      }
      basket.put(coming.before.hero, hero.facing)
      const gone = (steps - LANDS) / (GOES - LANDS)
      basket.view.position.set(from.x, from.y - 1250 * gone * gone)
      basket.view.rotation = Math.sin(gone * 9) * 0.05
    },
  }
}
