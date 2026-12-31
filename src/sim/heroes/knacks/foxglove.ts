import { type Box, boxOf, overlaps } from "@/src/sim/body"
import {
  CELL,
  cellAt,
  type Grid,
  isStoneAt,
  isThin,
  slantAt,
} from "@/src/sim/grid"
import { daze, heftOf, stunOf } from "@/src/sim/champions/bearing"
import { isAtTrick } from "@/src/sim/champions/champion"
import { doorPassed } from "@/src/sim/doors"
import type { Foe } from "@/src/sim/foes/foe"
import { bounce, isPlunging, swingPhase } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import { boxOfProp } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import type { ShotLook } from "@/src/sim/shots"
import { sendBack, SUNG } from "@/src/sim/shotWays"
import { boxesOf } from "@/src/sim/stepFoes"
import { burst } from "@/src/sim/stepShots"
import { hitProp } from "@/src/sim/hits"
import type { Knack } from "./knack"

/*
 * The foxglove witch's garden. She throws seeds, which take root wherever they
 * land. A swing sends her fireflies out: from flower to flower, in the order she
 * planted them, and back to her, through all that is on their way. Flowers open
 * when they come from a sting, and when a foe falls. One that is open catches the
 * first foe or shot that comes by, and shuts. If the key is held, she changes places
 * with a flower, and leaves it where she stood.
 */

type Place = Readonly<{ x: number; y: number }>

export type Flower = {
  /** Its number. Those planted later have higher ones. */
  id: number
  /** Where its root is, and which way it grows: 0, -1 is up from a floor. */
  x: number
  y: number
  upX: number
  upY: number
  /** For how many steps it has stood there. */
  steps: number
  isOpen: boolean
  /** The foe that it holds, by number, and where, and for how many more steps. */
  foe: number | null
  holdSteps: number
  holdX: number
  holdY: number
}

/** A flower that is on its way. */
type Seed = {
  id: number
  isOpen: boolean
  x: number
  y: number
  wasX: number
  wasY: number
  vx: number
  vy: number
}

/** The fireflies, while they are out. They fly as one. */
type Swarm = {
  x: number
  y: number
  wasX: number
  wasY: number
  /** The numbers of the flowers that they still go to. Then they fly home. */
  stops: number[]
  /** How many flowers they have pollen of. They fly faster with each. */
  pollen: number
  /** What they have stung on their way to where they go now, by number. */
  stung: number[]
  /** They have stung a foe since they left her. */
  hasStung: boolean
  /** Foes that they went on to for a second helping. They are at the last. */
  fed: number[]
  isFeeding: boolean
}

export type FoxgloveKnack = {
  of: "foxglove"
  flowers: Flower[]
  seeds: Seed[]
  /** The number that the next flower gets. */
  nextId: number
  /** For how many steps the key has been held, or 0 if she aims at nothing. */
  aimSteps: number
  /** The number of the flower that she is about to change places with. */
  aim: number | null
  /** Steps until she can throw again, or change places. */
  rest: number
  swapRest: number
  /** It is missing while they are in her lantern. */
  swarm: Swarm | null
  /** Steps until they can go out again. */
  swarmRest: number
  /** The champions that a flower has held, and how often they had attacked by then. */
  wary: Record<number, number>
}

export const MOST_FLOWERS = 3
export const THROW_REST = 10

/** Where a seed leaves her hand. */
const HAND = { x: 26, y: 78 }
const THROW = { ahead: 11, up: 8, gravity: 0.85 }
/** The part of her own speed that a seed gets, too. */
const THROW_CARRY = 0.7
const THROW_UP = { ahead: 7, up: 27 }
const THROW_DOWN = 18
const MOST_FALL = 26
/** So often in a step it is looked whether a seed is in a slope. */
const LOOKS = 4
/** Whoever holds the key for so long changes places. */
export const SWAP_STEPS = 11
/** It is seen from here on which flower that will be. */
const AIM_STEPS = 4
export const SWAP_REST = 26
/** After it nothing hurts her for a moment, and she hangs in the air. */
const SWAP_SAFE_STEPS = 16
const SWAP_LIFT = 7
/** A flower throws her up so much higher than a foe does. */
const FLOWER_BOUNCE = 1.28
/** A platform is so thick, and what hangs under it hangs from there. */
const PLATFORM_DEPTH = 34
/** A seed this near to a flower opens it instead of taking root. */
const CROWDED = 46

