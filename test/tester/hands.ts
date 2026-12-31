import { CELL } from "@/src/sim/grid"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { canOpenDoor } from "@/src/sim/lordDoors"
import { draw, type Keeper } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { type Plan, readPicture } from "@/src/sim/rooms/template"
import { pieceNear } from "@/src/sim/gear/ground"
import { standNear } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../bot/bot"
import { createGreed } from "./greedy"

/** Somebody who plays: says which buttons are held in the next step. */
export type Hands = (run: Run) => Input

type Button = keyof Input
const BUTTONS = Object.keys(NO_INPUT) as Button[]

/** Presses and lets go of anything at any time. */
const randomHands = (keeper: Keeper): Hands => {
  const held: Record<Button, boolean> = { ...NO_INPUT }
  return () => {
    for (const button of BUTTONS) {
      if (draw(keeper, held[button] ? 18 : 30) === 0)
        held[button] = !held[button]
    }
    return { ...held }
  }
}

/** Runs one way for a while, and hammers on everything as fast as it can. */
const mashingHands = (keeper: Keeper): Hands => {
  let way = 1
  let isDown = false
  return (run) => {
    if (draw(keeper, 90) === 0) way = -way
    if (draw(keeper, 40) === 0) isDown = !isDown
    const isOn = run.step % 2 === 0
    return {
      ...NO_INPUT,
      left: way < 0,
      right: way > 0,
      down: isDown,
      // Now and then it lets go, or holds on for a while.
      attack: run.step % 200 < 120 ? isOn : run.step % 200 < 185,
      up: draw(keeper, 8) === 0,
      jump: draw(keeper, 3) === 0,
      dash: draw(keeper, 3) === 0,
      spell: !isOn,
      conjure: !isOn,
    }
  }
}

/** Pictures are read once, as this is asked in every step. */
const plans = new Map<RoomName, Plan>()
const planOf = (room: RoomName): Plan => {
  const plan = plans.get(room) ?? readPicture(rooms[room])
  plans.set(room, plan)
  return plan
}

/** The first door on the way to a room that nobody was in, if there is one. */
const wayOnwards = (run: Run): number | null => {
  const from = new Map<number, number | null>([[run.at, null]])
  for (const [room, first] of from) {
    for (const { door, to } of run.castle.rooms[room].exits) {
      if (from.has(to)) continue
      if (!run.rooms[to].isVisited) return first ?? door
      from.set(to, first ?? door)
    }
  }
  return null
}

/**
 * Goes from room to room and hits what is in the way. It has no idea of how a
 * room is climbed: it jumps up, drops down and now and then strays, until it is
 * there.
 */
const wanderingHands = (keeper: Keeper): Hands => {
  let strays = 0
  let strayWay = 0
  let at = -1
  let onwards: number | null = null
  let jumpFor = 0
  let holdFor = 0
  return (run) => {
    const { hero } = run
    if (holdFor > 0) holdFor -= 1
    if (run.at !== at) {
      at = run.at
      onwards = wayOnwards(run)
    }
    const { foes, loot } = run.rooms[at]
    const { template } = run.castle.rooms[at]
    const door = onwards === null ? null : planOf(template).doors[onwards]
    const isDoorFirst = run.step % 2400 > 900
    const [foe] = foes
    const aim =
      door && (isDoorFirst || !foe)
        ? {
            x:
              door.side === "left"
                ? door.box.left - CELL
                : door.side === "right"
                  ? door.box.right + CELL
                  : (door.box.left + door.box.right) / 2,
            y:
              door.side === "bottom" ? door.box.bottom + CELL : door.box.bottom,
          }
        : (foe ?? loot[0] ?? hero)
    if (strays > 0) strays -= 1
    else if (draw(keeper, 150) === 0) {
      strays = 20 + draw(keeper, 70)
      strayWay = draw(keeper, 3) - 1
    }
    const way = strays > 0 ? strayWay : Math.sign(aim.x - hero.x)
    const isFar = Math.abs(aim.x - hero.x) > 12 || strays > 0
    const isBelow = aim.y > hero.y + CELL
    if (jumpFor > 0) jumpFor -= 1
    else if (draw(keeper, aim.y < hero.y - 20 || strays > 0 ? 8 : 60) === 0)
      jumpFor = 26
    const isNear = foes.some(
      ({ x, y }) =>
        Math.abs(x - hero.x) < run.stats.reach + 60 &&
        Math.abs(y - hero.y) < 3 * CELL,
    )
    // What is held back, or pecks on, needs a key that stays down.
    if (isNear && draw(keeper, 40) === 0) holdFor = 10 + draw(keeper, 80)
    const isAtStand =
      canOpenDoor(run) || (standNear(run) ?? pieceNear(run)) !== undefined
    return {
      ...NO_INPUT,
      up: (isAtStand || isNear) && draw(keeper, isAtStand ? 12 : 4) === 0,
      left: isFar && way < 0,
      right: isFar && way > 0,
      down: isBelow && draw(keeper, 3) > 0,
      jump: jumpFor > 1 || (isBelow && run.step % 12 < 3),
      attack:
        holdFor > 0 ||
        ((isNear || draw(keeper, 30) === 0) && run.step % 6 === 0),
      dash: draw(keeper, 60) === 0,
      spell: isNear && run.step % 40 === 0,
      conjure: isNear && run.step % 40 === 20,
    }
  }
}

/** Without its tricks, as each of those is tried out by the real rules. */
const HURRIED = { ...LEVELS.expert, tricks: 0 }

/** Sees what comes, plays to win, and takes all that there is. */
const expertHands = (keeper: Keeper, run: Run): Hands => {
  const greed = createGreed(run, keeper)
  const bot = createBot(run, HURRIED, keeper, false, greed.wants)
  return () => greed.add(bot.input())
}

export const HANDS = {
  expert: expertHands,
  random: randomHands,
  mashing: mashingHands,
  wandering: wanderingHands,
} satisfies Record<string, (keeper: Keeper, run: Run) => Hands>

export type HandsName = keyof typeof HANDS
