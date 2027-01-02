import { sinOf } from "@/src/sim/angles"
import {
  type Body,
  type Box,
  boxOf,
  type Direction,
  moveBody,
  overlaps,
} from "@/src/sim/body"
import { type Foe, FOE_GRAVITY, foeWith, setMood } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { hasFind } from "@/src/sim/finds/harm"
import { ownStats } from "@/src/sim/heirs"
import {
  canDash,
  type Hero,
  refresh,
  spendDash,
  startMove,
  swingPhase,
} from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import { daze } from "@/src/sim/pairs/pair"
import type { Run } from "@/src/sim/state"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
import { cutShots } from "@/src/sim/stepShots"
import {
  bodyOf,
  FLIGHTS,
  fishUp,
  type Load,
  MOAT,
  SNAP_STEPS,
  type Toss,
} from "./boat/load"
import { flyHook, type Hook, pullTo, throwHook } from "./boat/hook"
import {
  HITS_FROM,
  HOME_PART,
  HOME_STEPS,
  turnBack,
  wayHome,
} from "./boat/string"
import {
  isNet,
  NET_BRINGS,
  tellCaught,
  tellSlung,
} from "@/src/sim/weapons/ways/net"
import { isReachingUp } from "@/src/sim/weapons/ways/sloth"
import type { Harm, Knack } from "./knack"
import { isHeavy } from "./yarn/heavy"

/*
 * The moat angler wears a boat, and all that it fights with is on top of it. The oar
 * flips a foe up there, or splashes something out of the moat if that is too heavy, and
 * the next press of the attack throws the top one. The button takes more foes on, or
 * fishes for as long as it is held. The fuller the boat, the harder it throws: so whoever
 * throws each thing as it comes does little, and whoever loads up first does a lot.
 * What isn't thrown takes a hit each, in place of the angler. What came out of the moat
 * then flies at whoever did that, and does there what it does when it is thrown: so it
 * matters what is on top. A tap of the button turns the load. Instead of a dash it dives
 * into the moat, and comes up under a foe.
 */

export type AnglerKnack = {
  of: "angler"
  /**
   * In a "drop" it comes down head first, to "dive" where it lands. In a "hook" its
   * line flies at a foe, and in a "reel" that pulls it over. In a "heave" it leans back
   * with all that is on the boat, to throw.
   */
  phase: "calm" | "scoop" | "fish" | "hook" | "reel" | "heave" | "drop" | "dive"
  steps: number
  /** What is on the boat, from the bottom to the top. */
  boat: Load[]
  tosses: Toss[]
  /** Steps of fishing until something bites. It is the same fish after a pause. */
  bite: number
  /** How many things it has fished up: that says what is next. */
  fished: number
  /** What is at the end of its line, while that flies or pulls. */
  hook: Hook | null
  /** Where it throws: what was held as it began to. */
  aim: "ahead" | "up" | "down"
  /** Steps since the last throw, and since it last came up out of the moat. */
  sinceThrow: number
  sinceSurfaced: number
  /** What it hits just now, it comes up under. */
  isSurfacing: boolean
  /** What hits just now can't be stopped. */
  breaks: boolean
}

export const MOST_ON_BOAT = 3
export const BITE_STEPS = 34
const FISH_BRAKING = 0.7
/** Whoever lets go by then has tapped, and wants the load turned. */
const TAP_STEPS = 8

const SCOOP_STEPS = 7
/** Where the boat gets to, from the feet, while it scoops. */
const SCOOP_REACH = 190
const SCOOP_BEHIND = 40
const SCOOP_HIGH = 170
const SCOOP_UP = 300
const SCOOP_ASIDE = 100
const SCOOP_SPEED = 11
const SCOOP_LIFT = -5
const SCOOP_PART = 0.5

/** For so long a foe stays on the boat. */
export const CARRY_STEPS = 230
/** For so long before that it kicks, harder and harder, which is seen and heard. */
export const KICK_STEPS = 75
const KICKS_APART = 25
const KICKS_ASIDE = 20
/** A crew has this much patience left once the others are gone. */
const CREW_STEPS = CARRY_STEPS - KICK_STEPS - 45
/** They sit up, so that each has room to snap. */
const CREW_APART = 26
/** How high the boat is over the feet. */
const BOAT_HEIGHT = 121
/** The same while no more than the boat is seen of the angler. */
const BOAT_AFLOAT = 46
/** They sit in each other's laps. */
const SQUEEZED = 0.8
/** The part of the way to its place that it goes in one step. */
const PULL = 0.3
const FASTEST_PULL = 44
/** After so many steps it has landed there. */
export const LANDS_AFTER = 12
/** Each lags behind a little more than the one under it. */
const SWAY = 1.3
/** From this far away, something keeps it from coming along. */
const TORN_AT = 300
const TORN_AFTER = 30

