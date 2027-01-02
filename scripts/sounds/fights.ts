import type { HeroName } from "@/src/sim/heroes"
import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/heirs"
import { createLegacy } from "@/src/sim/legacy"
import { type LordName, lordNames, lords } from "@/src/sim/lords"
import type { Lord } from "@/src/sim/lords/lord"
import { seatOf } from "@/src/sim/revenge/memory"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { seedRandom } from "@/src/sim/random"
import { isWon } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createListener, mergeCues } from "@/src/sound/cues"
import { scoreOf } from "@/src/sound/music/score"
import { createBot, LEVELS } from "@/test/bot/bot"
import { outfitFor } from "@/test/bot/measure"
import { airOf } from "@/src/sound/areas/air"
import type { Told } from "./playing"

/*
 * Fights in all parts of the castle and with each lord, which a bot fights: to measure
 * what is heard in them, and what drowns what. See `fights.mjs`.
 */

type Fight = Readonly<{
  part: number
  hero: HeroName
  seed: number
  /** The hall of a lord, or a room with a name. Else it is the one with the most foes. */
  hall?: RoomName
  seconds: number
}>

const ROOM_SECONDS = 22
const LORD_SECONDS = 36
const room = (part: number, hero: HeroName, seed: number): Fight => ({
  part,
  hero,
  seed,
  seconds: ROOM_SECONDS,
})
/** Who fights each lord, and in which castle. One of a pair is enough. */
const AGAINST: Readonly<
  Record<Exclude<LordName, "treble">, readonly [hero: HeroName, seed: number]>
> = {
  tollcrab: ["bellguard", 1],
  butlerfly: ["bellguard", 9],
  huffkin: ["magpie", 2],
  insomniarch: ["foxglove", 9],
  eiderdowager: ["grandmother", 3],
  tallboyar: ["warhorse", 4],
  hundredwight: ["miller", 5],
  bridegone: ["bellguard", 6],
  stenotaph: ["doorward", 7],
  notarantula: ["magpie", 9],
  nobody: ["angler", 8],
}
const againstLord = (name: keyof typeof AGAINST): [string, Fight] => {
  const [hero, seed] = AGAINST[name]
  const { hall, part }: Lord = lords[name]
  const both = lordNames.filter((one) => seatOf(one) === name)
  const fight = { hero, seed, seconds: LORD_SECONDS }
  return [
    `lord-${both.join("-")}`,
    // One that is in no part has a way in from here.
    part === undefined
      ? { ...fight, part: 3, hall: "guardedHoard" }
      : { ...fight, part, hall },
  ]
}

const FIGHTS: Readonly<Record<string, Fight>> = {
  "part-1-bellguard": room(0, "bellguard", 101),
  "part-1-angler": room(0, "angler", 102),
  "part-2-foxglove": room(1, "foxglove", 111),
  "part-2-warhorse": room(1, "warhorse", 112),
  "part-3-magpie": room(2, "magpie", 121),
  "part-3-doorward": room(2, "doorward", 122),
  "part-4-miller": room(3, "miller", 131),
  "part-4-bellguard": room(3, "bellguard", 132),
  "part-5-grandmother": room(4, "grandmother", 141),
  "part-5-beekeeper": room(4, "beekeeper", 142),
  ...Object.fromEntries(
    (Object.keys(AGAINST) as (keyof typeof AGAINST)[]).map(againstLord),
  ),
}

const fullest = ({ rooms: inside, castle }: Run) => {
  const isPlain = (at: number) =>
    at !== castle.boss && rooms[castle.rooms[at].template].kind !== "boss"
  return inside
    .map(({ foes }, at) => ({ at, count: foes.length }))
    .filter(({ at }) => isPlain(at))
    .toSorted((a, b) => b.count - a.count || a.at - b.at)[0].at
}

/** The castle of the first seed from this one on that has the room. */
const castleWith = ({ part, hero, seed, hall }: Fight) => {
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = outfitFor(3000 + part * 1500, seed)
  const stats = statsOf(heir, levels, { worn: {} })
  const isLord = !!hall && rooms[hall].kind === "boss"
  for (let random = seed; random < seed + 400; random += 1) {
    const run = startRun({
      random,
      heir,
      levels,
      stats,
      part,
      color: 0.4,
      gone: 12,
      last: 4,
      ...(isLord && { lord: hall }),
      ...(!isLord && { holds: [] }),
    })
    const at = hall
      ? run.castle.rooms.findIndex(({ template }) => template === hall)
      : fullest(run)
    if (at >= 0) return { run, at }
  }
  throw new Error(`No castle has the ${hall}`)
}

export const fightNames = () => Object.keys(FIGHTS)

/** All that the sound is told in a fight. The hero gets up again after each hit. */
export const fightOut = (name: string): Told[] => {
  const fight = FIGHTS[name]
  const { run, at } = castleWith(fight)
  enterRoom(run, at, run.castle.rooms[at].exits[0].door)
  const bot = createBot(run, LEVELS.decent, {
    random: seedRandom(fight.seed + 7),
  })
  const legacy = createLegacy(fight.seed)
  const screen = { name: "run", run, isPaused: false, bought: [] } as const
  const listen = createListener({ screen, legacy } as never)
  const told: Told[] = []
  const most = fight.seconds * STEPS_PER_SECOND
  // It goes on for a moment after the last blow.
  for (let left = 2 * STEPS_PER_SECOND; told.length < most && left > 0;) {
    stepRun(run, bot.input())
    run.hero.health = run.stats.health
    const cues = mergeCues(listen({ screen, legacy } as never))
    told.push({ score: scoreOf(screen), air: airOf(screen), cues })
    if (run.at !== at || isWon(run.rooms[at])) left -= 1
  }
  return told
}