/** As far as an open flower gets, from its root up and to each side. */
const CATCH_UP = 96
const CATCH_ASIDE = 42
export const HOLD_STEPS = 80
/** Too heavy, too loud and too wet for a glove. */
const UNCAUGHT: readonly ShotLook[] = ["bell", "knell", "puddle"]
/** Whoever weighs so much can't be held. */
const STEADY_WEIGHT = 5

/** So little of a flower is out of the ground at first. */
const SPROUT = 4
/** How high over its root a flower is where the fireflies fly to it. */
const MOUTH = 62

/** Where her lantern is as she swings it. */
export const LANTERN = { x: 60, y: 66 }
const SWARM_SPEED = 21
const SWARM_SIZE = 56
/** How hard they sting on their way between two flowers, against elsewhere. */
const BETWEEN_PART = 2
/** What the pollen of one flower adds to their speed, so that a long way is no long wait. */
const POLLEN_SPEED = 0.25
/** From so near they smell the next foe, if they want more. */
const MORE_WITHIN = 620
/** A sting is felt less than a blow, as there are many, and far away. */
const STING_FREEZE = 2

const tell = (run: Run, what: string, { x, y }: Place, force = 0) =>
  run.events.push({ type: "knack", hero: "foxglove", what, force, x, y })

const cellOf = (grid: Grid, x: number, y: number) =>
  cellAt(grid, Math.floor(x / CELL), Math.floor(y / CELL))

const isOutside = (grid: Grid, { x, y }: Place) =>
  x < 0 || y < 0 || x > grid[0].length * CELL || y > grid.length * CELL

type Root = Pick<Flower, "x" | "y" | "upX" | "upY">

/** Where a seed gets into a slope or a slanting ceiling in this step, if it does. */
const meetSlant = ({ x, y, vx, vy }: Seed, grid: Grid): Root | null => {
  for (let i = 1; i <= LOOKS; i += 1) {
    const at = { x: x + (vx * i) / LOOKS, y: y + (vy * i) / LOOKS }
    if (!isStoneAt(grid, at.x, at.y)) continue
    const line = slantAt(grid, at.x, at.y)
    if (line === null) return null
    return { x: at.x, y: line, upX: 0, upY: at.y >= line ? -1 : 1 }
  }
  return null
}

/** Moves a seed on. Tells where it takes root, if it does. */
const flyOn = (seed: Seed, grid: Grid): Root | null => {
  const slant = meetSlant(seed, grid)
  if (slant) return slant
  const { x, y, vx, vy } = seed
  const nextX = x + vx
  if (cellOf(grid, nextX, y) === "solid") {
    const column = Math.floor(nextX / CELL) + (vx < 0 ? 1 : 0)
    return { x: column * CELL, y, upX: vx < 0 ? 1 : -1, upY: 0 }
  }
  const nextY = y + vy
  const cell = cellOf(grid, nextX, nextY)
  const row = Math.floor(nextY / CELL)
  const isNewRow = row !== Math.floor(y / CELL)
  const isHeld = cell === "solid" || (isThin(cell) && isNewRow)
  if (isHeld && vy > 0) return { x: nextX, y: row * CELL, upX: 0, upY: -1 }
  if (isHeld) {
    const depth = cell === "solid" ? CELL : PLATFORM_DEPTH
    return { x: nextX, y: row * CELL + depth, upX: 0, upY: 1 }
  }
  seed.x = nextX
  seed.y = nextY
  seed.vy = Math.min(MOST_FALL, vy + THROW.gravity)
  return null
}