const DIVE_SPEED = 17
const DIVE_STEPS = 40
const LEAST_DIVE = 9
const DROP_SPEED = 25
/** What it does to those that it comes up under. */
export const SPLASH = { aside: 95, high: 150, damage: 1, push: 0.5 }
/** For so long nothing hurts it, after something on the boat was hit. */
const SHIELDED_STEPS = 45
const SHIELD_FREEZE = 6

/** What is hit on the boat does this part of what it does when it is thrown. */
export const ANSWER_PART = 0.4
const ANSWERS_WITHIN = 700

/** What down and up make of a throw. */
const TIP = { vx: 11, apart: 5, vy: 2 }
const LOB = { vx: 5, vy: -25 }
/** Otherwise it goes to the nearest foe that is ahead, and not too far. */
export const AIMS_WITHIN = 900
const SOONEST_THERE = 6
const HARDEST = 24
/** Up there it looks so far aside, and throws harder, as it has to. */
const ASIDE_WITHIN = 560
const HARDEST_UP = 34
const CLIMBS = 17
/** It leans back for so long, and one step longer for each thing on the boat. */
const HEAVE_STEPS = 3
const HEAVES_BACK = 26
const HEAVES_DOWN = 20
/** What a throw does, by how much was on the boat: one thing, two, or all three. */
export const HEFTS = [0.5, 0.8, 1.2] as const
/** So much more than its body it hits, as it is drawn larger too. */
const GRAZES = [10, 18, 28] as const
const HEAVY_FREEZE = 9
const TOSS_STEPS = 80
const HOP = -11
const DAZED_STEPS = 40
const SLIPPED_STEPS = 20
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
}

/** Has a foe move by this much in this step, and do nothing else. */
const steer = (foe: Foe, vx: number, vy: number) => {
  foe.stunSteps = Math.max(foe.stunSteps, 2)
  foe.vx = vx / STUN_BRAKING
  foe.vy = kindOf(foe.kind).flies ? vy / STUN_BRAKING : vy - FOE_GRAVITY
}

const dazeIfLight = (foe: Foe, steps: number) => {
  if (!isHeavy(foe)) daze(foe, steps)
}

/** What the boat gets to: ahead, or straight up or down. */
const scoopBox = ({ x, y, facing, held, isGrounded }: Hero): Box => {
  const aside = { left: x - SCOOP_ASIDE, right: x + SCOOP_ASIDE }
  if (held.up) return { ...aside, top: y - SCOOP_UP, bottom: y - CELL }
  if (held.down && !isGrounded) {
    return { ...aside, top: y - CELL, bottom: y + SCOOP_REACH }
  }
  const [back, front] = [x - facing * SCOOP_BEHIND, x + facing * SCOOP_REACH]
  return {
    left: Math.min(back, front),
    right: Math.max(back, front),
    top: y - SCOOP_HIGH,
    bottom: y + 10,
  }
}

const isWallBetween = (run: Run, { x, y, height }: Foe) => {
  const { hero, rooms, at } = run
  const from = { x: hero.x, y: hero.y - hero.height / 2 }
  const to = { x, y: y - height / 2 }
  const parts = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 20)
  return Array.from({ length: parts }, (_, i) => i / parts).some((part) =>
    isStoneAt(
      rooms[at].grid,
      from.x + (to.x - from.x) * part,
      from.y + (to.y - from.y) * part,
    ),
  )
}

export const isAway = (state: AnglerKnack, { id }: Foe) =>
  [...state.boat, ...state.tosses].some(
    (load) => load.look === "foe" && load.foe === id,
  )

/** The nearest foe that the boat gets to, and that fits onto it. */
const inReach = (state: AnglerKnack, run: Run): Foe | undefined => {
  const { hero } = run
  const box = scoopBox(hero)
  const far = ({ x, y }: Foe) => Math.hypot(x - hero.x, y - hero.y)
  return run.rooms[run.at].foes
    .filter(
      (foe) =>
        foe.safeSteps === 0 &&
        !isHeavy(foe) &&
        !isAway(state, foe) &&
        boxesOf(foe).some((other) => overlaps(box, other)) &&
        !isWallBetween(run, foe),
    )
    .toSorted((a, b) => far(a) - far(b))[0]
}

/** Whoever is ahead, and not too far, the nearest first. */
const aheadIn = (state: AnglerKnack, run: Run): Foe[] => {
  const { hero } = run
  // Whoever stands at the body of a lord means him, wherever his middle is.
  const aheadOf = ({ x }: Foe) => (x - hero.x) * hero.facing
  return run.rooms[run.at].foes
    .filter(
      (one) =>
        !isAway(state, one) &&
        aheadOf(one) > -one.width / 2 &&
        aheadOf(one) < AIMS_WITHIN &&
        !isWallBetween(run, one),
    )
    .toSorted((a, b) => aheadOf(a) - aheadOf(b))
}

