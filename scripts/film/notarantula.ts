import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { type HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import { sillOf } from "@/src/sim/lordDoors"
import { NO_INPUT } from "@/src/sim/input"
import { setWill } from "@/src/sim/foes/notarantulaWill"
import { partOfLord } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** What a family has spent when it gets there. */
const SPENT = 10000

/** A bot reads along. It gets up again, so that all of it is seen. */
const hear = (
  hero: HeroName,
  { skips = 0, left = Infinity, steps = 900, seed = 1000 },
) => {
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(SPENT, seed)
  const part = partOfLord("lastWill")
  const stats = statsOf(heir, levels, { worn: {} })
  const run = startRun({
    color: 0,
    random: seed,
    heir,
    levels,
    stats,
    part,
    last: part,
    lord: "lastWill",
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
  const game = gameWith({ name: "run", run, isPaused: false, bought: [] })
  // The camera would turn the clock back, and the bot would wait for it to catch up.
  return { game, steps, step, isFirst: true }
}

/** Somebody comes to her great door, and waits before it. */
const atDoor = (): Scene => {
  for (let seed = 1; seed < 200; seed += 1) {
    const heir = { name: "Wren", hero: "magpie", quirk: "goodNapper" } as const
    const levels = outfitFor(SPENT, seed)
    const part = partOfLord("lastWill")
    const run = startRun({
      color: 0,
      random: seed,
      heir,
      levels,
      stats: statsOf(heir, levels, { worn: {} }),
      part,
      last: part,
      lord: "lastWill",
    })
    const door = run.lordDoors.find(({ lord }) => lord === "lastWill")
    if (!door) continue
    run.at = door.room
    Object.assign(run.rooms[door.room], { foes: [], siege: null, color: 1 })
    const way = door.side === "left" ? -1 : 1
    const x = sillOf(door) - way * 9 * CELL
    const y = door.box.bottom - 3 * CELL
    Object.assign(run.hero, { x, wasX: x, y, wasY: y, facing: way })
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps: 240,
      step(buttons, step) {
        const isThere = Math.abs(run.hero.x - sillOf(door)) < 2.6 * CELL
        const walks = step > 20 && !isThere && run.at === door.room
        stepRun(run, { ...buttons, ...(walks ? { [door.side]: true } : {}) })
      },
    }
  }
  throw new Error("No castle has her door")
}

/** She does this once, and somebody stands there and looks on. */
const does = (attack: string, cracks: number) => (): Scene => {
  const { game, ...rest } = hear("bellguard", { steps: 210 })
  const { screen } = game
  if (screen.name !== "run") throw new Error("There is no fight")
  const { run } = screen
  const foe = run.rooms[run.at].foes[0]
  for (let i = 0; i < 400 && (i < 3 || foe.attack === "wake"); i += 1)
    stepRun(run, NO_INPUT)
  foe.cracks = cracks
  foe.health *= [1, 0.65, 0.35][cracks]
  setWill(foe, { row: [attack], page: null, things: [] })
  Object.assign(foe, { attack: "", mood: "idle", moodSteps: 0, x: foe.homeX })
  Object.assign(run.hero, { x: foe.x - 250, vx: 0 })
  return {
    ...rest,
    game,
    step() {
      run.hero.safeSteps = 9
      stepRun(run, NO_INPUT)
    },
  }
}

/** The Notarantula, page by page, until she has been left something. */
export const notarantulaFilms: Readonly<Record<string, () => Scene>> = {
  "notarantula-door": atDoor,
  "notarantula-meets": () => hear("bellguard", {}),
  "notarantula-stamps": () => hear("magpie", { skips: 1 }),
  "notarantula-signs": () => hear("bellguard", { skips: 2, steps: 420 }),
  "notarantula-all": () => hear("foxglove", { skips: 2 }),
  "notarantula-does-stab": does("stab", 0),
  "notarantula-does-sign": does("sign", 2),
  "notarantula-does-stamp": does("stamp", 1),
  "notarantula-does-bath": does("bath", 0),
  "notarantula-does-carpet": does("carpet", 0),
  "notarantula-does-cat": does("cat", 1),
  "notarantula-does-all": does("all", 2),
  /** Twenty seconds of it. */
  "notarantula-plays": () =>
    hear("magpie", { skips: 1, steps: 1200, seed: 1006 }),
  "notarantula-ends": () =>
    hear("bellguard", { skips: 2, left: 60, steps: 420 }),
}
