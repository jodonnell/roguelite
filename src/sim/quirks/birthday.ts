import {
  type Body,
  boxOf,
  createBody,
  middleOf,
  moveBody,
  overlaps,
} from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { isPlunging } from "@/src/sim/hero"
import { hurtHero } from "@/src/sim/hurt"
import { scatterGold, spillCake } from "@/src/sim/loot"
import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { plungeBox, swingBox } from "@/src/sim/strike"
import { placeOfFall } from "./fallen"
import { hurtLightly } from "./hurtLightly"
import type { Quirk } from "./quirk"

export type Present = Body & {
  id: number
  holds: "gold" | "cake" | "bang"
  /** The gold that is in it, if that is what it holds. */
  gold: number
  /** Steps until it opens, once somebody has touched it. 0 before that. */
  ticks: number
}

const SIZE = 46
const GRAVITY = 1
/** One that goes bang takes longer, so that there is time to get rid of it. */
export const TICKS_FOR: Readonly<Record<Present["holds"], number>> = {
  gold: 26,
  cake: 26,
  bang: 62,
}
/** How far it hurts: also drawn, as the ring around one that ticks. */
export const BANG_REACH = 185
const BANG = 3
const HARM = 14
const KICKED = { x: 15, y: -9 }
/** What is left of its speed on the floor, and in a wall. */
const SLIDES = 0.86
const MOST = 9
/** Of so many presents: the first are cakes, the last go bang. */
const ODDS = { of: 10, cakes: 2, bangs: 4 }
const FIRST_GOLD = 12
/** What a present is worth, as a part of what its foe had on it. */
const WORTH = 0.8

const drawContent = (run: Run): Present["holds"] => {
  const drawn = draw(run, ODDS.of)
  if (drawn < ODDS.cakes) return "cake"
  return drawn >= ODDS.of - ODDS.bangs ? "bang" : "gold"
}

export const dropPresent = (
  run: Run,
  x: number,
  y: number,
  gold: number,
  holds = drawContent(run),
) => {
  const presents = (run.odd.presents ??= [])
  const id = (run.odd.wrapped ?? 0) + 1
  run.odd.wrapped = id
  presents.push({
    ...createBody(x, y, SIZE, SIZE),
    id,
    holds,
    gold: Math.max(3, Math.round(gold)),
    ticks: 0,
    vy: -7,
  })
  presents.splice(0, presents.length - MOST)
}

const begin = (run: Run, one: Present) => {
  if (one.ticks > 0) return
  one.ticks = TICKS_FOR[one.holds]
  const { x, y, holds } = one
  run.events.push({ type: "unwraps", x, y, holds })
}

const bang = (run: Run, one: Present) => {
  const { x, y } = middleOf(one)
  const { damage, cuts } = run.stats
  const isNear = (body: Body) => {
    const middle = middleOf(body)
    const far = Math.hypot(middle.x - x, middle.y - y)
    return far < BANG_REACH + body.width / 2
  }
  for (const foe of run.rooms[run.at].foes.filter(isNear)) {
    hurtLightly(run, foe, damage * cuts * BANG, foe.x < x ? -1 : 1)
  }
  if (isNear(run.hero)) hurtHero(run, HARM, x, { quirk: "birthday" })
}

const open = (run: Run, one: Present) => {
  const { x, holds, gold } = one
  const { y } = middleOf(one)
  if (holds === "gold") scatterGold(run, gold, x, y)
  if (holds === "cake") spillCake(run, x, y)
  run.events.push({ type: "opened", x, y, holds })
  if (holds === "bang") bang(run, one)
}

/** Tells whether it is still wrapped. */
const stepPresent = (run: Run, one: Present): boolean => {
  const { hero, stats, rooms, at } = run
  const blow = isPlunging(hero) ? plungeBox(hero) : swingBox(hero, stats)
  const box = boxOf(one)
  if (blow && overlaps(blow, box)) {
    begin(run, one)
    one.vx = hero.facing * KICKED.x
    one.vy = KICKED.y
  } else if (overlaps(boxOf(hero), box)) begin(run, one)
  const isCaught = rooms[at].foes.some((foe) => overlaps(boxOf(foe), box))
  // Whoever it hits has it now.
  if (isCaught && !blow) one.vx = 0
  if (one.isGrounded) one.vx *= SLIDES
  one.vy += GRAVITY
  moveBody(one, rooms[at].grid)
  const { grid } = rooms[at]
  const isOut = one.x < 0 || one.x > grid[0].length * CELL
  if (isOut || one.y > (grid.length + 1) * CELL) return false
  if (one.ticks === 0) return true
  one.ticks -= 1
  if (one.ticks > 0) return true
  open(run, one)
  return false
}

export const birthday: Quirk = {
  name: "Birthday, Every Day",
  blurb:
    "Every enemy leaves a present. Some tick and explode: hit those far away from you.",
  step(run) {
    const { odd, hero, stats } = run
    if (!odd.presents) {
      const y = hero.y - hero.height
      const ahead = hero.x + hero.facing * 200
      const { grid } = run.rooms[run.at]
      const x = isStoneAt(grid, ahead, y) ? hero.x : ahead
      dropPresent(run, x, y, FIRST_GOLD * stats.goldShare, "gold")
    }
    odd.presents = odd.presents?.filter((one) => stepPresent(run, one))
  },
  react(run) {
    const { odd, events, stats } = run
    if (events.some(({ type }) => type === "room")) odd.presents = []
    for (const event of events) {
      if (event.type !== "foeFell" || event.rank === "copy") continue
      const { gold } = kindOf(event.kind)
      const { x, y } = placeOfFall(run, event)
      dropPresent(run, x, y, gold * stats.goldShare * WORTH)
    }
  },
}
