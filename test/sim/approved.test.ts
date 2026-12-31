import { describe, expect, it } from "vitest"
import { heroes } from "@/src/sim/heroes"
import { play, runIn } from "./play"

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

const ROOM = `
##################
#................#
#................#
#................#
#................#
#..@.c...........#
##################
`

describe("the five heroes that were found right", () => {
  it.each(names)("%s hits as hard, far and fast as it did", (name) => {
    expect(heroes[name].stats).toMatchObject(APPROVED[name])
  })

  it.each(names)("%s has neither bees nor a door", (name) => {
    const run = runIn(ROOM, { stats: heroes[name].stats })
    play(run, { attack: true }, 40)
    play(run, { spell: true }, 40)
    expect(run.bees).toEqual([])
    expect(run.door).toBe(null)
    expect(run.stats).toEqual(heroes[name].stats)
  })
})
