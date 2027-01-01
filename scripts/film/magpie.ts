import { enterRoom } from "@/src/sim/doors"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import { partOfLord, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { enterBoss } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/*
 * The magpie against a lord, as a bot plays her, from some steps after she came in on:
 * for `npm run film magpie-`. She gets up again after each hit, as in `npm run judge`.
 */

type Fight = Readonly<{
  seed?: number
  spent: number
  skips?: number
  steps?: number
}>

const against =
  (
    lord: RoomName,
    { seed = 1000, spent, skips = 200, steps = 900 }: Fight,
  ): (() => Scene) =>
  () => {
    const heir = {
      name: "Wren",
      hero: "magpie",
      quirk: "storyteller",
    } as const
    const levels = outfitFor(spent, seed)
    const at = partOfLord(lord)
    const part = at < 0 ? parts.length - 1 : at
    const run = startRun({
      color: 0,
      random: seed,
      heir,
      levels,
      stats: statsOf(heir, levels, { worn: {} }),
      part,
      last: part,
      lord: at < 0 ? undefined : lord,
    })
    const { boss, rooms } = run.castle
    if (at < 0) enterBoss(run, lord)
    else enterRoom(run, boss, rooms[boss].exits[0].door)
    const keeper = { random: seedRandom(seed + 7) }
    const bot = createBot(run, LEVELS.decent, keeper)
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      step(buttons) {
        run.hero.health = run.stats.health
        stepRun(run, run.ending ? buttons : { ...buttons, ...bot.input() })
      },
      skips,
      steps,
    }
  }

type Tools = Readonly<{
  inRoom: (take: {
    hero: HeroName
    stage: (run: Run) => void
    press: (at: number, run: Run) => Partial<Input>
    steps: number
  }) => Scene
  alone: (run: Run) => void
  put: (run: Run, kind: FoeName, where: { away: number; health: number }) => Foe
}>

/** Her stabs, a dash through a blow, and what she took out of it thrown back. */
const snatching = ({ inRoom, alone, put }: Tools) => {
  let at = { x: 0, y: 0 }
  return inRoom({
    hero: "magpie",
    stage(run) {
      alone(run)
      const foe = put(run, "candleback", { away: 6, health: 900 })
      at = { x: foe.x, y: foe.y }
    },
    press(step, run) {
      const [foe] = run.rooms[run.at].foes
      if (foe) {
        // It strikes while she dashes, and is calm before and after that.
        const mood = step > 70 && step < 100 ? "strike" : "rest"
        Object.assign(foe, { ...at, mood, moodSteps: 0, vx: 0, vy: 0 })
        foe.facing = -1
      }
      return {
        right: step < 9 || step === 74,
        attack: step > 12 && step < 60,
        dash: step === 75,
        left: step > 100 && step < 103,
        spell: step === 128,
      }
    },
    steps: 200,
  })
}

export const filmsOfMagpie = (tools: Tools): Record<string, () => Scene> => ({
  "magpie-snatch": () => snatching(tools),
  "magpie-crab": against("bellChamber", { spent: 2000 }),
  "magpie-duet": against("organLoft", { spent: 3500 }),
  "magpie-goose": against("dryingLoft", { spent: 5000 }),
  "magpie-nobody": against("underTheBed", { spent: 12_000 }),
})
