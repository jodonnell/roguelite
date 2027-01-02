import { expect, it } from "vitest"
import { createCloud } from "@/src/sim/flour"
import { meet } from "../sim/champions/arena"
import { castleWith, luckWith, luckyOf, meetIt } from "../sim/lucky/chases"
import { atBoss, play, playUntil } from "../sim/play"
import { forecast, see } from "./forecast"
import { mindOf, thinkOn } from "./mind"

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

it("doesn't beat the true lucky one by throwing it in its thoughts", () => {
  const heir = { name: "Wren", hero: "angler", quirk: "storyteller" } as const
  const run = castleWith(luckWith("candleback"), { heir })
  meetIt(run)
  const { foe, gold } = luckyOf(run)
  const { knack, x, y } = run.hero
  if (knack?.of !== "angler") throw new Error("There is no boat")
  Object.assign(foe, { x: x + 60, y })
  knack.boat = [{ look: "foe", foe: foe.id, steps: 0 }]
  Object.assign(run.hero, { isGrounded: true, safeSteps: 1e6 })
  play(run, { attack: true }, 1)
  playUntil(run, () => knack.tosses.length > 0)
  expect(knack.tosses).toHaveLength(1)
  // It comes down in the next step.
  Object.assign(foe, { isGrounded: true, luck: "fights", safeSteps: 0 })
  foe.health = 1
  knack.tosses[0].hops = 0
  thinkOn(mindOf(run, { ...run.hero }))
  expect(luckyOf(run)).toMatchObject({ gold, foe: { health: 1 } })
})