/** What a flower grows on may go: leaves tear. */
const isHeldBy = (grid: Grid, { x, y, upX, upY }: Flower) => {
  const [inX, inY] = [x - upX, y - upY]
  return isStoneAt(grid, inX, inY) || isThin(cellOf(grid, inX, inY))
}

/** A gate has come down on it. */
const isBuried = (grid: Grid, { x, y, upX, upY }: Flower) =>
  isStoneAt(grid, x + upX * SPROUT, y + upY * SPROUT)

export const mouthOf = ({ x, y, upX, upY }: Flower): Place => ({
  x: x + upX * MOUTH,
  y: y + upY * MOUTH,
})

const open = (run: Run, flower: Flower) => {
  if (flower.isOpen) return
  flower.isOpen = true
  tell(run, "open", mouthOf(flower))
}

const shut = (flower: Flower) => {
  flower.isOpen = false
  flower.foe = null
}

const stepSeeds = (state: FoxgloveKnack, run: Run) => {
  const { grid } = run.rooms[run.at]
  for (const seed of state.seeds) {
    seed.wasX = seed.x
    seed.wasY = seed.y
    const root = flyOn(seed, grid)
    if (
      !root &&
      !isOutside(grid, seed) &&
      cellOf(grid, seed.x, seed.y) !== "spikes"
    )
      continue
    state.seeds = state.seeds.filter((other) => other !== seed)
    if (!root) {
      tell(run, "wither", seed)
      continue
    }
    const near = state.flowers.find(
      ({ x, y }) => Math.hypot(x - root.x, y - root.y) < CROWDED,
    )
    if (near) {
      open(run, near)
      continue
    }
    const { id, isOpen } = seed
    const held = { foe: null, holdSteps: 0, holdX: 0, holdY: 0 }
    state.flowers.push({ id, isOpen, ...root, steps: 0, ...held })
    state.flowers.sort((a, b) => a.id - b.id)
    tell(run, "root", root)
  }
}

const dropSeed = (state: FoxgloveKnack, seed: Omit<Seed, "wasX" | "wasY">) =>
  state.seeds.push({ ...seed, wasX: seed.x, wasY: seed.y })

const stepFlowers = (state: FoxgloveKnack, run: Run) => {
  const { grid } = run.rooms[run.at]
  for (const flower of state.flowers) {
    flower.steps += 1
    const isLost = isBuried(grid, flower)
    if (!isLost && isHeldBy(grid, flower)) continue
    state.flowers = state.flowers.filter((other) => other !== flower)
    if (isLost) {
      tell(run, "wither", flower)
      continue
    }
    const { id, x, y, isOpen } = flower
    dropSeed(state, { id, isOpen, x, y: y + 1, vx: 0, vy: 0 })
  }
}

const boxOfFlower = ({ x, y, upX, upY }: Flower): Box => {
  const [endX, endY] = [x + upX * CATCH_UP, y + upY * CATCH_UP]
  const [wide, high] = [Math.abs(upY), Math.abs(upX)].map(
    (part) => part * CATCH_ASIDE,
  )
  return {
    left: Math.min(x, endX) - wide,
    right: Math.max(x, endX) + wide,
    top: Math.min(y, endY) - high,
    bottom: Math.max(y, endY) + high,
  }
}

const hold = (flower: Flower, foe: Foe) => {
  foe.x = flower.holdX
  foe.y = flower.holdY
  foe.vx = 0
  foe.vy = 0
  // As long as it is held, so that it is free as soon as it is let go.
  foe.stunSteps = Math.max(foe.stunSteps, 2)
}

/**
 * A champion tears loose, and isn't caught again before it has attacked. A copy of
 * a page isn't worth it.
 */
