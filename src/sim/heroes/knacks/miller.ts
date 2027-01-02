import { boxOf } from "@/src/sim/body"
import {
  type Cloud,
  createCloud,
  HANDFULS,
  kindle,
  stepClouds,
  waft,
} from "@/src/sim/flour"
import { type Hero, isPlunging, startMove, swingPhase } from "@/src/sim/hero"
import { ownStats } from "@/src/sim/heirs"
import type { Run } from "@/src/sim/state"
import {
  byHeft,
  HEAVY,
  FLUNG,
  heftOf,
  isAhead,
  isDone,
  sink,
  startTurning,
  stoneBoxes,
  THUMP_REACH,
  turnDamage,
  type Turning,
  turnOn,
} from "@/src/sim/stone"
import { cutShots } from "@/src/sim/stepShots"
import { hitIn } from "@/src/sim/hits"
import { awayFrom, swingBox } from "@/src/sim/strike"
import {
  brace,
  comesDownFull,
  isWaiting,
  stageNow,
} from "@/src/sim/heroes/styles/miller"
import {
  hurl,
  type Hurled,
  isSmall,
  quake,
  stepHurled,
} from "@/src/sim/juggernaut"
import { hotBox } from "@/src/sim/weapons/ways/pancake"
import { pinBox } from "@/src/sim/weapons/ways/rollingPin"
import type { Knack } from "./knack"

export type MillerKnack = {
  of: "miller"
  clouds: Cloud[]
  /** How many clouds there have been: the number of the next one. */
  thrown: number
  /** The flour he has on him, and the part of the next handful that is ground. */
  handfuls: number
  grist: number
  /** Steps since he last threw some. */
  sinceThrow: number
  /** Steps until flour runs out of his hand again, in a dash. */
  sowing: number | null
  /** For how many steps he has held the key that makes the stone turn. */
  pressed: number
  /** The stone, while it goes round and round. */
  turning: Turning | null
  /** Whom this roll has gone over, by number, and what a full blow has thrown. */
  rolledOver: number[]
  /** How far that has wound his stone up: as much as if he had held it back so long. */
  rolledUp: number
  hurled: Hurled[]
}

/** From one throw to the next. */
const THROW_REST = 12
/** For so long after a roll he can still bring down what it has wound up. */
const ROLLED_UP_STEPS = 14
const HAND_HEIGHT = 74
const THROW_AHEAD = 18
const THROW_UP = 17
const THROW_DOWN = 9
/** What a cloud keeps of how fast he goes himself. */
const KEEPS = 0.6
/** In a dash, one handful makes a row of small clouds. */
const SOW_EVERY = 4
const SOWN_REACH = 68

/**
 * For so long he has to hold the key, once a blow or a throw is over, until he turns
 * what he holds. After the first few it is seen that he is about to.
 */
const HOLD_STEPS = 30
const TAP_STEPS = 8

/**
 * What a blow grinds of a handful, if it is as hard as those of his stone, and a
 * hit of the turning stone. A full one grinds a whole handful: then it goes on from
 * flour to smash to flour.
 */
const BLOW_GRIST = 0.5
const WHOLE_BLOW = 17
const MOST_BLOWS = 2
const TURN_GRIST = 0.2
/** It grinds by itself too: a handful in so many steps. */
const GRIND_STEPS = 80

/** How fast he gets with the turning stone, and how well he can steer it. */
const TURN_SPEED = { light: 0.7, heavy: 1.3 }
const TURN_STEERING = { light: 1.3, heavy: 0.26 }
const TURN_JUMP = { light: 20, heavy: 16.5 }
/** How fast it takes him along, and what is left of that in each step. */
const HAUL_SPEED = { light: 7, heavy: 26 }
const HAUL_DRAG = 0.95
/** A hit takes some of its weight, but doesn't stop it. */
const HIT_COSTS = 50
/** When he comes down with a heavy stone, it hits what is near. */
const THUMP = { reach: THUMP_REACH, height: 60, damage: 0.35, least: 0.35 }
/** How much a stone with all its weight shakes the room. */
const SHAKES = { round: 0.07, haul: 0.3, thump: 0.45 }

const tell = ({ hero, events }: Run, what: string, force: number) =>
  events.push({
    type: "knack",
    hero: "miller",
    what,
    force,
    x: hero.x,
    y: hero.y,
  })

const gain = (state: MillerKnack, run: Run, grist: number) => {
  if (state.handfuls >= HANDFULS) {
    state.grist = 0
    return
  }
  state.grist += grist
  // A little less than one is one, after adding up small parts.
  if (state.grist < 0.999) return
  state.grist = 0
  state.handfuls += 1
  tell(run, "ground", 0)
}

const wayOf = ({ held }: Hero) => Number(held.right) - Number(held.left)

const add = (
  state: MillerKnack,
  from: Readonly<{ x: number; y: number; vx: number; vy: number }>,
  reach?: number,
) => {
  state.thrown += 1
  state.clouds.push(createCloud(state.thrown, from, reach))
}

