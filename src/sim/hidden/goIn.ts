import { enterRoom } from "@/src/sim/doors"
import type { Piece } from "@/src/sim/furniture/piece"
import { tell } from "@/src/sim/furniture/piece"
import { NO_WAY_BACK, type Place } from "@/src/sim/doors"
import { planOf } from "@/src/sim/secrets/open"
import { isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { type HiddenWay, wayTo } from "./hidden"

/** For so long the hero is on its way in, and nothing else happens to it. */
export const GOING_STEPS = 36

/** Takes the hero into the hidden room that a piece is the way to. */
export const goIn = (
  piece: Pick<Piece, "id" | "kind" | "x" | "y">,
  run: Run,
) => {
  const { hidden, hero, at } = run
  if (hidden.going || run.ending || !isPeaceful(run)) return
  const way = hidden.ways.findIndex(
    (one) => one.room === at && one.piece === piece.id,
  )
  if (way < 0) return
  hidden.going = { way, steps: 0, x: hero.x, y: hero.y }
  tell(run, piece as Piece, "takes")
}

/** Ends a visit: the hero finds itself back at the way in, none the worse for it. */
export const goBack = (run: Run) => {
  const { hidden, hero, at } = run
  const way = hidden.ways.findIndex(({ to }) => to === at)
  if (hidden.going || run.ending || way < 0) return
  hidden.going = { way, steps: 0, x: hero.x, y: hero.y, isBack: true }
}

/** Takes the hero to some other room of the castle, by the first door that it has. */
export const goTo = (run: Run, to: number) => {
  const { hidden, hero } = run
  if (hidden.going || run.ending) return
  hidden.going = { way: -1, steps: 0, x: hero.x, y: hero.y, to }
}

/** Where one comes in: the only @ of its picture. */
const arrivalIn = ({ kind }: HiddenWay): Place => {
  const mark = planOf(kind).marks.find((one) => one.mark === "@")
  if (!mark) throw new Error(`Nobody can come into ${kind}`)
  return mark
}

/** From now on it has a door, and is on the map. */
const openUp = (run: Run, { kind, to, door }: HiddenWay) => {
  const inside = run.rooms[to]
  if (inside.doors.length > 0) return
  // Two ways may lead into it, but it is next to the room of the first one alone.
  const first = wayTo(run, to)
  if (!first) return
  inside.doors = [planOf(kind).doors[door]]
  run.castle.rooms[to].exits.push({ door, to: first.room, by: NO_WAY_BACK })
}

export const arrive = (run: Run, way: HiddenWay) => {
  const { lore } = run.hidden
  openUp(run, way)
  if (lore && !lore.seen.includes(way.kind)) lore.seen.push(way.kind)
  enterRoom(run, way.to, arrivalIn(way))
}

export const stepHidden = (run: Run) => {
  const { hidden, hero } = run
  const { going } = hidden
  if (!going) return
  if (run.ending) {
    hidden.going = null
    return
  }
  going.steps += 1
  // It is held where it was, whatever pulls at it.
  Object.assign(hero, { x: going.x, y: going.y, vx: 0, vy: 0 })
  hero.safeSteps = Math.max(hero.safeSteps, 2)
  if (going.steps < GOING_STEPS) return
  hidden.going = null
  if (going.to !== undefined) {
    const [{ door }] = run.castle.rooms[going.to].exits
    enterRoom(run, going.to, door)
    return
  }
  const way = hidden.ways[going.way]
  if (!going.isBack) {
    arrive(run, way)
    return
  }
  const piece = run.rooms[way.room].pieces.find(({ id }) => id === way.piece)
  if (piece) enterRoom(run, way.room, { x: piece.x, y: piece.y })
}
