import { type Box, boxOf, overlaps } from "@/src/sim/body"
import {
  CELL,
  cellAt,
  type Grid,
  isThin,
  ROOM_COLUMNS,
  ROOM_ROWS,
} from "@/src/sim/grid"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { swingPhase } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import { boxOfProp } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { burst } from "@/src/sim/stepShots"
import { hitProp } from "@/src/sim/strike"
import type { Knack } from "./knack"

/*
 * The foxglove witch's garden. She throws seeds, which take root wherever they
 * land. A swing sends her fireflies out: from flower to flower, in the order she
 * planted them, and back to her, through all that is on their way. Flowers open
 * when they come from a sting, and when a foe falls. One that is open catches the
 * first foe or shot that comes by, and shuts.
 */

type Place = Readonly<{ x: number; y: number }>

type Flower = {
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
  /** Where they go first if there is no flower at all. */
  ahead: Place | null
  /** What they have stung on their way to where they go now, by number. */
  stung: number[]
  /** They have stung a foe since they left her. */
  hasStung: boolean
}

export type FoxgloveKnack = {
  of: "foxglove"
  flowers: Flower[]
  seeds: Seed[]
  /** The number that the next flower gets. */
  nextId: number
  /** For how many steps the key has been held, or 0 if she aims at nothing. */
  aimSteps: number
  /** Steps until she can throw again. */
  rest: number
  /** It is missing while they are in her lantern. */
  swarm: Swarm | null
  /** Steps until they can go out again. */
  swarmRest: number
}

const MOST_FLOWERS = 3
const THROW_REST = 10

/** Where a seed leaves her hand. */
const HAND = { x: 26, y: 78 }
const THROW = { ahead: 11, up: 8, gravity: 0.85 }
/** The part of her own speed that a seed gets, too. */
const THROW_CARRY = 0.7
const THROW_UP = { ahead: 7, up: 27 }
const THROW_DOWN = 18
const MOST_FALL = 26
/** A platform is so thick, and what hangs under it hangs from there. */
const PLATFORM_DEPTH = 34
/** A seed this near to a flower opens it instead of taking root. */
const CROWDED = 46

/** As far as an open flower gets, from its root up and to each side. */
const CATCH_UP = 96
const CATCH_ASIDE = 42
const HOLD_STEPS = 80
/** Whoever weighs so much can't be held. */
const STEADY_WEIGHT = 5

/** How high over its root a flower is where the fireflies fly to it. */
const MOUTH = 62

/** Where her lantern is as she swings it. */
const LANTERN = { x: 60, y: 66 }
const SWARM_SPEED = 21
const SWARM_SIZE = 56
/** So far they fly before her if there is no flower. */
const SWARM_AHEAD = 300
/** A sting is felt less than a blow, as there are many, and far away. */
const STING_FREEZE = 2

const tell = (run: Run, what: string, { x, y }: Place, force = 0) =>
  run.events.push({ type: "knack", hero: "foxglove", what, force, x, y })

const cellOf = (grid: Grid, x: number, y: number) =>
  cellAt(grid, Math.floor(x / CELL), Math.floor(y / CELL))

const isOutside = ({ x, y }: Place) =>
  x < 0 || y < 0 || x > ROOM_COLUMNS * CELL || y > ROOM_ROWS * CELL

type Root = Pick<Flower, "x" | "y" | "upX" | "upY">

/** Moves a seed on. Tells where it takes root, if it does. */
const flyOn = (seed: Seed, grid: Grid): Root | null => {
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
  const cell = cellOf(grid, x - upX, y - upY)
  return cell === "solid" || isThin(cell)
}

