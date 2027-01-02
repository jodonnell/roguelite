import type { FurnitureName } from "@/src/sim/furniture"
import { createFoe } from "@/src/sim/stepFoes"
import { CELL } from "@/src/sim/grid"
import { NO_INPUT } from "@/src/sim/input"
import { type PairName, pairs } from "@/src/sim/pairs"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { clone } from "@/test/bot/clone"
import { inRoom, type Scene } from "./stage"

/*
 * What tells by itself what it is about to do, beside the traps: furniture that comes
 * down or sets off, and what two foes do together.
 */

const pieceFilm = (kind: FurnitureName, room: RoomName, state: string) => () =>
  inRoom({
    room,
    stage(run) {
      const here = run.rooms[run.at]
      here.foes = []
      const piece = here.pieces.find((one) => one.kind === kind)
      if (!piece) return
      const x = piece.homeX - 4 * CELL
      Object.assign(run.hero, { x, wasX: x, y: piece.homeY, wasY: piece.homeY })
    },
    after(at, run) {
      const piece = run.rooms[run.at].pieces.find((one) => one.kind === kind)
      run.hero.health = run.stats.health
      if (piece && at === 20) Object.assign(piece, { state, steps: 0 })
    },
    steps: 130,
  })

const LOOKS_FOR = 400
const AWAY = [3, 5, 7, 9, -3, -5, 11, -7]

const stagePair = (run: Run, name: PairName, lead: number, mate: number) => {
  const { leads, mates } = pairs[name]
  const { x, y } = run.hero
  const team = [
    createFoe(leads[0], 901, x + lead * CELL, y),
    createFoe(mates[0], 902, x + mate * CELL, y),
  ]
  for (const [i, foe] of team.entries()) {
    foe.bond = { pair: name, mate: 902 - i, isLead: i === 0, beat: 0 }
    foe.attack = name
    foe.facing = foe.x > x ? -1 : 1
  }
  run.rooms[run.at].foes = team
}

/** When they warn, if they stand like that. */
const warnsAt = (run: Run) => {
  const own = clone(run)
  for (let at = 0; at < LOOKS_FOR; at += 1) {
    stepRun(own, NO_INPUT)
    own.hero.health = own.stats.health
    const team = own.rooms[own.at].foes
    if (!team.some(({ bond }) => bond)) return null
    if (team.some(({ mood }) => mood === "windup")) return at
  }
  return null
}

const pairFilm = (name: PairName) => (): Scene => {
  let skips = 0
  const scene = inRoom({
    stage(run) {
      for (const lead of AWAY)
        for (const mate of AWAY) {
          if (mate === lead) continue
          stagePair(run, name, lead, mate)
          const at = warnsAt(run)
          if (at === null) continue
          skips = Math.max(0, at - 20)
          return
        }
      throw new Error(`they never do ${name}`)
    },
    after(_, run) {
      run.hero.health = run.stats.health
    },
    steps: 200,
  })
  return { ...scene, skips }
}

export const thingFilms: Readonly<Record<string, () => Scene>> = {
  "piece-iron": pieceFilm("flatIron", "giantTable", "warns"),
  "piece-ram": pieceFilm("toyRam", "fineDesk", "warns"),
  "piece-mouseTrap": pieceFilm("mouseTrap", "hungryLoft", "creaks"),
  "piece-cheese": pieceFilm("cheese", "crookedClimb", "leans"),
  ...Object.fromEntries(
    (Object.keys(pairs) as PairName[]).map((name) => [
      `pair-${name}`,
      pairFilm(name),
    ]),
  ),
}
