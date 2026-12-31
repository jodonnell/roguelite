import type { Container } from "pixi.js"
import { createFigure, type HeroGlass } from "@/src/draw/heroes/figure"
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

/** His streaks are behind him, and the splinters and stars before him. */
const lightsOf = ({ view }: HeroFigure) => view.children[1]
const splintersOf = ({ view }: HeroFigure) => view.children[3]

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

describe("a plunge that lands", () => {
  /** Down from a little way up, and on for a few steps after he has landed. */
  const plunge = (slamReach: number, after: number) => {
    const run = runIn(FLOOR, { stats: { slamReach } })
    const { step, draw } = show(run)
    run.hero.y -= 300
    run.hero.isGrounded = false
    step({ attack: true, down: true })
    while (!run.hero.isGrounded) step({ down: true })
    for (let i = 0; i < after; i += 1) step()
    const [left, right] = edgesOf(splintersOf(draw(0)))
    return { left: run.hero.x - left, right: right - run.hero.x }
  }

  it.each([0, 150])(
    "shows no star before him where nothing was hit, if he slams %i wide",
    (slamReach) => {
      const { left, right } = plunge(slamReach, 0)
      expect(right).toBeLessThan(bellguard.weaponLength / 2)
      expect(left).toBeLessThan(bellguard.weaponLength / 2)
    },
  )

  it("throws splinters to both sides, if it hits those near him", () => {
    const { left, right } = plunge(150, 6)
    const plain = plunge(0, 6)
    expect(left).toBeGreaterThan(plain.left)
    expect(right).toBeGreaterThan(plain.right)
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
