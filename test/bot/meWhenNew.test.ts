import { expectAbout, SEEDS } from "./about"
import { habitsOf } from "./habits"
import { playItsWay } from "./me"

const ways: ReturnType<typeof playItsWay>[] = []
// One at a time, as each takes a while.
it.each(SEEDS)("plays with a hero that is new to it, %i", (seed) => {
  ways.push(playItsWay("magpie", seed, "player"))
})

it("leaves as many warnings unanswered as the player, with a new hero", () => {
  // How often it is hit isn't held to what was counted, as other monsters live there since.
  // Nor is how often it swung then: her dash takes the blows away now that she was hit by.
  expectAbout(habitsOf(ways), { "wind-ups without an answer": 0.33 })
})
