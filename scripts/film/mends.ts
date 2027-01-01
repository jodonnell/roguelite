import type { FoeName } from "@/src/sim/foes"
import { setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import { handOf } from "@/src/sim/tricks/bought/helpingHand"
import { crown } from "@/src/sim/champions/crown"
import { createOneThing } from "../../test/bot/oneThing"
import { chase } from "../../test/bot/reach"
import { atBoss } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import { alone, inRoom, put, type Scene } from "./scenes"

/** Somebody does nothing but bounce on a lord, until that has had enough. */
const bounces = (hall: RoomName) => (): Scene => {
  const run = atBoss(hall)
  const hands = createOneThing(run, "bounces")
  const bounced = () =>
    run.rooms[run.at].foes.some(
      (foe) => kindOf(foe.kind).isBoss && foe.bounces > 0,
    )
  // It begins right before the first.
  for (let i = 0; i < 3000 && !bounced(); i += 1) {
    run.hero.health = run.stats.health
    stepRun(run, hands.input())
  }
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 210,
    step() {
      run.hero.health = run.stats.health
      stepRun(run, hands.input())
    },
  }
}

/** One falls before it has struck, while the hero stands where a blow was dealt from. */
const lastAct = (mark: FoeName) => (): Scene =>
  inRoom({
    steps: 130,
    stage(run) {
      alone(run)
      const foe = put(run, mark, { away: 2, health: 4 })
      foe.stunSteps = 0
      foe.facing = -1
    },
    press: (at) => ({ attack: at > 10 && at < 14 }),
  })

/** It sees somebody from far away, and greets them. */
const greets = (): Scene =>
  inRoom({
    column: 32,
    steps: 170,
    stage(run) {
      alone(run)
      const foe = put(run, "buttress", { away: 10, health: 40 })
      foe.stunSteps = 0
      foe.facing = -1
    },
    press: (at) => ({ jump: at > 66 && at < 84, right: at > 66 && at < 90 }),
  })

/** Somebody strikes at a guard until that gives way. */
const atGuard = (mark: FoeName, hero: HeroName) => (): Scene =>
  inRoom({
    hero,
    steps: 200,
    stage(run) {
      alone(run)
      const foe = put(run, mark, { away: 2, health: 90 })
      foe.stunSteps = 0
      foe.facing = -1
      run.hero.safeSteps = 1000
    },
    press: (at) => ({ attack: at > 10 && at % 20 < 3 }),
  })

/** The great hand sweeps by behind foes that are about to strike. */
const handBehind = (): Scene =>
  inRoom({
    steps: 60,
    stage(run) {
      alone(run)
      run.levels = { helpingHand: 2 }
      const { x, y } = run.hero
      for (const [mark, away] of [
        ["puddlewick", 3],
        ["candleback", 7],
      ] as const) {
        const foe = put(run, mark, { away, health: 400 })
        Object.assign(foe, { stunSteps: 0, facing: -1 })
        setMood(foe, "windup")
      }
      run.hero.safeSteps = 1000
      const from = x - 400
      const hand = { x: from, wasX: from, y: y + 10, way: 1, from } as const
      handOf(run).hand = { ...hand, struck: [50, 51], turns: 0 }
    },
  })

/** Somebody goes after one that keeps out of reach, until that has no breath left. */
const goesAfter =
  (kind: FoeName, hero: HeroName, isCrowned = false) =>
  (): Scene => {
    const run = runInRoom("bookStairs", hero, 3)
    Object.assign(run.hero, { x: 36 * CELL, y: 34 * CELL })
    alone(run)
    const plain = put(run, kind, { away: 5, health: 60, up: 3 })
    const foe = isCrowned ? crown(plain) : plain
    foe.stunSteps = 0
    run.rooms[run.at].foes = [foe]
    const step = () => {
      run.hero.health = run.stats.health
      run.hero.safeSteps = 2
      stepRun(run, chase(run, foe))
    }
    // It begins when half of its breath is gone.
    for (let i = 0; i < 3000 && foe.panted < 50; i += 1) step()
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps: 300,
      step,
    }
  }

/** The sand of an egg timer runs down, with a hero below who looks on. */
const sandRuns = (): Scene =>
  inRoom({
    room: "eggTimer",
    column: 8,
    floor: 16,
    steps: 470,
    skips: 20,
    stage(run) {
      run.rooms[run.at].foes = []
    },
    before(run) {
      run.hero.safeSteps = 1000
      for (const piece of run.rooms[run.at].pieces) {
        if (piece.kind === "sand")
          Object.assign(piece, { state: "runs", steps: 0 })
      }
    },
  })

/** What was mended in fights. */
export const mendFilms: Readonly<Record<string, () => Scene>> = {
  "sand-runs": sandRuns,
  "last-puddlewick": lastAct("puddlewick"),
  "last-crumbailiff": lastAct("crumbailiff"),
  "greets-buttress": greets,
  "hand-behind": handBehind,
  "guard-pewter": atGuard("pewter", "foxglove"),
  "guard-hatboa": atGuard("hatboa", "bellguard"),
  "winded-dandelord": goesAfter("dandelord", "bellguard", true),
  "winded-skylurk": goesAfter("skylurk", "foxglove"),
  "bounces-tollcrab": bounces("bellChamber"),
  "bounces-duet": bounces("organLoft"),
  "bounces-eiderdowager": bounces("dryingLoft"),
  "bounces-stenotaph": bounces("recordHall"),
}
