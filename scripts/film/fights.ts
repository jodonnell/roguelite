import type { HeroName } from "@/src/sim/heroes"
import { freshSpell } from "@/src/sim/conjure"
import { enterRoom } from "@/src/sim/doors"
import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { statsOf } from "@/src/sim/heirs"
import { isWon } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { SpellName } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/*
 * Real fights in real castles, which a bot fights, to see whether one can find the foes:
 * for `npm run film fight-` and for `npm run clear`, which measures it. What is drawn
 * changes nothing in them, so the same fight can be laid beside itself.
 */

/** Who fights in each part, and what it has that fills the screen. */
export const FIGHTERS: readonly Readonly<{
  hero: HeroName
  finds: readonly FindName[]
  spell: SpellName
}>[] = [
  { hero: "bellguard", finds: ["pickledBees"], spell: "flightOfStools" },
  { hero: "foxglove", finds: ["oneSkittle"], spell: "springCabbage" },
  { hero: "magpie", finds: ["jamJarEcho"], spell: "paperDart" },
  {
    hero: "miller",
    finds: ["pickledBees", "teacupStorm"],
    spell: "stitchInTime",
  },
  { hero: "grandmother", finds: ["sockThunder"], spell: "secondBestTeeth" },
]
export const PARTS = 5
/** So many fights of each castle are looked at: those with the most foes. */
const FROM_EACH = 2
const LEAST_FOES = 3
const STEPS = 1200

export const runIn = (part: number, turn: number): Run => {
  const { hero, finds, spell } = FIGHTERS[(part + turn) % FIGHTERS.length]
  const heir = { name: "Wren", hero, quirk: "goodNapper" } as const
  const run = startRun({
    random: 100 + part * 10 + turn,
    heir,
    stats: statsOf(heir, {}),
    color: 0,
    gone: 12,
    part,
    holds: [],
  })
  run.hunter = null
  for (const find of finds) giveFind(run, find)
  run.spell = freshSpell(spell)
  return run
}

/** The rooms of a run with the fullest fights. */
export const fullest = ({ rooms: inside, castle }: Run) =>
  inside
    .map(({ foes }, room) => ({ room, count: foes.length }))
    .filter(
      ({ room, count }) =>
        count >= LEAST_FOES &&
        room !== castle.boss &&
        room !== castle.lodger &&
        rooms[castle.rooms[room].template].kind !== "boss",
    )
    .sort((a, b) => b.count - a.count || a.room - b.room)
    .slice(0, FROM_EACH)

const fight = (part: number, turn: number, at: number) => (): Scene => {
  const run = runIn(part, turn)
  const { room } = fullest(run)[at]
  enterRoom(run, room, run.castle.rooms[room].exits[0].door)
  const bot = createBot(run, LEVELS.decent, { random: 5 })
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step(buttons) {
      // Nobody falls, and the spell is always at hand.
      run.hero.health = run.stats.health
      if (run.step % 90 === 0 && run.spell)
        run.spell = freshSpell(run.spell.name)
      // It has won, and stands there.
      const isOver = run.at !== room || isWon(run.rooms[run.at])
      stepRun(run, isOver ? buttons : { ...buttons, ...bot.input() })
    },
    skips: 30,
    steps: STEPS,
  }
}

const all = Array.from({ length: PARTS * FIGHTERS.length }, (_, i) => {
  const [part, turn] = [Math.floor(i / FIGHTERS.length), i % FIGHTERS.length]
  const run = runIn(part, turn)
  return fullest(run).map(({ room }, at) => {
    const { hero } = run.heir
    const name: RoomName = run.castle.rooms[room].template
    return [`fight-${part + 1}-${name}-${hero}`, fight(part, turn, at)] as const
  })
}).flat()

export const fightScenes: Record<string, () => Scene> = Object.fromEntries(all)
