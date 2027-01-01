import { type Habits, habitsOf } from "./habits"
import { playItsLord, playItsWay } from "./me"

/*
 * Holds the bot `player` near the player who was watched. One fight and a few runs are
 * little to go by, so the limits are broad: about half to twice what was counted then.
 */

const SEEDS = [0, 1, 2, 3, 4, 5].map((i) => 1000 + i * 7919)

const mean = (list: readonly number[]) =>
  list.reduce((sum, one) => sum + one, 0) / list.length

const expectAbout = (habits: Habits, wanted: Partial<Habits>) => {
  for (const [name, value] of Object.entries(wanted)) {
    const found = habits[name as keyof Habits]
    expect(found, name).toBeGreaterThan(value / 2)
    expect(found, name).toBeLessThan(value * 2)
  }
}

it("fights a lord that it doesn't know like the player", () => {
  const fights = SEEDS.map((seed) => playItsLord(seed, "player"))
  const takenOff = mean(fights.map(({ left }) => 1 - left))
  expect(takenOff).toBeGreaterThan(0.2)
  expect(takenOff).toBeLessThan(0.7)
  expectAbout(habitsOf(fights), {
    "hits a minute": 8.4,
    "far from a lord": 0.57,
    "swings at iron": 0.44,
  })
})

it("gets through the first part like the player in its best run", () => {
  const ways = SEEDS.slice(0, 3).map((seed) =>
    playItsWay("bellguard", seed, "player"),
  )
  expect(ways.some(({ isThere }) => isThere)).toBe(true)
  expectAbout(habitsOf(ways), {
    "hits a minute": 1.9,
    "health a minute": 25,
    "felled a minute": 11.2,
    "steps to answer a wind-up": 20,
  })
})

it("leaves as many warnings unanswered as the player, with a new hero", () => {
  const ways = SEEDS.map((seed) => playItsWay("magpie", seed, "player"))
  expectAbout(habitsOf(ways), {
    "hits a minute": 4.4,
    "wind-ups without an answer": 0.33,
    "hit while it swung": 0.32,
  })
})
