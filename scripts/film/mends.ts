import type { FoeName } from "@/src/sim/foes"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import { createOneThing } from "../../test/bot/oneThing"
import { atBoss } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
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
    press: (at) => ({ attack: at > 10 && at < 60 && at % 18 < 3 }),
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

/** What was mended in fights. */
export const mendFilms: Readonly<Record<string, () => Scene>> = {
  "last-puddlewick": lastAct("puddlewick"),
  "last-crumbailiff": lastAct("crumbailiff"),
  "greets-buttress": greets,
  "bounces-tollcrab": bounces("bellChamber"),
  "bounces-duet": bounces("organLoft"),
  "bounces-eiderdowager": bounces("dryingLoft"),
  "bounces-stenotaph": bounces("recordHall"),
}