const mouthOf = ({ x, y, upX, upY }: Flower): Place => ({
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
    if (!root && !isOutside(seed) && cellOf(grid, seed.x, seed.y) !== "spikes")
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
    if (isHeldBy(grid, flower)) continue
    state.flowers = state.flowers.filter((other) => other !== flower)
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

/** Catches the first shot or foe that comes by. */
const catchIn = (state: FoxgloveKnack, run: Run, flower: Flower) => {
  const box = boxOfFlower(flower)
  const shot = run.shots.find(
    (one) =>
      !one.isFriendly && one.look !== "puddle" && overlaps(box, boxOf(one)),
  )
  if (shot) {
    burst(run, shot)
    shut(flower)
    tell(run, "snap", mouthOf(flower))
    return
  }
  const foe = run.rooms[run.at].foes.find(
    (one) =>
      one.safeSteps === 0 &&
      kindOf(one.kind).weight < STEADY_WEIGHT &&
      !state.flowers.some((other) => other.foe === one.id) &&
      overlaps(box, boxOf(one)),
  )
  if (!foe) return
  flower.foe = foe.id
  flower.holdSteps = HOLD_STEPS
  flower.holdX = foe.x
  flower.holdY = foe.y
  setMood(foe, "idle")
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
  const ahead =
    stops.length > 0 ? null : { x: x + hero.facing * SWARM_AHEAD, y }
  state.swarm = {
    x,
    y,
    wasX: x,
    wasY: y,
    stops,
    ahead,
    stung: [],
    hasStung: false,
  }
  tell(run, "send", { x, y })
}

/** Stings what they meet, each thing once on each part of the way. */
const sting = (run: Run, swarm: Swarm) => {
  const { x, y, wasX, stung } = swarm
  const half = SWARM_SIZE / 2
  const box: Box = {
    left: x - half,
    right: x + half,
    top: y - half,
    bottom: y + half,
  }
  const { foes, props } = run.rooms[run.at]
  const isMet = (id: number, other: Box) =>
    !stung.includes(id) && overlaps(box, other)
  const foesMet = foes.filter((foe) => isMet(foe.id, boxOf(foe)))
  const propsMet = props.filter((prop) => isMet(prop.id, boxOfProp(prop)))
  for (const foe of foesMet) {
    stung.push(foe.id)
    swarm.hasStung = true
    const { freeze } = run
    hurtFoe(run, foe, run.stats.fireflyDamage, x < wasX ? -1 : 1, "knack")
    const isThere = run.rooms[run.at].foes.includes(foe)
    if (isThere) run.freeze = Math.max(freeze, STING_FREEZE)
  }
  for (const prop of propsMet) {
    stung.push(prop.id)
    hitProp(run, prop)
  }
}

/** Where they go now: to the next flower that is still there, or home. */
const targetOf = (
  { flowers }: FoxgloveKnack,
  { stops, ahead }: Swarm,
  run: Run,
): Place => {
  if (ahead) return ahead
  const flower = flowers.find(({ id }) => id === stops[0])
  return flower ? mouthOf(flower) : heartOf(run)
}

const isCutting = ({ hero, stats }: Run) => swingPhase(hero, stats) === "active"
/** A swing that has just begun, or that cuts, meets them as they come. */
const isMeeting = (run: Run) =>
  isCutting(run) || swingPhase(run.hero, run.stats) === "windup"

const stepSwarm = (state: FoxgloveKnack, run: Run) => {
  const { swarm, flowers } = state
  if (!swarm) {
    state.swarmRest = Math.max(0, state.swarmRest - 1)
    if (state.swarmRest === 0 && isCutting(run)) sendSwarm(state, run)
    return
  }
  swarm.stops = swarm.stops.filter((stop) =>
    flowers.some(({ id }) => id === stop),
  )
  const target = targetOf(state, swarm, run)
  const way = { x: target.x - swarm.x, y: target.y - swarm.y }
  const far = Math.hypot(way.x, way.y)
  const part = Math.min(1, SWARM_SPEED / (far || 1))
  swarm.wasX = swarm.x
  swarm.wasY = swarm.y
  swarm.x += way.x * part
  swarm.y += way.y * part
  sting(run, swarm)
  if (part < 1) return
  swarm.stung = []
  if (swarm.ahead) swarm.ahead = null
  else if (swarm.stops.length > 0) {
    const flower = flowers.find(({ id }) => id === swarm.stops[0])
    if (flower && swarm.hasStung) open(run, flower)
    swarm.stops.shift()
  } else {
    state.swarm = null
    const isMet = isMeeting(run)
    state.swarmRest = isMet ? 0 : run.stats.fireflyRest
    tell(run, isMet ? "met" : "home", swarm)
  }
}

const isBusy = ({ hero }: Run) => hero.move === "hurt" || hero.move === "plunge"

/** A press begins to aim, and letting go throws. */
const readKey = (state: FoxgloveKnack, run: Run) => {
  const { hero } = run
  if (isBusy(run)) {
    state.aimSteps = 0
    return
  }
  if (hero.spellWait > 0 && state.aimSteps === 0 && state.rest === 0) {
    hero.spellWait = 0
    state.aimSteps = 1
  } else if (state.aimSteps > 0) state.aimSteps += 1
  if (state.aimSteps === 0 || hero.held.spell) return
  state.aimSteps = 0
  throwSeed(state, run)
}

export const foxglove: Knack<FoxgloveKnack> = {
  create: () => ({
    of: "foxglove",
    flowers: [],
    seeds: [],
    nextId: 1,
    aimSteps: 0,
    rest: 0,
    swarm: null,
    swarmRest: 0,
  }),

  step(state, run) {
    state.rest = Math.max(0, state.rest - 1)
    readKey(state, run)
  },

  after(state, run) {
    stepFlowers(state, run)
    stepSeeds(state, run)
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
  },
}
