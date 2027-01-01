import { describe, expect, it } from "vitest"
import type { Bee, BeekeeperKnack } from "@/src/sim/heroes/knacks/bees/bee"
import type { Run } from "@/src/sim/state"
import type { SmokerCraft } from "@/src/sim/weapons/ways/smoker"
import { play, playUntil } from "@/test/sim/play"
import { HALL, wield } from "./wield"

const beesOf = (run: Run) => (run.hero.knack as BeekeeperKnack).bees
const isIn = ({ task }: Bee) => task === "sting"
const cloudOf = ({ hero }: Run) => (hero.craft as SmokerCraft).cloud
const foesOf = (run: Run) => run.rooms[run.at].foes

/** So many stand ahead of her, side by side. */
const facing = (count: number, ahead = 200) => {
  const row = `#....@${"c".repeat(count).padEnd(23, ".")}#`
  const run = wield(
    "smoker",
    HALL.replace("#....@c......................#", row),
  )
  foesOf(run).forEach((foe, i) => {
    foe.x = run.hero.x + ahead + i * 70
    foe.health = 1000
  })
  play(run, {}, 1)
  return run
}
/** Puffs, and waits until the bees are at it. */
const puff = (run: Run) => {
  play(run, { attack: true }, 1)
  return playUntil(run, () => beesOf(run).some(isIn))
}

describe("the smoker", () => {
  it("puffs a cloud, in which the bees sting everybody", () => {
    const run = facing(2)
    puff(run)
    play(run, {}, 60)
    for (const { health } of foesOf(run)) expect(health).toBeLessThan(1000)
  })

  it("has one more bee in the cloud with each puff", () => {
    const run = facing(1)
    for (const count of [1, 2, 3]) {
      puff(run)
      play(run, {}, 30)
      expect(beesOf(run).filter(isIn)).toHaveLength(count)
    }
  })

  it("puffs up, down or behind her, as the arrows say", () => {
    const up = facing(0)
    play(up, { attack: true, up: true }, 20)
    expect(cloudOf(up)?.y).toBeLessThan(up.hero.y - up.hero.height)
    expect(cloudOf(up)?.x).toBeCloseTo(up.hero.x)
    const ahead = facing(0)
    play(ahead, { attack: true }, 20)
    expect(cloudOf(ahead)?.x).toBeGreaterThan(ahead.hero.x + 60)
  })

  it("hangs where it meets somebody, and doesn't hurt who has left it", () => {
    const run = facing(1, 110)
    puff(run)
    play(run, {}, 30)
    const [foe] = foesOf(run)
    expect(Math.abs((cloudOf(run)?.x ?? 0) - foe.x)).toBeLessThan(90)
    foe.x += 600
    const { health } = foe
    play(run, {}, 60)
    expect(foe.health).toBe(health)
  })

  it("is gone after a while, and then the bees come home", () => {
    const run = facing(1)
    puff(run)
    playUntil(run, () => cloudOf(run) === null)
    play(run, {}, 2)
    expect(beesOf(run).every(({ task }) => task === "home")).toBe(true)
  })

  it("lets them carry off a foe that is in it", () => {
    const run = facing(1, 150)
    puff(run)
    play(run, { spell: true }, 12)
    expect((run.hero.knack as BeekeeperKnack).lift?.foe).toBe(foesOf(run)[0].id)
  })
})
