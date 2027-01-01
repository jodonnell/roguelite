import { boxOf } from "@/src/sim/body"
import { isFree } from "@/src/sim/champions/court"
import { colorRoom } from "@/src/sim/color"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { scatterGold } from "@/src/sim/loot"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { nextIdIn } from "@/src/sim/room"
import type { Room, Run } from "@/src/sim/state"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import type { Candle } from "./candle"
import { tellOf } from "./candles"

/** He stays for so long, and then flies off with what he has. */
const STAYS = 12 * STEPS_PER_SECOND
/** He is seen to leave for so long. */
const LEAVES = 40
/** So far over the hero, and to a side of it, he comes in. */
const COMES_OVER = 3 * CELL
const COMES_ASIDE = [9, -9, 6, -6, 12, -12, 3, -3, 0]

const treasurerIn = ({ foes }: Room) =>
  foes.find(({ kind }) => kind === "treasurer")

/** Whether there is anything for him in the room that the hero is in. */
const isTempted = ({ rooms, at, candles }: Run): boolean => {
  const { foes, fallen, loot } = rooms[at]
  return (
    !candles.treasurer.seen.includes(at) &&
    fallen.length > 0 &&
    foes.length > 0 &&
    !foes.some(({ kind }) => kindOf(kind).isBoss) &&
    loot.some(({ look, isTaken }) => look === "coin" && !isTaken)
  )
}

/** Whether no stone that slants, or that is a wall, is in the way of him. */
const isOpen = (room: Room, him: Foe): boolean => {
  const { left, right, top, bottom } = boxOf(him)
  const spots = [left, him.x, right].flatMap((x) =>
    [top, (top + bottom) / 2, bottom - 1].map((y) => ({ x, y })),
  )
  return (
    isFree(room, { left, right, top, bottom }) &&
    spots.every(({ x, y }) => !isStoneAt(room.grid, x, y))
  )
}

const arrive = (run: Run, room: Room) => {
  const { hero, candles } = run
  const { treasurer } = candles
  const places = COMES_ASIDE.map((aside) =>
    createFoe(
      "treasurer",
      nextIdIn(room),
      hero.x + aside * CELL,
      hero.y - COMES_OVER,
    ),
  )
  const wide = room.grid[0].length * CELL
  const him = places.find(
    (one) =>
      one.x > 2 * CELL &&
      one.x < wide - 2 * CELL &&
      isOpen(room, one) &&
      one.y - one.height > CELL,
  )
  if (!him) return
  treasurer.seen.push(run.at)
  treasurer.steps = 0
  him.purse = treasurer.purse
  treasurer.purse = 0
  room.foes.push(him)
  room.lostFoes += 1
  tellOf(run, "treasurersCandle", "comes", {
    x: him.x,
    y: him.y - him.height / 2,
  })
}

/** Takes him out of a room, with all that he has. */
const leave = (run: Run, room: Room) => {
  const him = treasurerIn(room)
  if (!him) return
  run.candles.treasurer.purse += him.purse
  room.foes = room.foes.filter((foe) => foe !== him)
  room.lostFoes -= 1
  colorRoom(room)
}

export const treasurersCandle: Candle = {
  name: "The Treasurer’s Candle",
  rule: "The ringers’ old treasurer steals your gold. Kill him, and it is all yours.",
  riches: 0.05,
  flame: "#ff9ccc",
  step(run) {
    const { candles, rooms, at, ending, hero } = run
    const { treasurer } = candles
    // He doesn't wait in a room that the hero has left.
    if (candles.at !== at) leave(run, rooms[candles.at])
    if (ending === "won" && treasurer.purse > 0) {
      // He has lost his bet, and pays.
      scatterGold(run, treasurer.purse, hero.x, hero.y - 2 * CELL)
      treasurer.purse = 0
    }
    if (ending) return
    const him = treasurerIn(rooms[at])
    if (!him) {
      if (isTempted(run)) arrive(run, rooms[at])
      return
    }
    treasurer.steps += 1
    if (treasurer.steps === STAYS) him.attack = "leaves"
    if (treasurer.steps < STAYS + LEAVES) return
    tellOf(run, "treasurersCandle", "leaves", {
      x: him.x,
      y: him.y - him.height / 2,
    })
    leave(run, rooms[at])
  },
}