const board = (state: AnglerKnack, run: Run, foe: Foe) => {
  setMood(foe, "idle")
  state.boat.push({ look: "foe", foe: foe.id, steps: 0 })
  tell(run, "scoop", 0.2, foe)
}

/** Takes a foe onto the boat, wherever it is. */
const lift = (state: AnglerKnack, run: Run, foe: Foe) => {
  const { isWarded, health } = foe
  const damage = ownStats(run).damage * SCOOP_PART
  hurtFoe(run, foe, damage, run.hero.facing, { kind: "knack", push: 0 })
  // A ward or a guard takes it, and one that has fallen is gone.
  const isHit = !isWarded && foe.health < health && foe.health > 0
  if (isHit && !isHeavy(foe)) board(state, run, foe)
}

const scoop = (state: AnglerKnack, run: Run, foe: Foe) => {
  const { hero, stats } = run
  setPhase(state, "scoop")
  startMove(hero, "knack")
  hero.vx = hero.facing * SCOOP_SPEED
  if (!hero.isGrounded) {
    hero.vy = Math.min(hero.vy, SCOOP_LIFT)
    refresh(hero, stats)
  }
  lift(state, run, foe)
}

const turn = (hero: Hero) => {
  const way = Number(hero.held.right) - Number(hero.held.left)
  if (way !== 0) hero.facing = way > 0 ? 1 : -1
}

/** What is on top goes to the bottom, so that one chooses what is thrown next. */
const turnLoad = (state: AnglerKnack, run: Run) => {
  const top = state.boat.pop()
  if (!top) return
  state.boat.unshift(top)
  tell(run, "turn", 0.1, bodyOf(run, top) ?? run.hero)
}

/** What comes up out of the moat next. */
export const nextUp = ({ fished }: AnglerKnack) => MOAT[fished % MOAT.length]

const useBoat = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  if (state.boat.length >= MOST_ON_BOAT) {
    hero.spellWait = 0
    turnLoad(state, run)
    return
  }
  turn(hero)
  const foe = inReach(state, run)
  const prey = foe ? undefined : aheadIn(state, run)[0]
  const hook = prey ? throwHook(run, prey) : null
  if (hook) {
    hero.spellWait = 0
    startMove(hero, "knack")
    setPhase(state, "hook")
    state.hook = hook
    return
  }
  // In the air the press waits a little: for a foe, or for the floor.
  if (!foe && !hero.isGrounded) return
  hero.spellWait = 0
  if (foe) {
    scoop(state, run, foe)
    return
  }
  startMove(hero, "knack")
  setPhase(state, "fish")
  tell(run, "cast", 0, hero)
}

const letGo = (state: AnglerKnack, hero: Hero) => {
  setPhase(state, "calm")
  startMove(hero, "free")
}

/** Head first into the moat, which is right under every floor. */
const useDash = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  if (hero.dashWait === 0 || !canDash(hero, run.stats)) return
  spendDash(hero, run.stats, DIVE_STEPS)
  hero.struck = []
  hero.isJumping = false
  turn(hero)
  startMove(hero, "dash")
  setPhase(state, hero.isGrounded ? "dive" : "drop")
  tell(run, state.phase, 0.2, hero)
}

/** The next thing out of the moat comes up here, and lands on the boat. */
const bringUp = (state: AnglerKnack, run: Run, x: number) => {
  const { y } = run.hero
  state.boat.push(fishUp(nextUp(state), x, y))
  state.fished += 1
  tell(run, "bite", 0.1, { x, y })
}

/** Throws up who stands there. One always comes down on the boat, or else a bit of moat. */
const surface = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  const { aside, high, damage, push } = SPLASH
  const { x, y } = hero
  letGo(state, hero)
  hero.dashRest = run.stats.dashRest
  state.sinceSurfaced = 0
  hero.struck = []
  tell(run, "surface", 0.3, hero)
  const box = { left: x - aside, right: x + aside, top: y - high, bottom: y }
  const own = ownStats(run)
  const far = (foe: Foe) => Math.abs(foe.x - x)
  const [met] = run.rooms[run.at].foes
    .filter(
      (foe) =>
        !isAway(state, foe) && boxesOf(foe).some((one) => overlaps(box, one)),
    )
    .toSorted((a, b) => far(a) - far(b))
  // It looks at whom it has come up under, to throw there next.
  if (met && met.x !== x) hero.facing = met.x < x ? -1 : 1
  state.isSurfacing = true
  hitIn(run, box, () => own.damage * damage, {
    kind: "knack",
    pushTo: () => own.push * push,
  })
  // Who is too heavy, or guards itself, stays where it is.
  if (met && state.isSurfacing && state.boat.length < MOST_ON_BOAT) {
    bringUp(state, run, x)
  }
  state.isSurfacing = false
}

