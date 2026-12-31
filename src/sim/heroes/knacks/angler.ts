import { type Box, boxOf, type Direction, overlaps } from "@/src/sim/body"
import { type Foe, FOE_GRAVITY } from "@/src/sim/foes/foe"
import { CELL, cellAt } from "@/src/sim/grid"
import { type Hero, startMove } from "@/src/sim/hero"
import { hurtFoe } from "@/src/sim/hurt"
import { boxOfProp } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
import { hitProp } from "@/src/sim/strike"
import type { Knack } from "./knack"

/*
 * The moat angler throws out the hook of the boat. A foe on it is pulled up onto
 * the boat, and is then the best thing there is to throw at the others. If it is
 * too heavy or on its guard, it is the angler who flies: over it, and down behind.
 */

/** A foe that flies through the room. */
type Toss = {
  id: number
  vx: number
  vy: number
  steps: number
  /** Those that it has hit on its way. */
  hits: number[]
}

export type AnglerKnack = {
  of: "angler"
  phase: "calm" | "cast" | "reel" | "carry" | "vault"
  steps: number
  /** Where the hook is, from the hand that threw it, and where it was before. */
  hookX: number
  hookY: number
  wasHookX: number
  wasHookY: number
  /** Which way it was thrown, one long. */
  aimX: number
  aimY: number
  /** The foe on the boat, or on the hook during a vault, by number. */
  caught: number | null
  /** For how many steps there is nothing to throw out, and out of how many. */
  rest: number
  restOf: number
  /** How fast the angler flies over something. */
  vaultSpeed: number
  /** Steps since the last throw. */
  sinceThrow: number
  tosses: Toss[]
}

export const CAST_WINDUP = 5
const HOOK_SPEED = 46
const HOOK_STEPS = 10
const HOOK_SIZE = 56
const REEL_STEPS = 6
/** Where the hand is that throws it. */
const HAND_X = 34
const HAND_Y = 60
/** What is left of the speed while the angler throws. */
const CAST_BRAKING = 0.8
const CAST_FALL = 2

export const REST_STEPS = 50
const VAULT_REST = 36
/** After a foe has wriggled free. */
const SLIP_REST = 100
/** What each blow with the oar takes off that. */
const REST_PER_HIT = 16

export const CARRY_STEPS = 170
/** How high its feet are above those of the angler, on the boat. */
const BOAT_HEIGHT = 128
/** The part of the way to the boat that it goes in one step. */
const PULL = 0.26
const FASTEST_PULL = 38
/** From this far away, something keeps it from coming along. */
const TORN_AT = 330
const TORN_AFTER = 30

const CATCH_PART = 0.5
const CRASH_PART = 2.1
const CRASH_AROUND = 60
const TOSS_GRAVITY = 1.1
const THROW = { vx: 25, vy: -6 }
/** So far ahead that it doesn't come down on the angler. */
const SLAM = { vx: 16, vy: 5 }
const TOSS_STEPS = 70
/** For so long it harms nobody after it has come down. */
const DAZED_STEPS = 12
/** And for so long all that were in it do nothing. */
const STARS_STEPS = 48

/** From this weight on, a foe stays where it is. */
const HEAVY = 5
const VAULT_BEYOND = 110
const VAULT_OVER = 70
const VAULT_LEAST = 180
const VAULT_MOST = 330
/** How the angler rises and falls, as in `hero.ts`. */
const RISE_GRAVITY = 1
const FALL_GRAVITY = 1.35

/** What stops a stunned foe, as in `stepFoes.ts`. */
const STUN_BRAKING = 0.86

const tell = (
  { events }: Run,
  what: string,
  force: number,
  { x, y }: Readonly<{ x: number; y: number }>,
) => events.push({ type: "knack", hero: "angler", what, force, x, y })

const setPhase = (state: AnglerKnack, phase: AnglerKnack["phase"]) => {
  state.phase = phase
  state.steps = 0
  if (phase === "calm") state.caught = null
}
const restFor = (state: AnglerKnack, steps: number) => {
  state.rest = steps
  state.restOf = steps
}

