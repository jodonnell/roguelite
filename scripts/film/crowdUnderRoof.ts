import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import { rooms, type RoomName } from "@/src/sim/rooms"
import { gridWith } from "@/src/sim/rooms/template"
import { planOf } from "@/src/sim/rooms/plans"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { gameOf, type Scene } from "./stage"

/*
 * How the monsters fight together under the roof: real rooms of real castles with all who
 * came along, and a player's bot in them. `npm run film crowd3-` films some.
 */

const PART = 2
const GONE = 10
const HEROES: readonly HeroName[] = [
  "bellguard",
  "foxglove",
  "magpie",
  "miller",
  "grandmother",
]

/** The castle of this seed, and nobody hunts in it. */
const castleUnderRoof = (seed: number): Run => {
  const hero = HEROES[seed % HEROES.length]
  const heir = { name: "Wren", hero, quirk: "goodNapper" } as const
  const levels = { porridge: 3, quiltedVest: 2, whetstone: 2 }
  const run = startRun({
    random: 300 + seed,
    heir,
    levels,
    stats: statsOf(heir, levels),
    color: 0,
    gone: GONE,
    part: PART,
    holds: ["traps"],
  })
  run.hunter = null
  return run
}

/** All its rooms with monsters in them, but for the halls of lords. */
const fightsIn = ({ rooms: inside, castle }: Run) =>
  inside.flatMap(({ foes }, at) => {
    const name = castle.rooms[at].template
    return foes.length > 0 && rooms[name].kind !== "boss" ? [{ at, name }] : []
  })

/** The hero comes in by a door, and then there is no way out. */
const enterFight = (run: Run, at: number, seed: number) => {
  const { exits, template } = run.castle.rooms[at]
  enterRoom(run, at, exits[seed % exits.length].door)
  run.rooms[at].grid = gridWith(planOf(template), [])
  return createBot(run, LEVELS.player, { random: seed + 5 })
}

const fight =
  (name: RoomName, seed: number, skips = 0, steps = 900) =>
  (): Scene => {
    const run = castleUnderRoof(seed)
    const found = fightsIn(run).find((one) => one.name === name)
    if (!found) throw new Error(`No ${name} in castle ${seed}`)
    const bot = enterFight(run, found.at, seed)
    return {
      game: gameOf(run),
      step(buttons) {
        // Nobody falls.
        run.hero.health = run.stats.health
        const isOver = run.rooms[run.at].foes.length === 0
        stepRun(run, isOver ? buttons : { ...buttons, ...bot.input() })
      },
      skips,
      steps,
    }
  }

/** Every room that the area has, and some of them in another castle too. */
const FILMED: readonly (readonly [RoomName, number])[] = [
  ["threeLofts", 0],
  ["threeLofts", 1],
  ["atticBeams", 0],
  ["atticBeams", 7],
  ["dollsHouse", 2],
  ["dollsHouse", 5],
  ["ribbonShelves", 0],
  ["ribbonShelves", 2],
  ["hangingLamps", 1],
  ["hangingLamps", 16],
  ["ironingDay", 1],
  ["ironingDay", 4],
  ["hungryLoft", 1],
  ["hungryLoft", 3],
  ["toothyPassage", 1],
  ["toothyPassage", 2],
  ["danceFloor", 5],
  ["danceFloor", 6],
  ["spikeWell", 3],
  ["spikeWell", 12],
  ["dormitory", 7],
  ["doubleBed", 6],
  ["doubleBed", 11],
  ["mendingRoom", 12],
  ["nurseryLine", 1],
]

export const crowdUnderRoofFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    FILMED.map(([name, seed]) => [`crowd3-${name}-${seed}`, fight(name, seed)]),
  )
