import { champions } from "@/src/sim/champions"
import { crown } from "@/src/sim/champions/crown"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { seedRandom } from "@/src/sim/random"
import { kindOf } from "@/src/sim/stepFoes"
import { type Bot, createBot, LEVELS } from "../../test/bot/bot"
import { alone, inRoom, put, type Scene } from "./stage"

/*
 * Each champion by itself, as "champion-buttress", in a fight with the bot that plays as
 * a player does. Nothing can fell the hero, so that all of it is seen.
 */

/** The hero keeps to this part of the hall. */
const MIDDLE = 40 * CELL
const HALF = 16 * CELL

const fight = (kind: FoeName) => (): Scene => {
  let bot: Bot | null = null
  return inRoom({
    hero: "bellguard",
    stage(run) {
      alone(run)
      const foe = put(run, kind, { away: 9, up: kindOf(kind).flies ? 4 : 0 })
      const { id, homeX, homeY } = foe
      // A moon hangs from a ceiling of its own.
      const y = kindOf(kind).hangs ? homeY - CELL : homeY
      crown(Object.assign(foe, { id, homeX, homeY: y, y, wasY: y }))
      Object.assign(foe, { stunSteps: 0, facing: -1 })
      bot = createBot(run, LEVELS.player, { random: seedRandom(5) })
    },
    press(_, run) {
      run.hero.health = run.stats.health
      const isThere = run.rooms[run.at].foes.some(({ reign }) => reign)
      return (isThere && bot?.input()) || {}
    },
    after(_, { hero }) {
      // It isn't to run away through a door.
      hero.x = Math.max(MIDDLE - HALF, Math.min(MIDDLE + HALF, hero.x))
    },
    steps: 720,
  })
}

export const championFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    (Object.keys(champions) as FoeName[]).map((kind) => [
      `champion-${kind}`,
      fight(kind),
    ]),
  )
