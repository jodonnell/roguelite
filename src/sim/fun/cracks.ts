import { type Box, boxOf, type Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { ownStats } from "@/src/sim/ringers"
import type { HeroName } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import { usualDamage } from "@/src/sim/stats"
import { boxesOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import { tell } from "./fun"
import { type Line, type Point, shapes } from "./shapes"

/*
 * Each blow that lands leaves a crack in the window, there where the fight is. Once a few
 * hang together, a dash through them breaks them all: that cuts whoever stands there.
 */

export type Crack = Readonly<{
  id: number
  lines: readonly Line[]
  x: number
  y: number
}> & {
  age: number
  /** In so many steps it breaks, if it is about to. */
  fuse: number | null
  /** How many hang together with it, and itself. */
  size: number
}

export type Cracks = {
  name: "crack"
  room: number
  made: number
  cracks: Crack[]
  /** Where the last one ended. */
  last: Readonly<{ x: number; y: number }> | null
  /** For so many steps no other is made. */
  rest: number
  /** Whom this break has cut already, by number. */
  cut: number[]
  /** How often the window has broken. Until then it is told how that goes. */
  broke: number
}

export const createCracks = (): Cracks => ({
  name: "crack",
  room: -1,
  made: 0,
  cracks: [],
  last: null,
  rest: 0,
  cut: [],
  broke: 0,
})

export const CRACK_LASTS = 540
const MOST_CRACKS = 12
/** The blow of a dash doesn't break what it has just made. */
const SET_STEPS = 14
/** So near to each other, two cracks are one. */
const TOUCHES = 34
/** Fewer than so many don't break, so that a dash to dodge doesn't waste them. */
export const BREAKS_FROM = 3
/** From one piece to the next, so that it is seen to run. */
const RUNS_FOR = 4
/** So near to it, one is cut. */
const CUTS_WITHIN = 22
/** What a lone crack takes, and each more that hangs together with it. */
const ALONE = 0.5
const EACH_MORE = 0.42

type Piece = readonly [Point, Point]
const piecesOf = ({ lines }: Crack): Piece[] =>
  lines.flatMap((line) => line.slice(1).map((to, i): Piece => [line[i], to]))

/** Whether a line from one point to another gets into a box. */
const crosses = ([[ax, ay], [bx, by]]: Piece, box: Box): boolean => {
  let [from, to] = [0, 1]
  for (const [start, way, low, high] of [
    [ax, bx - ax, box.left, box.right],
    [ay, by - ay, box.top, box.bottom],
  ]) {
    if (way === 0) {
      if (start < low || start > high) return false
      continue
    }
    const [one, other] = [(low - start) / way, (high - start) / way]
    from = Math.max(from, Math.min(one, other))
    to = Math.min(to, Math.max(one, other))
  }
  return from <= to
}

const wider = ({ left, right, top, bottom }: Box, by: number): Box => ({
  left: left - by,
  right: right + by,
  top: top - by,
  bottom: bottom + by,
})

const isOnCrack = (crack: Crack, box: Box): boolean =>
  piecesOf(crack).some((piece) => crosses(piece, box))

/** Near enough: one goes through the box of a piece of the other. */
const touch = (one: Crack, other: Crack): boolean =>
  piecesOf(one).some(([[ax, ay], [bx, by]]) => {
    // In short pieces, as the box of a long one is mostly empty.
    const count = Math.ceil(Math.hypot(bx - ax, by - ay) / TOUCHES)
    return Array.from({ length: count + 1 }, (_, i) => {
      const x = ax + ((bx - ax) * i) / count
      const y = ay + ((by - ay) * i) / count
      return { left: x, right: x, top: y, bottom: y }
    }).some((spot) => isOnCrack(other, wider(spot, TOUCHES / 2)))
  })

/** All that hang together with one, and how many pieces away from it each is. */
const netOf = (first: Crack, all: readonly Crack[]): Map<Crack, number> => {
  const net = new Map([[first, 0]])
  for (const [crack, far] of net) {
    for (const other of all) {
      if (other.fuse !== null || net.has(other)) continue
      if (touch(crack, other)) net.set(other, far + 1)
    }
  }
  return net
}

const measure = (fun: Cracks) => {
  const left = new Set(fun.cracks.filter(({ fuse }) => fuse === null))
  for (const crack of left) {
    const net = netOf(crack, fun.cracks)
    for (const one of net.keys()) {
      one.size = net.size
      left.delete(one)
    }
  }
}

const add = (run: Run, fun: Cracks, x: number, y: number, foe?: Foe) => {
  const { hero, ringer } = run
  const { draw, apart } = shapes[ringer.hero]
  const way: Direction = x === hero.x ? hero.facing : x < hero.x ? -1 : 1
  fun.made += 1
  const lines = draw({
    at: { x, y },
    floor: foe ? foe.y : y + 30,
    from: { x: hero.x, y: hero.y - hero.height / 2 },
    way,
    last: fun.last,
    others: fun.cracks,
    seed: fun.made,
  })
  // A door is hung on its sill.
  const ends = lines[ringer.hero === "doorward" ? 1 : 0].at(-1) ?? [x, y]
  fun.last = { x: ends[0], y: ends[1] }
  // Of a comb, each cell has its own middle.
  const middle =
    ringer.hero === "beekeeper"
      ? { x: lines[0][0][0] - 62, y: lines[0][0][1] }
      : { x, y }
  fun.cracks.push({
    id: fun.made,
    lines,
    ...middle,
    age: 0,
    fuse: null,
    size: 1,
  })
  const whole = fun.cracks.filter(({ fuse }) => fuse === null)
  if (whole.length > MOST_CRACKS)
    fun.cracks = fun.cracks.filter((crack) => crack !== whole[0])
  fun.rest = apart
  measure(fun)
  const { size } = fun.cracks[fun.cracks.length - 1]
  tell(run, "cracks", { x, y }, size / MOST_CRACKS)
}

/** What a break of so many takes from each who is in it. */
export const harmOfBreak = (run: Run, size: number): number =>
  usualDamage(ownStats(run)) *
  strengthOf(run.ringer.hero) *
  (ALONE + EACH_MORE * size)

const strengthOf = (hero: HeroName) => shapes[hero].harm

const breakIt = (run: Run, fun: Cracks, crack: Crack) => {
  const { push, lift = 0, daze = 0 } = shapes[run.ringer.hero]
  tell(run, "breaks", crack, crack.size / MOST_CRACKS)
  for (const foe of run.rooms[run.at].foes) {
    const isIn = boxesOf(foe).some((box) =>
      isOnCrack(crack, wider(box, CUTS_WITHIN)),
    )
    if (!isIn || fun.cut.includes(foe.id)) continue
    fun.cut.push(foe.id)
    const way = foe.x < run.hero.x ? -1 : 1
    hurtFoe(run, foe, harmOfBreak(run, crack.size), way, {
      push,
      isMighty: true,
    })
    if (foe.stunSteps === 0) continue
    if (lift > 0) foe.vy = -lift
    foe.dazedSteps = Math.max(foe.dazedSteps, daze)
  }
}

/** Where the hero has been on its way through this step. */
const wayOfHero = ({ hero }: Run): Box => {
  const { left, right, top, bottom } = boxOf(hero)
  const [x, y] = [hero.wasX - hero.x, hero.wasY - hero.y]
  return {
    left: left + Math.min(0, x),
    right: right + Math.max(0, x),
    top: top + Math.min(0, y),
    bottom: bottom + Math.max(0, y),
  }
}

/** Some dash by a knack of their own, as on a door, and a horse gallops. */
const FAST = 1.5
const isDashing = ({ hero, stats }: Run) =>
  (hero.move === "dash" && hero.moveSteps > 0) ||
  (hero.move !== "hurt" &&
    Math.abs(hero.x - hero.wasX) > stats.speed * FAST &&
    (hero.move === "knack" || stats.ownAttack === "warhorse"))

const light = (run: Run, fun: Cracks, met: Crack) => {
  const net = netOf(met, fun.cracks)
  for (const [crack, far] of net) {
    crack.size = net.size
    crack.fuse = 1 + far * RUNS_FOR
  }
  fun.cut = []
  fun.broke += 1
  const { x, y, height } = run.hero
  tell(run, "lit", { x, y: y - height / 2 }, net.size / MOST_CRACKS)
}

export const stepCracks = (run: Run, fun: Cracks) => {
  if (fun.room !== run.at) {
    Object.assign(fun, { room: run.at, cracks: [], last: null, rest: 0 })
  }
  const before = fun.cracks.length
  fun.rest = Math.max(0, fun.rest - 1)
  for (const crack of fun.cracks) {
    crack.age += 1
    if (crack.fuse === null) continue
    crack.fuse -= 1
    if (crack.fuse > 0) continue
    fun.cracks = fun.cracks.filter((other) => other !== crack)
    breakIt(run, fun, crack)
  }
  fun.cracks = fun.cracks.filter(
    ({ age, fuse }) => age < CRACK_LASTS || fuse !== null,
  )
  if (fun.cracks.length !== before) measure(fun)
  if (isDashing(run)) {
    const way = wayOfHero(run)
    const met = fun.cracks.find(
      (crack) =>
        crack.fuse === null &&
        crack.size >= BREAKS_FROM &&
        crack.age >= SET_STEPS &&
        isOnCrack(crack, way),
    )
    if (met) light(run, fun, met)
  }
  for (const event of run.events) {
    if (event.type !== "foeHit" || fun.rest > 0) continue
    if (!event.by || event.by === "find") continue
    const foe = run.rooms[run.at].foes.find(({ id }) => id === event.foe)
    add(run, fun, event.x, event.y, foe)
  }
}
