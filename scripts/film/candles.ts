import type { CandleName } from "@/src/sim/candles"
import { createCandles } from "@/src/sim/candles/candles"
import { CELL } from "@/src/sim/grid"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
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

export const candleFilms = {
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
