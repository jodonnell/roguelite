import type { Body } from "@/src/sim/body"
import { CELL, cellAt, type Grid, isStoneAt, isThin } from "@/src/sim/grid"
import {
  goesDown,
  type Hero,
  isAsked,
  startBlow,
  startMove,
  startPlunge,
} from "@/src/sim/hero"
import {
  type Flower,
  heartOf,
  isClear,
  mouthOf,
  type Place,
  placeAt,
} from "@/src/sim/heroes/knacks/garden/flower"
import { castLight } from "@/src/sim/heroes/knacks/garden/lantern"
import type { Stats } from "@/src/sim/stats"
import type { Moving, Style } from "./style"

/*
 * The caster. A tap throws a small light, and for as long as the key is held a large
 * one gathers. Whoever is close she only pushes away. Her dash is a blink into the
 * nearest flower that way, or a short way ahead.
 */

/** So many times as long as she winds up, she gathers for a large light. */
const GATHERS = 11
/** What a push takes, as a part of the damage, and how hard it throws. */
const PUSH_PART = 0.8
const FULL_PUSH_PART = 1.25
const PUSH = 1.8
const FULL_PUSH = 2.6
/** After so many small lights in a row the lantern catches its breath. */
export const IN_A_ROW = 3
const ROW_STEPS = 34
const BREATH = 2
const FULL_RECOVERY = 1.8
/** How fast she walks while she gathers, as a part of how fast others swing. */
const WADING = 2.2
/** In the air, whoever holds down for so long comes down herself. */
const DROP_AFTER = 7

/** What is worth holding back by itself is full as soon as that is. */
export const gatherSteps = ({ windup, chargeSteps }: Stats) =>
  chargeSteps || Math.max(1, windup * GATHERS)

export const isGathered = ({ charge }: Hero, stats: Stats) =>
  charge >= gatherSteps(stats)

/** So far over an edge she looks whether the floor ends there. */
const OVER_EDGE = [1, 1.5, 2].map((cells) => cells * CELL)

/** Whether a light that slants down this way gets past the edge that she stands at. */
const isAtEdge = (hero: Body, grid: Grid, across: number) => {
  const { x, y } = heartOf(hero)
  return (
    across !== 0 &&
    OVER_EDGE.every((far) => !isStoneAt(grid, x + across * far, y + far))
  )
}

/** Whether a light that she throws down gets anywhere. */
const canAimDown = (
  hero: Body & { isGrounded: boolean },
  grid: Grid,
  across: number,
) =>
  !hero.isGrounded ||
  isThin(cellAt(grid, Math.floor(hero.x / CELL), Math.floor(hero.y / CELL))) ||
  isAtEdge(hero, grid, across)

/** Which way a light would fly now. */
export const wayOfLight = (hero: Hero, grid: Grid): Place => {
  const { held, facing, aim } = hero
  const way = Number(held.right) - Number(held.left)
  const across = way && (aim || way)
  const down = Number(held.down && canAimDown(hero, grid, across))
  const along = down - Number(held.up)
  if (along === 0) return { x: across || facing, y: 0 }
  const far = Math.hypot(across, along)
  return { x: across / far, y: along / far }
}

const blowOf = (now: Moving, isWaiting: boolean): Partial<Stats> => {
  const { hero, stats, grid } = now
  const isFull = isGathered(hero, stats)
  const { damage, push, reach, recovery, speed } = stats
  const isTired = hero.chain >= IN_A_ROW
  const rest = isFull ? FULL_RECOVERY : isTired ? BREATH : 1
  return {
    damage: damage * (isFull ? FULL_PUSH_PART : PUSH_PART),
    push: push * (isFull ? FULL_PUSH : PUSH),
    recovery: Math.round(recovery * rest),
    // What is under her is for the light alone.
    reach: wayOfLight(hero, grid).y > 0 ? 0 : reach,
    ...(isWaiting && hero.isGrounded && { speed: speed * WADING }),
  }
}

const press = (now: Moving) => {
  const { hero } = now
  const isWanted = isAsked(now) || hero.held.attack
  if (!isWanted || hero.move !== "free") return
  // With what springs she is up there only to come down.
  if (now.stats.vault > 0 && goesDown(now)) {
    startPlunge(now)
    return
  }
  startBlow(now)
  hero.chain = hero.chain >= IN_A_ROW ? 1 : hero.chain + 1
  hero.chainLeft = ROW_STEPS
  hero.blow = blowOf(now, false)
}

