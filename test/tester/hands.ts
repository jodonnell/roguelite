import { CELL } from "@/src/sim/grid"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { draw, type Keeper } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { readPicture, type Side, SIDES } from "@/src/sim/rooms/template"
import { standNear } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"
import { createBot, LEVELS } from "../bot/bot"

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

/** The first door on the way to a room that nobody was in, if there is one. */
const wayOnwards = (run: Run): Side | null => {
  const from = new Map<number, Side | null>([[run.at, null]])
  for (const [room, first] of from) {
    for (const side of SIDES) {
      const next = run.castle.rooms[room].exits[side]
      if (next === undefined || from.has(next)) continue
      if (!run.rooms[next].isVisited) return first ?? side
      from.set(next, first ?? side)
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
  let side: Side | null = null
  let jumpFor = 0
  let holdFor = 0
  return (run) => {
    const { hero } = run
    if (holdFor > 0) holdFor -= 1
    if (run.at !== at) {
      at = run.at
      side = wayOnwards(run)
    }
    const { foes, loot } = run.rooms[at]
    const { template } = run.castle.rooms[at]
    const door = side && readPicture(rooms[template].picture).doors[side]
    const isDoorFirst = run.step % 2400 > 900
    const [foe] = foes
    const aim =
      door && (isDoorFirst || !foe)
        ? {
            x:
              side === "left"
                ? -CELL
                : side === "right"
                  ? door.right + CELL
                  : (door.left + door.right) / 2,
            y: side === "bottom" ? door.bottom + CELL : door.bottom,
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
    const isAtStand = standNear(run) !== undefined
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

/** Sees what comes, and plays to win. */
const expertHands = (keeper: Keeper, run: Run): Hands => {
  const bot = createBot(run, LEVELS.expert, keeper)
  return () => bot.input()
}

export const HANDS = {
  expert: expertHands,
  random: randomHands,
  mashing: mashingHands,
  wandering: wanderingHands,
} satisfies Record<string, (keeper: Keeper, run: Run) => Hands>

export type HandsName = keyof typeof HANDS
