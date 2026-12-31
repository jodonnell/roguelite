import type { Container } from "pixi.js"
import { createFigure, type HeroGlass } from "@/src/draw/heroes/figure"
import { bellguard } from "@/src/draw/heroes/bellguard"
import type { HeroFigure } from "@/src/draw/look"
import { swingPhase } from "@/src/sim/hero"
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

const show = (run: Run, glass = bellguard) => {
  const figure = createFigure(glass)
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

  it("goes on in the next room, when a swing goes through a door", () => {
    const run = runIn(FLOOR)
    const { figure, step, draw } = show(run)
    const { hero } = run
    const isCutting = () => swingPhase(hero, run.stats) === "active"
    step({ attack: true })
    while (!isCutting()) step()
    play(run, {}, 1)
    run.events.push({ type: "room", x: hero.x, y: hero.y })
    figure.step(run)
    step()
    step()
    expect(isCutting()).toBe(true)
    expect(isEmpty(lightsOf(draw(1)))).toBe(false)
  })
})

describe("a hero with a body of its own", () => {
  const { body, weapon, weaponLength, bladeLight, ownColors } = bellguard
  const plain = { body, weapon, weaponLength, bladeLight, ownColors }

  /** How large the light is that a swing leaves. */
  const swing = (glass: HeroGlass) => {
    const run = runIn(FLOOR)
    const { step, draw } = show(run, glass)
    step({ attack: true })
    while (swingPhase(run.hero, run.stats) !== "recovery") step()
    const [left, right] = edgesOf(lightsOf(draw(1)))
    return right - left
  }

  it("needs no more than a body and a weapon", () => {
    expect(swing(plain)).toBeGreaterThan(weaponLength)
  })

  it("may be larger", () => {
    const large = { ...plain, anatomy: { scale: 1.4 } }
    expect(swing(large)).toBeGreaterThan(swing(plain) * 1.5)
  })
})
