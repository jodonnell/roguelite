import type { Foe } from "@/src/sim/foes/foe"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import {
  begin,
  facingHim,
  him,
  standBy,
  takesNotes,
} from "../../test/sim/foes/taking"
import { createBot, LEVELS } from "../../test/bot/bot"
import type { Scene } from "./scenes"
import { gameOf } from "./stage"

/** One who knows what to do, by what he does and how far he is away. */
type Press = (foe: Foe, away: number, run: Run) => Partial<Input>

/** Somebody who knows the answer, on the page after so many cracks. */
const knows = (cracks: number, start: (run: Run) => void, press: Press) => {
  const run = facingHim("bellguard")
  standBy(run, -118)
  if (cracks > 0) {
    him(run).health *= 0.99 - cracks / 3
    him(run).moodSteps = -10_000
    stepRun(run, NO_INPUT)
    for (let i = 0; i < 90 && him(run).attack === "crack"; i += 1)
      stepRun(run, NO_INPUT)
  }
  him(run).cracks = cracks
  start(run)
  return {
    game: gameOf(run),
    steps: 420,
    step() {
      const foe = him(run)
      const input = press(foe, foe.x - run.hero.x, run)
      stepRun(run, { ...NO_INPUT, ...input })
    },
  } satisfies Scene
}
const strikes = (run: Run) => ({ attack: run.step % 22 < 3 })
const goTo = (run: Run, x: number, near = 20) => ({
  left: run.hero.x > x + near,
  right: run.hero.x < x - near,
})

/** Gives him blows as he writes, and the rest from the other side. */
const quotes = () => {
  return knows(
    0,
    (run) => takesNotes(run, "reads"),
    (foe, away, run) =>
      foe.attack === "notes" && foe.moodSteps < 74
        ? strikes(run)
        : foe.attack === "caught" && foe.moodSteps > 60
          ? Math.abs(away) > 150
            ? goTo(run, foe.x, 130)
            : strikes(run)
          : goTo(run, 420),
  )
}

/** Waits by its own blows until he jumps, and gets away from under him. */
const drawsBack = () => {
  let spot = 0
  return knows(
    1,
    (run) => {
      spot = run.hero.x
      takesNotes(run, "stamp")
      standBy(run, -118)
    },
    (foe, _, run) =>
      foe.attack === "notes" && foe.moodSteps < 74
        ? strikes(run)
        : foe.attack === "stamp" && foe.mood === "windup"
          ? goTo(run, spot - 40)
          : foe.attack === "stamp" || foe.attack === "caught"
            ? goTo(run, spot - 420)
            : {},
  )
}

/** Goes back to where he has come down before, and off again. */
const bothLeap = () => {
  let spot = 0
  let leaps = 0
  return knows(
    2,
    (run) => {
      standBy(run, -420)
      him(run).attack = "ready"
      him(run).mood = "idle"
      him(run).clerk = {
        ...him(run).clerk!,
        row: ["stamp", "rule", "stamp"],
      }
    },
    (foe, _, run) => {
      if (foe.attack === "stamp" && foe.mood === "strike") {
        if (foe.moodSteps === 1) {
          leaps += 1
          if (leaps === 1) spot = run.hero.x
        }
        return goTo(run, leaps === 1 ? spot + 330 : spot + 420)
      }
      if (foe.attack === "rule" && foe.mood === "windup")
        return { jump: foe.moodSteps > 38 }
      return leaps === 1 ? goTo(run, spot + 20) : {}
    },
  )
}

/** One attack, from its first step. */
const shows =
  (attack: string, idea: "stop" | "stays" | null = null) =>
  () => {
    const run = facingHim("bellguard", idea)
    standBy(run, -300)
    begin(run, attack)
    return {
      game: gameOf(run),
      steps: 130,
      step: () => stepRun(run, NO_INPUT),
    } satisfies Scene
  }

/** A whole fight, as a player has it, who was given more blood than is fair. */
const fights = () => {
  const run = facingHim("bellguard")
  standBy(run, -420)
  him(run).attack = "ready"
  him(run).mood = "idle"
  him(run).moodSteps = 0
  const bot = createBot(run, LEVELS.player, { random: 5 })
  return {
    game: gameOf(run),
    steps: 2400,
    step() {
      run.hero.health = Math.max(run.hero.health, run.stats.health / 2)
      stepRun(run, bot.input())
    },
  } satisfies Scene
}

/** The last blow, and what becomes of him. */
const ends = () => {
  const run = facingHim("bellguard")
  standBy(run, -118)
  him(run).health = 1
  return {
    game: gameOf(run),
    steps: 260,
    step: (_, at) => stepRun(run, { ...NO_INPUT, attack: at === 10 }),
  } satisfies Scene
}

/** What is written is done again: to him. */
export const stenotaphFilms: Readonly<Record<string, () => Scene>> = {
  "stenotaph-fight": fights,
  "stenotaph-ends": ends,
  "stenotaph-quotes": quotes,
  "stenotaph-back": drawsBack,
  "stenotaph-both": bothLeap,
  "stenotaph-cross": shows("cross"),
  "stenotaph-rule": shows("rule"),
  "stenotaph-flop": shows("flop"),
  "stenotaph-stop": shows("stop", "stop"),
  "stenotaph-stays": shows("stays", "stays"),
}
