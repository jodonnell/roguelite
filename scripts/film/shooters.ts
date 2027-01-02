import { enterRoom } from "@/src/sim/doors"
import type { FoeName } from "@/src/sim/foes"
import { statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { alone, gameOf, inRoom, type Press, put, type Scene } from "./stage"

/*
 * Those that shoot from across the room, by themselves and beside walkers: `npm run film shooters`.
 */

const KITCHEN = { room: "sunkenKitchen" as RoomName, floor: 34, column: 12 }
const ATTIC = { room: "bookStairs" as RoomName, floor: 34, column: 36 }

const staged = (
  where: typeof KITCHEN,
  foes: (run: Run) => void,
  press?: Press,
  steps = 260,
): Scene =>
  inRoom({
    ...where,
    steps,
    skips: 24,
    stage(run) {
      alone(run)
      foes(run)
    },
    press,
  })

const shoots = (where: typeof KITCHEN, kind: FoeName) => (): Scene =>
  staged(where, (run) => {
    run.hero.safeSteps = 999
    put(run, kind, { away: 7, health: 99 })
  })

/** Somebody walks up to it, and hits it until it falls. */
const meets = (where: typeof KITCHEN, kind: FoeName, health: number) => () =>
  staged(
    where,
    (run) => {
      put(run, kind, { away: 8, health })
    },
    (at, { hero, rooms, at: room }) => {
      const [foe] = rooms[room].foes
      if (at < 110 || !foe) return {}
      const isNear = Math.abs(foe.x - hero.x) < 130
      return { right: !isNear, attack: isNear && at % 18 < 3 }
    },
  )

/** The first hall of the castle that holds one of these, as a bot fights it. */
const fights =
  (kind: FoeName, part: number, seed: number, hero: HeroName) => (): Scene => {
    const heir = { name: "Wren", hero, quirk: "storyteller" } as const
    const levels = outfitFor(3000 + part * 2000, seed)
    const run = startRun({
      color: 0,
      random: seed,
      heir,
      levels,
      stats: statsOf(heir, levels, { worn: {} }),
      gone: 12,
      part,
    })
    run.hunter = null
    const at = run.rooms.findIndex(
      ({ foes, visitor }, i) =>
        !visitor &&
        i !== run.castle.boss &&
        foes.length > 3 &&
        foes.some((foe) => foe.kind === kind),
    )
    if (at < 0) throw new Error(`No ${kind} in castle ${seed}`)
    enterRoom(run, at, run.castle.rooms[at].exits[0].door)
    const bot = createBot(run, LEVELS.player, { random: seed + 7 })
    const step = () => {
      stepRun(run, bot.input())
      if (!run.ending) run.hero.health = run.stats.health
    }
    return { game: gameOf(run), steps: 900, step, skips: 20 }
  }

export const shooterFilms: Readonly<Record<string, () => Scene>> = {
  "shooters-mortar": shoots(KITCHEN, "mortarboard"),
  "shooters-bust": shoots(ATTIC, "blunderbust"),
  "shooters-mortar-met": meets(KITCHEN, "mortarboard", 26),
  "shooters-bust-met": meets(ATTIC, "blunderbust", 30),
  /** An older one that now puffs from farther off. */
  "shooters-old-clock": () =>
    staged({ ...ATTIC, column: 38 }, (run) => {
      run.hero.safeSteps = 999
      put(run, "dandelord", { away: 10, health: 99 })
    }),
  "shooters-fight-1": fights("mortarboard", 0, 3, "bellguard"),
  "shooters-fight-2": fights("mortarboard", 1, 5, "foxglove"),
  "shooters-fight-3": fights("blunderbust", 2, 4, "warhorse"),
  "shooters-fight-5": fights("blunderbust", 4, 6, "doorward"),
}