const foeOf = (run: Run, id: number | null): Foe | undefined =>
  run.rooms[run.at].foes.find((foe) => foe.id === id)

export const handOf = ({ x, y, facing }: Hero) => ({
  x: x + facing * HAND_X,
  y: y - HAND_Y,
})

/** Has a foe move by this much in this step, stunned, and harmless to all. */
const steer = (foe: Foe, vx: number, vy: number) => {
  foe.stunSteps = 2
  foe.safeSteps = 2
  foe.vx = vx / STUN_BRAKING
  foe.vy = kindOf(foe.kind).flies ? vy / STUN_BRAKING : vy - FOE_GRAVITY
}

const letGo = (state: AnglerKnack, run: Run, rest: number) => {
  const foe = foeOf(run, state.caught)
  state.caught = null
  setPhase(state, "calm")
  restFor(state, rest)
  if (!foe) return
  foe.stunSteps = DAZED_STEPS * 2
  foe.safeSteps = DAZED_STEPS * 2
  foe.vx = -run.hero.facing * 12
  foe.vy = -9
}

const startCast = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  hero.spellWait = 0
  if (state.rest > 0) {
    tell(run, "notYet", 0, hero)
    return
  }
  const way = Number(hero.held.right) - Number(hero.held.left)
  if (way !== 0) hero.facing = way > 0 ? 1 : -1
  const isDown = hero.held.down && !hero.isGrounded
  const slant = hero.held.up ? -1 : isDown ? 1 : 0
  const long = Math.hypot(1, slant)
  state.aimX = hero.facing / long
  state.aimY = slant / long
  state.hookX = state.hookY = state.wasHookX = state.wasHookY = 0
  setPhase(state, "cast")
  startMove(hero, "knack")
  tell(run, "cast", 0, hero)
}

const throwCaught = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  hero.attackWait = 0
  hero.spellWait = 0
  const { vx, vy } = hero.held.down ? SLAM : THROW
  const foe = foeOf(run, state.caught)
  state.caught = null
  setPhase(state, "calm")
  restFor(state, REST_STEPS)
  state.sinceThrow = 0
  if (!foe) return
  foe.isGrounded = false
  foe.hitWall = false
  state.tosses.push({
    id: foe.id,
    vx: hero.facing * vx,
    vy,
    steps: 0,
    hits: [],
  })
  tell(run, "throw", 0.2, foe)
}

const carry = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  const foe = foeOf(run, state.caught)
  if (!foe) {
    letGo(state, run, REST_STEPS)
    return
  }
  const isPressed = hero.attackWait > 0 || hero.spellWait > 0
  if (isPressed && hero.move === "free") {
    throwCaught(state, run)
    return
  }
  const x = hero.x + hero.vx - foe.x
  const y = hero.y + hero.vy - BOAT_HEIGHT - foe.y
  const far = Math.hypot(x, y)
  const isTorn = far > TORN_AT && state.steps > TORN_AFTER
  if (state.steps > CARRY_STEPS || isTorn) {
    tell(run, "slip", 0.1, foe)
    letGo(state, run, SLIP_REST)
    return
  }
  // It is hauled up at first, and then it sits there.
  const part = Math.min(1, PULL + state.steps / 30)
  const speed = Math.min(FASTEST_PULL, far * part) / (far || 1)
  steer(foe, x * speed, y * speed)
}