const sow = (state: MillerKnack, { hero }: Run) => {
  const { x, y, height } = hero
  add(state, { x, y: y - height / 2, vx: 0, vy: 0 }, SOWN_REACH)
}

/** Which way it goes is up to the keys, and to how he moves himself. */
const throwFlour = (state: MillerKnack, run: Run) => {
  const { hero } = run
  const { x, y, vx, held, height, isGrounded } = hero
  const vy = isGrounded ? 0 : hero.vy
  if (hero.move === "dash") {
    state.sowing = SOW_EVERY
    sow(state, run)
  } else if (held.down) {
    const down = isGrounded ? 0 : THROW_DOWN + Math.max(0, vy) * KEEPS
    add(state, { x, y: y - 20, vx: vx * 0.2, vy: down })
  } else if (held.up) {
    const up = Math.min(0, vy) * KEEPS - THROW_UP
    add(state, { x, y: y - height, vx: vx * KEEPS, vy: up })
  } else {
    const way = wayOf(hero) || hero.facing
    add(state, {
      x: x + way * 36,
      y: y - HAND_HEIGHT,
      vx: way * THROW_AHEAD + vx * KEEPS,
      vy: vy * KEEPS - 3,
    })
  }
}

const canThrow = (run: Run) => {
  const { move } = run.hero
  const phase = swingPhase(run.hero, run.stats)
  if (move !== "swing") return move !== "plunge" && move !== "hurt"
  // A throw is a good end to a blow. While he holds his stone back with one hand,
  // the other can throw as well.
  return phase === "recovery" || isWaiting(run)
}

const tryThrow = (state: MillerKnack, run: Run) => {
  const { hero } = run
  state.sinceThrow += 1
  // While the one key keeps the stone turning, the other throws.
  const key = state.turning ? "attackWait" : "spellWait"
  if (hero[key] === 0 || state.sinceThrow < THROW_REST) return
  if (!canThrow(run)) return
  hero[key] = 0
  if (state.handfuls === 0) {
    tell(run, "empty", 0)
    return
  }
  state.handfuls -= 1
  state.sinceThrow = 0
  if (swingPhase(hero, run.stats) === "recovery") startMove(hero, "free")
  throwFlour(state, run)
  tell(run, "throw", 0)
}

/** The heavier the stone, the faster it gets him along, and the less he can say. */
const steer = ({ hero, stats }: Run, turning: Turning) => {
  const way = wayOf(hero)
  const to = way * stats.speed * byHeft(TURN_SPEED, turning)
  const change = byHeft(TURN_STEERING, turning)
  hero.vx += Math.max(-change, Math.min(change, to - hero.vx))
}

const jump = ({ hero, events }: Run, turning: Turning) => {
  if (hero.jumpWait === 0 || (!hero.isGrounded && hero.coyote === 0)) return
  hero.vy = -byHeft(TURN_JUMP, turning)
  hero.jumpWait = 0
  hero.coyote = 0
  hero.isGrounded = false
  events.push({ type: "jump", x: hero.x, y: hero.y })
}

/** How near he is to turning what he holds, from 0 to 1. Until then he can let go. */
export const windOf = ({ pressed }: MillerKnack): number =>
  Math.max(0, Math.min(1, (pressed - TAP_STEPS) / (HOLD_STEPS - TAP_STEPS)))

/** Counts for how long he holds the key, and then lets the stone turn. */
const holdKey = (state: MillerKnack, run: Run) => {
  const { hero, stats } = run
  const isStopped = hero.move === "hurt" || hero.move === "knack"
  if (!hero.held.spell || isStopped || hero.thrown) {
    state.pressed = 0
    return
  }
  // In the middle of a blow or a dash it waits.
  const isReady = hero.move === "free" || swingPhase(hero, stats) === "recovery"
  if (isReady) state.pressed += 1
  if (state.pressed === TAP_STEPS + 1 && isReady) tell(run, "ready", 0)
  if (state.pressed < HOLD_STEPS || hero.move !== "free") return
  startMove(hero, "knack")
  hero.struck = []
  hero.attackWait = 0
  state.pressed = 0
  state.turning = startTurning(run)
}

/** The stone hits what it passes, and strikes sparks. */
const strikeWith = (state: MillerKnack, run: Run, turning: Turning) => {
  const { hero } = run
  const own = ownStats(run)
  for (const box of stoneBoxes(hero, turning)) {
    hitIn(run, box, () => turnDamage(turning, own), {
      kind: "knack",
      wayTo: awayFrom(hero),
      pushTo: () => own.push,
    })
    cutShots(run, box)
    kindle(run, state.clouds, box)
  }
}

const holdOn = (state: MillerKnack, run: Run, turning: Turning) => {
  if (turnOn(turning)) {
    run.hero.struck = []
    tell(run, "round", heftOf(turning) * SHAKES.round)
  }
  steer(run, turning)
  jump(run, turning)
  gain(state, run, 1 / GRIND_STEPS)
  if (!run.hero.held.spell) turning.isLetGo = true
}