const canHold = ({ wary, flowers }: FoxgloveKnack, foe: Foe) =>
  foe.safeSteps === 0 &&
  !foe.isCopy &&
  foe.heldSteps === 0 &&
  heftOf(foe) < STEADY_WEIGHT &&
  !isAtTrick(foe) &&
  (!foe.reign || wary[foe.id] !== foe.reign.attacks) &&
  !flowers.some((other) => other.foe === foe.id)

/** Catches the first shot or foe that comes by. */
const catchIn = (state: FoxgloveKnack, run: Run, flower: Flower) => {
  const box = boxOfFlower(flower)
  const shot = run.shots.find(
    (one) =>
      !one.isFriendly &&
      !UNCAUGHT.includes(one.look) &&
      overlaps(box, boxOf(one)),
  )
  if (shot) {
    // A note is sung on, to whoever sang it.
    const { foes } = run.rooms[run.at]
    const far = (foe: Foe) => Math.abs(foe.x - shot.x)
    const [near] = [...foes].sort((a, b) => far(a) - far(b))
    const isSung = SUNG.includes(shot.look) && near
    if (isSung) sendBack(run, shot, near.x < shot.x ? -1 : 1)
    else burst(run, shot)
    shut(flower)
    tell(run, "snap", mouthOf(flower))
    return
  }
  const foe = run.rooms[run.at].foes.find(
    (one) => canHold(state, one) && overlaps(box, boxOf(one)),
  )
  if (!foe) return
  flower.foe = foe.id
  flower.holdSteps = stunOf(foe, HOLD_STEPS)
  flower.holdX = foe.x
  flower.holdY = foe.y
  if (foe.reign) state.wary[foe.id] = foe.reign.attacks
  daze(foe, 2, "idle")
  hold(flower, foe)
  tell(run, "catch", mouthOf(flower), 0.15)
}

const stepCatching = (state: FoxgloveKnack, run: Run) => {
  for (const flower of state.flowers) {
    if (!flower.isOpen) continue
    if (flower.foe === null) {
      catchIn(state, run, flower)
      continue
    }
    const foe = run.rooms[run.at].foes.find(({ id }) => id === flower.foe)
    flower.holdSteps -= 1
    if (foe && flower.holdSteps > 0) {
      hold(flower, foe)
      continue
    }
    shut(flower)
    tell(run, "let go", mouthOf(flower))
  }
}

const throwSeed = (state: FoxgloveKnack, run: Run) => {
  const { hero } = run
  const { held, facing } = hero
  if (state.flowers.length + state.seeds.length >= MOST_FLOWERS) {
    const [oldest] = state.flowers
    if (!oldest) return
    state.flowers = state.flowers.filter((flower) => flower !== oldest)
    tell(run, "wither", oldest)
  }
  const way = Number(held.right) - Number(held.left)
  const y = hero.y - HAND.y
  const from = { id: state.nextId, isOpen: false, x: hero.x, y }
  if (held.down) dropSeed(state, { ...from, vx: 0, vy: THROW_DOWN })
  else if (held.up) {
    dropSeed(state, { ...from, vx: way * THROW_UP.ahead, vy: -THROW_UP.up })
  } else {
    dropSeed(state, {
      ...from,
      vx: facing * THROW.ahead + hero.vx * THROW_CARRY,
      vy: -THROW.up,
    })
  }
  state.nextId += 1
  state.rest = THROW_REST
  tell(run, "throw", { x: hero.x + facing * HAND.x, y })
}

const heartOf = ({ hero }: Run): Place => ({
  x: hero.x,
  y: hero.y - hero.height / 2,
})

const sendSwarm = (state: FoxgloveKnack, run: Run) => {
  const { hero } = run
  const x = hero.x + hero.facing * LANTERN.x
  const y = hero.y - LANTERN.y
  const stops = state.flowers.map(({ id }) => id)
  state.swarm = {
    x,
    y,
    wasX: x,
    wasY: y,
    stops,
    pollen: 0,
    stung: [],
    hasStung: false,
    fed: [],
    isFeeding: false,
  }
  tell(run, "send", { x, y })
}

