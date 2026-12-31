import { describe, expect, it } from "vitest"
import { type FindName, findNames } from "@/src/sim/finds"
import { tell } from "@/src/sim/finds/harm"
import { giveFind } from "@/src/sim/finds/bag"
import { createFoe } from "@/src/sim/stepFoes"
import { findVoices } from "@/src/sound/finds"
import { playCue } from "@/src/sound/play"
import { newRun, play } from "../sim/play"
import { earOn, only } from "./earOn"
import { listenIn } from "./listenIn"

/** A run with a find in its bag, and a foe that bears a lot next to the hero. */
const withFind = (name: FindName) => {
  const run = newRun()
  giveFind(run, name)
  const { hero } = run
  const foe = createFoe("sloshpot", 900, hero.x + 150, hero.y)
  foe.health = 1e6
  run.rooms[run.at].foes = [foe]
  play(run, {}, 1)
  return { run, foe, ...earOn(run) }
}

describe("what is found", () => {
  it.each(findNames)("has a voice for the %s", (find) => {
    const { run, hear } = withFind(find)
    const voice = findVoices[find] ?? {}
    expect(Object.keys(voice)).not.toEqual([])
    const { ends, synth } = listenIn()
    playCue(synth, { type: "gained", side: 0, find, x: 0, y: 0 })
    tell(run, find, run.hero)
    for (const cue of hear(1)) playCue(synth, cue)
    for (const does of ["acts", "comes", "opens"] as const) {
      playCue(synth, { type: "find", side: 0, find, does, count: 1 })
    }
    expect(ends).not.toEqual([])
  })

  it("is heard when it puts something into the room", () => {
    const { hear, cues } = withFind("cometOnALeash")
    const comes = () =>
      only(cues, "find").filter(({ does }) => does === "comes").length
    hear(200)
    // It has been there since the step before.
    expect(comes()).toBe(0)
    const { hear: hearDash, cues: ofDash } = withFind("quarrelsomeKettle")
    hearDash(5, undefined, { dash: true })
    expect(only(ofDash, "find")).toMatchObject([{ does: "comes" }])
  })

  it("breathes fire when the blow comes, and not when it is begun", () => {
    const { run, hear, cues } = withFind("dragonsLeftovers")
    run.finds.tallies.dragonsLeftovers = 1
    hear(200, () => only(cues, "find").some(({ does }) => does === "opens"), {
      attack: true,
    })
    expect(only(cues, "find").map(({ does }) => does)).toEqual([
      "comes",
      "opens",
    ])
    expect(run.hero.moveSteps).toBeGreaterThanOrEqual(run.stats.windup)
  })

  it("ticks for each bit of a wound that comes late", () => {
    const { run, hear, cues } = withFind("lateClock")
    run.rooms[run.at].foes = []
    run.finds.tallies.lateClock = 5
    hear(600)
    const ticks = only(cues, "findCounts").filter(({ isMore }) => !isMore)
    expect(ticks.map(({ count }) => count)).toEqual([4, 3, 2, 1, 0])
  })

  it("counts the hits up to the third", () => {
    const { run, hear, cues } = withFind("threeLeggedMetronome")
    const hasActed = () => only(cues, "find").length > 0
    for (let i = 0; i < 20 && !hasActed(); i += 1) {
      hear(40, hasActed, { attack: true })
      hear(1)
    }
    expect(run.ending).toBe(null)
    const counts = only(cues, "findCounts").map(({ count }) => count)
    expect(counts.slice(0, 2)).toEqual([1, 2])
    expect(hasActed()).toBe(true)
  })
})
