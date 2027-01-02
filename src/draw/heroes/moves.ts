import { smoothFrom } from "@/src/draw/between"
import { blowStats, type Hero, isPlunging, swingPhase } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import {
  type Aim,
  type Ease,
  creep,
  easeOut,
  followThrough,
  type Numbers,
  overshoot,
  swingOver,
  thump,
} from "../pose"

/*
 * How a hero of glass moves: a pose for all that it can do, and how it gets from
 * one into the next. It faces right with its feet at 0, 0. The timing of blows
 * comes from the rules, and is only shown here.
 */

/** The places of hands and weapon are moved and turned with the upper body. */
const STAND = {
  /** The whole of it, turned about the feet and stretched. */
  lean: 0,
  tall: 1,
  y: 0,
  /** The upper body, turned about the hips. */
  bodyX: 0,
  bodyY: 0,
  bodyTurn: 0,
  helmX: 0,
  helmY: 0,
  helmTurn: 0,
  /** Where the weapon is held, and which way it points: 0 is ahead. */
  weaponX: 60,
  weaponY: -60,
  weaponTurn: -1.12,
  /** Which way a second weapon points, in the far hand. */
  farWeaponTurn: 2.7,
  /** How far that one has slipped out of the hand. */
  farSlipX: 0,
  farSlipY: 0,
  nearHandX: 60,
  nearHandY: -60,
  farHandX: -46,
  farHandY: -62,
  nearLegX: 18,
  nearLegY: 0,
  nearLegTurn: 0,
  farLegX: -17,
  farLegY: 0,
  farLegTurn: 0,
  /** 1 while light comes through it. */
  light: 1,
  /** How broad the weapon is, as it is smeared by its own speed. */
  weaponWide: 1,
  /** How far a cape or a tail is thrown up, and what hangs at the weapon is turned. */
  capeTurn: 0,
  hangTurn: 0,
}
export type HeroNumber = keyof typeof STAND
export type HeroPose = Numbers<HeroNumber>
/** What is different from standing still. */
export type Change = Partial<HeroPose>

/** The weapon at a place, held by the near hand. */
export const hold = (x: number, y: number, turn: number): Change => ({
  weaponX: x,
  weaponY: y,
  weaponTurn: turn,
  nearHandX: x,
  nearHandY: y,
})
/** The same, by both hands. */
export const holdBoth = (x: number, y: number, turn: number): Change => ({
  ...hold(x, y, turn),
  farHandX: x - Math.cos(turn) * 13,
  farHandY: y - Math.sin(turn) * 13,
})

/** Behind the back, tip down. It gets there over the head. */
const DRAGGED = -3.42

const wideLegs: Change = {
  nearLegX: 30,
  nearLegTurn: -0.35,
  farLegX: -28,
  farLegY: -3,
  farLegTurn: 0.25,
}
const tuckedLegs: Change = {
  nearLegX: 20,
  nearLegY: -14,
  nearLegTurn: -0.7,
  farLegX: -12,
  farLegY: -10,
  farLegTurn: 0.6,
}

const idle = (time: number): Change => {
  const breath = Math.sin(time * 0.065)
  return {
    bodyY: 1.5 + breath * 2,
    ...hold(60, -60 + breath, -1.12 + Math.sin(time * 0.065 - 0.7) * 0.035),
    farHandY: -62 + breath * 1.5,
  }
}