/** Stings what they meet, each thing once on each part of the way. */
const sting = (run: Run, swarm: Swarm) => {
  const { x, y, wasX, stung, pollen, stops } = swarm
  // From one flower to another they are at their best.
  const isBetween = pollen > 0 && stops.length > 0
  const { fireflyDamage, helpingGrows } = run.stats
  const damage =
    fireflyDamage *
    (isBetween ? BETWEEN_PART : 1) *
    helpingGrows ** swarm.fed.length
  const half = SWARM_SIZE / 2
  const box: Box = {
    left: x - half,
    right: x + half,
    top: y - half,
    bottom: y + half,
  }
  const { foes, props } = run.rooms[run.at]
  const isMet = (id: number, boxes: readonly Box[]) =>
    !stung.includes(id) && boxes.some((other) => overlaps(box, other))
  const foesMet = foes.filter((foe) => isMet(foe.id, boxesOf(foe)))
  const propsMet = props.filter((prop) => isMet(prop.id, [boxOfProp(prop)]))
  for (const foe of foesMet) {
    stung.push(foe.id)
    if (!foe.isCopy) swarm.hasStung = true
    const { freeze } = run
    hurtFoe(run, foe, damage, x < wasX ? -1 : 1, { kind: "knack" })
    const isThere = run.rooms[run.at].foes.includes(foe)
    if (isThere) run.freeze = Math.max(freeze, STING_FREEZE)
  }
  for (const prop of propsMet) {
    stung.push(prop.id)
    hitProp(run, prop)
  }
}

const middleOf = ({ x, y, height }: Foe): Place => ({ x, y: y - height / 2 })

/** After the last flower they go on to the nearest foes, if one doesn't fill them. */
const findMore = (run: Run, swarm: Swarm) => {
  const { x, y, fed } = swarm
  if (fed.length >= run.stats.helpings) return
  const farTo = (foe: Foe) => {
    const to = middleOf(foe)
    return Math.hypot(to.x - x, to.y - y)
  }
  const [next] = run.rooms[run.at].foes
    .filter((foe) => !fed.includes(foe.id) && farTo(foe) < MORE_WITHIN)
    .sort((a, b) => farTo(a) - farTo(b))
  if (next) fed.push(next.id)
  swarm.isFeeding = !!next
}

/** Where they go now: to the next flower that is still there, to a foe, or home. */
const targetOf = (
  { flowers }: FoxgloveKnack,
  { stops, fed, isFeeding }: Swarm,
  run: Run,
): Place => {
  const flower = flowers.find(({ id }) => id === stops[0])
  if (flower) return mouthOf(flower)
  const { foes } = run.rooms[run.at]
  const foe = isFeeding && foes.find(({ id }) => id === fed.at(-1))
  return foe ? middleOf(foe) : heartOf(run)
}

const isCutting = ({ hero, stats }: Run) => swingPhase(hero, stats) === "active"
/** A swing that has just begun, or that cuts, meets them as they come. */
const isMeeting = (run: Run) =>
  isCutting(run) || swingPhase(run.hero, run.stats) === "windup"

