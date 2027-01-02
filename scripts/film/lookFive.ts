import type { FoeName } from "@/src/sim/foes"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { seedRandom } from "@/src/sim/random"
import { createBot, LEVELS } from "../../test/bot/bot"
import { alone, inRoom, put, type Scene } from "./stage"

/*
 * Each common monster of Where It Is Written as it is met: in the same room of theirs, from
 * the same place, by the bot that plays like a player, until it falls. They are made to be
 * laid beside each other: `npm run film look-five-`.
 */

const KINDS = [
  "gavelkind",
  "circumspect",
  "rubric",
  "slipsmith",
  "omnibus",
  "alphabite",
] as const satisfies readonly FoeName[]

const meet = (kind: FoeName): Scene => {
  let bot: ReturnType<typeof createBot> | undefined
  return inRoom({
    room: "redPen",
    part: 4,
    column: 38,
    floor: 34,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      const up = "flies" in foes[kind] ? 4 : 0
      const foe = put(run, kind, { away: 9, health: 60, up })
      Object.assign(foe, { facing: -1, stunSteps: 0 })
      // The room goes on after it, so that only its own end is seen.
      put(run, "candleback", { away: -30, health: 90 }).stunSteps = 9999
    },
    press(_, run) {
      bot ??= createBot(run, LEVELS.player, { random: seedRandom(7) })
      // Nobody falls but the monster.
      run.hero.health = run.stats.health
      const isOver = run.rooms[run.at].foes[0]?.kind !== kind
      if (isOver) return {}
      try {
        return bot.input()
      } catch {
        // It thought of leaving, and there is no other room behind the doors of a film.
        return {}
      }
    },
    after(_, { hero }) {
      // Nor does it leave.
      hero.x = Math.min(61 * CELL, Math.max(3 * CELL, hero.x))
    },
    steps: 420,
  })
}

export const lookFiveFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    KINDS.map((kind) => [`look-five-${kind}`, () => meet(kind)]),
  )