/** `stride` goes round once for every two steps of the feet. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const bob = Math.abs(lift)
  return {
    lean: 0.13,
    bodyY: 3 - bob * 9,
    bodyTurn: swing * 0.05,
    weaponX: -46 - swing * 5,
    weaponY: -58 - bob * 3,
    weaponTurn: DRAGGED + bob * 0.09,
    farHandX: -46 - swing * 5,
    farHandY: -58 - bob * 3,
    nearHandX: 46 - swing * 16,
    nearHandY: -66 - Math.max(0, -swing) * 12,
    nearLegX: 8 + swing * 14,
    nearLegY: -Math.max(0, lift) * 13,
    nearLegTurn: -swing * 0.85,
    farLegX: -6 - swing * 14,
    farLegY: -Math.max(0, -lift) * 13,
    farLegTurn: swing * 0.85,
  }
}

const rising: Change = {
  lean: 0.05,
  bodyTurn: -0.04,
  // The sword trails behind him, clear of the bell.
  weaponX: -40,
  weaponY: -62,
  weaponTurn: -3.72,
  farHandX: -40,
  farHandY: -62,
  nearHandX: 50,
  nearHandY: -92,
  nearLegX: 24,
  nearLegY: -12,
  nearLegTurn: -0.55,
  farLegX: -16,
  farLegY: -2,
  farLegTurn: 0.75,
}
const drifting: Change = {
  lean: 0.04,
  bodyTurn: 0.06,
  ...hold(60, -92, -1.3),
  farHandX: -58,
  farHandY: -96,
  nearLegX: 24,
  nearLegY: -5,
  nearLegTurn: -0.3,
  farLegX: -22,
  farLegY: -9,
  farLegTurn: 0.3,
}

/** The legs look for the ground. */
const paddle = (time: number, by: number): Change => ({
  nearLegTurn: -0.35 + Math.sin(time * 0.32) * by,
  farLegTurn: 0.35 + Math.sin(time * 0.32) * by,
})
const falling = (time: number): Change => ({
  ...drifting,
  ...paddle(time, 0.16),
})

/**
 * One way to swing a weapon. A hero goes through its own, one after the other.
 * The rules say how long each part takes.
 */
export type Swing = Readonly<{
  /** It is drawn back, so that it is seen that a blow comes. */
  windup: Change
  /** Where each cut ends, for as many as the hero has in one swing. */
  cuts: readonly Change[]
  /** The weapon is to be in front from the first step on that cuts. */
  ease: Ease
  /** Where the blow carries it after the last cut, before it gets up again. */
  rest?: Change
}>

/** Nearly there at once. */
const snap: Ease = (part) => 1 - (1 - part) ** 4.4

/** From over the head down to the ground. */
export const downSwing: Swing = {
  windup: {
    lean: -0.13,
    tall: 1.06,
    bodyTurn: -0.12,
    helmTurn: -0.1,
    ...holdBoth(-2, -112, -2.75),
  },
  cuts: [
    {
      lean: 0.16,
      tall: 0.93,
      bodyX: 12,
      bodyTurn: 0.12,
      ...hold(74, -60, -0.08),
      farHandX: -50,
      farHandY: -72,
    },
  ],
  ease: snap,
}
/** The next one comes from low behind, along the ground, and up in front. */
export const upSwing: Swing = {
  windup: {
    lean: -0.08,
    tall: 0.92,
    bodyY: 6,
    bodyTurn: -0.1,
    ...holdBoth(-34, -58, DRAGGED + 0.1),
  },
  cuts: [
    {
      lean: 0.06,
      tall: 1.06,
      bodyX: 12,
      bodyTurn: -0.04,
      helmTurn: -0.08,
      // A whole turn on from where it is seen, as it goes by way of the ground.
      ...hold(66, -88, -0.75 - Math.PI * 2),
      farHandX: -48,
      farHandY: -56,
    },
  ],
  ease: snap,
}

/** Straight up, a whole turn on from where it is seen, as it goes by way of the ground. */
export const UPRIGHT = -Math.PI / 2 - Math.PI * 2
/** It is up in the first step that cuts, though it has far to go. */
export const uppercut: Ease = (part) => 1 - (1 - part) ** 8
/** From low behind, along the ground and up before him, until he stands on his toes. */
const highSwing: Swing = {
  windup: {
    lean: -0.06,
    tall: 0.88,
    bodyY: 9,
    bodyTurn: -0.08,
    helmTurn: -0.12,
    ...holdBoth(-34, -56, -4.1),
  },
  cuts: [
    {
      lean: -0.05,
      tall: 1.12,
      bodyX: 4,
      helmY: -8,
      helmTurn: -0.26,
      ...hold(20, -138, UPRIGHT),
      farHandX: -50,
      farHandY: -58,
    },
  ],
  ease: uppercut,
}

const plungeWindup: Change = {
  tall: 0.9,
  ...tuckedLegs,
  ...holdBoth(8, -118, 1.2),
}
const plunging: Change = {
  tall: 1.12,
  ...tuckedLegs,
  nearLegY: -20,
  farLegY: -16,
  ...holdBoth(6, -76, Math.PI / 2),
}
/** He leans on the weapon, which stands in the ground before him. */
const slammed: Change = {
  lean: 0.03,
  bodyY: 13,
  ...wideLegs,
  ...hold(76, -100, Math.PI / 2 - 0.04),
  farHandX: -62,
  farHandY: -84,
}

