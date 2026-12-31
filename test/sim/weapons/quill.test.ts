import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { MOST_INK } from "@/src/sim/weapons/ways/quill"
import { play, playUntil } from "@/test/sim/play"
import { apart, EMPTY, HALL, lostBy, wield } from "./wield"

const lineOf = (run: Run) => craftIn(run.hero, "quill").line
const lengthOf = (line: readonly { x: number; y: number }[]) =>
  line
    .slice(1)
    .reduce(
      (sum, { x, y }, i) => sum + Math.hypot(x - line[i].x, y - line[i].y),
      0,
    )
const isFree = ({ hero }: Run) => hero.move === "free"
const write = (run: Run, keys: object, steps: number) => {
  play(run, { attack: true }, 1)
  playUntil(run, isFree, { attack: true })
  play(run, { attack: true, ...keys }, steps)
}

describe("the unfinished quill", () => {
  it("is a short thrust if the key is only tapped", () => {
    const run = wield("quill", HALL)
    apart(run, 40)
    play(run, { attack: true }, 1)
    playUntil(run, isFree)
    play(run, {}, 10)
    expect(lostBy(run)).toBeGreaterThan(0)
    expect(lineOf(run)).toEqual([])
  })

  it("writes a line where the hero goes while the key is held", () => {
    const run = wield("quill", EMPTY)
    const { x } = run.hero
    write(run, { right: true }, 60)
    const line = lineOf(run)
    expect(line[0].x).toBeLessThan(x + 120)
    expect(line.at(-1)?.x).toBeGreaterThan(x + 200)
  })

  it("hits all that is on the line, and only when the key is let go", () => {
    const run = wield("quill", HALL)
    const foe = apart(run, 5000)
    write(run, { right: true }, 70)
    const { x } = lineOf(run)[Math.floor(lineOf(run).length / 2)]
    foe.x = x
    play(run, { attack: true }, 5)
    expect(lostBy(run)).toBe(0)
    play(run, {}, 20)
    expect(lostBy(run)).toBeGreaterThan(0)
    expect(lineOf(run)).toEqual([])
  })

  it("hits whoever is under the arch that a jump has written", () => {
    const over = (isAhead: boolean) => {
      const run = wield("quill", HALL)
      const foe = apart(run, 5000)
      foe.health = 10_000
      write(run, {}, 2)
      const { x } = run.hero
      play(run, { attack: true, right: true, jump: true }, 20)
      playUntil(run, ({ hero }) => hero.isGrounded, {
        attack: true,
        right: true,
      })
      const middle = (x + run.hero.x) / 2
      foe.x = isAhead ? run.hero.x + 300 : middle
      play(run, {}, 20)
      return lostBy(run)
    }
    expect(over(false)).toBeGreaterThan(0)
    expect(over(true)).toBe(0)
  })

  it("hits harder the longer the line is", () => {
    const lostBySteps = (steps: number) => {
      const run = wield("quill", HALL)
      const foe = apart(run, 5000)
      write(run, { right: true }, steps)
      foe.x = lineOf(run)[1].x
      play(run, {}, 20)
      return lostBy(run)
    }
    expect(lostBySteps(80)).toBeGreaterThan(1.5 * lostBySteps(20))
  })

  it("has only so much ink: the line dries where it began", () => {
    const run = wield("quill", EMPTY)
    write(run, { right: true }, 60)
    const [{ x }] = lineOf(run)
    play(run, { attack: true, left: true }, 80)
    play(run, { attack: true, right: true }, 160)
    expect(lengthOf(lineOf(run))).toBeLessThan(MOST_INK * 1.1)
    expect(lineOf(run)[0].x).not.toBe(x)
  })

  it("is smudged by a hit on the hero, and does nothing then", () => {
    const run = wield("quill", HALL)
    const foe = apart(run, 5000)
    write(run, { right: true }, 60)
    foe.x = lineOf(run)[2].x
    run.hero.safeSteps = 0
    hurtHero(run, 5, 0)
    play(run, {}, 30)
    expect(lineOf(run)).toEqual([])
    expect(lostBy(run)).toBe(0)
  })
})
