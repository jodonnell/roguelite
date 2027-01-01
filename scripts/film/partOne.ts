import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { alone, inRoom, put, type Scene } from "./scenes"

/*
 * What foes and halls do with each other Below Stairs:
 * `npm run film bowled candle-spilled fuse-lured toad-called`.
 */

/** One that is awake, and looks at the hero. */
const awake = (
  run: Run,
  kind: FoeName,
  where: Readonly<{ away: number; health: number }>,
) => {
  const foe = put(run, kind, where)
  Object.assign(foe, { stunSteps: 0, facing: -1 })
  return foe
}

/** A pie bowls a pot at the hero, who strikes it back or is bowled over. */
const skittles = (isAnswered: boolean) => (): Scene =>
  inRoom({
    steps: 260,
    stage(run) {
      alone(run)
      awake(run, "crumbailiff", { away: 9, health: 60 })
      awake(run, "sloshpot", { away: 10.5, health: 40 })
    },
    press: (_, run) => {
      const pot = run.rooms[run.at].foes.find(({ kind }) => kind === "sloshpot")
      const isNear = pot !== undefined && pot.x - run.hero.x < 4 * CELL
      return { attack: isAnswered && isNear && run.step % 12 < 3 }
    },
  })

/** It falls before it charged, and its candle comes down on whoever stays. */
const candleSpilled = (): Scene =>
  inRoom({
    steps: 130,
    stage(run) {
      alone(run)
      run.gone = 3
      awake(run, "candleback", { away: 2, health: 4 })
    },
    press: (at) => ({ attack: at > 10 && at < 14, left: at > 42 && at < 62 }),
  })

/** It is lured over the fuse of the wedding. */
const fuseLured = (): Scene =>
  inRoom({
    room: "wickWalk",
    column: 14,
    floor: 16,
    steps: 260,
    stage(run) {
      run.rooms[run.at].foes = []
      awake(run, "candleback", { away: 9, health: 60 })
      awake(run, "crumbailiff", { away: 15, health: 40 })
    },
    press: (at) => ({ jump: at > 40 && at < 62 }),
  })

/** "Next, please." */
const toadCalled = (): Scene =>
  inRoom({
    room: "toadstools",
    column: 23,
    floor: 12,
    steps: 150,
    stage(run) {
      run.rooms[run.at].foes = []
      put(run, "crumbailiff", { away: -6, health: 40 }).stunSteps = 400
    },
    press: (at) => ({
      right: at < 4,
      jump: at > 10 && at < 26,
      attack: at > 20 && at < 24,
      up: at > 10 && at < 30,
    }),
  })

export const partOneFilms = {
  bowled: skittles(true),
  "bowled-over": skittles(false),
  "candle-spilled": candleSpilled,
  "fuse-lured": fuseLured,
  "toad-called": toadCalled,
}