/** The knees give way, and all that it holds comes down late. */
const landed = ({ bodyY = 0, ...still }: Change): Change => ({
  tall: 0.96,
  bodyY: bodyY + 11,
  helmY: 5,
  helmTurn: 0.06,
  weaponY: (still.weaponY ?? STAND.weaponY) + 5,
  nearHandY: (still.nearHandY ?? STAND.nearHandY) + 5,
  farHandY: (still.farHandY ?? STAND.farHandY) - 12,
  nearLegX: 28,
  nearLegTurn: -0.3,
  farLegX: -27,
  farLegTurn: 0.3,
})

const dashing: Change = {
  lean: 0.42,
  tall: 0.84,
  weaponX: -44,
  weaponY: -66,
  weaponTurn: -3.58,
  farHandX: -44,
  farHandY: -66,
  nearHandX: 12,
  nearHandY: -58,
  nearLegX: 6,
  nearLegY: -8,
  nearLegTurn: 0.9,
  farLegX: -18,
  farLegY: -12,
  farLegTurn: 1.2,
}

const hurt: Change = {
  lean: -0.38,
  bodyTurn: -0.1,
  helmTurn: -0.22,
  ...hold(64, -84, -0.75),
  farHandX: -30,
  farHandY: -112,
  nearLegX: 26,
  nearLegY: -8,
  nearLegTurn: -0.8,
  farLegX: -4,
  farLegY: -4,
  farLegTurn: -0.4,
}

/** Flat on its back, this far turned and lifted. */
const LYING = { lean: -1.62, y: -52 }

/**
 * Puts a weapon on the ground beside someone who lies there. `x` and `y` are
 * where it was held, with the feet at 0, 0, and `turn` is which way it points.
 */
const onGround = (x: number, y: number, turn: number) => {
  const [cos, sin] = [Math.cos(LYING.lean), Math.sin(LYING.lean)]
  const up = y - LYING.y
  return {
    x: x * cos + up * sin,
    y: up * cos - x * sin,
    turn: turn - LYING.lean,
  }
}
/** Where its hands are when it has let go, and all that lies there with it. */
export const fallenWith = (
  weapon: readonly [x: number, y: number, turn: number],
  far?: readonly [x: number, y: number, turn: number],
  /** How far the chin is on the chest, so that a hat stays above the ground. */
  nod = 0,
): Change => {
  const near = onGround(...weapon)
  const farHand = { farHandX: -50, farHandY: -104 }
  const other = far && onGround(...far)
  return {
    ...LYING,
    ...farHand,
    ...(other && {
      farSlipX: other.x - farHand.farHandX,
      farSlipY: other.y - farHand.farHandY,
      farWeaponTurn: other.turn,
    }),
    helmTurn: nod - 0.1,
    helmY: 6,
    weaponX: near.x,
    weaponY: near.y,
    weaponTurn: near.turn,
    nearHandX: 44,
    nearHandY: -92,
    nearLegX: 2,
    nearLegTurn: 0.5,
    farLegX: -26,
    farLegTurn: 0.35,
  }
}
/** The same fall with another weapon, whose lower side is this far down. */
export const layDown = (fallen: Change, x: number, thick: number): Change => {
  const { x: weaponX, y: weaponY, turn } = onGround(x, -thick, 0)
  return { ...fallen, weaponX, weaponY, weaponTurn: turn }
}
const FLUNG_STEPS = 14
const LYING_STEPS = 44
const DARK_STEPS = 46

const cheering = (time: number): Change => {
  const hop = Math.abs(Math.sin(time * 0.13))
  return {
    y: -hop * 26,
    tall: 0.96 + hop * 0.08,
    ...hold(44, -122, -1.45 + Math.sin(time * 0.13) * 0.14),
    farHandX: -50,
    farHandY: -118,
    nearLegTurn: -hop * 0.3,
    farLegTurn: hop * 0.3,
  }
}

/** The sword goes up, and he looks up at it. */
const proud = (time: number): Change => ({
  tall: 1.04,
  bodyTurn: -0.05,
  helmTurn: -0.16,
  ...hold(48, -122, -1.5 + Math.sin(time * 0.16) * 0.05),
  farHandX: -52,
  farHandY: -52,
})

