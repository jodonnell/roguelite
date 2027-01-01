import type { Foe } from "@/src/sim/foes/foe"
import { setHollow } from "@/src/sim/foes/nobodyMind"
import { isOpen } from "@/src/sim/foes/opening"
import type { FoeName } from "@/src/sim/foes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../../test/bot/bot"
import { walkIn } from "../../test/bot/unhurt"
import { facingHim, him, lightAt } from "../../test/sim/foes/underTheBed"
import { chased, huntOf } from "../../test/sim/hunter/hunts"
import { enterRoom } from "@/src/sim/doors"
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

/** The hunter has come into a room without anybody else. */
const isHunted = (): Fight => {
  const run = chased({ seed: 5 })
  run.gold = 412
  const hunter = huntOf(run)
  enterRoom(run, run.at, run.castle.rooms[run.at].exits[0].door)
  const { foe } = hunter
  Object.assign(hunter, { room: run.at, to: null })
  run.rooms[run.at].foes = [foe]
  Object.assign(foe, { x: run.hero.x + 420, y: run.hero.y - 40 })
  Object.assign(run.hero, { safeSteps: 0 })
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
  "open-floor-tollcrab": fullFloor,
  "open-eiderdowager": opening(fights("eiderdowager")),
  "open-tallboyar": opening(fights("tallboyar")),
  "open-hundredwight": opening(fights("hundredwight")),
  "open-bridegone": opening(fights("bridegone")),
  "open-stenotaph": opening(fights("stenotaph")),
  "open-notarantula": opening(fights("notarantula")),
  "open-huffkin": opening(fights("huffkin")),
  "open-butlerfly": opening(fights("butlerfly")),
  "open-insomniarch": opening(keepsStill),
  "open-nobody": opening(findsNobody),
  "open-hunter": opening(isHunted),
}
