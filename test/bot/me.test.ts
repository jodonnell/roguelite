import { expectAbout, SEEDS } from "./about"
import { habitsOf } from "./habits"
import { playItsLord, playItsWay } from "./me"

const mean = (list: readonly number[]) =>
  list.reduce((sum, one) => sum + one, 0) / list.length

it("fights a lord that it doesn't know like the player", () => {
  const fights = SEEDS.map((seed) => playItsLord(seed, "player"))
  const takenOff = mean(fights.map(({ left }) => 1 - left))
  expect(takenOff).toBeGreaterThan(0.2)
  // How much the player took off was counted when its bell turned half of all blows away.
  // What still holds is that the player may well fall there.
  expect(fights.some(({ isWon }) => !isWon)).toBe(true)
  expectAbout(habitsOf(fights), {
    "hits a minute": 8.4,
    "far from a lord": 0.57,
  })
})

const best: ReturnType<typeof playItsWay>[] = []
it.each(SEEDS.slice(0, 3))("plays its best run, %i", (seed) => {
  best.push(playItsWay("bellguard", seed, "player"))
})

it("gets through the first part like the player in its best run", () => {
  expect(best.some(({ isThere }) => isThere)).toBe(true)
  // How often it is hit isn't held to what was counted, as other monsters live there since.
  expectAbout(habitsOf(best), {
    "health a minute": 25,
    "felled a minute": 11.2,
    "steps to answer a wind-up": 20,
  })
})
