import type { Ringer } from "@/src/sim/ringers"
import { statsOf } from "@/src/sim/ringers"
import { placeFellows } from "@/src/sim/fellows"
import type { FellowsName } from "@/src/sim/fellows/fellows"
import { CELL } from "@/src/sim/grid"
import { stepRun } from "@/src/sim/run"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { newRun } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import { alone, inRoom, put, type Scene } from "./stage"

/*
 * The two ideas about the family: see docs/reports/wild-family.md.
 */

const PAINTS = 200
const TANSY: Ringer = {
  name: "Tansy Pepperpot",
  hero: "magpie",
  quirk: "storyteller",
}
const ODALYS: Ringer = {
  name: "Odalys Pepperpot",
  hero: "grandmother",
  quirk: "storyteller",
}
const BARNABY: Ringer = {
  name: "Barnaby Underbell",
  hero: "bellguard",
  quirk: "storyteller",
}
const JORY: Ringer = {
  name: "Jory Bellweather",
  hero: "foxglove",
  quirk: "storyteller",
}

const begin = (run: Run, name: FellowsName) => {
  run.ringer = TANSY
  run.stats = { ...statsOf(TANSY, {}), health: 400 }
  run.hero.health = 400
  const all = [ODALYS, BARNABY, JORY]
  placeFellows(run, {
    name,
    waiting:
      name === "piggyback" ? all.map((ringer) => ({ ringer, hopes: 2 })) : [],
    ready: name === "relief" ? [ODALYS, BARNABY] : [],
  })
}

/** Whoever plays this runs to the nearest, and strikes at it. */
const fights = (run: Run, at: number, to?: { x: number }) => {
  const { hero } = run
  const near = (foe: Foe) => Math.abs(foe.x - hero.x)
  const [foe] = run.rooms[run.at].foes.toSorted((a, b) => near(a) - near(b))
  const aim = to ?? foe
  if (!aim) return {}
  const away = aim.x - hero.x
  // She hits with the tip, and steps back from who comes too near.
  const reach = run.ringer.hero === "grandmother" ? 150 : 95
  const isFar = Math.abs(away) > (to ? 20 : reach)
  if (!to && reach > 100 && Math.abs(away) < 90)
    return { left: away > 0, right: away < 0 }
  return {
    left: away < 0 && (isFar || hero.facing > 0),
    right: away > 0 && (isFar || hero.facing < 0),
    attack: !to && !isFar && at % 18 < 4,
  }
}

const inHall = (
  name: FellowsName,
  steps: number,
  play: (run: Run, at: number) => object,
): Scene => {
  const scene = inRoom({
    hero: "magpie",
    room: "bellChamber",
    floor: 15,
    column: 11,
    steps: PAINTS + steps,
    skips: PAINTS - 20,
    stage(run) {
      alone(run)
      begin(run, name)
    },
    press: (at, run) => (at < PAINTS ? {} : play(run, at - PAINTS)),
  })
  return scene
}

const wave = (run: Run, kinds: readonly (readonly [Foe["kind"], number])[]) => {
  for (const [kind, away] of kinds) {
    const foe = put(run, kind, { away, health: 55 })
    foe.id = 1000 + run.step * 10 + away
    foe.stunSteps = 0
  }
}

/** One after the other climbs up, and they fight to both sides, until a hit. */
const piggyback = () =>
  inHall("piggyback", 1200, (run, at) => {
    const { fellows, hero } = run
    if (!fellows) return {}
    if (at === 0) {
      fellows.sitters.forEach((sitter, i) => {
        sitter.room = run.at
        const x = hero.x + [5, 9, 13][i] * CELL
        Object.assign(sitter.hero, { x, wasX: x, y: hero.y, wasY: hero.y })
        sitter.hasCalled = false
      })
    }
    if (at === 210)
      wave(run, [
        ["sloshpot", 7],
        ["candleback", -7],
        ["yolkel", -9],
      ])
    if (at === 560)
      wave(run, [
        ["sloshpot", -7],
        ["biter", 8],
        ["candleback", 9],
      ])
    hero.safeSteps = at < 640 || at > 700 ? 2 : 0
    const down = fellows.sitters.find(({ mood }) => mood !== "rides")
    return at < 30
      ? {}
      : fights(run, at, down && at < 1100 ? down.hero : undefined)
  })

/** It gets too much for Tansy, and Odalys comes down into the middle of it. */
const relief = () =>
  inHall("relief", 1200, (run, at) => {
    const { hero, stats } = run
    if (at === 60)
      wave(run, [
        ["sloshpot", 7],
        ["candleback", -7],
        ["biter", 9],
      ])
    if (at === 200) hero.health = stats.health * 0.3
    if (at === 640)
      wave(run, [
        ["sloshpot", 7],
        ["candleback", -7],
        ["yolkel", 10],
      ])
    if (at === 830) hero.health = stats.health * 0.3
    hero.safeSteps = 2
    const isPulling = (at > 290 && at < 345) || (at > 900 && at < 955)
    return isPulling ? { up: true } : at < 70 ? {} : fights(run, at)
  })

/** The first steps of a run, as it is played. */
const first = (name: FellowsName) => (): Scene => {
  const run = newRun({ seed: 7, gone: 4, ringer: TANSY })
  begin(run, name)
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: PAINTS + 200,
    skips: PAINTS - 40,
    step: (buttons) => stepRun(run, buttons),
  }
}

export const fellowsFilms = {
  "fellows-piggyback": piggyback,
  "fellows-relief": relief,
  "fellows-first-piggyback": first("piggyback"),
  "fellows-first-relief": first("relief"),
} satisfies Record<string, () => Scene>