/** Rises and falls again, once from 0 to 1. */
export const once = (part: number) =>
  Math.sin(Math.min(1, Math.max(0, part)) * Math.PI)

/** He pushes the bell up to get some air, and it drops back and rings. */
const bored = (time: number): Change => {
  const isUp = time > 12 && time < 84
  const ringing = Math.max(0, 1 - Math.abs(time - 92) / 30)
  return {
    bodyY: 3,
    helmY: isUp ? -30 : 0,
    helmTurn: isUp
      ? -0.2 + Math.sin(time * 0.3) * 0.04
      : Math.sin(time * 0.9) * ringing * 0.12,
    // The sword goes into the other hand, down behind him.
    weaponX: -46,
    weaponY: -58,
    weaponTurn: -3.5,
    farHandX: -46,
    farHandY: -58,
    nearHandX: 52,
    nearHandY: isUp ? -108 : -78,
  }
}

/** With the weapon held up, as something flies out of it. */
const casting: Change = {
  tall: 1.05,
  bodyTurn: -0.06,
  ...hold(50, -112, -1.4),
}

/** All that a hero does. What goes on for a while changes with the time. */
export type Moves = Readonly<{
  idle: (time: number) => Change
  /** The stride goes round once for every two steps of the feet. */
  running: (stride: number) => Change
  /** How many pixels it gets in one stride. */
  stride: number
  rising: Change
  /** It changes with the time, as nobody hangs still in the air. */
  falling: (time: number) => Change
  dashing: Change
  /** Thrown back by a blow, and also by its last. */
  hurt: Change
  /** One after the other. */
  swings: readonly Swing[]
  /** Which one it is, for a hero whose blows each do something else. */
  swingOf?: (run: Run) => Swing | null
  /** It has its back to where the rules have it look. */
  isTurned?: (run: Run) => boolean
  /** How it strikes up. */
  highSwing: Swing
  plungeWindup: Change
  plunging: Change
  slammed: Change
  casting: Change
  /** Flat on its back, with its weapon beside it. */
  fallen: Change
  cheering: (time: number) => Change
  /** For a moment after a room is won. */
  proud: (time: number) => Change
  /** What it does when it has stood still for a while, and for how long. */
  bored: (time: number) => Change
  boredSteps: number
  /** What it does by its knack, if that is anything of its own just now. */
  knack: (run: Run, clock: Clock) => Aim<HeroNumber> | null
  /** For a moment at the top of a jump, where it weighs nothing. */
  top?: Change
  /** As it stops, as it turns round on the run, and as it lands from high up. */
  stopping?: Change
  turning?: Change
  landedHard?: Change
  /** What it does in so many steps of being hurt, and of its last fall, over `hurt`. */
  reeling?: (steps: number) => Change
  /** And how it comes to lie, over `fallen`. */
  settling?: (steps: number) => Change
}>

/** How a hero moves that does not say otherwise: as the bellguard does. */
export const MOVES: Moves = {
  idle,
  running,
  stride: 150,
  rising,
  falling,
  dashing,
  hurt,
  swings: [downSwing, upSwing],
  highSwing,
  plungeWindup,
  plunging,
  slammed,
  casting,
  fallen: fallenWith([50, -33, 0.1]),
  cheering,
  proud,
  bored,
  boredSteps: 130,
  knack: () => null,
}

/** Standing still, as in a picture. */
export const standingAs = ({ idle }: Pick<Moves, "idle">): HeroPose => ({
  ...STAND,
  ...idle(0),
})

export const blend = (from: Change, to: Change, part: number): Change => {
  const names = Object.keys({ ...from, ...to }) as HeroNumber[]
  return Object.fromEntries(
    names.map((name) => {
      const a = from[name] ?? STAND[name]
      return [name, a + ((to[name] ?? STAND[name]) - a) * part]
    }),
  )
}

/**
 * A blow that lands holds everything still in the first step that cuts. The
 * blade is this many steps ahead, so that it is seen on what it hits.
 */
export const CUT_AHEAD = 1.5