const dive = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  if (state.phase === "drop") {
    hero.vx *= 0.8
    hero.vy = DROP_SPEED
    return
  }
  turn(hero)
  hero.vx = hero.facing * DIVE_SPEED
  // It keeps to the floor, and comes up where that ends.
  hero.vy = 1
  const isOver = !hero.held.dash || state.steps >= DIVE_STEPS
  const wantsUp = hero.jumpWait > 0 || hero.attackWait > 0
  if (!hero.isGrounded || (state.steps > LEAST_DIVE && (isOver || wantsUp))) {
    surface(state, run)
  }
}

const fish = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  // Who only taps runs on.
  if (state.steps > TAP_STEPS) hero.vx *= FISH_BRAKING
  const wantsAway = hero.jumpWait > 0 || hero.dashWait > 0
  if (!hero.held.spell || !hero.isGrounded || wantsAway) {
    const isTap = !hero.held.spell && !wantsAway && state.steps <= TAP_STEPS
    if (isTap && state.boat.length > 1) turnLoad(state, run)
    letGo(state, hero)
    return
  }
  state.bite -= 1
  if (state.bite > 0) return
  state.bite = BITE_STEPS
  bringUp(state, run, hero.x + hero.facing * CELL)
  if (state.boat.length >= MOST_ON_BOAT) letGo(state, hero)
}

/** The line flies at somebody, and then one of the two comes to the other. */
const reel = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  const { hook, phase, steps } = state
  const wantsAway = hero.jumpWait > 0 || hero.dashWait > 0
  if (!hook || (phase === "reel" && wantsAway)) {
    letGo(state, hero)
    return
  }
  if (phase === "hook") {
    hero.vx *= FISH_BRAKING
    hero.vy *= FISH_BRAKING
    const got = flyHook(run, hook)
    if (got === "flies") return
    if (got) lift(state, run, got)
    if (got && isHeavy(got) && got.health > 0) setPhase(state, "reel")
    else letGo(state, hero)
    return
  }
  if (!pullTo(run, hook, steps)) return
  hero.vx = 0
  bringUp(state, run, (hero.x + hook.x) / 2)
  letGo(state, hero)
}

/** How something flies to get from there to a foe, if it flies that way. */
const wayTo = (
  foe: Foe,
  body: Body,
  way: Direction,
  { vx, gravity }: Readonly<{ vx: number; gravity: number }>,
  hardest = HARDEST,
) => {
  const far = Math.max(0, (foe.x - body.x) * way)
  const down = foe.y - foe.height / 2 - (body.y - body.height / 2)
  const climbs = hardest > HARDEST ? -down / CLIMBS : 0
  const steps = Math.max(SOONEST_THERE, far / vx, climbs)
  const rise = down / steps - (gravity * steps) / 2
  return { vx: far / steps, vy: Math.max(-hardest, Math.min(hardest, rise)) }
}

/** Whoever is over or under the angler, the nearest first. */
const upOrDown = (state: AnglerKnack, run: Run): Foe[] => {
  const { hero } = run
  const isUp = state.aim === "up"
  const aheadOf = ({ x }: Foe) => (x - hero.x) * hero.facing
  const middle = ({ y, height }: Foe) => y - height / 2
  const far = (foe: Foe) => Math.hypot(foe.x - hero.x, middle(foe) - hero.y)
  return run.rooms[run.at].foes
    .filter(
      (foe) =>
        !isAway(state, foe) &&
        aheadOf(foe) > -foe.width / 2 &&
        aheadOf(foe) < ASIDE_WITHIN &&
        (isUp ? foe.y < hero.y - BOAT_HEIGHT : middle(foe) > hero.y) &&
        !isWallBetween(run, foe),
    )
    .toSorted((a, b) => far(a) - far(b))
}

/** How one thing leaves the boat, as the `i`th that is thrown now. */
const startOf = (
  state: AnglerKnack,
  run: Run,
  load: Load,
  body: Body,
  i: number,
) => {
  const { hero } = run
  const flight = FLIGHTS[load.look]
  const isOther = ({ id }: Foe) => !(load.look === "foe" && load.foe === id)
  const ahead = aheadIn(state, run).find(isOther)
  const isLevel = state.aim === "down" && hero.isGrounded
  const other = isLevel ? undefined : upOrDown(state, run).find(isOther)
  if (state.aim === "up") {
    return other ? wayTo(other, body, hero.facing, flight, HARDEST_UP) : LOB
  }
  const foe = state.aim === "ahead" ? ahead : (other ?? ahead)
  if (foe) return apart(wayTo(foe, body, hero.facing, flight), i)
  return state.aim === "ahead"
    ? apart(flight, i)
    : { vx: TIP.vx + TIP.apart * i, vy: TIP.vy }
}

