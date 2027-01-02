import { enterRoom } from "@/src/sim/doors"
import { roofAt } from "@/src/sim/foes/bridegoneWays"
import { type HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import { NO_INPUT } from "@/src/sim/input"
import { partOfLord } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import type { Scene } from "./scenes"
import { gameOf } from "./stage"

/** What a family has spent when it gets there. */
const SPENT = 7000

/** A bot goes after him over the roofs. It gets up again, so that all of it is seen. */
const chase = (
  hero: HeroName,
  { skips = 0, left = Infinity, steps = 900, seed = 1000 },
) => {
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(SPENT, seed)
  const part = partOfLord("longRoofs")
  const stats = statsOf(heir, levels, { worn: {} })
  const run = startRun({
    color: 0,
    random: seed,
    heir,
    levels,
    stats,
    part,
    last: part,
    lord: "longRoofs",
  })
  const { boss, rooms } = run.castle
  enterRoom(run, boss, rooms[boss].exits[0].door)
  const bot = createBot(run, LEVELS.decent, { random: seedRandom(seed + 7) })
  const step = () => {
    stepRun(run, bot.input())
    if (!run.ending) run.hero.health = run.stats.health
  }
  const { foes } = run.rooms[boss]
  const isPast = () => foes[0].cracks >= skips && foes[0].health <= left
  for (let i = 0; skips > 0 && !isPast() && i < 9000; i += 1) step()
  const game = gameOf(run)
  return { game, steps, step }
}

/** Somebody stands at his feet, and he bows. */
const bows = () => {
  const scene = chase("miller", { steps: 130 })
  for (let i = 0; i < 90; i += 1) scene.step()
  const { screen } = scene.game
  if (screen.name !== "run") return scene
  const { run } = screen
  const [foe] = run.rooms[run.at].foes
  Object.assign(foe, { attack: "bow", mood: "windup", moodSteps: 0, facing: 1 })
  Object.assign(run.hero, { x: foe.x + 120, y: foe.y, vx: 0, vy: 0 })
  return { ...scene, step: () => stepRun(run, NO_INPUT) }
}

/** All that he does on a roof, one after the other, to somebody who only looks on. */
const ACTS = ["feet", "boots", "bow", "string"]
const LASTS = 190
const acts = () => {
  const scene = chase("bellguard", { steps: ACTS.length * LASTS })
  for (let i = 0; i < 130; i += 1) scene.step()
  const { screen } = scene.game
  if (screen.name !== "run") return scene
  const { run } = screen
  const [foe] = run.rooms[run.at].foes
  const x = run.hero.x - 330
  const y = roofAt(run.rooms[run.at].grid, x) ?? run.hero.y
  let steps = 0
  const step = () => {
    if (steps % LASTS === 0) {
      const attack = ACTS[steps / LASTS]
      Object.assign(foe, { x, y, vx: 0, vy: 0, facing: 1, attack })
      Object.assign(foe, { mood: "windup", moodSteps: 0 })
      Object.assign(foe.flight?.kettles ?? {}, { x: x - 110, y })
      const ahead = attack === "bow" ? 130 : 420
      Object.assign(run.hero, { x: x + ahead, y: y - 120, vx: 0, vy: 0 })
    }
    steps += 1
    stepRun(run, NO_INPUT)
    if (!run.ending) run.hero.health = run.stats.health
  }
  return { ...scene, step }
}

/** The Bridegone, from when he sees somebody until he stops. */
export const bridegoneFilms: Readonly<Record<string, () => Scene>> = {
  "bridegone-meets": () => chase("bellguard", {}),
  "bridegone-acts": acts,
  "bridegone-bows": bows,
  "bridegone-washing": () => chase("bellguard", { skips: 1 }),
  "bridegone-gable": () => chase("bellguard", { skips: 2, steps: 1100 }),
  "bridegone-ends": () =>
    chase("bellguard", { skips: 2, left: 12, steps: 560 }),
  "bridegone-miller": () => chase("miller", { seed: 8919 }),
}