export type Clock = Readonly<{
  time: number
  stride: number
  /** Steps since a plunge has landed, and since a jump has. */
  sinceSlam: number
  sinceLand: number
  /** Steps since the last foe of a room has fallen. */
  sinceWon: number
  /** Steps for which it has stood still, with nothing to do. */
  still: number
  /** Steps since it ran, and since it turned round. */
  sinceRun?: number
  sinceTurn?: number
  /** How hard it landed, from 0 to 1. */
  hard?: number
}>
/** As if nothing had happened for a long time. */
export const LONG_AGO: Clock = {
  time: 0,
  stride: 0,
  sinceSlam: 1000,
  sinceLand: 1000,
  sinceWon: 1000,
  still: 0,
}

const SLAM_STEPS = 14
const LAND_STEPS = 6
/** One that lands hard needs so much longer to get up, if it stands still. */
const HARD_STEPS = 12
const STOP_STEPS = 11
const TURN_STEPS = 7
/** For this part of its rest it goes on where the blow took it. */
const SETTLES = 0.45
/** How long it is proud of a room that it has won, if it stands still. */
const PROUD_STEPS = 80
/** What it does out of boredom comes after so long, and then again. */
const BORED_AFTER = 300
const BORED_EVERY = 480
/** At this part of its health or less it is tired. */
const TIRED_AT = 0.3

const isTired = ({ hero, stats }: Run) => hero.health <= stats.health * TIRED_AT

/** It lets its head and shoulders hang, and breathes hard. */
const tired = (still: Change, time: number): Change => {
  const breath = Math.sin(time * 0.17)
  return {
    ...still,
    bodyY: (still.bodyY ?? 0) + 5 + breath * 2.5,
    bodyTurn: 0.07 + breath * 0.02,
    helmY: 4 + breath * 1.5,
    helmTurn: 0.12,
  }
}
const CASTING_STEPS = 9

const isCasting = ({ hero, stats }: Run) => {
  const { fireflies, fireflyRest, bees, doorDamage } = stats
  if (fireflies > 0) return hero.spellRest > fireflyRest - CASTING_STEPS
  // A whistle, or a door, needs no more than a moment.
  return (bees > 0 || doorDamage > 0) && hero.spellRest > 0
}

const isRunning = ({ isGrounded, vx }: Hero) => isGrounded && Math.abs(vx) > 1

/** Which cut of its swing the hero is in, and for how many steps. */
export const cutOf = ({
  hero,
  stats: usual,
}: Run): Readonly<{ cut: number; at: number; steps: number }> | null => {
  const stats = blowStats(hero, usual)
  if (swingPhase(hero, stats) !== "active") return null
  const steps = Math.ceil(stats.active / stats.cuts)
  const passed = hero.moveSteps - stats.windup
  return { cut: Math.floor(passed / steps), at: passed % steps, steps }
}

/** The way into a pose. All that it doesn't say is as in standing still. */
export const aim = (
  key: string,
  steps: number,
  ease: Ease,
  ...changes: Change[]
): Aim<HeroNumber> => ({
  key,
  steps,
  ease,
  pose: Object.assign({}, STAND, ...changes),
})

/** Further and further back, and it trembles, the longer a blow is held back. */
const heldBack = (windup: Change, charge: number, time: number): Change => {
  if (charge === 0) return windup
  const tremble = Math.sin(time * 2.1) * charge
  return {
    ...windup,
    lean: (windup.lean ?? 0) - charge * 0.07,
    tall: (windup.tall ?? 1) - charge * 0.09,
    bodyX: (windup.bodyX ?? 0) + tremble * 1.6,
    weaponTurn: (windup.weaponTurn ?? 0) - charge * 0.35 + tremble * 0.035,
  }
}