/** What is thrown along with others goes a little higher, and not as far. */
const FANS = { across: 0.16, up: 3 }
const apart = (
  { vx, vy }: Readonly<{ vx: number; vy: number }>,
  i: number,
) => ({
  vx: vx * (1 - FANS.across * i),
  vy: vy - FANS.up * i,
})

/** From a full boat it hops as often as it can, and by itself not at all. */
export const hopsOf = (look: Load["look"], heft: number) =>
  Math.min(FLIGHTS[look].hops ?? 0, heft - 1)

/** Throws one thing off the boat, which is the `i`th that is thrown now. */
const throwOff = (
  state: AnglerKnack,
  run: Run,
  load: Load,
  i: number,
  heft: number,
) => {
  const body = bodyOf(run, load)
  if (!body) return
  const { vx, vy } = startOf(state, run, load, body, i)
  body.isGrounded = false
  state.tosses.push({
    ...load,
    snap: undefined,
    steps: 0,
    aboard: load.steps,
    heft,
    vx: run.hero.facing * vx,
    vy,
    hops: hopsOf(load.look, heft),
    struck: load.look === "foe" ? [load.foe] : [],
  })
  tell(run, "throw", forceOf(heft), body)
}

/** With nobody ahead, and no key held to say where, it turns to who is behind. */
const turnToThrow = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  turn(hero)
  if (hero.held.left !== hero.held.right) return
  if (aheadIn(state, run).length > 0) return
  const behind = { ...hero, facing: -hero.facing as Direction }
  if (aheadIn(state, { ...run, hero: behind }).length > 0) {
    hero.facing = behind.facing
  }
}

/** It leans back with the load, which is seen, and throws from there. */
const startHeave = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  hero.attackWait = 0
  turnToThrow(state, run)
  state.aim = hero.held.down ? "down" : hero.held.up ? "up" : "ahead"
  startMove(hero, "knack")
  setPhase(state, "heave")
  tell(run, "heave", 0, hero)
}

const throwLoad = (state: AnglerKnack, run: Run) => {
  state.sinceThrow = 0
  const isAll = state.aim === "down" || isNet(run)
  const had = state.boat.length
  const count = isAll ? had : Math.min(1, had)
  if (isNet(run)) tellSlung(run, count)
  const thrown = state.boat.splice(had - count).toReversed()
  for (const [i, load] of thrown.entries()) {
    throwOff(state, run, load, i, had - i)
  }
}

/** A foe jumps off the boat, behind the angler. */
const jumpOff = (run: Run, id: number) => {
  const foe = foeWith(run, id)
  if (!foe) return
  foe.vx = -run.hero.facing * 9
  foe.vy = -9
  dazeIfLight(foe, SLIPPED_STEPS)
}

/** So long after the last of them came aboard, all are rocked. */
const ROCKS_AFTER = 45
const ROCKS_FAR = 13

/** Whether it stands there with its load, and has nothing else to do. */
export const isRocking = (
  { phase, boat }: AnglerKnack,
  { move, isGrounded, vx }: Readonly<Hero>,
) =>
  phase === "calm" &&
  move === "free" &&
  isGrounded &&
  Math.abs(vx) < 1 &&
  boat.length > 0 &&
  boat.every(
    ({ look, steps }) =>
      steps > ROCKS_AFTER &&
      (look !== "foe" || steps < CARRY_STEPS - KICK_STEPS),
  )

/** To which side the boat leans just then, from -1 to 1. */
export const rockAt = ({ steps }: AnglerKnack) => sinOf(steps * 0.075)

/** How far aside a foe kicks that has had nearly enough of it. */
const kick = (run: Run, { look, steps }: Load, body: Body) => {
  const since = steps - (CARRY_STEPS - KICK_STEPS)
  if (look !== "foe" || since < 0) return 0
  if (since % KICKS_APART === 0) tell(run, "kick", since / KICK_STEPS, body)
  return sinOf(since * 0.9) * KICKS_ASIDE * (0.3 + since / KICK_STEPS)
}

/** Whether those on the boat stay, as there is still somebody to snap at. */
const isCrew = (state: AnglerKnack, run: Run) =>
  hasFind(run, "bosunsWhistle") &&
  run.rooms[run.at].foes.some((foe) => !isAway(state, foe))

