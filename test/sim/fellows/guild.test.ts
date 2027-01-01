import { describe, expect, it } from "vitest"
import { HOPES, livingIn, waitingIn, withLiving } from "@/src/sim/fellows/guild"
import { placeFellows } from "@/src/sim/fellows"
import { type Gone, createGuild, endRun } from "@/src/sim/guild"
import { newRun } from "../play"

const went = (name: string, more: Partial<Gone> = {}): Gone => ({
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

describe("who of a guild is where", () => {
  it("has those who fell wait, for so many castles", () => {
    const before = [went("Ada"), went("Bo")]
    expect(names(waitingIn(before))).toEqual(["Bo", "Ada"])
    const others = Array.from({ length: HOPES }, (_, i) =>
      went(`Cy ${i}`, { cameHome: true }),
    )
    expect(waitingIn([...before, ...others])).toEqual([])
  })

  it("has those at home who came home, until they fall", () => {
    const home = went("Ada", { cameHome: true })
    expect(names(livingIn([home, went("Bo")]))).toEqual(["Ada"])
    expect(names(livingIn([home, went("Ada")]))).toEqual([])
  })

  it("has who was carried home live, and be offered again", () => {
    const before = [
      went("Ada"),
      went("Bo", { cameHome: true, carried: ["Ada"] }),
    ]
    expect(waitingIn(before)).toEqual([])
    expect(names(livingIn(before)).toSorted()).toEqual(["Ada", "Bo"])
    const ringers = withLiving(
      [went("X"), went("Y", { hero: "miller" })],
      { ringers: before },
      "piggyback",
    )
    expect(ringers.map(({ name }) => name)).toEqual(["Ada", "Y"])
  })

  it("writes down who was on the back of the hero as it got home", () => {
    for (const ending of ["home", "fallen"] as const) {
      const guild = createGuild(1)
      const run = newRun({ seed: 3 })
      placeFellows(run, {
        name: "piggyback",
        waiting: [{ ringer: went("Ada"), hopes: 1 }],
        ready: [],
      })
      if (run.fellows) run.fellows.riders = [0]
      run.ending = ending
      endRun(guild, run)
      expect(guild.ringers.at(-1)?.carried).toEqual(
        ending === "home" ? ["Ada"] : undefined,
      )
    }
  })

  it("has who was taken home by the rope live, though the other fell", () => {
    const guild = createGuild(1)
    const run = newRun({ seed: 3 })
    placeFellows(run, { name: "relief", waiting: [], ready: [] })
    run.fellows?.relieved.push(went("Ada"))
    run.ending = "fallen"
    endRun(guild, run)
    expect(names(livingIn(guild.ringers))).toEqual(["Ada"])
    expect(guild.ringers.at(-1)?.name).toBe(run.ringer.name)
  })
})