const stepSwarm = (state: FoxgloveKnack, run: Run) => {
  const { swarm, flowers } = state
  if (!swarm) {
    state.swarmRest = Math.max(0, state.swarmRest - 1)
    const isReady = state.swarmRest === 0 && flowers.length > 0
    if (isReady && isCutting(run)) sendSwarm(state, run)
    return
  }
  swarm.stops = swarm.stops.filter((stop) =>
    flowers.some(({ id }) => id === stop),
  )
  const target = targetOf(state, swarm, run)
  const way = { x: target.x - swarm.x, y: target.y - swarm.y }
  const far = Math.hypot(way.x, way.y)
  const speed = SWARM_SPEED * (1 + swarm.pollen * POLLEN_SPEED)
  const part = Math.min(1, speed / (far || 1))
  swarm.wasX = swarm.x
  swarm.wasY = swarm.y
  swarm.x += way.x * part
  swarm.y += way.y * part
  sting(run, swarm)
  if (part < 1) return
  swarm.stung = []
  if (swarm.stops.length > 0) {
    const flower = flowers.find(({ id }) => id === swarm.stops[0])
    if (flower && swarm.hasStung) open(run, flower)
    if (flower) swarm.pollen += 1
    swarm.stops.shift()
    if (swarm.stops.length === 0) findMore(run, swarm)
  } else if (swarm.isFeeding) {
    // It has had its sting, on the way there.
    swarm.stung = swarm.fed.slice(-1)
    swarm.isFeeding = false
    findMore(run, swarm)
  } else {
    state.swarm = null
    const isMet = isMeeting(run)
    state.swarmRest = isMet ? 0 : run.stats.fireflyRest
    tell(run, isMet ? "met" : "home", swarm)
  }
}

/** Whether she would stand clear of all that is solid, in the room, and not in spikes. */
const isClear = ({ hero, rooms, at: here }: Run, x: number, y: number) => {
  const { grid, doors } = rooms[here]
  // The door of a bent room may lie inside of its picture.
  if (doorPassed(doors, { x, y, height: hero.height }) >= 0) return false
  const { left, right, top, bottom } = boxOf({ ...hero, x, y })
  for (let row = Math.floor(top / CELL); row * CELL < bottom; row += 1) {
    for (let at = Math.floor(left / CELL); at * CELL < right; at += 1) {
      const cell = cellAt(grid, at, row)
      if (cell === "solid" || cell === "spikes") return false
    }
  }
  // On a slope she stands on the middle of her feet.
  const isInSlant =
    isStoneAt(grid, x, bottom - 1) ||
    isStoneAt(grid, left + 1, top + 1) ||
    isStoneAt(grid, right - 1, top + 1)
  return (
    !isInSlant &&
    !isOutside(grid, { x: left, y: top }) &&
    !isOutside(grid, { x: right, y: bottom })
  )
}

/** So far from the flower she may be put, where there is no room beside it. */
const NUDGES = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((n) => (n * CELL) / 2)

/** Where she comes out at a flower, or null if there is no room for her. */
const placeAt = (run: Run, { x, y, upX, upY }: Flower): Place | null => {
  const { width, height } = run.hero
  const outX = x + upX * (width / 2 + 1)
  const outY = upY < 0 ? y : upY > 0 ? y + height + 1 : y + height / 2
  // Along what it grows on first, and then away from it.
  for (const away of [0, 1, 2]) {
    for (const along of NUDGES) {
      const place = {
        x: outX + (upX ? upX * away * CELL : along),
        y: outY + (upX ? along : upY * away * CELL),
      }
      if (isClear(run, place.x, place.y)) return place
    }
  }
  return null
}

/** The flower that lies most the way that is held, or that she looks. */
const aimedAt = ({ flowers }: FoxgloveKnack, run: Run): Flower | null => {
  const { held, facing } = run.hero
  const across = Number(held.right) - Number(held.left)
  const along = Number(held.down) - Number(held.up)
  const way = across || along ? { x: across, y: along } : { x: facing, y: 0 }
  const heart = heartOf(run)
  const [best] = flowers
    .map((flower) => {
      const mouth = mouthOf(flower)
      const [x, y] = [mouth.x - heart.x, mouth.y - heart.y]
      const far = Math.hypot(x, y) || 1
      const isHere = far < CELL
      // One that she stands in is the last that she wants.
      const fits = (x * way.x + y * way.y) / far - (isHere ? 4 : 0)
      return { flower, fits }
    })
    .sort((a, b) => b.fits - a.fits)
  return best?.flower ?? null
}