/** Over a foe, high enough, and down on its other side. */
const vault = (state: AnglerKnack, run: Run, foe: Foe) => {
  const { hero } = run
  const way: Direction = foe.x < hero.x ? -1 : 1
  const top = hero.y - (foe.y - foe.height) + VAULT_OVER
  const high = Math.max(VAULT_LEAST, Math.min(VAULT_MOST, top))
  const steps =
    Math.sqrt((2 * high) / RISE_GRAVITY) + Math.sqrt((2 * high) / FALL_GRAVITY)
  const to = foe.x + way * (foe.width / 2 + VAULT_BEYOND)
  state.vaultSpeed = (to - hero.x) / steps
  hero.vy = -Math.sqrt(2 * high * RISE_GRAVITY)
  hero.isGrounded = false
  hero.isJumping = false
  hero.coyote = 0
  startMove(hero, "free")
  setPhase(state, "vault")
  state.caught = foe.id
  restFor(state, VAULT_REST)
  tell(run, "vault", 0.15, hero)
}

const hook = (state: AnglerKnack, run: Run, foe: Foe) => {
  const { hero, stats } = run
  const { guards, weight } = kindOf(foe.kind)
  const isOnGuard = guards?.(foe, run, hero.facing) ?? false
  const { isWarded } = foe
  hurtFoe(run, foe, stats.damage * CATCH_PART, hero.facing, "knack")
  if (isOnGuard || weight >= HEAVY) {
    vault(state, run, foe)
    return
  }
  // A ward takes the hook, and a foe that fell needs none.
  if (isWarded || !foeOf(run, foe.id)) {
    setPhase(state, "reel")
    return
  }
  state.caught = foe.id
  setPhase(state, "carry")
  startMove(hero, "free")
  tell(run, "catch", 0.2, foe)
}

/** The boss and its like don't mind. */
const daze = (foe: Foe) => {
  if (kindOf(foe.kind).weight >= HEAVY) return
  foe.stunSteps = Math.max(foe.stunSteps, STARS_STEPS)
}

const boxAround = (x: number, y: number, size: number): Box => ({
  left: x - size / 2,
  right: x + size / 2,
  top: y - size / 2,
  bottom: y + size / 2,
})

const isWallAt = (run: Run, x: number, y: number) =>
  cellAt(run.rooms[run.at].grid, Math.floor(x / CELL), Math.floor(y / CELL)) ===
  "solid"

/** The hook flies on by one step, a little at a time, so that it misses nobody. */
const flyHook = (state: AnglerKnack, run: Run) => {
  const hand = handOf(run.hero)
  const room = run.rooms[run.at]
  for (let i = 0; i < 2; i += 1) {
    state.hookX += (state.aimX * HOOK_SPEED) / 2
    state.hookY += (state.aimY * HOOK_SPEED) / 2
    const x = hand.x + state.hookX
    const y = hand.y + state.hookY
    const box = boxAround(x, y, HOOK_SIZE)
    const prop = room.props.find((one) => overlaps(box, boxOfProp(one)))
    if (prop) hitProp(run, prop)
    const foe = room.foes.find(
      (one) =>
        one.safeSteps === 0 &&
        boxesOf(one).some((other) => overlaps(box, other)),
    )
    if (foe) {
      hook(state, run, foe)
      return
    }
    if (prop || isWallAt(run, x, y)) {
      setPhase(state, "reel")
      return
    }
  }
  if (state.steps >= CAST_WINDUP + HOOK_STEPS) setPhase(state, "reel")
}

const reel = (state: AnglerKnack, run: Run) => {
  const left = Math.max(0, 1 - 1 / (REEL_STEPS + 1 - state.steps))
  state.hookX *= left
  state.hookY *= left
  if (state.steps < REEL_STEPS) return
  setPhase(state, "calm")
  restFor(state, REST_STEPS)
  startMove(run.hero, "free")
}

/** What comes down hits itself and all around it. */
const crash = (state: AnglerKnack, run: Run, toss: Toss, foe: Foe) => {
  state.tosses = state.tosses.filter((other) => other !== toss)
  foe.safeSteps = 0
  tell(run, "crash", 0.4, foe)
  const way: Direction = toss.vx < 0 ? -1 : 1
  hurtFoe(run, foe, run.stats.damage * CRASH_PART, way, "knack")
  foe.safeSteps = DAZED_STEPS
  daze(foe)
}

