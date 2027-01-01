import { NO_BUTTONS } from "@/src/session/buttons"
import type { Game } from "@/src/session/game"
import { enterRoom } from "@/src/sim/doors"
import { type Ringer, statsOf } from "@/src/sim/ringers"
import type { HeroName } from "@/src/sim/heroes"
import { callHunter } from "@/src/sim/hunter/bell"
import { parts } from "@/src/sim/parts"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { enterBoss } from "../sim/play"
import { type Bot, createBot, LEVELS } from "./bot"
import { outfitFor } from "./measure"

/*
 * Plays the hardest moments of the game that is on the page, one after the other. It is
 * put into the page by scripts/speed.mjs, which measures the frames meanwhile. The hero
 * gets up again after each hit, and goes on to the next room by itself.
 */

declare const game: Game
declare const probe: { skip: number; label: () => string; clock: () => number }

/** `--hero=warhorse` takes another one. */
let ringer: Ringer = { name: "Bot", hero: "bellguard", quirk: "storyteller" }
/** So much the family has spent: enough to clear rooms. */
const SPENT = 6000
/** So many steps belong to what has just happened. */
const DOOR_STEPS = 30
const CLEARED_STEPS = 150
const CARDS_STEPS = 30
/** It goes on after so many steps, won or not. */
const LONGEST_IN_ROOM = 60 * 14

const isHall = (run: Run) =>
  run.rooms[run.at].foes.some(({ kind }) => kindOf(kind).isBoss)

const levels = outfitFor(SPENT, 1)
const newRun = (part: number, random: number, hasSiege = false) =>
  startRun({
    random,
    ringer,
    levels,
    stats: statsOf(ringer, levels, { worn: {} }),
    color: 0,
    part,
    holds: hasSiege ? ["siege", "champions"] : undefined,
  })

const lordOf = (part: number) => () => {
  const run = newRun(part, 5)
  const { boss, rooms } = run.castle
  enterRoom(run, boss, rooms[boss].exits[0].door)
  return run
}

const besieged = (): Run => {
  for (let seed = 1; ; seed += 1) {
    const run = newRun(1, seed, true)
    const at = run.rooms.findIndex(({ siege }) => siege?.gates.length)
    if (at < 0) continue
    enterRoom(run, at, run.castle.rooms[at].exits[0].door)
    return run
  }
}

/** The room with the most foes of all castles of this seed. */
const crowded = (): Run => {
  const countIn = ({ rooms, castle }: Run, at: number) =>
    at === castle.boss ? 0 : rooms[at].foes.length
  const [{ run, at }] = parts
    .flatMap((_, part) => {
      const one = newRun(part, 5)
      return one.rooms.map((__, room) => ({ run: one, at: room }))
    })
    .toSorted((a, b) => countIn(b.run, b.at) - countIn(a.run, a.at))
  enterRoom(run, at, run.castle.rooms[at].exits[0].door)
  return run
}

/** The hunter is called into the third room of a castle. */
const hunted = (): Run => {
  const run = newRun(0, 5)
  const at = run.castle.rooms.findIndex(({ away }) => away === 2)
  enterRoom(run, at, run.castle.rooms[at].exits[0].door)
  const { x, y } = run.hero
  callHunter(run, { x, y } as Parameters<typeof callHunter>[1])
  return run
}

const scenes: Readonly<Record<string, () => Run>> = {
  ...Object.fromEntries(
    parts.flatMap(({ name, boss }, part) => [
      [name, () => newRun(part, 5)],
      [`lord: ${boss}`, lordOf(part)],
    ]),
  ),
  "lord: nobody": () => {
    const run = newRun(parts.length - 1, 5)
    enterBoss(run, "underTheBed")
    return run
  },
  siege: besieged,
  crowd: crowded,
  hunter: hunted,
}

let playing: { name: string; run: Run; bot: Bot } | null = null
let sinceDoor = 0
let sinceCleared = Infinity
let sinceCards = Infinity

/** Takes the hero to the room that it has been in least, of those next to this one. */
const goOn = (run: Run) => {
  const { exits } = run.castle.rooms[run.at]
  const open = exits.filter(({ to }) => to !== run.castle.boss)
  const next = open.find(({ to }) => !run.rooms[to].isVisited)
  const way = next ?? open[run.step % open.length]
  const back = run.castle.rooms[way.to].exits.find(({ to }) => to === run.at)
  enterRoom(run, way.to, back?.door ?? 0)
}

/** What takes its time isn't the game's: speed.mjs leaves it out by its name. */
function thinkOfBot(run: Run, bot: Bot) {
  run.hero.health = run.stats.health
  run.folk.talk = null
  return { ...NO_BUTTONS, ...bot.input() }
}

const { step } = game
Object.assign(game, {
  step() {
    const { screen } = game
    if (!playing || screen.name !== "run") return step(NO_BUTTONS)
    const { run, bot, name } = playing
    const from = probe.clock()
    const buttons = thinkOfBot(run, bot)
    probe.skip += probe.clock() - from
    const before = run.at
    step(buttons)
    sinceDoor = run.at === before ? sinceDoor + 1 : 0
    const isCleared = run.events.some(({ type }) => type === "cleared")
    sinceCleared = isCleared ? 0 : sinceCleared + 1
    sinceCards = run.finds.offer?.steps === 0 ? 0 : sinceCards + 1
    // Whoever walks through a part has seen enough of this room.
    const isWalk = parts.some((part) => part.name === name) && !isHall(run)
    const isDone = sinceCleared === CLEARED_STEPS || sinceDoor > LONGEST_IN_ROOM
    if (isWalk && isDone) {
      goOn(run)
      sinceDoor = 0
    }
  },
})

probe.label = () => {
  if (!playing) return ""
  if (playing.run.step < DOOR_STEPS) return "a run begins"
  if (sinceDoor < DOOR_STEPS) return "a door"
  if (sinceCards < CARDS_STEPS) return "three cards"
  return sinceCleared < CLEARED_STEPS ? "a room is cleared" : playing.name
}

Object.assign(globalThis, {
  sceneNames: Object.keys(scenes),
  playScene(name: string, hero: HeroName) {
    ringer = { ...ringer, hero }
    const { screen } = game
    if (screen.name !== "run") throw new Error("A run has to be there first")
    const run = scenes[name]()
    screen.run = run
    sinceDoor = 0
    sinceCleared = Infinity
    sinceCards = Infinity
    playing = {
      name,
      run,
      bot: createBot(run, LEVELS.expert, { random: 7 }),
    }
  },
})
