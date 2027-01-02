import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { NO_INPUT } from "@/src/sim/input"
import { startRun, stepRun } from "@/src/sim/run"
import { CELL } from "@/src/sim/grid"
import { castleWith, goTo, partOf, standAt } from "../sim/secrets/hide"
import { imagine, tryOut } from "./tricks"

describe.each(Object.keys(heroes) as HeroName[])("%s in thoughts", (hero) => {
  it.each(["in the hall of a lord", "before its door"])(
    "changes nothing %s",
    (where) => {
      const heir = { name: "Wren", hero, quirk: "storyteller" } as const
      const stats = statsOf(heir, {})
      const run = startRun({ random: 5, heir, stats, color: 0 })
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

it.each(["sealedDoor", "roomBehind"] as const)(
  "only thinks of a walled-up door, %s, as open",
  (kind) => {
    const { run, laid } = castleWith(kind)
    goTo(run, laid.room)
    const wall = partOf(run, laid)
    standAt(run, wall.x - wall.vx * CELL, wall.y)
    run.stats.dashes = 1
    run.hero.dashes = 1
    const on = wall.vx > 0 ? "right" : "left"
    const before = JSON.stringify(run)
    const { foes } = run.rooms[run.at]
    const imagined = imagine(run, [{ foes, shots: [] }], new Set(), 7)
    const dash = { ...NO_INPUT, dash: true, [on]: true }
    tryOut(imagined, {
      care: 1,
      lookahead: 14,
      inputAt: () => dash,
      placeWorth: () => 0,
    })
    expect(JSON.stringify(run)).toBe(before)
    // It was worth a thought: the same dash does open it.
    for (let i = 0; i < 14; i += 1) stepRun(run, dash)
    expect(laid.isSolved).toBe(true)
  },
)
