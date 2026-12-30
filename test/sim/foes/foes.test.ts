import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { PROPS } from "@/src/sim/props"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import { createFoe } from "@/src/sim/stepFoes"
import { play, runIn } from "../play"

const names = Object.keys(foes) as FoeName[]

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..@...............#
####################
`

describe.each(names)("the foe %s", (name) => {
  it("gives warning before every strike", () => {
    const run = runIn(ROOM)
    const foe = createFoe(name, 0, run.hero.x + 400, run.hero.y)
    run.rooms[run.at].foes = [foe]
    let warned = 0
    let strikes = 0
    for (let i = 0; i < 2000; i += 1) {
      run.hero.safeSteps = 100
      const before = foe.mood
      play(run, {}, 1)
      if (foe.mood === "windup") warned += 1
      if (foe.mood === "strike" && before !== "strike") {
        expect(warned).toBeGreaterThan(STEPS_PER_SECOND / 3)
        strikes += 1
      }
      if (foe.mood === "rest") warned = 0
    }
    expect(strikes).toBeGreaterThan(1)
  })
})

describe("the marks in the rooms", () => {
  const known = [
    "@",
    ...names.map((name) => foes[name].mark),
    ...Object.values(PROPS).map(({ mark }) => mark),
  ]

  it("each stand for one thing", () => {
    expect(new Set(known).size).toBe(known.length)
  })

  it.each(Object.entries(rooms))("are all known in %s", (_, { picture }) => {
    for (const { mark } of readPicture(picture).marks) {
      expect(known).toContain(mark)
    }
  })
})
