import { type Body, boxOf, createBody, holdStill, moveBody } from "./body"
import { CELL, type Grid, hasSpikes, isStoneAt } from "./grid"
import { draw } from "./random"
import { floorsIn } from "./siege"
import type { Run } from "./state"

/** Something that heals or pays, and is picked up by going near it. */
export type Loot = Body & {
  look: "coin" | "cake"
  value: number
  /** For how many steps it has been there. */
  age: number
  /** It flies to the hero now, and stops at nothing. */
  isTaken: boolean
  /** For so many steps it still flies off spikes, to a floor, and stops at nothing. */
  hop: number
}

const COIN_SIZE = 26
const CAKE_SIZE = 40
const CAKE_HEALTH = 25
const GRAVITY = 0.9
/** What is left of its speed after it hits the floor. */
const BOUNCINESS = 0.5
const SLOWEST_BOUNCE = 3
/** Not before this: first it is seen to fly out. */
const TAKEN_FROM_AGE = 22
const TAKEN_WITHIN = 170
const HAD_WITHIN = 46
const TAKEN_SPEED = 20
/** Off spikes, it flies so high over the higher end of its way. */
const HOP_OVER = 1.2 * CELL
/** Gold comes in at most this many coins, which are worth more then. */
const MOST_COINS = 14

/** Has something fly out, with its middle at this place. */
const spill = (
  run: Run,
  { look, value }: Pick<Loot, "look" | "value">,
  x: number,
  y: number,
) => {
  const size = look === "coin" ? COIN_SIZE : CAKE_SIZE
  run.rooms[run.at].loot.push({
    ...createBody(x, y + size / 2, size, size),
    vx: draw(run, 13) - 6,
    vy: -8 - draw(run, 8),
    look,
    value,
    age: 0,
    isTaken: false,
    hop: 0,
  })
}

/** Spills this much gold, in as many coins as it takes. */
export const scatterGold = (run: Run, total: number, x: number, y: number) => {
  const coins = Math.min(MOST_COINS, total)
  for (let i = 0; i < coins; i += 1) {
    const value = Math.floor((total * (i + 1)) / coins)
    const before = Math.floor((total * i) / coins)
    spill(run, { look: "coin", value: value - before }, x, y)
  }
}

/**
 * Spills what a foe or a jar has in it, or as much of it as this hero finds. There
 * is more of it the further the room is from the start. Tells how much it was.
 */
export const spillGold = (
  run: Run,
  gold: number,
  x: number,
  y: number,
): number => {
  const { riches } = run.rooms[run.at]
  const total = Math.max(1, Math.round(gold * run.stats.goldShare * riches))
  scatterGold(run, total, x, y)
  return total
}

/** Spills a part of the gold that the hero has on it. */
export const dropGold = (run: Run, part: number) => {
  const { hero } = run
  const dropped = Math.floor(run.gold * part)
  run.gold -= dropped
  scatterGold(run, dropped, hero.x, hero.y - hero.height / 2)
}

export const spillCake = (run: Run, x: number, y: number) =>
  spill(run, { look: "cake", value: CAKE_HEALTH }, x, y)

const take = (run: Run, { look, value, x, y }: Loot) => {
  const { hero, stats } = run
  if (look === "coin") run.gold += value
  else hero.health = Math.min(stats.health, hero.health + value)
  run.events.push({ type: look, x, y, value })
}

/** Keeps loot from rolling or falling out of an open door. */
const keepInside = (loot: Loot, grid: Grid) => {
  loot.y = Math.min(loot.y, grid.length * CELL)
  const half = loot.width / 2
  const lowest = grid.length * CELL
  if (loot.y > lowest) {
    loot.y = lowest
    loot.vy = 0
    loot.isGrounded = true
  }
  const x = Math.max(half, Math.min(grid[0].length * CELL - half, loot.x))
  if (x === loot.x) return
  loot.x = x
  loot.vx *= -BOUNCINESS
}

