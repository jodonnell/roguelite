import { type Box, boxOf, middleOf, overlaps } from "@/src/sim/body"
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
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { bounce, isPlunging, swingPhase } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import { boxOfProp } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import type { ShotLook } from "@/src/sim/shots"
import { sendBack, SUNG } from "@/src/sim/shotWays"
import { boxesOf } from "@/src/sim/stepFoes"
import { burst } from "@/src/sim/stepShots"
import { hitProp } from "@/src/sim/hits"
import { type Bolt, stepBolts } from "./garden/bolts"
import { strengthOfLight } from "./garden/lantern"
import {
  boxOfFlower,
  type Flower,
  heartOf,
  isOutside,
  mouthOf,
  type Place,
  placeAt,
} from "./garden/flower"
import type { Knack } from "./knack"

/*
 * The foxglove witch's garden. She throws seeds, which take root wherever they
 * land. The lights that she throws fly through them: see `garden/bolts.ts`. Where a
 * foe falls a flower grows by itself, open, while she has fewer than three. If she has
 * all of them, the nearest opens. A swing with a weapon that she has found sends her
 * fireflies out: from flower to flower, in the order she planted them, and back to her,
 * through all that is on their way. A blink leaves them behind, and then they come
 * after her. Flowers open when a large light or fireflies with a sting come to them. One
 * that is open catches the first foe or shot that comes by, and shuts. If the key is
 * held, she changes places with a flower, and leaves it where she stood, open, for
 * whoever was after her. Whoever is too heavy to be held is slapped.
 */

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
  /** For how many more steps they hang where she has left them. */
  waits: number
}

export type FoxgloveKnack = {
  of: "foxglove"
  flowers: Flower[]
  seeds: Seed[]
  /** The lights that she has thrown, and the number that the next one gets. */
  bolts: Bolt[]
  nextBolt: number
  isBlazing: boolean
  isSlapping: boolean
  /** Where she was at the start of this step, to leave fireflies there. */
  stood: Place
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
export const CROWDED = 46

export const HOLD_STEPS = 80
/** Too heavy, too loud and too wet for a glove. */
const UNCAUGHT: readonly ShotLook[] = ["bell", "knell", "puddle"]
/** Whoever weighs so much can't be held. */
const STEADY_WEIGHT = 5

/** So little of a flower is out of the ground at first. */
const SPROUT = 4
/** Where her lantern is as she swings it. */
export const LANTERN = { x: 60, y: 66 }
const SWARM_SPEED = 21
const SWARM_SIZE = 56
/** So long they hang where she has blinked from, and so much room they take there. */
const LINGER_STEPS = 45
const LINGER_SIZE = 110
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
export const isRootedAt = (grid: Grid, { x, y, upX, upY }: Root) => {
  const [inX, inY] = [x - upX, y - upY]
  return isStoneAt(grid, inX, inY) || isThin(cellOf(grid, inX, inY))
}

/** A gate has come down on it. */
const isBuried = (grid: Grid, { x, y, upX, upY }: Flower) =>
  isStoneAt(grid, x + upX * SPROUT, y + upY * SPROUT)

export const openFlower = (run: Run, flower: Flower) => {
  if (flower.isOpen) return
  flower.isOpen = true
  tell(run, "open", mouthOf(flower))
}

const shut = (flower: Flower) => {
  flower.isOpen = false
  flower.foe = null
  delete flower.slapped
}

const grow = (state: FoxgloveKnack, { id, isOpen }: Seed, root: Root) => {
  const held = { foe: null, holdSteps: 0, holdX: 0, holdY: 0 }
  const flower: Flower = { id, isOpen, ...root, steps: 0, ...held }
  state.flowers.push(flower)
  state.flowers.sort((a, b) => a.id - b.id)
  return flower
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
      openFlower(run, near)
      continue
    }
    grow(state, seed, root)
    tell(run, "root", root)
  }
}

/** How far a flower on a foe reaches beyond it, to be there before a light hits. */
const AROUND = 22
/** So far under the top of its head it takes root. */
const PERCH = 26
const BACK = 0.3

const rootOn = ({ x, y, width, height, facing }: Foe): Root => ({
  // On its back, so that its face and its warnings are seen.
  x: x - facing * width * BACK,
  y: y - Math.max(0, height - PERCH),
  upX: 0,
  upY: -1,
})