/** He lets go, and it takes him along as it flies out ahead of him. */
const fling = (run: Run, turning: Turning) => {
  const { hero } = run
  if (turning.hauled !== null) {
    sink(turning)
    if (hero.isGrounded) hero.vx *= HAUL_DRAG
    return
  }
  turnOn(turning)
  if (!isAhead(turning)) return
  turning.hauled = 0
  turning.angle = FLUNG
  hero.struck = []
  hero.vx = hero.facing * byHeft(HAUL_SPEED, turning)
  tell(run, "haul", heftOf(turning) * SHAKES.haul)
}

export const miller: Knack<MillerKnack> = {
  create: () => ({
    of: "miller",
    clouds: [],
    thrown: 0,
    handfuls: HANDFULS,
    grist: 0,
    sinceThrow: THROW_REST,
    sowing: null,
    pressed: 0,
    turning: null,
    rolledOver: [],
    rolledUp: 0,
    hurled: [],
  }),

  step(state, run) {
    const { hero } = run
    if (hero.move !== "knack") state.turning = null
    if (hero.move !== "free" || hero.moveSteps > ROLLED_UP_STEPS) {
      state.rolledUp = 0
    }
    tryThrow(state, run)
    if (hero.move !== "dash") state.sowing = null
    else if (state.sowing !== null) {
      state.sowing -= 1
      if (state.sowing === 0) {
        state.sowing = SOW_EVERY
        sow(state, run)
      }
    }
    holdKey(state, run)
  },

  move(state, run) {
    const { turning } = state
    if (!turning || isDone(turning)) {
      startMove(run.hero, "free")
      return
    }
    if (turning.isLetGo) fling(run, turning)
    else holdOn(state, run, turning)
    strikeWith(state, run, turning)
  },

  after(state, run) {
    const { hero, stats } = run
    const box = swingBox(hero, stats)
    const stage = stageNow(run)
    // What he holds back strikes sparks. A shove is only wind.
    if (box && stage === "shove") waft(run, state.clouds, box, hero.facing)
    else if (box) kindle(run, state.clouds, box, stage === "quake")
    state.hurled = state.hurled.filter((thing) => stepHurled(run, thing))
    for (const sent of [hotBox(hero), pinBox(hero)]) {
      if (sent) kindle(run, state.clouds, sent)
    }
    if (isPlunging(hero) || hero.hasSlammed) {
      kindle(run, state.clouds, boxOf(hero))
    }
    const { left, isCarried } = stepClouds(run, state.clouds)
    state.clouds = left
    // A boom is the way out for whoever is dragged along.
    if (isCarried && state.turning?.isLetGo) {
      startMove(hero, "free")
    }
  },

  strike(state, run, blow) {
    const isSwing = blow.kind === "swing" && stageNow(run) === "quake"
    const isPlunge = blow.kind === "plunge" && comesDownFull(run)
    if (!isSwing && !isPlunge) return
    blow.isMighty = true
    if (isSmall(blow.foe)) state.hurled.push(hurl(blow.foe, blow.direction))
  },

  hit(state, run, { kind, damage }) {
    // A boom grinds nothing.
    if (kind === "knack" && !state.turning) return
    const blow = Math.min(MOST_BLOWS, damage / WHOLE_BLOW) * BLOW_GRIST
    gain(state, run, kind === "knack" ? TURN_GRIST : blow)
  },
  felled(state, run) {
    gain(state, run, 1)
  },

  /** What is small goes under the stone as he rolls, and does him no harm. */
  takes: (_, { hero }, { by }) =>
    hero.move === "dash" && typeof by === "object" && "foe" in by
      ? isSmall(by.foe)
      : false,

  hurt({ turning }, run) {
    if (brace(run)) tell(run, "braced", 0.25)
    // Nothing has stopped it.
    if (run.hero.move === "knack") return
    if (!turning || turning.isLetGo || heftOf(turning) < HEAVY) return
    turning.steps -= HIT_COSTS
    run.hero.vx = 0
    run.hero.vy = 0
    startMove(run.hero, "knack")
  },

  landed({ turning, clouds }, run) {
    if (run.hero.hasSlammed && comesDownFull(run)) quake(run)
    if (!turning || heftOf(turning) < THUMP.least) return
    const { hero } = run
    const own = ownStats(run)
    const { x, y } = hero
    const box = {
      left: x - THUMP.reach,
      right: x + THUMP.reach,
      top: y - THUMP.height,
      bottom: y,
    }
    hitIn(run, box, () => own.damage * THUMP.damage, {
      kind: "knack",
      pushTo: () => own.push,
      wayTo: awayFrom(hero),
    })
    kindle(run, clouds, box)
    tell(run, "thump", heftOf(turning) * SHAKES.thump)
  },

  enteredRoom(state) {
    state.clouds = []
    state.hurled = []
    state.handfuls = HANDFULS
    state.grist = 0
  },
}