const bowlOver = (run: Run, toss: Toss, foe: Foe, around: number) => {
  const { left, right, top, bottom } = boxOf(foe)
  const box: Box = {
    left: left - around,
    right: right + around,
    top: top - around,
    bottom: bottom + around,
  }
  const room = run.rooms[run.at]
  for (const other of room.foes) {
    if (other === foe || toss.hits.includes(other.id)) continue
    if (other.safeSteps > 0) continue
    if (!boxesOf(other).some((met) => overlaps(box, met))) continue
    toss.hits.push(other.id)
    const way: Direction = toss.vx < 0 ? -1 : 1
    const { health } = other
    hurtFoe(run, other, run.stats.damage * CRASH_PART, way, "knack")
    if (other.health < health) daze(other)
  }
  for (const prop of room.props) {
    if (toss.hits.includes(prop.id) || !overlaps(box, boxOfProp(prop))) continue
    toss.hits.push(prop.id)
    hitProp(run, prop)
  }
}

const forget = (state: AnglerKnack) => {
  state.tosses = []
  state.caught = null
  setPhase(state, "calm")
}

export const angler: Knack<AnglerKnack> = {
  create: () => ({
    of: "angler",
    phase: "calm",
    steps: 0,
    hookX: 0,
    hookY: 0,
    wasHookX: 0,
    wasHookY: 0,
    aimX: 1,
    aimY: 0,
    caught: null,
    rest: 0,
    restOf: 1,
    vaultSpeed: 0,
    sinceThrow: 1000,
    tosses: [],
  }),
  step(state, run) {
    const { hero } = run
    state.steps += 1
    state.sinceThrow += 1
    if (state.phase === "calm") state.rest = Math.max(0, state.rest - 1)
    // A blow has broken off the throw.
    const isCasting = state.phase === "cast" || state.phase === "reel"
    if (isCasting && hero.move !== "knack") setPhase(state, "calm")
    if (state.phase === "carry") carry(state, run)
    else if (state.phase === "vault") {
      if (hero.move === "free" || hero.move === "swing") {
        hero.vx = state.vaultSpeed
      } else setPhase(state, "calm")
    } else if (hero.spellWait > 0 && hero.move === "free") {
      startCast(state, run)
    }
    for (const toss of state.tosses) {
      const foe = foeOf(run, toss.id)
      toss.steps += 1
      toss.vy += TOSS_GRAVITY
      if (foe) steer(foe, toss.vx, toss.vy)
    }
  },
  move(_, run) {
    const { hero } = run
    hero.vx *= CAST_BRAKING
    // The line holds it up a little.
    hero.vy = Math.min(hero.vy, CAST_FALL)
  },
  after(state, run) {
    state.wasHookX = state.hookX
    state.wasHookY = state.hookY
    if (state.phase === "cast" && state.steps > CAST_WINDUP) flyHook(state, run)
    else if (state.phase === "reel") reel(state, run)
    for (const toss of state.tosses) {
      const foe = foeOf(run, toss.id)
      if (!foe) {
        state.tosses = state.tosses.filter((other) => other !== toss)
        continue
      }
      const isDown = foe.isGrounded || toss.steps > TOSS_STEPS
      if (foe.hitWall) toss.vx = -toss.vx * 0.3
      bowlOver(run, toss, foe, isDown ? CRASH_AROUND : 0)
      if (isDown) crash(state, run, toss, foe)
    }
  },
  hit(state, _, { kind }) {
    if (kind === "swing" || kind === "plunge") {
      state.rest = Math.max(0, state.rest - REST_PER_HIT)
    }
  },
  /** It is out of reach up there. */
  takes: ({ phase }) => phase === "vault",
  landed(state) {
    if (state.phase === "vault") setPhase(state, "calm")
  },
  hurt(state, run) {
    if (state.phase === "carry") letGo(state, run, REST_STEPS)
    else if (state.phase !== "calm") setPhase(state, "calm")
  },
  enteredRoom: forget,
}
