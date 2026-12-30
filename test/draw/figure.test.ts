import type { Container } from "pixi.js"
import { createFigure } from "@/src/draw/heroes/figure"
import { bellguard } from "@/src/draw/heroes/bellguard"
import type { HeroFigure } from "@/src/draw/look"
import { isPlunging, swingPhase } from "@/src/sim/hero"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { play, runIn } from "@/test/sim/play"

const FLOOR = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
.........@......................
################################
################################
`

/** The lights are behind him. */
const lightsOf = ({ view }: HeroFigure) => view.children[0]

const edgesOf = (container: Container) => {
  const { minX, maxX, minY, maxY } = container.getLocalBounds()
  return [minX, maxX, minY, maxY].map(Math.round)
}
const isEmpty = (container: Container) => container.getLocalBounds().width === 0

const show = (run: Run) => {
  const figure = createFigure(bellguard)
  return {
    figure,
    step(keys: Partial<Input> = {}) {
      play(run, keys, 1)
      figure.step(run)
    },
    draw(alpha: number) {
      figure.draw(run, alpha)
      return figure
    },
  }
}

describe("the light behind a blade", () => {
  it("stays whole for as long as a hit stops everything", () => {
    const run = runIn(FLOOR)
    const { step, draw } = show(run)
    step({ attack: true })
    while (swingPhase(run.hero, run.stats) !== "active") step()
    const whole = edgesOf(lightsOf(draw(1)))
    run.freeze = 3
    const { step: before } = run
    while (run.freeze > 0) {
      step()
      for (const alpha of [0, 0.5, 1]) {
        expect(edgesOf(lightsOf(draw(alpha)))).toEqual(whole)
      }
    }
    expect(run.step).toBe(before)
  })

  it.each(["swing", "dash", "plunge"] as const)(
    "goes on in the next room, when a %s goes through a door",
    (move) => {
      const run = runIn(FLOOR, { stats: { dashes: 1 } })
      const { figure, step, draw } = show(run)
      const { hero } = run
      hero.dashes = 1
      if (move === "plunge") hero.y -= 400
      hero.isGrounded = move !== "plunge"
      step({
        attack: move !== "dash",
        down: move === "plunge",
        dash: move === "dash",
      })
      const isMoving = () =>
        move === "swing"
          ? swingPhase(hero, run.stats) === "active"
          : move === "plunge"
            ? isPlunging(hero)
            : hero.move === "dash"
      while (!isMoving()) step({ down: true })
      play(run, { down: true }, 1)
      run.events.push({ type: "room", x: hero.x, y: hero.y })
      figure.step(run)
      step({ down: true })
      step({ down: true })
      expect(isMoving()).toBe(true)
      expect(isEmpty(lightsOf(draw(1)))).toBe(false)
    },
  )
})