/** A seed takes root on a foe instead of the ground, and rides along. */
export const plantOn = (
  state: FoxgloveKnack,
  run: Run,
  seed: Seed,
  foe: Foe,
) => {
  const flower = grow(state, seed, rootOn(foe))
  const { id, width, height } = foe
  const aside = width * (0.5 + BACK) + AROUND
  flower.on = { foe: id, aside, down: Math.max(0, height - PERCH) }
  tell(run, "cling", mouthOf(flower))
}

const dropSeed = (state: FoxgloveKnack, seed: Omit<Seed, "wasX" | "wasY">) =>
  state.seeds.push({ ...seed, wasX: seed.x, wasY: seed.y })

const stepFlowers = (state: FoxgloveKnack, run: Run) => {
  const { grid } = run.rooms[run.at]
  for (const flower of state.flowers) {
    flower.steps += 1
    const carrier = foeWith(run, flower.on?.foe ?? null)
    if (carrier) {
      Object.assign(flower, rootOn(carrier))
      continue
    }
    const isLost = isBuried(grid, flower)
    if (!isLost && isRootedAt(grid, flower)) continue
    state.flowers = state.flowers.filter((other) => other !== flower)
    if (isLost) {
      tell(run, "wither", flower)
      continue
    }
    const { id, x, y, isOpen } = flower
    dropSeed(state, { id, isOpen, x, y: y + 1, vx: 0, vy: 0 })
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

/** What a slap takes, as a part of a large light. */
export const SLAP_PART = 0.5
/** Whoever is too heavy to be held gets a slap, if it attacks through the hand. */
/**
 * It does so once, and stays open until that attack is over: what is thrown in it is
 * caught as well.
 */
const slapIn = (state: FoxgloveKnack, run: Run, flower: Flower) => {
  if (flower.slapped !== undefined) {
    const mood = foeWith(run, flower.slapped)?.mood
    if (mood !== "strike" && mood !== "rest") shut(flower)
    return
  }
  const box = boxOfFlower(flower)
  const foe = run.rooms[run.at].foes.find(
    (one) =>
      one.mood === "strike" &&
      one.safeSteps === 0 &&
      heftOf(one) >= STEADY_WEIGHT &&
      boxesOf(one).some((part) => overlaps(box, part)),
  )
  if (!foe) return
  flower.slapped = foe.id
  tell(run, "slap", mouthOf(flower), 0.2)
  // It comes from below, where nobody guards, and in the middle of what it does.
  state.isSlapping = true
  const way = foe.facing > 0 ? -1 : 1
  const damage = strengthOfLight(run, true, 1) * SLAP_PART
  hurtFoe(run, foe, damage, way, { kind: "knack", at: box })
  state.isSlapping = false
}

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
      slapIn(state, run, flower)
      if (flower.isOpen) catchIn(state, run, flower)
      continue
    }
    const foe = foeWith(run, flower.foe)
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

const createSwarm = ({ x, y }: Place, of: Partial<Swarm>): Swarm => ({
  x,
  y,
  wasX: x,
  wasY: y,
  stops: [],
  pollen: 0,
  stung: [],
  hasStung: false,
  fed: [],
  isFeeding: false,
  waits: 0,
  ...of,
})

const sendSwarm = (state: FoxgloveKnack, run: Run) => {
  const { hero } = run
  const from = {
    x: hero.x + hero.facing * LANTERN.x,
    y: hero.y - LANTERN.y,
  }
  const stops = state.flowers.map(({ id }) => id)
  state.swarm = createSwarm(from, { stops })
  tell(run, "send", from)
}

/** She is gone, and what comes after her finds only her fireflies. */
const leaveSwarm = (state: FoxgloveKnack, run: Run) => {
  const { hero, stats } = run
  if (hero.move !== "dash" || hero.moveSteps !== 1) return
  if (stats.ownDash !== "foxglove") return
  const from = { ...state.stood, y: state.stood.y - hero.height / 2 }
  tell(run, "left", from)
  tell(run, "blink", heartOf(hero))
  state.swarm ??= createSwarm(from, { waits: LINGER_STEPS })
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
  const half = (swarm.waits > 0 ? LINGER_SIZE : SWARM_SIZE) / 2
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
  return foe ? middleOf(foe) : heartOf(run.hero)
}

const isCutting = ({ hero, stats }: Run) => swingPhase(hero, stats) === "active"
/** A swing that has just begun, or that cuts, meets them as they come. */
const isMeeting = (run: Run) =>
  isCutting(run) || swingPhase(run.hero, run.stats) === "windup"

const stepSwarm = (state: FoxgloveKnack, run: Run) => {
  const { swarm, flowers } = state
  if (!swarm) {
    state.swarmRest = Math.max(0, state.swarmRest - 1)
    // They dance to the fiddle alone. Her staff only throws lights.
    const isReady =
      run.stats.way === "fiddle" && state.swarmRest === 0 && flowers.length > 0
    if (isReady && isCutting(run)) sendSwarm(state, run)
    return
  }
  if (swarm.waits > 0) {
    swarm.waits -= 1
    swarm.wasX = swarm.x
    swarm.wasY = swarm.y
    sting(run, swarm)
    if (swarm.waits === 0) swarm.stung = []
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
    if (flower && swarm.hasStung) openFlower(run, flower)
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

/** The flower that lies most the way that is held, or that she looks. */
const aimedAt = ({ flowers }: FoxgloveKnack, run: Run): Flower | null => {
  const { held, facing } = run.hero
  const across = Number(held.right) - Number(held.left)
  const along = Number(held.down) - Number(held.up)
  const way = across || along ? { x: across, y: along } : { x: facing, y: 0 }
  const heart = heartOf(run.hero)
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
  const { grid, doors } = run.rooms[run.at]
  // The door of a bent room may lie inside of its picture.
  const place = placeAt(
    hero,
    grid,
    flower,
    (there) => doorPassed(doors, { ...there, height: hero.height }) < 0,
  )
  if (!place) return
  const heart = heartOf(run.hero)
  const { id } = flower
  state.flowers = state.flowers.filter((other) => other !== flower)
  // Whoever is after her finds an open hand.
  dropSeed(state, { id, isOpen: true, x: hero.x, y: hero.y - 8, vx: 0, vy: 9 })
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
  state.swarm ??= createSwarm(heart, {})
  tell(run, "swap", heartOf(run.hero), 0.2)
}

/** What she does to a flower by going through it, or by coming down on it. */
const meetFlowers = (state: FoxgloveKnack, run: Run) => {
  const { hero, stats, events } = run
  const body = boxOf(hero)
  for (const flower of state.flowers) {
    if (!overlaps(body, boxOfFlower(flower))) continue
    if (hero.move === "dash") openFlower(run, flower)
    if (!isPlunging(hero)) continue
    bounce(hero, stats, events)
    hero.vy *= FLOWER_BOUNCE
    if (!state.swarm) sendSwarm(state, run)
    tell(run, "spring", mouthOf(flower))
  }
}

const flyLights = (state: FoxgloveKnack, run: Run) => {
  state.bolts = stepBolts(
    run,
    state.bolts,
    state.flowers,
    (what, at, flower) => {
      tell(run, what, at)
      if (what === "grow" && flower) openFlower(run, flower)
    },
    state,
  )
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
    bolts: [],
    isBlazing: false,
    isSlapping: false,
    nextBolt: 1,
    stood: { x: 0, y: 0 },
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
    if (run.hero.move !== "dash" || run.hero.moveSteps === 1) {
      state.stood = { x: run.hero.x, y: run.hero.y }
    }
    readKey(state, run)
  },

  after(state, run) {
    stepFlowers(state, run)
    stepSeeds(state, run)
    leaveSwarm(state, run)
    meetFlowers(state, run)
    flyLights(state, run)
    stepSwarm(state, run)
    stepCatching(state, run)
  },

  strike({ isBlazing, isSlapping }, _, blow) {
    if (isBlazing) blow.isPiercing = true
    if (isSlapping) blow.isMighty = true
  },

  felled(state, run, foe) {
    const holding = state.flowers.find((flower) => flower.foe === foe.id)
    if (holding) holding.foe = null
    const at = middleOf(foe)
    if (state.flowers.length + state.seeds.length < MOST_FLOWERS) {
      const { nextId: id } = state
      dropSeed(state, { id, isOpen: true, ...at, vx: 0, vy: 0 })
      state.nextId += 1
      tell(run, "sow", at)
      return
    }
    const far = (flower: Flower) => {
      const { x, y } = mouthOf(flower)
      return Math.hypot(x - at.x, y - at.y)
    }
    const [nearest] = state.flowers.toSorted((a, b) => far(a) - far(b))
    if (nearest) openFlower(run, nearest)
  },

  enteredRoom(state) {
    state.flowers = []
    state.seeds = []
    state.bolts = []
    state.swarm = null
    state.swarmRest = 0
    state.aimSteps = 0
    state.aim = null
    state.wary = {}
  },
}
