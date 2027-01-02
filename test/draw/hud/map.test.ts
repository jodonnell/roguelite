import { describe, expect, it } from "vitest"
import { roomsOnMap, signOf } from "@/src/draw/hud/mapRooms"
import { waysHomeOf } from "@/src/sim/homeward"
import type { Run } from "@/src/sim/state"
import { newRun } from "../../sim/play"

const SEEDS = [1, 2, 3, 4, 5, 6]
const runs = (): Run[] => SEEDS.map((seed) => newRun({ seed, gone: 9 }))

describe("the rooms on the map", () => {
  it("have the boss and the ways home among them from the start", () => {
    for (const run of runs()) {
      const shown = roomsOnMap(run)
      expect(shown).toContain(run.castle.boss)
      expect(signOf(run, run.castle.boss)).toBe("boss")
      for (const { room } of waysHomeOf(run)) {
        expect(shown).toContain(room)
        expect(signOf(run, room)).toBe("home")
      }
    }
    expect(runs().some((run) => waysHomeOf(run).length > 0)).toBe(true)
  })

  it("have what is behind each door of a room that was seen", () => {
    for (const run of runs()) {
      const shown = roomsOnMap(run)
      for (const { to } of run.castle.rooms[run.at].exits) {
        expect(shown).toContain(to)
      }
      expect(shown.length).toBeLessThan(run.rooms.length)
    }
  })

  it("lose the sign of a boss that has fallen", () => {
    const [run] = runs()
    run.rooms[run.castle.boss].color = 1
    expect(signOf(run, run.castle.boss)).toBe(null)
  })

  it("warn of waves only where doors will lock", () => {
    const warned = runs().flatMap((run) =>
      run.rooms.flatMap(({ siege }, room) =>
        siege && signOf(run, room) === "waves" ? [{ run, room, siege }] : [],
      ),
    )
    expect(warned.length).toBeGreaterThan(0)
    for (const { run, room, siege } of warned) {
      expect(siege.gates.length).toBeGreaterThan(0)
      // A second wave comes without gates, and nobody is locked in with it.
      run.rooms[room].siege = { ...siege, gates: [] }
      expect(signOf(run, room)).toBe(null)
    }
  })

  it("no longer warn of waves that were beaten", () => {
    for (const run of runs()) {
      for (const [room, { siege }] of run.rooms.entries()) {
        if (signOf(run, room) !== "waves" || !siege) continue
        siege.state = "won"
        expect(signOf(run, room)).toBe(null)
      }
    }
  })
})
