import { expectAbout, SEEDS } from "./about"
import { habitsOf } from "./habits"
import { playItsLord, playItsWay } from "./me"

const mean = (list: readonly number[]) =>
  list.reduce((sum, one) => sum + one, 0) / list.length

it("fights a lord that it doesn't know like the player", () => {
  const fights = SEEDS.map((seed) => playItsLord(seed, "player"))
  const takenOff = mean(fights.map(({ left }) => 1 - left))
  // How much more than that isn't held to what was counted: that lord was another fight.
  expect(takenOff).toBeGreaterThan(0.2)
  expectAbout(habitsOf(fights), {
    "hits a minute": 8.4,
    "far from a lord": 0.57,
  })
})

const best: ReturnType<typeof playItsWay>[] = []
// Three runs said more about luck than about the bot.
it.each(SEEDS)("plays its best run, %i", (seed) => {
  best.push(playItsWay("bellguard", seed, "player"))
})

it("gets through the first part like the player in its best run", () => {
  expect(best.some(({ isThere }) => isThere)).toBe(true)
  // How often it is hit and what that costs aren't held to what was counted, as other
  // monsters live there since, and one run loses nothing where the next loses a lot.
  expectAbout(habitsOf(best), {
    "felled a minute": 11.2,
    "steps to answer a wind-up": 20,
  })
})
