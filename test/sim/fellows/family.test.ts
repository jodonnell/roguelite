import { describe, expect, it } from "vitest"
import {
  HOPES,
  livingIn,
  waitingIn,
  withLiving,
} from "@/src/sim/fellows/family"
import { placeFellows } from "@/src/sim/fellows"
import { type Ancestor, createLegacy, endRun } from "@/src/sim/legacy"
import { newRun } from "../play"

const went = (name: string, more: Partial<Ancestor> = {}): Ancestor => ({
  name,
  hero: "magpie",
  quirk: "storyteller",
  gold: 0,
  rooms: 3,
  hasWon: false,
  felledBy: null,
  ...more,
})
const names = (all: readonly { ringer: { name: string } }[]) =>
  all.map(({ ringer }) => ringer.name)

describe("who of a family is where", () => {
  it("has those who fell wait, for so many castles", () => {
    const family = [went("Ada"), went("Bo")]
    expect(names(waitingIn(family))).toEqual(["Bo", "Ada"])
    const others = Array.from({ length: HOPES }, (_, i) =>
      went(`Cy ${i}`, { cameHome: true }),
    )
    expect(waitingIn([...family, ...others])).toEqual([])
  })

  it("has those at home who came home, until they fall", () => {
    const home = went("Ada", { cameHome: true })
    expect(names(livingIn([home, went("Bo")]))).toEqual(["Ada"])
    expect(names(livingIn([home, went("Ada")]))).toEqual([])
  })

  it("has who was carried home live, and be offered again", () => {
    const family = [
      went("Ada"),
      went("Bo", { cameHome: true, carried: ["Ada"] }),
    ]
    expect(waitingIn(family)).toEqual([])
    expect(names(livingIn(family)).toSorted()).toEqual(["Ada", "Bo"])
    const ringers = withLiving(
      [went("X"), went("Y", { hero: "miller" })],
      { family },
      "piggyback",
    )
    expect(ringers.map(({ name }) => name)).toEqual(["Ada", "Y"])
  })

  it("writes down who was on the back of the hero as it got home", () => {
    for (const ending of ["home", "fallen"] as const) {
      const legacy = createLegacy(1)
      const run = newRun({ seed: 3 })
      placeFellows(run, {
        name: "piggyback",
        waiting: [{ ringer: went("Ada"), hopes: 1 }],
        ready: [],
      })
      if (run.fellows) run.fellows.riders = [0]
      run.ending = ending
      endRun(legacy, run)
      expect(legacy.family.at(-1)?.carried).toEqual(
        ending === "home" ? ["Ada"] : undefined,
      )
    }
  })

  it("has who was taken home by the rope live, though the other fell", () => {
    const legacy = createLegacy(1)
    const run = newRun({ seed: 3 })
    placeFellows(run, { name: "relief", waiting: [], ready: [] })
    run.fellows?.relieved.push(went("Ada"))
    run.ending = "fallen"
    endRun(legacy, run)
    expect(names(livingIn(legacy.family))).toEqual(["Ada"])
    expect(legacy.family.at(-1)?.name).toBe(run.ringer.name)
  })
})
