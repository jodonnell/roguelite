import { describe, expect, it } from "vitest"
import { heroes } from "@/src/sim/heroes"

/**
 * How these five fight was played and found right, so these are the numbers
 * themselves. Whoever adds something for another hero is not to change them.
 */
const APPROVED = {
  bellguard: { damage: 10, reach: 165, windup: 5, active: 5, recovery: 9 },
  foxglove: { damage: 7, reach: 150, windup: 5, active: 4, recovery: 10 },
  grandmother: { damage: 9, reach: 240, windup: 5, active: 3, recovery: 9 },
  magpie: { damage: 5, reach: 128, windup: 2, active: 6, recovery: 5 },
  miller: { damage: 20, reach: 178, windup: 13, active: 6, recovery: 14 },
}
const names = Object.keys(APPROVED) as (keyof typeof APPROVED)[]

describe("the five heroes that were found right", () => {
  it.each(names)("%s hits as hard, far and fast as it did", (name) => {
    expect(heroes[name].stats).toMatchObject(APPROVED[name])
  })
})