const swingAim = (
  run: Run,
  { swings, swingOf, highSwing, idle }: Moves,
  legs: Change,
  isSteady: boolean,
  time: number,
): Aim<HeroNumber> | null => {
  const { hero } = run
  const stats = blowStats(hero, run.stats)
  const phase = swingPhase(hero, stats)
  if (!phase) return null
  const number = hero.swings
  const swingAt = (at: number) =>
    hero.isHigh ? highSwing : swings[(number - 1 + at) % swings.length]
  const { windup, cuts, ease, rest } = swingOf?.(run) ?? swingAt(0)
  const cutting = cutOf(run)
  if (cutting) {
    const { cut, at, steps } = cutting
    // If it has no more cuts of its own, it goes on with those of the next.
    const pose = cuts[cut] ?? swingAt(cut).cuts[0]
    // Whoever stands still can also step into it.
    const changes = isSteady ? [legs, pose] : [pose, legs]
    return {
      ...aim(`cut ${number} ${cut}`, steps, ease, ...changes),
      at: at + CUT_AHEAD,
      isLong: true,
    }
  }
  const rested = hero.moveSteps - stats.windup - stats.active
  if (rest && phase === "recovery" && rested < stats.recovery * SETTLES) {
    const changes = isSteady ? [legs, rest] : [rest, legs]
    return aim(`rest ${number}`, 5, overshoot, ...changes)
  }
  return phase === "windup"
    ? aim(
        `windup ${number}`,
        stats.windup,
        creep,
        heldBack(windup, hero.charge / Math.max(1, stats.chargeSteps), time),
        legs,
      )
    : aim(`recovery ${number}`, stats.recovery, followThrough, idle(0), legs)
}

/** Off at once, and then further and further into it. */
const dart: Ease = (part) => 0.88 * easeOut(Math.min(1, part * 4)) + 0.12 * part

/** What the hero is up to in this step. */
export const aimOf = (
  run: Run,
  clock: Clock,
  moves: Moves = MOVES,
): Aim<HeroNumber> => {
  const { hero, ending, endingSteps } = run
  const { time, stride, sinceSlam, sinceLand, sinceWon, still } = clock
  const { idle, running, rising, falling } = moves
  if (ending === "fallen") {
    if (endingSteps < FLUNG_STEPS)
      return aim("flung", 5, overshoot, moves.hurt, {
        ...moves.reeling?.(endingSteps),
      })
    // One that is swept up afterwards goes on glowing, as it is quite well.
    if (endingSteps < LYING_STEPS || run.gone === 0)
      return aim("lying", 24, thump, moves.fallen, {
        ...moves.settling?.(endingSteps - FLUNG_STEPS),
      })
    return aim("dark", DARK_STEPS, (part) => part, moves.fallen, {
      light: 0.32,
    })
  }
  const isGlad = ending === "won" || ending === "home"
  if (isGlad && hero.isGrounded && hero.move === "free") {
    return aim("cheering", 10, overshoot, moves.cheering(time))
  }
  if (hero.move === "hurt")
    return aim("hurt", 5, overshoot, moves.hurt, {
      ...moves.reeling?.(hero.moveSteps),
    })
  const byKnack = moves.knack(run, clock)
  if (byKnack) return byKnack
  if (hero.move === "dash")
    return aim("dash", run.stats.dashSteps, dart, moves.dashing)
  if (hero.move === "plunge") {
    return isPlunging(hero)
      ? aim("plunge", 3, overshoot, moves.plunging)
      : aim("plunge windup", 5, easeOut, moves.plungeWindup)
  }

  const ways = running(stride)
  const { top } = moves
  const air =
    top && hero.vy < 2
      ? blend(rising, top, smoothFrom(-13, -1, hero.vy))
      : blend(
          top ?? rising,
          falling(time),
          top ? smoothFrom(2, 11, hero.vy) : smoothFrom(-7, 9, hero.vy),
        )
  const legsOf = (change: Change): Change => ({
    nearLegX: change.nearLegX,
    nearLegY: change.nearLegY,
    nearLegTurn: change.nearLegTurn,
    farLegX: change.farLegX,
    farLegY: change.farLegY,
    farLegTurn: change.farLegTurn,
  })
  const isSteady = hero.isGrounded && Math.abs(hero.vx) <= 5
  const legs = !hero.isGrounded
    ? legsOf(air)
    : isSteady
      ? wideLegs
      : legsOf(ways)
  const swing = swingAim(run, moves, legs, isSteady, time)
  if (swing) return swing
  if (hero.conjuring > 0) {
    return aim("conjuring", 4, overshoot, moves.casting, legs)
  }
  if (isCasting(run)) {
    return aim("casting", 4, overshoot, moves.casting, legs)
  }
  if (!hero.isGrounded) return aim("air", 7, easeOut, air)
  if (sinceSlam < (isRunning(hero) ? 4 : SLAM_STEPS)) {
    return aim("slam", 4, overshoot, moves.slammed)
  }
  const { sinceRun = 1000, sinceTurn = 1000, hard = 0 } = clock
  if (isRunning(hero)) {
    const { turning } = moves
    const turns = turning && sinceTurn < TURN_STEPS
    return turns
      ? aim("turn", 3, easeOut, ways, turning)
      : aim("run", 9, swingOver, ways)
  }
  const { landedHard, stopping } = moves
  if (landedHard && sinceLand < LAND_STEPS + HARD_STEPS * hard) {
    const soft = landed(idle(time))
    const low = blend({ ...idle(time), ...soft }, landedHard, hard)
    return aim("land", 3, easeOut, idle(time), low)
  }
  if (sinceLand < LAND_STEPS) {
    return aim("land", 3, easeOut, idle(time), landed(idle(time)))
  }
  if (stopping && sinceRun < STOP_STEPS)
    return aim("stop", 4, easeOut, idle(time), stopping)
  if (sinceWon < PROUD_STEPS) {
    return aim("proud", 9, overshoot, idle(time), moves.proud(sinceWon))
  }
  if (isTired(run)) return aim("tired", 14, easeOut, tired(idle(time), time))
  const bored = still < BORED_AFTER ? -1 : (still - BORED_AFTER) % BORED_EVERY
  return bored >= 0 && bored < moves.boredSteps
    ? aim("bored", 10, easeOut, idle(time), moves.bored(bored))
    : aim("idle", 10, swingOver, idle(time))
}

