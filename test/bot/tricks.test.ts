import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/ringers"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { startRun, stepRun } from "@/src/sim/run"
import { imagine, tryOut } from "./tricks"

describe.each(Object.keys(heroes) as HeroName[])("%s in thoughts", (hero) => {
  it.each(["in the hall of a lord", "before its door"])(
    "changes nothing %s",
    (where) => {
      const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
      const stats = statsOf(ringer, {})
      const run = startRun({ random: 5, ringer, stats, color: 0 })
      const { rooms, boss } = run.castle
      const [{ door, to }] = rooms[boss].exits
      if (where === "before its door")
        enterRoom(run, to, rooms[to].exits[0].door)
      else enterRoom(run, boss, door)
      for (let i = 0; i < 90; i += 1) stepRun(run, NO_INPUT)
      const before = JSON.stringify(run)
      const { foes } = run.rooms[run.at]
      const imagined = imagine(run, [{ foes, shots: run.shots }], new Set(), 7)
      for (const foe of imagined.rooms[run.at].foes) foe.health = 1
      tryOut(imagined, {
        care: 1,
        lookahead: 60,
        inputAt: (step) => ({
          ...NO_INPUT,
          right: true,
          attack: step % 2 === 0,
          spell: step % 9 < 5,
        }),
        placeWorth: () => 0,
      })
      expect(JSON.stringify(run)).toBe(before)
    },
  )
})
