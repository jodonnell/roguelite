import { describe, expect, it } from "vitest"
import { craftIn } from "@/src/sim/craft"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { MOST_DOWN } from "@/src/sim/weapons/ways/bolster"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const isFree = ({ hero }: Run) => hero.move === "free"
const downOf = (run: Run) => craftIn(run.hero, "bolster").down
const holding = (down: number) => {
  const run = wield("bolster", HALL)
  craftIn(run.hero, "bolster").down = down
  return run
}
/** One blow, by a bolster with so much down in it. */
const blow = (down: number) => {
  const run = holding(down)
  const foe = apart(run, 40)
  const { step } = run
  play(run, { attack: true }, 1)
  playUntil(run, ({ rooms, at }) => rooms[at].foes[0].health < 10_000)
  const thrown = Math.abs(foe.vx)
  playUntil(run, isFree)
  return { lost: lostBy(run), steps: run.step - step, thrown, run }
}

describe("the bolster with a flatiron in it", () => {
  const [full, half, empty] = [blow(MOST_DOWN), blow(MOST_DOWN / 2), blow(0)]

  it("begins full, and loses some of its down with each hit", () => {
    const run = wield("bolster", HALL)
    expect(downOf(run)).toBe(MOST_DOWN)
    expect(downOf(full.run)).toBe(MOST_DOWN - 1)
    expect(downOf(empty.run)).toBe(0)
  })

  it("hits harder and is swung faster the emptier it is", () => {
    expect(half.lost).toBeGreaterThan(full.lost)
    expect(empty.lost).toBeGreaterThan(half.lost)
    expect(half.steps).toBeLessThan(full.steps)
    expect(empty.steps).toBeLessThan(half.steps)
  })

  it("throws foes farther while it is full", () => {
    expect(full.thrown).toBeGreaterThan(empty.thrown)
  })

  it("loses none in a blow that hits nothing", () => {
    const run = holding(MOST_DOWN)
    run.rooms[run.at].foes = []
    play(run, { attack: true }, 1)
    playUntil(run, isFree)
    expect(downOf(run)).toBe(MOST_DOWN)
  })

  it("softens a hit on the hero while there is down in it, and loses more", () => {
    const hurtWith = (down: number) => {
      const run = holding(down)
      run.hero.safeSteps = 0
      const { health } = run.hero
      hurtHero(run, 20, 0)
      return { lost: health - run.hero.health, down: downOf(run) }
    }
    const [soft, hard] = [hurtWith(MOST_DOWN), hurtWith(0)]
    expect(soft.lost).toBeLessThan(hard.lost / 1.5)
    expect(hard.lost).toBe(20)
    expect(soft.down).toBeLessThan(MOST_DOWN - 1)
  })

  it("fills up again when it is left in peace, and not while it hits", () => {
    const run = holding(2)
    run.rooms[run.at].foes = []
    play(run, {}, 60)
    expect(downOf(run)).toBe(2)
    play(run, {}, 600)
    expect(downOf(run)).toBe(MOST_DOWN)
  })
})
