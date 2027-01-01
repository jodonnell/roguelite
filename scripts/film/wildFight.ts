import type { Input } from "@/src/sim/input"
import { createFoe } from "@/src/sim/stepFoes"
import type { FoeName } from "@/src/sim/foes"
import { createFun } from "@/src/sim/fun"
import type { FunName } from "@/src/sim/fun/fun"
import { shouts } from "@/src/sim/fun/boo"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { CELL } from "@/src/sim/grid"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import type { Scene } from "./stage"

/*
 * The two ideas of docs/reports/wild-fight.md, for `npm run film wild-`. A bot fights as
 * ever, and only the key that is new is pressed for it.
 */

/** What the bot presses. It thinks ahead with the run itself, and would use up the idea. */
const thoughtOf = (run: Run, bot: ReturnType<typeof createBot>) => {
  const { fun } = run
  run.fun = undefined
  const input = bot.input()
  run.fun = fun
  return input
}

/** Dashes once there is enough to break, and shouts when somebody is about to strike. */
const pressFor = (run: Run): Partial<Input> => {
  const { fun, hero } = run
  const isNow = run.step % 2 === 0
  if (fun?.name === "crack") {
    const net = fun.cracks.find(({ size, age }) => size >= 5 && age > 20)
    if (!net || hero.move === "dash") return {}
    const way = net.x < hero.x
    return { dash: isNow, left: way, right: !way, attack: false }
  }
  if (fun?.name !== "boo" || fun.rest > 0) return {}
  const { ahead } = shouts[run.ringer.hero]
  const isReady = run.rooms[run.at].foes.some(
    ({ mood, moodSteps, x, y }) =>
      mood === "windup" &&
      moodSteps > 14 &&
      (x - hero.x) * hero.facing > 0 &&
      Math.hypot(x - hero.x, (y - hero.y) * 0.8) < ahead * 0.9,
  )
  return isReady ? { down: isNow, jump: false, attack: false } : {}
}

const CAST: readonly (readonly [kind: FoeName, away: number, up?: number])[] = [
  ["candleback", 6],
  ["sloshpot", 11],
  ["candleback", 14],
  ["biter", 9, 4],
  ["candleback", -7],
  ["sloshpot", -11],
]

const fight = (fun: FunName, hero: HeroName, steps: number) => (): Scene => {
  const run = runInRoom("bookStairs", hero, 3)
  run.ringer = { ...run.ringer, quirk: "goodNapper" }
  const [x, y] = [32.5 * CELL, 34 * CELL]
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, facing: 1 })
  run.hero.isGrounded = true
  run.fun = createFun(fun)
  const room = run.rooms[run.at]
  const fill = () => {
    room.foes.push(
      ...CAST.slice(0, 6 - room.foes.length).map(([kind, away, up = 0], i) => {
        const foe = createFoe(
          kind,
          1000 + run.step * 10 + i,
          x + away * CELL,
          y - up * CELL,
        )
        foe.health *= 2
        return foe
      }),
    )
  }
  room.foes = []
  room.props = []
  room.pieces = []
  room.siege = null
  fill()
  room.lostFoes = 99
  const bot = createBot(run, LEVELS.decent, { random: 5 })
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step(buttons) {
      run.hero.health = run.stats.health
      // Nobody leaves by a door: there is nothing behind it here.
      run.hero.x = Math.min(x + 15 * CELL, Math.max(x - 15 * CELL, run.hero.x))
      if (room.foes.length < 2) fill()
      stepRun(run, { ...buttons, ...thoughtOf(run, bot), ...pressFor(run) })
    },
    skips: 20,
    steps,
  }
}

const names = Object.keys(heroes) as HeroName[]
export const wildFights: Record<string, () => Scene> = Object.fromEntries(
  (["crack", "boo"] as const).flatMap((fun) =>
    names.map((hero) => [`wild-${fun}-${hero}`, fight(fun, hero, 300)]),
  ),
)
