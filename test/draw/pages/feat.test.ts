import { describe, expect, it } from "vitest"
import { featOf } from "@/src/draw/pages/feat"
import { createGuild, endRun } from "@/src/sim/guild"
import type { Run } from "@/src/sim/state"
import { createOldGuild } from "../../sim/guild"
import { atBoss, newRun } from "../../sim/play"

/** What is said once the run has gone into the guild. */
const saidOf = (run: Run, before: { rooms: number }[] = []) => {
  const guild = createGuild(1)
  const [one] = createOldGuild().ringers
  guild.ringers = before.map(({ rooms }) => ({ ...one, rooms }))
  run.ending ??= "fallen"
  endRun(guild, run)
  return featOf(run, guild.ringers)
}

describe("what was special about a run", () => {
  const facing = (part: number) => {
    const run = atBoss("bellChamber")
    for (const foe of run.rooms[run.at].foes) foe.health *= part
    return run
  }

  it("is that it was close, if little was left of the lord", () => {
    expect(saidOf(facing(0.12))).toContain("12%")
    expect(saidOf(facing(0.9))).toBe(null)
  })

  it("is that nobody has come as far, once some have tried", () => {
    const run = newRun()
    for (const room of run.rooms.slice(0, 5)) room.isVisited = true
    const some = (rooms: number) => [{ rooms }, { rooms: 1 }, { rooms: 2 }]
    expect(saidOf(run, some(3))).toContain("more than anybody")
    expect(saidOf(run, some(9))).toBe(null)
    expect(saidOf(run, [{ rooms: 1 }])).toBe(null)
  })

  it("is nothing but the win, if it was won", () => {
    const run = facing(0.1)
    run.ending = "won"
    expect(saidOf(run)).toBe(null)
  })
})