const isOnSpikes = (loot: Loot, grid: Grid) => {
  const { left, right, bottom } = boxOf(loot)
  return loot.isGrounded && hasSpikes(grid, left, right, bottom - 1)
}

type Place = Readonly<{ x: number; y: number }>

/** How it has to fly off to come down on a place, and to be there after `hop` steps. */
const hopTo = (loot: Loot, { x, y }: Place) => {
  const down = y - loot.y
  const rise = HOP_OVER + Math.max(0, -down)
  const hop = Math.ceil(
    Math.sqrt((2 * rise) / GRAVITY) + Math.sqrt((2 * (rise + down)) / GRAVITY),
  )
  return {
    hop,
    vx: (x - loot.x) / hop,
    vy: down / hop - (GRAVITY * (hop + 1)) / 2,
  }
}
type Hop = ReturnType<typeof hopTo>

/** Whether it meets no stone on that way. */
const isFreeWay = ({ x, y, height }: Loot, { hop, vx, vy }: Hop, grid: Grid) =>
  Array.from({ length: hop }, (_, i) => i + 1).every((step) => {
    const high = y + vy * step + (GRAVITY * step * (step + 1)) / 2
    return [1, height].every(
      (over) => !isStoneAt(grid, x + vx * step, high - over),
    )
  })

/**
 * Has it bounce off spikes, to the nearest floor that can be reached from there or
 * from where the hero is. If there is none, it comes to the hero.
 */
const hopOff = (run: Run, loot: Loot) => {
  const awayOf = ({ x, y }: Place) => Math.hypot(x - loot.x, y - loot.y)
  const { grid } = run.rooms[run.at]
  const hops = floorsIn(grid, [], [loot, run.hero])
    .sort((a, b) => awayOf(a) - awayOf(b))
    .map((floor) => hopTo(loot, floor))
  const hop = hops.find((one) => isFreeWay(loot, one, grid)) ?? hops[0]
  if (hop) Object.assign(loot, hop, { isGrounded: false })
  else loot.isTaken = run.ending !== "fallen"
}

const flyOn = (loot: Loot) => {
  holdStill(loot)
  loot.vy += GRAVITY
  loot.x += loot.vx
  loot.y += loot.vy
  loot.hop -= 1
  // Rounded, or it might be a trifle below the platform that is to hold it.
  if (loot.hop > 0) return
  loot.y = Math.round(loot.y)
  loot.vx = 0
}

const fallOn = (run: Run, loot: Loot) => {
  const { grid } = run.rooms[run.at]
  loot.vy += GRAVITY
  const { vy } = loot
  moveBody(loot, grid)
  keepInside(loot, grid)
  if (isOnSpikes(loot, grid)) hopOff(run, loot)
  else if (loot.isGrounded) {
    loot.vx *= 0.7
    if (vy > SLOWEST_BOUNCE) loot.vy = -vy * BOUNCINESS
  }
}

export const stepLoot = (run: Run) => {
  const { hero } = run
  const room = run.rooms[run.at]
  for (const loot of room.loot) {
    const x = hero.x - loot.x
    const y = hero.y - hero.height / 2 - loot.y
    const distance = Math.hypot(x, y)
    loot.age += 1
    if (loot.isTaken) {
      loot.wasX = loot.x
      loot.wasY = loot.y
      const speed = Math.min(1, TAKEN_SPEED / distance)
      loot.x += x * speed
      loot.y += y * speed
      if (distance > HAD_WITHIN) continue
      take(run, loot)
      room.loot = room.loot.filter((other) => other !== loot)
      continue
    }
    if (loot.hop > 0) flyOn(loot)
    else fallOn(run, loot)
    // When the run is won, all of it comes by itself.
    const isNear = distance < TAKEN_WITHIN || run.ending === "won"
    // It hangs in a door in the floor, where nobody could get it.
    const isLost = loot.y === room.grid.length * CELL
    if (
      loot.age > TAKEN_FROM_AGE &&
      (isNear || isLost) &&
      run.ending !== "fallen"
    ) {
      loot.isTaken = true
    }
  }
}