/** What its eyes show. */
export type Mood = "calm" | "tired" | "fierce" | "hurt"

export const moodOf = (run: Run): Mood => {
  const { hero, ending } = run
  if (hero.move === "hurt" || ending === "fallen") return "hurt"
  if (hero.move !== "free") return "fierce"
  return isTired(run) ? "tired" : "calm"
}

/**
 * Which way a weapon points in the hand of a body that is stretched, before the
 * body leans. The weapon itself is stiff: it turns with it, and isn't stretched.
 */
export const stiffTurnOf = ({
  weaponTurn,
  bodyTurn,
  tall,
}: HeroPose): number => {
  const turn = weaponTurn + bodyTurn
  return Math.atan2(Math.sin(turn) * tall, Math.cos(turn) / tall)
}

/**
 * Where a place on a weapon is, with the feet at 0, 0. It is held at 0, 0 of its
 * own, and points along its x axis.
 */
export const placeOnWeapon = (
  pose: HeroPose,
  hip: number,
  along: number,
  aside = 0,
): Readonly<{ x: number; y: number }> => {
  const { lean, tall, y, bodyX, bodyY, bodyTurn, weaponX, weaponY } = pose
  const upper = weaponY + hip
  const [cos, sin] = [Math.cos(bodyTurn), Math.sin(bodyTurn)]
  const handX = (bodyX + weaponX * cos - upper * sin) / tall
  const handY = (bodyY - hip + weaponX * sin + upper * cos) * tall
  const turn = stiffTurnOf(pose)
  const wide = handX + Math.cos(turn) * along - Math.sin(turn) * aside
  const high = handY + Math.sin(turn) * along + Math.cos(turn) * aside
  return {
    x: wide * Math.cos(lean) - high * Math.sin(lean),
    y: y + wide * Math.sin(lean) + high * Math.cos(lean),
  }
}

/** The same pose, as if the weapon in the far hand was the only one. */
export const farHandOf = <Pose extends HeroPose>(pose: Pose): Pose => ({
  ...pose,
  weaponX: pose.farHandX + pose.farSlipX,
  weaponY: pose.farHandY + pose.farSlipY,
  weaponTurn: pose.farWeaponTurn,
})

/** How far the tip may go into the ground, and how short a weapon may look. */
const TIP_DEPTH = 8
const LEAST_LENGTH = 0.25

/**
 * How long a weapon looks, as a part of its length. It never goes through the
 * ground: it seems to tilt towards whoever is watching.
 */
export const weaponLengthOf = (
  pose: HeroPose,
  length: number,
  hip: number,
): number => {
  const hand = -placeOnWeapon(pose, hip, 0).y
  const tip = -placeOnWeapon(pose, hip, length).y
  if (tip >= -TIP_DEPTH) return 1
  return Math.max(LEAST_LENGTH, (hand + TIP_DEPTH) / (hand - tip))
}
