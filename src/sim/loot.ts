import { type Body, createBody, moveBody } from "./body"
import { cakeWorth, isCaught, isTimid, scamper } from "./candles/timidTaper"
import { CELL, type Grid } from "./grid"
import type { PropKind } from "./props"
import { draw } from "./random"
import { goOverEdge, hopOut } from "./spikes"
import type { Run } from "./state"
import { feed } from "./tricks/honey"

/** Something that heals or pays, and is picked up by going near it. */
export type Loot = Body & {
  look: "coin" | "cake"
  value: number
  /** For how many steps it has been there. */
  age: number
  /** It flies to the hero now, and stops at nothing. */
  isTaken: boolean
  /** It is out of the purse of the lucky one: see `lucky/`. */
  isLuckys?: true
  /** It is no cake, but a pie: see `upgrades/warmPie.ts`. */
  isPie?: true
  /** It has met a foe on its way, and bitten it. */
  hasBitten?: boolean
  /** It comes to the hero by itself, and is there at this age. */
  due?: number
  /** The place it hops to, out of spikes, and how high it has to be first. */
  over: { x: number; y: number } | null
}

const COIN_SIZE = 26
const CAKE_SIZE = 40
const CAKE_HEALTH = 16
const GRAVITY = 0.9
/** What is left of its speed after it hits the floor. */
const BOUNCINESS = 0.5
const SLOWEST_BOUNCE = 3
/** Not before this: first it is seen to fly out. */
const TAKEN_FROM_AGE = 22
export const TAKEN_WITHIN = 170
const HAD_WITHIN = 46
const TAKEN_SPEED = 20
/** Gold comes in at most this many coins, which are worth more then. */
const MOST_COINS = 14
/** What is paid to the hero sets out at this age, and the first and the last are there at these. */
const SENT_FORCE = 1.6
const SENT_AT = 11
const THERE = { first: 23, last: 32 } as const
/** A pie comes after the gold, or it wouldn't be seen for that. */
const PIE_THERE = 46

/** Has something fly out, with its middle at this place. */
const spill = (
  run: Run,
  { look, value, isLuckys }: Pick<Loot, "look" | "value" | "isLuckys">,
  x: number,
  y: number,
  force = 1,
) => {
  const size = look === "coin" ? COIN_SIZE : CAKE_SIZE
  run.rooms[run.at].loot.push({
    ...createBody(x, y + size / 2, size, size),
    vx: (draw(run, 13) - 6) * force,
    vy: (-8 - draw(run, 8)) * force,
    look,
    value,
    ...(isLuckys && { isLuckys }),
    age: 0,
    isTaken: false,
    over: null,
  })
}

/** Spills this much gold, in as many coins as it takes. `force` throws them farther. */
export const scatterGold = (
  run: Run,
  total: number,
  x: number,
  y: number,
  {
    most = MOST_COINS,
    force = 1,
    isLuckys,
  }: { most?: number; force?: number; isLuckys?: true } = {},
) => {
  const coins = Math.min(most, total)
  for (let i = 0; i < coins; i += 1) {
    const value = Math.floor((total * (i + 1)) / coins)
    const before = Math.floor((total * i) / coins)
    spill(run, { look: "coin", value: value - before, isLuckys }, x, y, force)
  }
}

/** Spills gold that comes to the hero by itself, wherever it is, coin after coin. */
export const sendGold = (run: Run, total: number, x: number, y: number) => {
  const { loot } = run.rooms[run.at]
  const before = loot.length
  scatterGold(run, total, x, y, { force: SENT_FORCE })
  const { first, last } = THERE
  loot.slice(before).forEach((coin, i, all) => {
    const part = all.length > 1 ? i / (all.length - 1) : 0
    coin.due = Math.round(first + (last - first) * part)
  })
}

/** How much of this gold this hero finds in this room, all in all. */
export const goldFor = (run: Run, gold: number): number =>
  Math.max(1, Math.round(gold * run.stats.goldShare * run.rooms[run.at].riches))

/** In the first part there are few foes, and each has so many times as much on it. */
const FIRST_FOES = 1.25
export const goldOnFoe = ({ part }: Pick<Run, "part">, gold: number): number =>
  part === 0 ? gold * FIRST_FOES : gold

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
  const total = goldFor(run, gold)
  scatterGold(run, total, x, y)
  return total
}

/** What lies about in a room with foes is less, as clearing it pays. Dares pay as ever. */
const LEFT_WHERE_FOES_ARE = 0.3

/** How much there is in a jar or the like here, of what there usually is in one. */
export const goldInProp = (run: Run, { gold, isDare }: PropKind): number =>
  gold * (isDare || run.rooms[run.at].lostFoes === 0 ? 1 : LEFT_WHERE_FOES_ARE)

/** Spills a part of the gold that the hero has on it. */
export const dropGold = (run: Run, part: number) => {
  const { hero } = run
  const dropped = Math.floor(run.gold * part)
  run.gold -= dropped
  scatterGold(run, dropped, hero.x, hero.y - hero.height / 2)
}

