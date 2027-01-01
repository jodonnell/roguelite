import { crowned } from "@/src/sim/champions/court"
import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { isLord } from "@/src/sim/lords"
import type { Hat } from "@/src/sim/lucky/luck"
import { inPlaceOf } from "@/src/sim/newcomers"
import { lordsOf } from "@/src/sim/parts"
import { type Keeper, shuffled } from "@/src/sim/random"
import { nextIdIn } from "@/src/sim/room"
import { rooms as templates } from "@/src/sim/rooms"
import { spotsIn } from "@/src/sim/secrets/places"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { hallsForWayHome } from "@/src/sim/waysOn"
import { hatOf, scoresOpen } from "./lost"
import { putHatOn } from "./marked"
import { payFor, type ScoreVow, type Vow, type VowKind } from "./vow"
import { isWonBy } from "./won"

/** A lord is worth more than any other. */
const SHARES = { lord: 0.5, other: 0.33 }
/** So high over the floor one that flies has its feet. */
const FLIES_AT = 2 * CELL

/** The hall of the lord whom somebody has promised to beat, if it is in this part. */
export const hallOf = (vow: Vow | undefined, part: number) =>
  vow?.kind === "score" && vow.part === part && isLord(vow.foe)
    ? lordsOf(part).find((hall) =>
        templates[hall].picture.includes(foes[vow.foe].mark),
      )
    : undefined

/** One of its kind that can be told from all others. */
const mark = (run: Run, room: number, foe: Foe, of: Hat): Foe => {
  const here = run.rooms[room]
  const lord = crowned(
    foe,
    here,
    here.doors.map(({ box }) => box),
  )
  return putHatOn(lord ?? foe, of)
}

/** In place of whom it can be in this room: of one of its own kind, if there is any. */
const swapIn = (run: Run, room: number, kind: FoeName, of: Hat): boolean => {
  const here = run.rooms[room]
  const isSame = (foe: Foe) => Number(foe.kind === kind)
  const all = here.foes
    .filter(({ reign }) => !reign)
    .toSorted((a, b) => isSame(b) - isSame(a))
  const others = all.flatMap((foe) => inPlaceOf(here, foe, kind) ?? [])
  const marked = others.map((foe) => mark(run, room, foe, of))
  const best = marked.find(({ reign }) => reign) ?? marked[0]
  if (!best) return false
  here.foes = here.foes.map((foe) => (foe.id === best.id ? best : foe))
  return true
}

/** Somewhere on the floor, where there was nobody. */
const addTo = (run: Run, room: number, kind: FoeName, of: Hat): boolean => {
  const here = run.rooms[room]
  const up = (foes[kind] as FoeKind).flies ? FLIES_AT : 0
  for (const { x, y } of spotsIn(run, room, { aside: 1, over: 4 })) {
    const other = createFoe(kind, nextIdIn(here), x, y - up)
    const foe = inPlaceOf(here, other, kind)
    if (!foe) continue
    here.foes.push(mark(run, room, foe, of))
    here.lostFoes = here.foes.length
    return true
  }
  return false
}

/** The halls where it may be, last those at the start and those that shut their gates. */
const hallsFor = ({ castle, rooms }: Run, keeper: Keeper): number[] => {
  const all = shuffled(keeper, hallsForWayHome(castle))
  const isGood = (room: number) =>
    castle.rooms[room].away > 1 && !rooms[room].siege
  return [...all.filter(isGood), ...all.filter((room) => !isGood(room))]
}

const placeFoe = (run: Run, vow: ScoreVow, keeper: Keeper): number | null => {
  const halls = hallsFor(run, keeper)
  for (const put of [swapIn, addTo]) {
    const room = halls.find((one) => put(run, one, vow.foe, vow.of))
    if (room !== undefined) return room
  }
  return null
}

/** To beat what felled somebody. The one that is meant has the hat on. */
export const score: VowKind<ScoreVow> = {
  offers: (past) =>
    scoresOpen(past.family).map(({ one, foe, part }) => ({
      kind: "score",
      of: hatOf(one),
      foe,
      part,
      isLast: one === past.family.at(-1),
      pays: payFor(past, isLord(foe) ? SHARES.lord : SHARES.other),
    })),
  lay(run, sworn, vow, keeper) {
    if (vow.part !== run.part) return
    if (!isLord(vow.foe)) {
      const room = placeFoe(run, vow, keeper)
      sworn.foe = room === null ? null : { room }
      return
    }
    const room = run.castle.boss
    for (const foe of run.rooms[room].foes)
      if (foe.kind === vow.foe) foe.hat = vow.of
    sworn.foe = { room }
  },
  isKept(run, { foe }, vow) {
    if (foe?.room !== run.at || run.ending === "fallen") return false
    if (isLord(vow.foe)) return isWonBy(run, vow.part)
    return !run.rooms[run.at].foes.some(({ hat }) => hat)
  },
}
