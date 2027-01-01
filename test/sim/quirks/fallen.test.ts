import { expect, it } from "vitest"
import type { QuirkName } from "@/src/sim/quirks"
import { quirks } from "@/src/sim/quirks"
import { CELL } from "@/src/sim/grid"
import { enterRoom } from "@/src/sim/doors"
import { hurtFoe } from "@/src/sim/hurt"
import { statsOf } from "../grown"
import { newRun, play } from "../play"

/** What lies about in the room that the hero is in, and is from a foe. */
const LEAVE: readonly QuirkName[] = [
  "hatLover",
  "birthday",
  "greenFingers",
  "onStage",
]

it.each(LEAVE)(
  "a foe that falls as one leaves the room leaves nothing out of reach: %s",
  (quirk) => {
    const ringer = { name: "Wren", hero: "bellguard", quirk } as const
    const run = newRun({ seed: 3, ringer, stats: statsOf(ringer, {}) })
    const from = run.rooms.findIndex(({ foes }) => foes.length > 0)
    enterRoom(run, from, run.castle.rooms[from].exits[0].door)
    play(run, {}, 1)
    if (run.odd.hats) run.odd.hats.worn = ["crown", "crown", "crown"]
    run.odd.applause = 1000
    run.events = []
    const [foe] = run.rooms[from].foes
    // Nowhere that is in the next room too.
    Object.assign(foe, { x: -5 * CELL, health: 1 })
    hurtFoe(run, foe, 1000, 1)
    const [exit] = run.castle.rooms[from].exits
    enterRoom(run, exit.to, exit.by)
    quirks[quirk].react?.(run)
    const { loot } = run.rooms[run.at]
    const left = [
      ...loot,
      ...(run.odd.presents ?? []),
      ...(run.odd.flowers ?? []),
    ]
    expect(left.length).toBeGreaterThan(0)
    for (const { x } of left) expect(x).toBe(run.hero.x)
  },
)