/** What a cake gives back in this run. */
export const cakeHealth = (run: Run): number => cakeWorth(run, CAKE_HEALTH)

export const spillCake = (run: Run, x: number, y: number) =>
  spill(run, { look: "cake", value: cakeHealth(run) }, x, y)

/** Puts a cake down that lies there from the start, with its foot at this place. */
export const layCake = (run: Run, room: number, x: number, y: number) => {
  run.rooms[room].loot.push({
    ...createBody(x, y, CAKE_SIZE, CAKE_SIZE),
    look: "cake",
    value: cakeHealth(run),
    age: 0,
    isTaken: false,
    over: null,
  })
}

/** Nobody eats a cake who isn't hurt: it lies there for later. */
export const isSpared = ({ hero, stats }: Run, { look }: Loot) =>
  look === "cake" && hero.health >= stats.health

const farFrom = ({ hero }: Run, { x, y }: Loot) =>
  Math.hypot(hero.x - x, hero.y - hero.height / 2 - y)

/** Whether the hero could have this cake now, if only it were hurt. */
export const isWaiting = (run: Run, loot: Loot): boolean =>
  isSpared(run, loot) && !loot.isTaken && farFrom(run, loot) < TAKEN_WITHIN

/** Has a pie come to the hero by itself, wherever it is, if it gets any. */
export const sendPie = (run: Run, x: number, y: number) => {
  const { pie, health } = run.stats
  if (pie === 0) return
  const { loot } = run.rooms[run.at]
  spill(run, { look: "cake", value: Math.round(pie * health) }, x, y)
  Object.assign(loot[loot.length - 1], { isPie: true, due: PIE_THERE })
}

const take = (run: Run, { look, value, x, y, isLuckys }: Loot) => {
  if (look === "coin") {
    run.gold += value
    if (isLuckys && run.lucky)
      run.lucky.due = Math.max(0, run.lucky.due - value)
    run.events.push({ type: look, x, y, value })
    return
  }
  feed(run, value)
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

/** Gives the hero all that was already on its way to it. */
export const gatherAll = (run: Run) => {
  const room = run.rooms[run.at]
  const isOnItsWay = ({ isTaken, due }: Loot) => isTaken || due !== undefined
  for (const loot of room.loot) if (isOnItsWay(loot)) take(run, loot)
  room.loot = room.loot.filter((loot) => !isOnItsWay(loot))
}

/** Which part of its way is left that it goes in this step: slowly at first, then fast. */
const partOfWay = ({ age, due }: Loot): number | null => {
  if (due === undefined) return null
  const [gone, whole] = [age - SENT_AT, due - SENT_AT]
  return gone >= whole ? 1 : (2 * gone - 1) / (whole ** 2 - (gone - 1) ** 2)
}

export const stepLoot = (run: Run) => {
  const { hero } = run
  const room = run.rooms[run.at]
  for (const loot of room.loot) {
    const x = hero.x - loot.x
    const y = hero.y - hero.height / 2 - loot.y
    const distance = farFrom(run, loot)
    loot.age += 1
    if (loot.isTaken) {
      loot.wasX = loot.x
      loot.wasY = loot.y
      const part = partOfWay(loot)
      const speed = part ?? Math.min(1, TAKEN_SPEED / distance)
      loot.x += x * speed
      loot.y += y * speed
      if (part === null ? distance > HAD_WITHIN : part < 1) continue
      take(run, loot)
      room.loot = room.loot.filter((other) => other !== loot)
      continue
    }
    if (
      loot.due !== undefined &&
      loot.age >= SENT_AT &&
      run.ending !== "fallen"
    ) {
      loot.isTaken = true
    }
    const isShy = isTimid(run, loot)
    if (isShy) scamper(run, loot, room.grid)
    loot.vy += GRAVITY
    goOverEdge(loot, GRAVITY)
    const { vy } = loot
    moveBody(loot, room.grid)
    keepInside(loot, room.grid)
    let isStuck = false
    if (loot.isGrounded) {
      if (!isShy) loot.vx *= 0.7
      if (vy > SLOWEST_BOUNCE) loot.vy = -vy * BOUNCINESS
      isStuck = hopOut(loot, room.grid, GRAVITY)
    }
    // When the run is won, all of it comes by itself.
    const within =
      TAKEN_WITHIN + (loot.look === "coin" ? run.stats.coinReach : 0)
    const isInReach = isShy ? isCaught(loot, distance) : distance < within
    const isNear = (isInReach && !isSpared(run, loot)) || run.ending === "won"
    // It hangs in a door in the floor, or lies on spikes, where nobody could get it.
    const isLost = isStuck || loot.y === room.grid.length * CELL
    if (
      loot.age > TAKEN_FROM_AGE &&
      (isNear || isLost) &&
      run.ending !== "fallen"
    ) {
      loot.isTaken = true
    }
  }
}
