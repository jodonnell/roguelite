import { expect, it } from "vitest"
import { isClear } from "@/src/sim/body"
import { play } from "../play"
import { ledgeOf, roomWith, setOn } from "./roomWith"

it("a slanting ceiling stops whoever walks into it on a ledge", () => {
  const run = roomWith("chandelier", {
    1: String.raw`....\##########`,
    2: String.raw`.....\#########`,
    3: String.raw`...1..\########`,
  })
  const { hero, rooms, at } = run
  setOn(run)
  const from = hero.x
  play(run, { right: true }, 40, () => hero.x > from && hero.vx === 0)
  expect(hero.x).toBeGreaterThan(from)
  expect(hero.y).toBe(ledgeOf(run).y)
  expect(isClear(hero, rooms[at].grid)).toBe(true)
})
