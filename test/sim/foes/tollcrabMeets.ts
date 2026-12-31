import { type Foe, setMood } from "@/src/sim/foes/foe"
import { type Idea, ideaFor } from "@/src/sim/foes/tollcrabIdeas"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { atBoss, playUntil } from "../play"

/*
 * The Tollcrab, before a family that has beaten it a few times.
 */

/** Has it think of this, before a family that has beaten it so often. */
export const haveIdea = (run: Run, idea: Idea | null, beaten = 2) => {
  run.left = { hasWon: false, beaten: [beaten] }
  for (let i = 0; i < 100; i += 1) {
    if (ideaFor(run) === idea) return
    run.random += 1
  }
  throw new Error("It never thinks of that")
}

export const crabIn = (run: Run): Foe => run.rooms[run.at].foes[0]

/** A hero has just walked in on it, and it has had this idea, or none. */
export const meetAgain = (
  idea: Idea | null,
  { beaten = 2, hero = "bellguard" as HeroName } = {},
): Run => {
  const run = atBoss("bellChamber", {
    heir: { name: "Wren", hero, quirk: "storyteller" },
    stats: heroes[hero].stats,
  })
  haveIdea(run, idea, beaten)
  return run
}

/** The same, once it has come down and has said its line. */
export const afterItsLine = (idea: Idea, hero: HeroName = "bellguard"): Run => {
  const run = meetAgain(idea, { hero })
  run.hero.safeSteps = 10_000
  playUntil(run, () => crabIn(run).mood === "windup")
  run.hero.safeSteps = 0
  return run
}

/** It begins this in the middle of its hall, as it is after so many cracks. */
export const beginIn = (run: Run, attack: string, cracks = 0): Foe => {
  const crab = crabIn(run)
  crab.x = (SCREEN_COLUMNS * CELL) / 2
  crab.cracks = cracks
  setMood(crab, "windup")
  return Object.assign(crab, { attack, vx: 0 })
}
