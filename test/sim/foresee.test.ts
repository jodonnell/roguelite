import { expect, it } from "vitest"
import { setMood } from "@/src/sim/foes/foe"
import { foresee } from "@/src/sim/foresee"
import type { Run } from "@/src/sim/state"
import { harmsOf } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "@/test/sim/play"

const hall = (floor: string) =>
  runIn(`
########################
#......................#
#......................#
#......................#
#......................#
#......................#
#......................#
${floor}
########################
`)
const foeOf = (run: Run) => run.rooms[run.at].foes[0]

it("foresees where a foe goes that is about to strike", () => {
  const run = hall("#.....@......c.........#")
  const foe = foeOf(run)
  playUntil(run, () => foe.mood === "windup")
  const path = foresee(run, foe)
  playUntil(run, () => foe.mood === "strike")
  play(run, {}, 5)
  const near = path.some(({ x, y }) => Math.hypot(x - foe.x, y - foe.y) < 1)
  expect(near).toBe(true)
})

it("foresees where a foe's shots fly", () => {
  const run = hall("#.....@......s.........#")
  const foe = foeOf(run)
  playUntil(run, () => foe.mood === "windup")
  const path = foresee(run, foe)
  playUntil(run, () => run.shots.length > 0)
  play(run, {}, 3)
  const [shot] = run.shots
  const near = path.some(({ x, y }) => Math.hypot(x - shot.x, y - shot.y) < 30)
  expect(near).toBe(true)
})

it("changes nothing", () => {
  const run = hall("#.....@......c.........#")
  playUntil(run, () => foeOf(run).mood === "windup")
  const before = JSON.stringify(run)
  foresee(run, foeOf(run))
  expect(JSON.stringify(run)).toBe(before)
})

it("foresees nothing of a foe that only waits", () => {
  const run = hall("#.....@......c.........#")
  expect(foresee(run, foeOf(run))).toEqual([])
})

it("foresees where the claws of the boss strike", () => {
  const run = hall("#.....@......X.........#")
  const boss = foeOf(run)
  // It has come down already.
  boss.y = run.hero.y
  boss.safeSteps = 0
  boss.attack = "scuttle"
  setMood(boss, "windup")
  const path = foresee(run, boss)
  playUntil(run, () => boss.mood === "strike")
  play(run, {}, 5)
  const [, claw] = harmsOf(boss)
  const x = (claw.left + claw.right) / 2
  const near = path.some((omen) => omen.of < 0 && Math.abs(omen.x - x) < 1)
  expect(near).toBe(true)
})