/** How far it is from its place, as it snaps at somebody. */
const lunge = (load: Load) => {
  if (!load.snap) return { x: 0, y: 0 }
  const { x, y, left, far: most } = load.snap
  load.snap.left -= 1
  if (left <= 1) load.snap = undefined
  const far = sinOf((left / SNAP_STEPS) * Math.PI) * most
  return { x: x * far, y: y * far }
}

/** Holds all of the load in its place, where it sways, and loses what won't stay. */
const carry = (state: AnglerKnack, run: Run) => {
  const { hero } = run
  let high = state.phase === "dive" ? BOAT_AFLOAT : BOAT_HEIGHT
  if (state.phase === "heave") high -= HEAVES_DOWN
  let place = 0
  const stays = isCrew(state, run)
  // It is swung back first, the top the farthest.
  const back = state.phase === "heave" ? -hero.facing * HEAVES_BACK : 0
  const rocks = isRocking(state, hero) ? rockAt(state) * ROCKS_FAR : 0
  state.boat = state.boat.filter((load) => {
    const body = bodyOf(run, load)
    if (!body) return false
    load.steps += 1
    if (stays) load.steps = Math.min(load.steps, CREW_STEPS)
    place += 1
    const aside = kick(run, load, body) + back * place
    const snap = lunge(load)
    const x =
      hero.x + aside + rocks + snap.x + hero.vx * (1 - SWAY * place) - body.x
    const y = hero.y + snap.y + hero.vy - high - body.y
    high += body.height * SQUEEZED + (stays ? CREW_APART : 0)
    const far = Math.hypot(x, y)
    const part = Math.min(1, PULL + load.steps / 30)
    const speed = Math.min(FASTEST_PULL, far * part) / (far || 1)
    if (load.look !== "foe") {
      body.wasX = body.x
      body.wasY = body.y
      body.x += x * speed
      body.y += y * speed
      return true
    }
    const isTorn = far > TORN_AT && load.steps > TORN_AFTER
    if (isTorn || load.steps > CARRY_STEPS) {
      tell(run, "slip", 0.1, body)
      jumpOff(run, load.foe)
      return false
    }
    const foe = foeWith(run, load.foe)
    if (foe) steer(foe, x * speed, y * speed)
    return true
  })
}

/** Who has just hit the boat: the one who threw it, if it is something that flew. */
const strikerOf = (state: AnglerKnack, run: Run, { by, fromX }: Harm) => {
  if (typeof by !== "object") return undefined
  if ("foe" in by) return by.foe
  if (!("shot" in by)) return undefined
  const { x } = run.hero
  const far = (foe: Foe) => Math.abs(foe.x - x)
  return run.rooms[run.at].foes
    .filter(
      (foe) =>
        !isAway(state, foe) &&
        far(foe) < ANSWERS_WITHIN &&
        !isWallBetween(run, foe) &&
        (foe.x < x === fromX < x || far(foe) < foe.width / 2),
    )
    .toSorted((a, b) => far(a) - far(b))[0]
}

const flyAt = (state: AnglerKnack, run: Run, load: Load, foe: Foe) => {
  const body = bodyOf(run, load)
  if (!body) return
  const way: Direction = foe.x < run.hero.x ? -1 : 1
  const { vx, vy } = wayTo(foe, body, way, FLIGHTS[load.look])
  body.isGrounded = false
  tell(run, "answer", 0.2, body)
  state.tosses.push({
    ...load,
    isAnswer: true,
    snap: undefined,
    steps: 0,
    aboard: load.steps,
    vx: way * vx,
    vy,
    hops: 0,
    struck: [],
  })
}

const kindOfHit = ({ by }: Harm) =>
  typeof by === "object" && "shot" in by ? "shot" : "blow"

/** Whether this, on top of the boat, takes such a hit and stays there. */
export const staysOn = ({ look, isSpent }: Load, hit: "shot" | "blow") =>
  !isSpent && FLIGHTS[look].holds === hit

/** What is on top is knocked off, and the angler is none the worse for it. */
const shield = (state: AnglerKnack, run: Run, harm: Harm): boolean => {
  const top = state.boat.at(-1)
  // What is still on its way up there is in nobody's way: else whoever only swings the oar
  // would have a new shield with each blow.
  if (!top || top.steps < LANDS_AFTER) return false
  const { hero } = run
  hero.safeSteps = SHIELDED_STEPS
  run.freeze = Math.max(run.freeze, SHIELD_FREEZE)
  if (staysOn(top, kindOfHit(harm))) {
    top.isSpent = true
    tell(run, "holds", 0.3, bodyOf(run, top) ?? hero)
    return true
  }
  state.boat.pop()
  tell(run, "shield", 0.3, bodyOf(run, top) ?? hero)
  const striker = strikerOf(state, run, harm)
  if (top.look === "foe") jumpOff(run, top.foe)
  else if (striker) flyAt(state, run, top, striker)
  return true
}

