import { expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import { cast, deedsOf, EMPTY, foeOf, holding, lostBy, thingsOf } from "./cast"

/** With a cabbage that is grown, and the hero some way from it. */
const planted = (picture?: string) => {
  const run = holding("springCabbage", picture)
  cast(run)
  playUntil(run, () => thingsOf(run, "grown").length > 0)
  const [cabbage] = thingsOf(run, "grown")
  run.hero.x -= 4 * CELL
  return { run, cabbage }
}

it("stays where it was planted, and flings the first foe that comes high up", () => {
  const { run, cabbage } = planted()
  const foe = foeOf(run)
  const floor = foe.y
  foe.x = cabbage.x + foe.width / 2
  Object.assign(foe, { mood: "rest", moodSteps: -1000 })
  let highest = floor
  const events = play(run, {}, 90, () => {
    highest = Math.min(highest, foe.y)
    Object.assign(foe, { mood: "rest", moodSteps: -1000 })
    return false
  })
  expect(deedsOf(events)).toContain("struck")
  expect(lostBy(run)).toBeGreaterThan(0)
  expect(floor - highest).toBeGreaterThan(2 * CELL)
  expect(thingsOf(run, "grown")).toEqual([])
})

it("keeps the foe from doing anything until it is down again", () => {
  const { run, cabbage } = planted()
  const foe = foeOf(run)
  foe.x = cabbage.x
  playUntil(run, () => foe.vy < 0)
  playUntil(run, () => {
    if (!foe.isGrounded) expect(foe.stunSteps).toBeGreaterThan(0)
    return foe.isGrounded
  })
})

it("is planted a step ahead, where the hero doesn't hide it", () => {
  for (const facing of [1, -1] as const) {
    const run = holding("springCabbage")
    run.hero.facing = facing
    cast(run)
    const [{ x }] = thingsOf(run, "sprout")
    expect((x - run.hero.x) * facing).toBeGreaterThan(run.hero.width / 2)
  }
})

it("is planted at the feet where a wall is ahead", () => {
  const run = holding("springCabbage")
  run.hero.x = CELL + run.hero.width / 2
  run.hero.facing = -1
  cast(run)
  const [{ x }] = thingsOf(run, "sprout")
  expect(x).toBeCloseTo(run.hero.x, -1)
})

it("has to grow first", () => {
  const run = holding("springCabbage")
  cast(run)
  foeOf(run).x = thingsOf(run, "sprout")[0].x
  run.hero.x -= 4 * CELL
  play(run, {}, 3)
  expect(lostBy(run)).toBe(0)
  playUntil(run, () => lostBy(run) > 0)
})

it("throws a hero that plunges onto it higher than a foe does, and stays", () => {
  const { run, cabbage } = planted(EMPTY)
  Object.assign(run.hero, { x: cabbage.x, y: cabbage.y - 5 * CELL })
  run.hero.isGrounded = false
  play(run, { down: true, attack: true }, 1)
  playUntil(run, ({ hero }) => hero.vy < -run.stats.bounce)
  expect(thingsOf(run, "grown")).toHaveLength(1)
})

it("hurts the boss without lifting it", () => {
  const { run, cabbage } = planted(EMPTY)
  const boss = createFoe("tollcrab", 9, cabbage.x, cabbage.y)
  // It has long landed.
  Object.assign(boss, { y: cabbage.y, safeSteps: 0, mood: "rest" })
  boss.moodSteps = -100_000
  const { health, y } = boss
  run.rooms[run.at].foes = [boss]
  playUntil(run, () => boss.health < health)
  play(run, {}, 12)
  expect(Math.abs(boss.y - y)).toBeLessThan(CELL)
})

it("is the only one of its kind: planting another pulls the first up", () => {
  const { run } = planted(EMPTY)
  if (run.spell) run.spell.effort = 1000
  cast(run)
  expect(run.conjured).toHaveLength(1)
  expect(run.conjured[0].look).toBe("sprout")
})

it("grows back after a fling, but not for ever", () => {
  const { run, cabbage } = planted()
  const foe = foeOf(run)
  let flings = 0
  playUntil(run, () => {
    foe.x = cabbage.x
    const before = lostBy(run)
    flings += play(run, {}, 1).filter(
      (event) => event.type === "spell" && event.deed === "struck",
    ).length
    expect(lostBy(run)).toBeGreaterThanOrEqual(before)
    return run.conjured.length === 0
  })
  expect(flings).toBeGreaterThan(1)
})

it("lets a foe that it has flung come down and go before it is grown again", () => {
  const { run, cabbage } = planted()
  const foe = foeOf(run)
  foe.x = cabbage.x
  playUntil(run, () => foe.vy < 0)
  playUntil(run, () => {
    expect(thingsOf(run, "grown")).toEqual([])
    return foe.isGrounded && foe.stunSteps === 0
  })
})

it("is gone when it falls out of the room", () => {
  // Nothing is under the right half.
  const pit = EMPTY.replace(/#{32}\n$/, `${"#".repeat(12)}${".".repeat(20)}\n`)
  const run = holding("springCabbage", pit)
  run.hero.x = 11.5 * CELL
  cast(run)
  thingsOf(run, "sprout")[0].x = 16 * CELL
  playUntil(run, () => run.conjured.length === 0)
})
