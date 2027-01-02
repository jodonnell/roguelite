import { boxOf, holdStill, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { burst } from "@/src/sim/foes/vespergilt"
import { ceilingAbove, CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { scatterGold } from "@/src/sim/loot"
import { launch, type Shot, takeAway } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { setHoard } from "./hoard"

/*
 * What the hunter throws, once it has learned to: the gold of the family, and the things
 * of heirs whom it has felled. Each can be got out of the way of, and most can be struck.
 */

const THROWER = {
  type: "foe",
  kind: "vespergilt",
  isChampion: false,
} as const

/** Coins as large as plates, which roll from where it comes down. */
const CROWN = { look: "crown", size: 46, damage: 15, lasts: 93 } as const
const CROWN_SPEED = 6.4
const CROWN_ASIDE = 74
/** They stand there for so long, before they roll. */
const CROWN_WAITS = 16

export const rollCoins = (run: Run, { x, y }: Foe) => {
  for (const way of [-1, 1]) {
    launch(run, {
      ...CROWN,
      gravity: 0,
      x: x + way * CROWN_ASIDE,
      y,
      vx: way * CROWN_SPEED,
      vy: 0,
      waits: CROWN_WAITS,
      thrower: THROWER,
    })
  }
}

/** A hat, a helmet or a lantern of an heir flies out, and comes back to its hand. */
const HEIRLOOM = { look: "heirloom", size: 52, damage: 17 } as const
/** So far beyond the hero it gets, and it slows down on the last of its way. */
const BEYOND = 150
const OUT_SPEED = 8.5
const SLOWS = 0.3
const COMES_BACK = 0.3
const BACK_SPEED = 8.5
const CAUGHT_WITHIN = 46
/** Struck back, it goes home faster, and does so much of a blow there. */
const HOME_SPEED = 25
const HOME_PART = 1.5
/** It is lost if it hasn't come back by then. */
const LOST_AFTER = 400

const middleOf = ({ x, y, height }: Pick<Foe, "x" | "y" | "height">) => ({
  x,
  y: y - height / 2,
})

/** Throws what it has of the heir that it has felled last, or of the one before. */
export const throwKept = (run: Run, foe: Foe, before = 0) => {
  const kept = foe.hoard?.kept ?? []
  const one = kept.at(-1 - before) ?? kept.at(-1)
  if (!one) return
  const from = middleOf(foe)
  const to = middleOf(run.hero)
  const [x, y] = [to.x - from.x, to.y - from.y]
  const far = Math.hypot(x, y) || 1
  const braking = OUT_SPEED ** 2 / (2 * SLOWS)
  launch(run, {
    ...HEIRLOOM,
    gravity: 0,
    x: from.x,
    y: from.y + HEIRLOOM.size / 2,
    vx: (x / far) * OUT_SPEED,
    vy: (y / far) * OUT_SPEED,
    lasts: Math.round((far + BEYOND - braking) / OUT_SPEED),
    by: foe.id,
    of: one.hero,
    thrower: THROWER,
  })
}

const throwerOf = ({ rooms, at }: Run, { by }: Shot) =>
  rooms[at].foes.find(({ id }) => id === by)

const isStone = ({ rooms, at }: Run, { x, y, height }: Shot) =>
  isStoneAt(rooms[at].grid, x, y - height / 2)

const breakUp = (run: Run, shot: Shot) => {
  takeAway(run, shot)
  const { x, look } = shot
  const y = shot.y - shot.height / 2
  run.events.push({ type: "burst", x, y, shot: look })
}

/** Whether what was struck back has got there. It had its hand out for that. */
const comesHome = (run: Run, shot: Shot, foe: Foe) => {
  if (!boxesOf(foe).some((box) => overlaps(box, boxOf(shot)))) return false
  hurtFoe(run, foe, shot.damage, shot.vx < 0 ? -1 : 1, {
    kind: "shot",
    look: shot.look,
  })
  breakUp(run, shot)
  if (foe.health <= 0) return true
  burst(foe, run)
  return true
}

/** How a thing of an heir flies, in each step. */
export const stepHeirloom = (run: Run, shot: Shot) => {
  holdStill(shot)
  const pace = shot.isFriendly ? 1 : run.help.pace
  shot.age += pace
  const foe = throwerOf(run, shot)
  if (!foe || shot.age > LOST_AFTER) {
    breakUp(run, shot)
    return
  }
  const from = middleOf(shot)
  const to = middleOf(foe)
  const [x, y] = [to.x - from.x, to.y - from.y]
  const far = Math.hypot(x, y) || 1
  if (shot.isFriendly) {
    shot.vx = (x / far) * HOME_SPEED
    shot.vy = (y / far) * HOME_SPEED
  } else if (shot.isEcho) {
    const speed = Math.min(
      BACK_SPEED,
      Math.hypot(shot.vx, shot.vy) + COMES_BACK * pace,
    )
    shot.vx = (x / far) * speed
    shot.vy = (y / far) * speed
  } else if (shot.age > (shot.lasts ?? 0)) {
    const speed = Math.hypot(shot.vx, shot.vy)
    const left = Math.max(0, speed - SLOWS * pace) / (speed || 1)
    shot.vx *= left
    shot.vy *= left
    if (left === 0) shot.isEcho = true
  }
  shot.x += shot.vx * pace
  shot.y += shot.vy * pace
  if (!shot.isEcho && !shot.isFriendly && isStone(run, shot)) {
    // It comes back off a wall, too.
    Object.assign(shot, { x: shot.wasX, y: shot.wasY, vx: 0, vy: 0 })
    shot.isEcho = true
    run.events.push({ type: "bounced", x: shot.x, y: shot.y })
  }
  if (shot.isFriendly) {
    comesHome(run, shot, foe)
    return
  }
  if (shot.isEcho && far < CAUGHT_WITHIN) {
    takeAway(run, shot)
    return
  }
  if (overlaps(boxOf(run.hero), boxOf(shot)))
    hurtHero(run, shot.damage, shot.wasX, { shot })
}

/** Somebody has struck it back to where it came from. */
export const sendHeirloomBack = (run: Run, shot: Shot): boolean => {
  const foe = throwerOf(run, shot)
  if (!foe) return false
  const direction = foe.x < shot.x ? -1 : 1
  Object.assign(shot, {
    isFriendly: true,
    age: 0,
    damage: run.stats.damage * HOME_PART,
  })
  const y = shot.y - shot.height / 2
  run.events.push({ type: "sentBack", x: shot.x, y, direction })
  return true
}

/** How many things that it has thrown are still on their way. */
export const thrownBy = ({ shots }: Run, { id }: Foe) =>
  shots.filter(({ look, by }) => look === "heirloom" && by === id).length

/** The gold of the family, from above. */
const FLORIN = { look: "florin", size: 36, damage: 15, gravity: 0.35 } as const
/** So far from each other there is room for a hero between two. */
const APART = 176
const COLUMNS = [0, 1, -1, 2, -2, 3, -3]
/** They hang there, and are seen, before they fall from so high. */
const HANGS = 32
const HIGH = 470

/** Where one that falls from here meets stone. */
const stoneUnder = (grid: Grid, x: number, from: number): number => {
  let y = from
  while (!isStoneAt(grid, x, y) && y < grid.length * CELL) y += CELL / 6
  return y
}

/** One of them over the hero, and others to each side, with gaps to stand in. */
export const letFall = (run: Run) => {
  const { hero, rooms, at } = run
  const { grid } = rooms[at]
  for (const column of COLUMNS) {
    const x = hero.x + column * APART
    if (x < CELL || x > (grid[0].length - 1) * CELL) continue
    const roof = ceilingAbove(grid, x, hero.y - hero.height)
    const y = Math.max(roof + FLORIN.size + 8, hero.y - HIGH)
    if (isStoneAt(grid, x, y - FLORIN.size / 2)) continue
    launch(run, {
      ...FLORIN,
      x,
      y,
      vx: 0,
      vy: 0,
      waits: HANGS,
      endsAt: stoneUnder(grid, x, y),
      thrower: THROWER,
    })
  }
}

/** Such a part of what it holds is lost with each that misses. */
const PAYS = 0.006

/** One that has missed is the family's again, for whoever picks it up. */
export const payBack = (run: Run, { x, wasY }: Shot) => {
  const { hoard } = run
  const gold = Math.min(hoard.gold, Math.ceil(hoard.gold * PAYS))
  if (gold === 0) return
  setHoard(run, { ...hoard, gold: hoard.gold - gold })
  scatterGold(run, gold, x, wasY - FLORIN.size, { most: 1, force: 0.4 })
}