/** How strongly it is felt, by how full the boat was. */
const forceOf = (heft: number) => 0.15 + (heft - 1) * 0.2

/** The fuller the boat was, the harder it hits. */
const strengthOf = ({ heft, isAnswer }: Toss) =>
  isAnswer ? ANSWER_PART : heft ? HEFTS[heft - 1] : 1

/** Hits all around something that flies. Tells whether it met anything. */
const bowlOver = (
  state: AnglerKnack,
  run: Run,
  toss: Toss,
  spread: number,
  part = 1,
): boolean => {
  const body = bodyOf(run, toss)
  if (!body) return false
  const { left, right, top, bottom } = boxOf(body)
  const { heft } = toss
  const around = spread + (heft ? GRAZES[heft - 1] : 0)
  const box: Box = {
    left: left - around,
    right: right + around,
    top: top - around,
    bottom: bottom + around,
  }
  const { foes } = run.rooms[run.at]
  const before = foes.map((foe) => ({ foe, health: foe.health }))
  const strength = part * strengthOf(toss)
  const damage = ownStats(run).damage * FLIGHTS[toss.look].damage * strength
  const way: Direction = toss.vx < 0 ? -1 : 1
  const { struck } = toss
  const wayTo = () => way
  if (FLIGHTS[toss.look].eats) cutShots(run, box)
  state.breaks = FLIGHTS[toss.look].breaks ?? false
  const push = ownStats(run).push * (heft ? HEFTS[heft - 1] : 1)
  const pushTo = () => push
  const how = { kind: "knack", flies: true, struck, wayTo, pushTo } as const
  const hasMet = hitIn(run, box, () => damage, how)
  state.breaks = false
  for (const { foe, health } of before) {
    if (foe.health < health) dazeIfLight(foe, DAZED_STEPS)
  }
  return hasMet
}

/** One step on its way back to the boat, where it is taken in if there is room. */
const comeHome = (state: AnglerKnack, run: Run, toss: Toss): boolean => {
  const { home } = toss
  const body = bodyOf(run, toss)
  if (!home || !body) return false
  if (toss.look !== "foe") {
    const { x, y } = wayHome(run, home)
    Object.assign(body, { wasX: body.x, wasY: body.y, x, y })
  }
  if (home.steps > HITS_FROM) bowlOver(state, run, toss, 0, HOME_PART)
  if (home.steps < HOME_STEPS) return true
  const { hero } = run
  const far = Math.hypot(body.x - hero.x, body.y - hero.y)
  if (state.boat.length < MOST_ON_BOAT && far < TORN_AT) {
    const steps = toss.aboard
    state.boat.push(
      toss.look === "foe"
        ? { look: toss.look, foe: toss.foe, steps }
        : { look: toss.look, body: toss.body, steps },
    )
  } else tell(run, "crash", 0.2, body)
  return false
}

/** One step of something that flies. Tells whether it goes on. */
const fly = (state: AnglerKnack, run: Run, toss: Toss): boolean => {
  const { grid } = run.rooms[run.at]
  const body = bodyOf(run, toss)
  if (!body) return false
  const { pierces, around, damage } = FLIGHTS[toss.look]
  if (toss.look === "foe" && (foeWith(run, toss.foe)?.heldSteps ?? 0) > 0) {
    return true
  }
  if (toss.home) return comeHome(state, run, toss)
  toss.steps += 1
  let hasHitWall = false
  if (toss.look === "foe") hasHitWall = foeWith(run, toss.foe)?.hitWall ?? false
  else {
    body.vx = toss.vx
    body.vy = toss.vy
    hasHitWall = moveBody(body, grid).hitWall
  }
  const hasMet = bowlOver(state, run, toss, 0)
  const isDown = body.isGrounded || toss.steps > TOSS_STEPS
  if ((hasMet || isDown) && toss.hops > 0) {
    toss.hops -= 1
    toss.vy = HOP
    body.isGrounded = false
    // It may kick the same one again, but not in the same step.
    toss.struck = []
    tell(run, "hop", 0.1, body)
    return true
  }
  if (hasHitWall) toss.vx *= -0.3
  const isStopped = toss.look === "foe" ? isDown : isDown || hasHitWall
  if (!isStopped && (!hasMet || pierces || toss.look === "foe")) return true
  tell(run, "crash", 0.2 + forceOf(toss.heft ?? 1), body)
  if (hasMet && toss.heft === MOST_ON_BOAT) {
    run.freeze = Math.max(run.freeze, HEAVY_FREEZE)
  }
  const foe = toss.look === "foe" ? foeWith(run, toss.foe) : undefined
  bowlOver(state, run, toss, around)
  if (!foe) {
    return toss.look !== "foe" && !toss.isAnswer && turnBack(run, toss, body)
  }
  const way: Direction = toss.vx < 0 ? -1 : 1
  const own = ownStats(run).damage * damage * strengthOf(toss)
  hurtFoe(run, foe, own, way, { kind: "knack" })
  dazeIfLight(foe, DAZED_STEPS)
  return foe.health > 0 && turnBack(run, toss, body)
}

