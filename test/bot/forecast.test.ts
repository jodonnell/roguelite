import { expect, it } from "vitest"
import { createCloud } from "@/src/sim/flour"
import { meet } from "../sim/champions/arena"
import { atBoss, play } from "../sim/play"
import { forecast, see } from "./forecast"

// Huffkin breathes in the flour around her, and what she blows is thrown back.
it("changes nothing in the run by thinking ahead", () => {
  const heir = { name: "Wren", hero: "miller", quirk: "storyteller" } as const
  const run = atBoss("organLoft", { heir, stats: { health: 1e6 } })
  const { knack } = run.hero
  if (knack?.of !== "miller") throw new Error("There is no flour")
  for (let i = 0; i < 60; i += 1) {
    play(run, {}, 15)
    knack.clouds = run.rooms[run.at].foes.map(({ x, y }) =>
      createCloud(1, { x, y: y - 60, vx: 0, vy: 0 }, 300),
    )
    const before = JSON.stringify(run)
    const sight = see(run)
    forecast(run, { sight, steps: 44, path: new Map(), overlooked: new Set() })
    expect(JSON.stringify(run) === before).toBe(true)
  }
})

it("doesn't move what a champion has hung up", () => {
  const { run, hero } = meet("tapewyrm")
  for (let i = 0; i < 60; i += 1) {
    hero.safeSteps = 1e6
    play(run, { right: i % 8 < 4, left: i % 8 > 3 }, 15)
    const before = JSON.stringify(run)
    const sight = see(run)
    forecast(run, { sight, steps: 44, path: new Map(), overlooked: new Set() })
    expect(JSON.stringify(run) === before).toBe(true)
  }
})
