import { allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind } from "@/src/sim/furniture/piece"
import { canBuy, canOpen, priceOf } from "@/src/sim/finds/offers"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { lecternNear } from "@/src/sim/lecterns"
import { draw, type Keeper, pick } from "@/src/sim/random"
import { standNear } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"
import type { Want } from "../bot/bot"

/** It presses up this often until it has what it stands before. */
const PRESS_EVERY = 12
/** How near a foe is when it casts what it has found. */
const NEAR = 500
/** What bots weigh for themselves. The other knacks are tapped or held like this. */
const OWN_MIND = new Set(["bellguard", "magpie"])

/** For so long it wants the same thing, and then no more. */
const WANTS_FOR = 12 * 60

/**
 * What somebody does who wants all that there is in a room: weapons, spells and
 * finds, each once.
 */
export const createGreed = (run: Run, keeper: Keeper) => {
  /** When it began to want each thing. What it has had is wanted no more. */
  const since = new Map<string, number>()
  const keyOf = ({ x, y }: Want) => `${run.at}/${x}/${y}`
  const isWanted = (want: Want) => {
    const key = keyOf(want)
    const from = since.get(key) ?? run.step
    since.set(key, from)
    return run.step - from < WANTS_FOR
  }

  const wants = (): Want[] => {
    const { stands, lecterns } = run.rooms[run.at]
    const { bundles, seller } = run.finds
    const isRich = seller?.room === run.at && run.gold >= priceOf(run)
    return [
      ...stands,
      ...lecterns.filter(({ held }) => held),
      ...bundles.filter(({ room }) => room === run.at),
      ...(isRich ? [seller] : []),
    ].filter(isWanted)
  }

  /** Looks at the cards for a while, and takes one or none. */
  const choose = (): Input => {
    const { offer } = run.finds
    if (!offer || offer.steps % 6 > 0) return NO_INPUT
    const key = pick(keeper, ["left", "right", "right", "down", "jump"])
    return { ...NO_INPUT, [key]: true }
  }

  /** Whether a blow would meet a piece of furniture. */
  const isAtPiece = () => {
    const { hero, stats } = run
    return run.rooms[run.at].pieces.some((piece) => {
      const kind: FurnitureKind = allFurniture()[piece.kind]
      return (kind.boxes?.(piece, run) ?? []).some(
        ({ left, right, top, bottom }) =>
          hero.x > left - stats.reach &&
          hero.x < right + stats.reach &&
          hero.y > top &&
          hero.y - hero.height < bottom,
      )
    })
  }

  const near = (): Want | undefined => {
    const { hero } = run
    if (canOpen(run)) {
      const { seller, bundles } = run.finds
      const isSold = canBuy(run)
      return isSold
        ? (seller ?? undefined)
        : bundles.find(({ room, y }) => room === run.at && y === hero.y)
    }
    return lecternNear(run) ?? standNear(run)
  }

  let knackFor = 0
  const playsKnack = (isNear: boolean) => {
    if (OWN_MIND.has(run.heir.hero)) return false
    if (knackFor > 0) knackFor -= 1
    else if (isNear && draw(keeper, 40) === 0) knackFor = 3 + draw(keeper, 40)
    return knackFor > 0
  }

  /** Adds to the buttons of somebody who only fights. */
  const add = (input: Input): Input => {
    if (run.finds.offer) return choose()
    const { hero, step } = run
    const { foes } = run.rooms[run.at]
    const isPeace = foes.length === 0
    const thing = near()
    const takes = thing && isPeace && isWanted(thing)
    const isPressed = step % PRESS_EVERY === 0
    if (takes && isPressed) {
      // It has had this: whatever it leaves there isn't to be taken again.
      if (since.has(`${keyOf(thing)}!`)) since.set(keyOf(thing), -WANTS_FOR)
      since.set(`${keyOf(thing)}!`, step)
    }
    const isNear = foes.some(
      ({ x, y }) => Math.hypot(x - hero.x, y - hero.y) < NEAR,
    )
    const plays = isPeace && isAtPiece() && draw(keeper, 60) === 0
    return {
      ...input,
      up: input.up || Boolean(takes && isPressed),
      attack: input.attack || plays,
      spell: input.spell || playsKnack(isNear),
      conjure: isNear && step % 30 === 0,
    }
  }
  return { wants, add }
}