const swap = (state: FoxgloveKnack, run: Run, flower: Flower) => {
  const { hero } = run
  const place = placeAt(run, flower)
  if (!place) return
  const heart = heartOf(run)
  const { id, isOpen } = flower
  state.flowers = state.flowers.filter((other) => other !== flower)
  dropSeed(state, { id, isOpen, x: hero.x, y: hero.y - 8, vx: 0, vy: 9 })
  tell(run, "leave", heart)
  hero.x = place.x
  hero.y = place.y
  hero.wasX = hero.x
  hero.wasY = hero.y
  hero.isGrounded = flower.upY < 0
  hero.vx = 0
  hero.vy = hero.isGrounded ? 0 : -SWAP_LIFT
  hero.isJumping = false
  hero.safeSteps = Math.max(hero.safeSteps, SWAP_SAFE_STEPS)
  state.swapRest = SWAP_REST
  // They were with her, and come after her.
  if (!state.swarm) {
    const { x, y } = heart
    const way = {
      stops: [],
      pollen: 0,
      stung: [],
      hasStung: false,
      fed: [],
      isFeeding: false,
    }
    state.swarm = { x, y, wasX: x, wasY: y, ...way }
  }
  tell(run, "swap", heartOf(run), 0.2)
}

/** What she does to a flower by going through it, or by coming down on it. */
const meetFlowers = (state: FoxgloveKnack, run: Run) => {
  const { hero, stats, events } = run
  const body = boxOf(hero)
  for (const flower of state.flowers) {
    if (!overlaps(body, boxOfFlower(flower))) continue
    if (hero.move === "dash") open(run, flower)
    if (!isPlunging(hero)) continue
    bounce(hero, stats, events)
    hero.vy *= FLOWER_BOUNCE
    if (!state.swarm) sendSwarm(state, run)
    tell(run, "spring", mouthOf(flower))
  }
}

const isBusy = ({ hero }: Run) => hero.move === "hurt" || hero.move === "plunge"

/** Letting go of the key throws a seed, and holding it changes places. */
const readKey = (state: FoxgloveKnack, run: Run) => {
  const { hero } = run
  state.aim = null
  if (isBusy(run)) {
    state.aimSteps = 0
    return
  }
  if (state.aimSteps > 0) state.aimSteps += 1
  else if (hero.spellWait > 0 && state.rest === 0) {
    hero.spellWait = 0
    state.aimSteps = 1
  }
  if (state.aimSteps === 0) return
  // There is nothing else to wait for if she has no flower yet.
  if (!hero.held.spell || state.flowers.length === 0) {
    state.aimSteps = 0
    throwSeed(state, run)
    return
  }
  if (state.swapRest > 0) return
  const flower = aimedAt(state, run)
  if (!flower || state.aimSteps < AIM_STEPS) return
  state.aim = flower.id
  if (state.aimSteps < SWAP_STEPS) return
  state.aimSteps = 0
  state.aim = null
  swap(state, run, flower)
}

export const foxglove: Knack<FoxgloveKnack> = {
  create: () => ({
    of: "foxglove",
    flowers: [],
    seeds: [],
    nextId: 1,
    aimSteps: 0,
    aim: null,
    rest: 0,
    swapRest: 0,
    swarm: null,
    swarmRest: 0,
    wary: {},
  }),

  step(state, run) {
    state.rest = Math.max(0, state.rest - 1)
    state.swapRest = Math.max(0, state.swapRest - 1)
    readKey(state, run)
  },

  after(state, run) {
    stepFlowers(state, run)
    stepSeeds(state, run)
    meetFlowers(state, run)
    stepSwarm(state, run)
    stepCatching(state, run)
  },

  felled(state, run, foe) {
    for (const flower of state.flowers) {
      if (flower.foe === foe.id) flower.foe = null
      open(run, flower)
    }
  },

  enteredRoom(state) {
    state.flowers = []
    state.seeds = []
    state.swarm = null
    state.swarmRest = 0
    state.aimSteps = 0
    state.aim = null
    state.wary = {}
  },
}