export const angler: Knack<AnglerKnack> = {
  create: () => ({
    of: "angler",
    phase: "calm",
    steps: 0,
    boat: [],
    tosses: [],
    bite: BITE_STEPS,
    fished: 0,
    hook: null,
    aim: "ahead",
    sinceThrow: 1000,
    sinceSurfaced: 1000,
    isSurfacing: false,
    breaks: false,
  }),
  step(state, run) {
    const { hero } = run
    state.steps += 1
    state.sinceThrow += 1
    state.sinceSurfaced += 1
    // A blow has broken it off.
    const isMovedByIt = hero.move === "knack" || hero.move === "dash"
    if (state.phase !== "calm" && !isMovedByIt) setPhase(state, "calm")
    if (["free", "swing", "plunge"].includes(hero.move)) useDash(state, run)
    if (hero.move === "dash") dive(state, run)
    // A press that came during a swing throws as soon as that has hit.
    const isOver = swingPhase(hero, run.stats) === "recovery"
    const isAble = hero.move === "free" || isOver
    const throws = state.boat.length > 0 && !isReachingUp(run)
    if (isAble && hero.attackWait > 0 && throws) {
      startHeave(state, run)
    }
    if (hero.move === "free" && hero.spellWait > 0) useBoat(state, run)
    for (const toss of state.tosses) {
      const foe = toss.look === "foe" ? foeWith(run, toss.foe) : undefined
      // Held in the air, it gains no speed, or it would go through the floor after that.
      if (foe && foe.heldSteps > 0) continue
      if (toss.home) {
        toss.home.steps += 1
        const { x, y } = wayHome(run, toss.home)
        if (foe) steer(foe, x - foe.x, y - foe.y)
        continue
      }
      toss.vy += FLIGHTS[toss.look].gravity
      if (foe) steer(foe, toss.vx, toss.vy)
    }
  },
  move(state, run) {
    const { hero } = run
    if (state.phase === "fish") {
      fish(state, run)
      return
    }
    if (state.phase === "heave") {
      if (state.steps < HEAVE_STEPS + state.boat.length) return
      letGo(state, hero)
      throwLoad(state, run)
      return
    }
    if (state.phase === "hook" || state.phase === "reel") {
      reel(state, run)
      return
    }
    hero.vx *= 0.9
    if (state.steps >= SCOOP_STEPS) letGo(state, hero)
  },
  after(state, run) {
    carry(state, run)
    state.tosses = state.tosses.filter((toss) => fly(state, run, toss))
  },
  strike(state, _, blow) {
    if (state.breaks) blow.isMighty = true
  },
  hit(state, run, { kind, foe }) {
    const isBlow = kind === "swing" || kind === "plunge" || kind === "throw"
    const room = (isBlow && !isNet(run) ? 1 : MOST_ON_BOAT) - state.boat.length
    const hasRoom = room > 0 && (isBlow || state.isSurfacing)
    if (!hasRoom || isAway(state, foe)) return
    if (isBlow && isHeavy(foe)) {
      const count = isNet(run) ? Math.min(NET_BRINGS, room) : 1
      for (let i = 0; i < count; i += 1) {
        bringUp(state, run, (run.hero.x + foe.x) / 2)
      }
      if (isNet(run)) tellCaught(run, foe)
      return
    }
    if (isHeavy(foe) || foe.health <= 0) return
    board(state, run, foe)
    if (isBlow && isNet(run)) tellCaught(run, foe)
    if (state.isSurfacing) state.isSurfacing = false
  },
  /** Who is on the boat, or flies off it, does no harm. All else hits the boat. */
  takes(state, run, harm) {
    const { by } = harm
    if (state.phase === "dive") return true
    if (typeof by === "object" && "foe" in by && isAway(state, by.foe)) {
      return true
    }
    return shield(state, run, harm)
  },
  landed(state, run) {
    if (state.phase !== "drop") return
    setPhase(state, "dive")
    tell(run, "dive", 0.2, run.hero)
  },
  hurt(state) {
    setPhase(state, "calm")
  },
  enteredRoom(state) {
    state.boat = []
    state.tosses = []
    setPhase(state, "calm")
  },
}
