import { statsOf } from "@/src/sim/ringers"
import { createLore } from "@/src/sim/hidden/lore"
import { HANDS } from "@/test/tester/hands"
import { playWritten } from "@/test/session/replay/written"
import { playFrom, watchReplay } from "./again"
import { LEVELS } from "./bot"
import { farFrom, habitsOf } from "./habits"

const ringer = {
  name: "Wren",
  hero: "bellguard",
  quirk: "featherlight",
} as const
const OPTIONS = {
  random: 5,
  ringer,
  stats: statsOf(ringer, {}),
  color: 0,
  lore: createLore(),
}
const STEPS = 10 * 60
const written = () =>
  playWritten(OPTIONS, () => HANDS.mashing({ random: 3 }), STEPS).replay

const countIn = (found: ReturnType<typeof watchReplay>) => {
  if (typeof found === "number") throw new Error(`Went astray at ${found}`)
  return found
}

it("counts the habits in a run that was written down", () => {
  const { steps, presses, swings } = countIn(watchReplay(written()))
  expect(steps).toBe(STEPS)
  expect(presses).toBeGreaterThan(0)
  expect(swings).toBeGreaterThan(0)
})

it("tells where a run goes astray", () => {
  const replay = written()
  const sums = replay.sums.map((sum, i) => (i === 1 ? "other" : sum))
  expect(watchReplay({ ...replay, sums })).toBe(2 * replay.sumEvery)
})

it("sends a bot out from the same start, for as long", () => {
  const replay = written()
  const { steps, presses } = playFrom(replay, LEVELS.player, 1, 0)
  expect(steps).toBe(STEPS)
  expect(presses).toBeGreaterThan(0)
})

it("finds nobody far from itself, and others farther", () => {
  const one = habitsOf([countIn(watchReplay(written()))])
  const double = { ...one, "presses a second": 2 * one["presses a second"] }
  const more = { ...one, "presses a second": 4 * one["presses a second"] }
  expect(farFrom(one, one)).toBe(0)
  expect(farFrom(double, one)).toBeGreaterThan(0)
  expect(farFrom(more, one)).toBeGreaterThan(farFrom(double, one))
})