const gather = (now: Moving) => {
  const { hero, stats, grid, events } = now
  if (hero.move !== "swing" || hero.moveSteps > stats.windup) return
  const { held } = hero
  const across = Number(held.right) - Number(held.left)
  const side = hero.aim || across
  if (side !== 0) hero.facing = side > 0 ? 1 : -1
  // What pecks by itself lets go by itself.
  const isLetGo = !held.attack || (stats.repeats && isGathered(hero, stats))
  if (hero.moveSteps === stats.windup && !isLetGo) {
    const isFalling = held.down && across === 0 && !hero.isGrounded
    if (isFalling && hero.charge >= DROP_AFTER) {
      startPlunge(now)
      return
    }
    hero.moveSteps -= 1
    // Whoever gathers is out of the row of small ones.
    hero.chain = 0
    if (!isGathered(hero, stats)) {
      hero.charge += 1
      if (isGathered(hero, stats)) {
        const { x, y } = heartOf(hero)
        const what = { type: "knack", hero: "foxglove", what: "full" } as const
        events.push({ ...what, force: 0, x, y })
      }
    }
  }
  const way = wayOfLight(hero, grid)
  hero.isHigh = way.x === 0 && way.y < 0
  hero.blow = blowOf(now, hero.moveSteps < stats.windup)
}

/** From here to there she gets to a flower, but not to one that she stands in. */
const NEAREST = 1.2 * CELL
const FARTHEST = 9 * CELL
/** How much a flower has to lie the way that is held. */
const SAME_WAY = 0.55
/** So far she gets by herself. */
const SHORT_WAY = 4.4 * CELL
/** She looks so often whether there is room for her, and how far up a slope. */
const STRIDE = 10
/** For so long nothing hurts her as she comes out, and with a ribbon that keeps her safe. */
const SAFE_STEPS = 20
const RIBBON_STEPS = 28
/** What is left of her speed as she comes out. */
const COMES_OUT = 0.6

const flowersOf = ({ knack }: Hero): readonly Flower[] =>
  knack?.of === "foxglove" ? knack.flowers : []

/** Where she comes out at the nearest flower that lies this way. */
const intoFlower = (hero: Hero, grid: Grid): Place | null => {
  const { held, facing } = hero
  const across = Number(held.right) - Number(held.left)
  const along = Number(held.down) - Number(held.up)
  const way = across || along ? { x: across, y: along } : { x: facing, y: 0 }
  const long = Math.hypot(way.x, way.y)
  const heart = heartOf(hero)
  const near = flowersOf(hero)
    .map((flower) => {
      const mouth = mouthOf(flower)
      const [x, y] = [mouth.x - heart.x, mouth.y - heart.y]
      const far = Math.hypot(x, y) || 1
      return { flower, far, fits: (x * way.x + y * way.y) / far / long }
    })
    .filter(
      ({ far, fits }) => far > NEAREST && far < FARTHEST && fits > SAME_WAY,
    )
    .sort((a, b) => a.far - b.far)
  for (const { flower } of near) {
    const place = placeAt(hero, grid, flower)
    if (place) return place
  }
  return null
}

/** She gets past spikes, though she can't stay there. */
const withoutSpikes = (grid: Grid): Grid =>
  grid.some((cells) => cells.includes("spikes"))
    ? grid.map((cells) =>
        cells.map((cell) => (cell === "spikes" ? "empty" : cell)),
      )
    : grid

/** As far ahead as there is a way for her: up slopes, but through no wall. */
const ahead = (hero: Hero, grid: Grid): Place => {
  const open = withoutSpikes(grid)
  const lifts = hero.coyote > 0 ? [0, STRIDE] : [0]
  let best: Place = { x: hero.x, y: hero.y }
  let { x, y } = hero
  for (let gone = 0; gone < SHORT_WAY; gone += STRIDE) {
    x += hero.facing * STRIDE
    const up = lifts.find((by) => isClear(hero, open, { x, y: y - by }))
    if (up === undefined) break
    y -= up
    if (isClear(hero, grid, { x, y })) best = { x, y }
  }
  return best
}

/** The first step of a dash takes her there, and in the others she comes out. */
const blink = ({ hero, stats, grid }: Moving) => {
  if (hero.moveSteps === 1) {
    const { x, y } = intoFlower(hero, grid) ?? ahead(hero, grid)
    hero.x = x
    hero.y = y
    const safe = stats.dashIsSafe ? RIBBON_STEPS : SAFE_STEPS
    hero.safeSteps = Math.max(hero.safeSteps, safe)
    // She was never between here and there.
    hero.wasX = x
    hero.wasY = y
  }
  hero.vx = 0
  // Just enough to stand, if there is a floor.
  hero.vy = 1
  if (hero.moveSteps < stats.dashSteps) return
  startMove(hero, "free")
  hero.vx = hero.facing * stats.speed * COMES_OUT
}

export const foxglove: Style = {
  attack: {
    press,
    during: gather,
    aims: true,
    needsNoWeapon: true,
    strike: (run) =>
      castLight(run, {
        way: wayOfLight(run.hero, run.rooms[run.at].grid),
        isFull: isGathered(run.hero, run.stats),
        part: run.hero.charge / gatherSteps(run.stats),
      }),
  },
  dash: { step: blink },
}
