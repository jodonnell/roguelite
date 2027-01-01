import { createGame, type Game } from "@/src/session/game"
import { NO_BUTTONS } from "@/src/session/buttons"
import { enterRoom } from "@/src/sim/doors"
import type { Feller } from "@/src/sim/feller"
import { FIRST_CASTLE, FIRST_RINGER } from "@/src/sim/firstCastle"
import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import { statsOf } from "@/src/sim/ringers"
import { createGuild, endRun, type Guild } from "@/src/sim/guild"
import { seedRandom } from "@/src/sim/random"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createOldGuild } from "@/test/sim/guild"
import { newRun } from "@/test/sim/play"
import { gameWith } from "../sheets/hands"
import { firstMinutesFilms } from "./firstMinutes"
import { gameOf, type Scene } from "./stage"

/* What somebody sees in the first hour who has never played it. */

const firstRun = (seed: number) =>
  startRun({
    random: seedRandom(seed),
    ringer: FIRST_RINGER,
    stats: statsOf(FIRST_RINGER, {}),
    color: 0,
    gone: 0,
  })
const numberOf = (room: RoomName) =>
  FIRST_CASTLE.findIndex(({ template }) => template === room)

const scene = (
  run: Run,
  steps: number,
  press: (at: number) => Partial<Input> = () => ({}),
): Scene => ({
  game: gameOf(run),
  steps,
  step: (buttons, at) => stepRun(run, { ...buttons, ...press(at) }),
})

/** The first ringer comes into a room that teaches, from the one before it. */
const taught = (room: RoomName, from: RoomName, seed: number) => (): Scene => {
  const run = firstRun(seed)
  const to = numberOf(room)
  const exit = run.castle.rooms[to].exits.find(
    (one) => one.to === numberOf(from),
  )
  if (!exit) throw new Error(`No way from ${from} to ${room}`)
  enterRoom(run, to, exit.door)
  run.hero.safeSteps = 1e6
  return scene(run, 120)
}

/** The drum has thrown the first ringer up to the first cake, and it goes on to the guards. */
const atCake =
  (
    part: number,
    press: (at: number) => Partial<Input>,
    steps: number,
  ): (() => Scene) =>
  () => {
    const { game } = taught("bandRoom", "pantryDrop", 1)()
    if (game.screen.name !== "run") throw new Error()
    const { run } = game.screen
    run.rooms[run.at].foes = []
    const health = run.stats.health * part
    const [x, y] = [25 * CELL, 5 * CELL]
    Object.assign(run.hero, { x, wasX: x, y, wasY: y, facing: 1, health })
    return scene(run, steps, press)
  }

/** The first fight of all is won, and one is told what the flower is. */
const firstWin = (): Scene => {
  const { game } = taught("longWelcome", "cloakroom", 1)()
  if (game.screen.name !== "run") throw new Error()
  const { run } = game.screen
  const [foe] = run.rooms[run.at].foes
  Object.assign(foe, { health: 1, stunSteps: 60 })
  const x = foe.x - 1.6 * CELL
  Object.assign(run.hero, { x, wasX: x, facing: 1 })
  const strike = (at: number) => at % 24 < 3
  return scene(run, 560, (at) => ({ attack: at > 20 && at < 70 && strike(at) }))
}

/** A guild that somebody has come back to, with so much gold. */
const guildWith = (gold: number): Game => {
  const guild = {
    ...createGuild(5),
    ...createOldGuild(),
    gold,
    levels: { cloudBoots: 1 },
  }
  const saved = new Map([["guild", JSON.stringify(guild)]])
  return createGame({
    seed: 5,
    storage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => void saved.set(key, value),
    },
  })
}
const atHen =
  (gold: number, isLeft = false) =>
  (): Scene => {
    const game = guildWith(gold)
    for (let i = 0; i < 400 && game.screen.name !== "upgrades"; i += 1) {
      game.step({ ...NO_BUTTONS, confirm: i % 20 === 0 })
    }
    return {
      game,
      steps: 180,
      step: (buttons, at) =>
        game.step({ ...buttons, pause: isLeft && at === 60 }),
    }
  }

/** The first fall of a guild, in which the hunter came to what lay around. */
const fallen = (gold: number) => {
  const run = newRun({ gone: 0, ringer: FIRST_RINGER })
  const felledBy: Feller = {
    type: "foe",
    kind: "candleback",
    isChampion: false,
  }
  Object.assign(run, { ending: "fallen", felledBy, gold })
  const guild: Guild = createGuild(1)
  endRun(guild, run)
  return { run, guild }
}
const atFall = (gold: number) => (): Scene => {
  const { run, guild } = fallen(gold)
  const screen = { name: "summary", run, hasLight: false, opened: [] } as const
  return { game: gameWith(screen, guild), steps: 180, paints: 9000, step() {} }
}
const atRingers = (gold: number) => (): Scene => {
  const { guild } = fallen(gold)
  const saved = new Map([["guild", JSON.stringify(guild)]])
  const game = createGame({
    seed: 5,
    storage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => void saved.set(key, value),
    },
  })
  game.step({ ...NO_BUTTONS, confirm: true })
  return {
    game,
    steps: 90,
    paints: 9000,
    step: (buttons) => game.step(buttons),
  }
}

export const firstHourFilms = {
  ...Object.fromEntries(
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map((seed) => [
      `first-band-${seed}`,
      taught("bandRoom", "pantryDrop", seed),
    ]),
  ),
  ...firstMinutesFilms,
  // From the front door to the first step that is too high to walk.
  "first-cloakroom": () => scene(firstRun(1), 320, () => ({ right: true })),
  "first-welcome": taught("longWelcome", "cloakroom", 1),
  "first-pantry": taught("pantryDrop", "longWelcome", 1),
  "first-spare": taught("spareRoom", "bandRoom", 1),
  "first-guard": taught("guardRoom", "bandRoom", 1),
  "first-cake": atCake(0.3, (at) => ({ right: at > 110 && at < 130 }), 260),
  // Whoever isn't hurt leaves it, and comes back for it.
  "first-cake-whole": atCake(
    1,
    (at) => ({ right: at > 60 && at < 78, left: at > 190 && at < 200 }),
    260,
  ),
  "first-flower": firstWin,
  "first-hen": atHen(310),
  "first-hen-left": atHen(310, true),
  "first-hen-poor": atHen(20),
  "first-fall": atFall(161),
  "first-rich": atFall(976),
  "first-ringers": atRingers(161),
  "first-giant": () =>
    scene(
      newRun({
        seed: 2,
        ringer: { name: "Wren", hero: "magpie", quirk: "giantSteps" },
      }),
      150,
    ),
}
