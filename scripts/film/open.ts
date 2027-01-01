import type { Foe } from "@/src/sim/foes/foe"
import { setHollow } from "@/src/sim/foes/nobodyMind"
import { isOpen } from "@/src/sim/foes/opening"
import type { FoeName } from "@/src/sim/foes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { createFoe } from "@/src/sim/stepFoes"
import { launch } from "@/src/sim/shots"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { walkIn } from "../../test/bot/unhurt"
import { facingHim, him, lightAt } from "../../test/sim/foes/underTheBed"
import { beginNamed } from "../sounds/playing"
import type { Scene } from "./scenes"
import { gameOf } from "./stage"

/*
 * Each lord as it lies open for the first time, with what is right before and after it.
 * The same fight is fought twice, first to find out when that is.
 */

const BEFORE = 50
const AFTER = 40
const LONGEST = 4000

type Fight = Readonly<{ run: Run; foe: Foe; input: () => Input }>

const lordIn = ({ rooms, at }: Run, name: FoeName): Foe => {
  const foe = rooms[at].foes.find(({ kind }) => kind === name)
  if (!foe) throw new Error(`No ${name} is there`)
  return foe
}

const withBot = (run: Run, foe: Foe): Fight => {
  const bot = createBot(run, LEVELS.decent, { random: 5 })
  return { run, foe, input: () => bot.input() }
}

/** It has only so much of its health left. */
const fights =
  (name: FoeName, health = 1) =>
  (): Fight => {
    const run = walkIn(name, "bellguard", 3)
    const foe = lordIn(run, name)
    foe.health *= health
    return withBot(run, foe)
  }

/** Whoever is quiet enough sees him doze off. */
const keepsStill = (): Fight => {
  const run = walkIn("insomniarch", "bellguard", 3)
  const foe = lordIn(run, "insomniarch")
  foe.health *= 0.6
  const input = () => ({ ...NO_INPUT, right: run.hero.x < foe.x - 260 })
  return { run, foe, input }
}

/** The lamp has come over to where he thought that it was dark. */
const findsNobody = (): Fight => {
  const run = facingHim()
  const foe = him(run)
  foe.x = 820
  lightAt(run, foe.x)
  setHollow(foe, { unseen: 0 })
  let at = 0
  Object.assign(run.hero, { x: 420, facing: 1 })
  const input = () => {
    at += 1
    if (at === BEFORE) setHollow(foe, { unseen: 1000 })
    return { ...NO_INPUT, right: at > 70 && run.hero.x < foe.x - 150 }
  }
  return { run, foe, input }
}

/** A pudding comes back to him, and all that he carries begins to sway. */
const getsPudding = (): Fight => {
  const run = walkIn("butlerfly", "bellguard", 3)
  const foe = lordIn(run, "butlerfly")
  for (let i = 0; i < 900 && ["", "wake"].includes(foe.attack); i += 1) {
    stepRun(run, NO_INPUT)
  }
  let at = 0
  const input = () => {
    at += 1
    const { x, y, height } = foe
    if (at === BEFORE) {
      Object.assign(run.hero, { x: x - 420, y, facing: 1 })
      const thrown = {
        look: "pudding",
        size: 40,
        damage: 1,
        gravity: 0,
      } as const
      const from = { x: x - 60, y: y - height / 2, vx: 12, vy: 0 }
      launch(run, { ...thrown, ...from, isFriendly: true })
    }
    const isNear = run.hero.x > x - 130
    return {
      ...NO_INPUT,
      right: at > 90 && !isNear,
      attack: isNear && at % 30 < 3,
    }
  }
  return { run, foe, input }
}

/** The hunter, in a hall where nobody else is. */
const isHunted = (): Fight => {
  const run = walkIn("tollcrab", "bellguard", 3)
  run.hunter = null
  const { x, y } = run.hero
  const foe = createFoe("vespergilt", 1, x + 420, y - 60)
  run.rooms[run.at].foes = [foe]
  return withBot(run, foe)
}

const stepOf = ({ run, input }: Fight) => {
  run.hero.health = run.stats.health
  stepRun(run, input())
}

/** The steps in which it opens, and shuts again. */
const firstOpening = (begin: () => Fight) => {
  const fight = begin()
  const isSo = () => isOpen(fight.foe, fight.run)
  let from = 0
  while (!isSo() && from < LONGEST) {
    stepOf(fight)
    from += 1
  }
  let to = from
  while (isSo() && to < from + 300) {
    stepOf(fight)
    to += 1
  }
  return { from, to }
}

const opening = (begin: () => Fight) => (): Scene => {
  const { from, to } = firstOpening(begin)
  const fight = begin()
  const begins = Math.max(0, from - BEFORE)
  for (let i = 0; i < begins; i += 1) stepOf(fight)
  return {
    game: gameOf(fight.run),
    steps: to - begins + AFTER,
    step: () => stepOf(fight),
  }
}

/** A part of a fight, from this step on. */
const part = (begin: () => Fight, from: number, steps: number) => () => {
  const fight = begin()
  for (let i = 0; i < from; i += 1) stepOf(fight)
  return { game: gameOf(fight.run), steps, step: () => stepOf(fight) }
}

/** Chips come down as waves run back from the walls, and the last ones still stand. */
const fullFloor = (): Scene => {
  const run = walkIn("tollcrab", "bellguard", 3)
  const foe = lordIn(run, "tollcrab")
  const still = { ...NO_INPUT }
  const begin = (attack: string) => {
    Object.assign(foe, { attack, mood: "windup", moodSteps: 0, cracks: 1 })
  }
  const step = (_: unknown, at: number) => {
    run.hero.health = run.stats.health
    Object.assign(run.hero, { safeSteps: 9, x: 300 })
    if (at === -200 || at === 75) begin("peal")
    if (at === 0) begin("toll")
    stepRun(run, still)
  }
  for (let i = -200; i < 0; i += 1) step(null, i)
  return { game: gameOf(run), steps: 220, step }
}

export const openFilms: Readonly<Record<string, () => Scene>> = {
  "open-tollcrab": opening(fights("tollcrab")),
  "open-late-tollcrab": part(fights("tollcrab", 0.5), 400, 900),
  // Many shots in the air, and danger drawn with thorns.
  "open-thorns-butlerfly": () => ({
    ...opening(getsPudding)(),
    hasThorns: true,
  }),
  "open-heard-tollcrab": () => {
    const { run, step } = beginNamed("fight-open-tollcrab")
    return { game: gameOf(run), steps: 20 * STEPS_PER_SECOND, step }
  },
  "open-floor-tollcrab": fullFloor,
  "open-eiderdowager": opening(fights("eiderdowager")),
  "open-tallboyar": opening(fights("tallboyar")),
  "open-hundredwight": opening(fights("hundredwight")),
  "open-bridegone": opening(fights("bridegone")),
  "open-stenotaph": opening(fights("stenotaph")),
  "open-notarantula": opening(fights("notarantula")),
  "open-huffkin": opening(fights("huffkin")),
  "open-butlerfly": opening(getsPudding),
  "open-insomniarch": opening(keepsStill),
  "open-nobody": opening(findsNobody),
  "open-hunter": opening(isHunted),
}
