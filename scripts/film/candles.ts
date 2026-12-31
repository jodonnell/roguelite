import { ATTRACTIONS } from "@/src/sim/attractions"
import type { CandleName } from "@/src/sim/candles"
import { createCandles } from "@/src/sim/candles/candles"
import { newKey } from "@/src/sim/candles/keys"
import { CELL } from "@/src/sim/grid"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { sillOf } from "@/src/sim/lordDoors"
import { seedRandom } from "@/src/sim/random"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import type { Scene } from "./scenes"

type Take = Readonly<{
  lit: readonly CandleName[]
  room?: RoomName
  hero?: HeroName
  column?: number
  floor?: number
  foes?: readonly (readonly [kind: FoeName, away: number, health: number])[]
  stage?: (run: Run) => void
  press?: (at: number, run: Run) => Partial<Input>
  steps: number
}>

const by = ({
  lit,
  room = "bookStairs",
  hero = "bellguard",
  column = 36,
  floor = 34,
  foes,
  stage,
  press = () => ({}),
  steps,
}: Take): Scene => {
  const run = runInRoom(room, hero, 3)
  const x = (column + 0.5) * CELL
  const y = floor * CELL
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, facing: 1 })
  run.hero.isGrounded = true
  run.heir = { ...run.heir, quirk: "storyteller" }
  const here = run.rooms[run.at]
  if (foes) {
    here.foes = foes.map(([kind, away, health], i) =>
      Object.assign(createFoe(kind, 50 + i, x + away * CELL, y), { health }),
    )
    here.props = []
    here.pieces = []
  }
  here.lostFoes = here.foes.length
  run.candles = createCandles(lit, run.castle)
  stage?.(run)
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step: (buttons, at) => stepRun(run, { ...buttons, ...press(at, run) }),
    steps,
  }
}

const strikesFrom = (from: number) => (at: number) => ({
  attack: at >= from && (at - from) % 30 < 3,
})

/** The lord isn't well, and does nothing. The bowl is on its way already. */
const serveSoon = (run: Run) => {
  run.candles.soup.steps = 280
  run.hero.safeSteps = 1e6
  for (const lord of run.rooms[run.at].foes) {
    run.candles.soup.whole[lord.id] = lord.health
    lord.health *= 0.5
    lord.stunSteps = 1e6
  }
}

const keyed = (seed: number): Run => {
  const heir = {
    name: "Wren",
    hero: "bellguard",
    quirk: "storyteller",
  } as const
  const run = startRun({
    random: seedRandom(seed),
    heir,
    color: 0,
    stats: statsOf(heir, {}),
    candles: ["turnkey"],
    part: 1,
    holds: ATTRACTIONS,
  })
  stepRun(run, NO_INPUT)
  return run
}

/** The hero tries the door of the boss, and then has one key, and then both. */
const atLocks = (): Scene => {
  const start = (seed: number) => {
    const run = keyed(seed)
    const door = run.lordDoors.find(({ to }) => to === run.castle.boss)
    if (!door) throw new Error("There is no great door")
    return { run, door }
  }
  // Nobody who stands before the door may have one of them.
  let seed = 3
  let { run, door } = start(seed)
  while (run.candles.keys?.some(({ room }) => room === door.room)) {
    seed += 1
    ;({ run, door } = start(seed))
  }
  run.at = door.room
  run.candles.at = run.at
  const { hero } = run
  Object.assign(run.rooms[run.at], { foes: [], siege: null, isVisited: true })
  const x = sillOf(door) + (door.side === "left" ? 1 : -1) * 2 * CELL
  const y = door.box.bottom
  Object.assign(hero, { x, wasX: x, y, wasY: y, isGrounded: true })
  hero.facing = door.side === "left" ? -1 : 1
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step(buttons, at) {
      for (const [i, key] of (run.candles.keys ?? []).entries()) {
        key.isFound ||= at > 130 + i * 60
      }
      const isPressing = at % 100 >= 40 && at % 100 < 44
      stepRun(run, { ...buttons, up: isPressing })
    },
    steps: 300,
  }
}

/** The hero sets out, and the map tells of the keys. */
const onMap = (): Scene => {
  const run = keyed(7)
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step: (buttons) => stepRun(run, buttons),
    steps: 60,
  }
}

export const candleFilms = {
  locks: atLocks,
  "key-map": onMap,
  "key-thrown": () =>
    by({
      lit: ["turnkey"],
      foes: [
        ["candleback", 2, 400],
        ["sloshpot", 12, 400],
      ],
      stage(run) {
        run.candles.keys = [newKey(run.at, 50), newKey(-1, 0)]
        for (const foe of run.rooms[run.at].foes) foe.stunSteps = 1e6
      },
      press: (at) => ({
        attack: at >= 60 && at < 63,
      }),
      steps: 200,
    }),
  "key-caught": () =>
    by({
      lit: ["turnkey"],
      foes: [
        ["candleback", 2, 400],
        ["sloshpot", 12, 400],
      ],
      stage(run) {
        run.candles.keys = [newKey(run.at, 50), newKey(-1, 0)]
        for (const foe of run.rooms[run.at].foes) foe.stunSteps = 1e6
      },
      press: (at) => ({
        attack: at >= 40 && at < 43,
        jump: at >= 92 && at < 112,
        right: at >= 58 && at < 116,
      }),
      steps: 160,
    }),
  "wick-bites": () =>
    by({
      lit: ["shortWick"],
      foes: [["candleback", 6, 90]],
      stage(run) {
        run.candles.wick.left = 0.3
        run.rooms[run.at].foes[0].stunSteps = 1e6
      },
      steps: 290,
    }),
  "wick-fed": () =>
    by({
      lit: ["shortWick"],
      foes: [["candleback", 2, 90]],
      stage(run) {
        run.candles.wick.left = 0.12
        run.rooms[run.at].foes[0].stunSteps = 1e6
      },
      press: strikesFrom(108),
      steps: 200,
    }),
  "wick-and-dim": () =>
    by({
      lit: ["dimRelation", "shortWick"],
      foes: [
        ["candleback", 6, 90],
        ["biter", -7, 90],
      ],
      stage(run) {
        run.candles.wick.left = 0.2
        for (const foe of run.rooms[run.at].foes) foe.stunSteps = 1e6
      },
      steps: 180,
    }),
  "soup-served": () =>
    by({
      lit: ["secondHelping"],
      room: "weighHouse",
      floor: 15,
      column: 8,
      stage: serveSoon,
      steps: 560,
    }),
  "soup-broken": () =>
    by({
      lit: ["secondHelping"],
      room: "bellChamber",
      floor: 15,
      column: 8,
      stage: serveSoon,
      press(at, run) {
        const bowl = run.rooms[run.at].foes.find(
          ({ kind }) => kind === "tureen",
        )
        if (!bowl || at < 60) return {}
        const away = bowl.x - run.hero.x
        const isNear = Math.abs(away) < 130
        return {
          right: away > 60,
          left: away < -60,
          jump: isNear && at % 50 < 24,
          attack: isNear && at % 50 > 9 && at % 50 < 13,
        }
      },
      steps: 420,
    }),
} satisfies Record<string, () => Scene>
