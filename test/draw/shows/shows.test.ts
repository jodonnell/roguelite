import { describe, expect, it } from "vitest"
import { shows } from "@/src/draw/shows"
import { createPlay } from "@/src/draw/shows/play"
import { isDone, PARTS } from "@/src/draw/shows/scene"
import type { HeroName } from "@/src/sim/heroes"

const names = Object.keys(shows) as HeroName[]

describe.each(names)("the scenes of the %s", (name) => {
  it.each(PARTS)("show what they say: its %s", (part) => {
    const scene = shows[name][part]
    const play = createPlay(name, scene)
    let wasDone = false
    while (!play.step()) {
      wasDone ||= isDone(scene, play.run())
    }
    expect(wasDone).toBe(true)
  })
})

it("leads nowhere, as whoever draws a room looks into those next to it", () => {
  const { castle } = createPlay("miller", shows.miller.attack).run()
  expect(castle.rooms.flatMap(({ exits }) => exits)).toEqual([])
})
