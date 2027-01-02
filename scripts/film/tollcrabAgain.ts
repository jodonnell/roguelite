import { type Foe, setMood } from "@/src/sim/foes/foe"
import { echoIn, type Idea, thrownIn } from "@/src/sim/foes/tollcrabIdeas"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { tollcrab } from "@/src/sim/foes/tollcrab"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { beginFight } from "../../test/bot/judge"
import { createOneThing } from "../../test/bot/oneThing"
import { walkIn } from "../../test/bot/unhurt"
import { withIdea } from "../../test/sim/play"
import type { Scene } from "./scenes"
import { gameOf } from "./stage"

type Hands = (run: Run, crab: Foe, at: number) => Partial<Input>

/** Walks to a place, and stands there. */
const goTo = ({ hero }: Run, x: number): Partial<Input> => ({
  left: hero.x > x + 12,
  right: hero.x < x - 12,
})
const taps = (at: number) => at % 26 < 3
const isWaveNear = ({ shots, hero }: Run) =>
  shots.some(
    ({ x, vx, look }) =>
      look === "wave" &&
      (hero.x - x) * vx > 0 &&
      Math.abs(x - hero.x) < 11 * Math.abs(vx),
  )

/** Runs under the bell as it flies, and at the crab that has nothing on. */
const guest: Hands = (run, crab, at) => {
  const away = 470
  if (!crab.mind?.isOut) {
    const isDone = crab.attack !== "guest" && crab.attack !== ""
    return isDone ? {} : goTo(run, crab.x - away)
  }
  const isNear = Math.abs(crab.x - run.hero.x) < 190
  if (thrownIn(run)?.state !== "lies" || crab.mood !== "strike") {
    return {
      ...goTo(run, crab.x - 165),
      attack: isNear && taps(at),
      jump: isWaveNear(run),
    }
  }
  return { attack: isNear && taps(at) }
}

/** Jumps the first toll and its answer, and strikes the little bell in a later one. */
const echo: Hands = (run, crab, at) => {
  const little = echoIn(run)
  if (!little || crab.attack === "") return goTo(run, 560)
  if (crab.turns < 2) {
    return {
      ...goTo(run, 560),
      jump:
        isWaveNear(run) ||
        (crab.attack === "scuttle" && crab.mood === "strike"),
    }
  }
  const place = little.x - 110
  const isThere = Math.abs(run.hero.x - place) < 30
  const isRunAt = crab.attack === "scuttle" && crab.mood === "strike"
  return {
    ...goTo(run, place),
    ...(isThere && { left: false, right: at % 26 === 0 }),
    attack: isThere && little.state === "hums" && taps(at),
    jump:
      (isThere && isWaveNear(run)) ||
      (isRunAt && Math.abs(crab.x - run.hero.x) < 520),
  }
}

const meets = (
  idea: Idea,
  hero: HeroName,
  hands: Hands,
  steps: number,
): Scene => {
  const run = walkIn("tollcrab", hero, 3)
  withIdea(run, idea)
  const [crab] = run.rooms[run.at].foes
  return {
    game: gameOf(run),
    steps,
    step: (_, at) => stepRun(run, { ...NO_INPUT, ...hands(run, crab, at) }),
  }
}

/** One who is like a real player fights it from where it has so much health left. */
const fightsFrom = (part: number, hero: HeroName, steps: number): Scene => {
  const { run, bot } = beginFight({
    boss: "bellChamber",
    hero,
    seed: 1000,
    spent: 2000,
    way: "player",
  })
  const [crab] = run.rooms[run.at].foes
  while (crab.attack === "") stepRun(run, NO_INPUT)
  crab.health = tollcrab.health * part
  // Each crack is there before the next, and the last one is filmed.
  while (part < 0.5 && crab.cracks < 1) stepRun(run, NO_INPUT)
  return {
    game: gameOf(run),
    steps,
    isFirst: true,
    step: () => {
      run.hero.health = run.stats.health
      stepRun(run, bot.input())
    },
  }
}

/** One who only stands there and strikes meets its clap. */
const standsBy = (hero: HeroName, steps: number): Scene => {
  const run = walkIn("tollcrab", hero, 3)
  const hands = createOneThing(run, "strikes")
  const [crab] = run.rooms[run.at].foes
  const step = () => {
    run.hero.health = run.stats.health
    stepRun(run, hands.input())
  }
  while (crab.attack !== "clap") step()
  return { game: gameOf(run), steps, step }
}

/** One who rings its bell to the top, and is gone by then, has it hit itself. */
const stepsAway = (hero: HeroName, steps: number): Scene => {
  const { game, step: strike } = standsBy(hero, steps)
  const { run } = game.screen as Readonly<{ run: Run }>
  const [crab] = run.rooms[run.at].foes
  const side = run.hero.x < crab.x ? -1 : 1
  return {
    game,
    steps,
    step: (...at) => {
      if (crab.attack !== "clap") return strike(...at)
      return stepRun(run, {
        ...NO_INPUT,
        ...goTo(run, crab.x + side * 430),
      })
    },
  }
}

/** It does all that it can, one thing after the other, before a hero that nothing hurts. */
const acts = (cracks: number, rows: readonly (readonly string[])[]): Scene => {
  const run = walkIn("tollcrab", "bellguard", 3)
  const [crab] = run.rooms[run.at].foes
  const step = () => {
    run.hero.health = run.stats.health
    run.hero.safeSteps = 10
    stepRun(run, NO_INPUT)
  }
  while (!crab.isGrounded || crab.attack === "") step()
  // It loses its bell by itself, and then it is out of breath.
  crab.health = tollcrab.health * (1 - cracks * 0.34)
  while (crab.cracks < cracks) step()
  const waiting = [...rows]
  return {
    game: gameOf(run),
    steps: rows.flat().length * 170,
    step: () => {
      const isThrough = crab.mood === "idle" && crab.mind?.row.length === 0
      const [next, ...row] = (isThrough && waiting.shift()) || []
      if (next) {
        const middle = (run.rooms[run.at].grid[0].length * CELL) / 2
        Object.assign(crab, { x: middle, attack: next, vx: 0 })
        Object.assign(run.hero, { x: middle - 7 * CELL, vx: 0 })
        if (crab.mind) Object.assign(crab.mind, { row, hasHit: true })
        setMood(crab, "windup")
      }
      step()
    },
  }
}

/** The Tollcrab, before a family that has beaten it twice. */
export const tollcrabFilms: Readonly<Record<string, () => Scene>> = {
  "tollcrab-acts-whole": () =>
    acts(0, [["toll"], ["scuttle"], ["clap"], ["clapper"], ["peal"]]),
  "tollcrab-acts-cracked": () => acts(1, [["hang", "swing", "drop"]]),
  "tollcrab-acts-bare": () => acts(2, [["nip"], ["pounce"], ["pull"]]),
  "tollcrab-claps": () => standsBy("bellguard", 140),
  "tollcrab-misses": () => stepsAway("bellguard", 280),
  "tollcrab-swings": () => fightsFrom(0.66, "bellguard", 840),
  "tollcrab-bare": () => fightsFrom(0.33, "warhorse", 1300),
  "tollcrab-guest": () => meets("guest", "bellguard", guest, 480),
  "tollcrab-echo": () => meets("echo", "miller", echo, 980),
}
