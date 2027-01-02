import type { Foe } from "@/src/sim/foes/foe"
import { beatOf, partOf } from "@/src/sim/foes/tollcrabBeats"
import {
  leanOf,
  MIDDLE,
  placesOf,
  STUCK_STEPS,
  whirledOf,
} from "@/src/sim/foes/tollcrabClaws"
import { STAGGERS } from "@/src/sim/foes/tollcrabMind"
import { CELL } from "@/src/sim/grid"
import { clamp01, mix, smooth } from "../between"
import { createPoser } from "../pose"
import { createSpring } from "../spring"
import { isEnding, selfOf } from "./lastBreath"
import type { Flung } from "./flinch"
import { aimOf, CALM, LAST_BELL, type Stance } from "./tollcrabActs"

/*
 * Puts the Tollcrab's body where it acts (`tollcrabActs.ts`), and all that hangs on that
 * where it has to be then: its feet stay where they stand, and its claws where they hit.
 */

export const SCALE = 0.68
/** Where its body is, from the middle of its feet. */
const BODY_AT = -74
/** Where its bell is on that. */
export const BELL_AT = -34
/** Its claws fill the boxes that the rules have for them. */
const CLAW_SIZE = 1.3
/** The two bones of an arm are as long as each other, and those of a leg aren't. */
export const BONE = 118
export const THIGH = 72
export const SHIN = 104
/** Its arms end so far from the middle of a claw. */
const IN_PALM = 26
/** Where an arm begins on its body, on each side. */
const SHOULDER = { x: 124, y: 6 }
/** The rope of light that it hauls itself up by. */
export const HAUL_LENGTH = 300
/** Its rope is tied so far up on its bell. */
export const TIED = 212
/** The rope of its house comes from ahead of it, and not straight down. */
const TUG_LEAN = 0.2
/** How large the window of its guest is on its bell. */
export const WINDOW_SIZE = 1.35
/** A smear is so long as it is painted. */
export const SMEAR = 100

type Point = Readonly<{ x: number; y: number }>
type Place = Partial<
  Readonly<{ x: number; y: number; turn: number; wide: number; tall: number }>
>

/** Not there, as something has become of it. */
const GONE = { wide: -1, tall: -1 }
const sized = (size: number) => ({ wide: size - 1, tall: size - 1 })

const RUNS: readonly string[] = ["scuttle", "nip", "nipAgain", "fetch"]
const LEGS = [0, 1, 2] as const
type Way = 1 | -1

/** What it is in the middle of, from one step to the next. */
type Body = {
  poser: ReturnType<typeof createPoser<keyof Stance>>
  /** Its bell is heavy, and comes after. */
  bell: ReturnType<typeof createSpring>
  /** Its soft back is soft. */
  curl: ReturnType<typeof createSpring>
  facing: number
  sinceTurn: number
  ahead: number
  wasDown: number
  /** Where its claws and its bell were a step ago. */
  was: Partial<Record<"front" | "back" | "bell", Point>>
  /** So many steps ago it touched the floor again. */
  sinceLanding: number
}
const bodies = new WeakMap<Foe, Body>()
const bodyOf = (of: Foe): Body => {
  const foe = selfOf(of)
  const known = bodies.get(foe)
  if (known) return known
  const body: Body = {
    poser: createPoser<keyof Stance>(CALM),
    bell: createSpring(0, { stiffness: 0.075, damping: 0.9 }),
    curl: createSpring(0, { stiffness: 0.16, damping: 0.86 }),
    facing: foe.facing,
    sinceTurn: 1000,
    ahead: 0,
    wasDown: 0,
    was: {},
    sinceLanding: 1000,
  }
  bodies.set(foe, body)
  return body
}

/** Where something on a body is, if that is moved like this. */
const onto = (
  { x, y }: Point,
  how: Readonly<Record<"x" | "y" | "turn" | "wide" | "tall", number>>,
): Point => {
  const [sin, cos] = [Math.sin(how.turn), Math.cos(how.turn)]
  const [wide, tall] = [x * (1 + how.wide), y * (1 + how.tall)]
  return {
    x: how.x + wide * cos - tall * sin,
    y: how.y + wide * sin + tall * cos,
  }
}

/**
 * Two bones from one place to another, with the joint between them up, or out to its side
 * where they go straight up. On its way over there the joint comes towards whoever looks,
 * and so the bones look shorter for a moment. They stretch a little if they have to.
 */
const reach = (from: Point, to: Point, way: Way, one: number, two: number) => {
  const far = (to.x - from.x) * way
  const down = to.y - from.y
  const straight = Math.hypot(far, down) || 1
  const length = Math.max(Math.abs(one - two) + 6, straight)
  const stretch = Math.max(1, length / (one + two))
  const [a, b] = [one * stretch, two * stretch]
  const along = (a * a + length * length - b * b) / (2 * length)
  const aside = Math.sqrt(Math.max(0, a * a - along * along))
  const [cos, sin] = [far / straight, down / straight]
  const side = Math.max(-1, Math.min(1, (cos - 0.02) * 4))
  const out = down < 0 ? side : 1
  const joint = {
    x: from.x + (cos * along + sin * aside * out) * way,
    y: from.y + sin * along - cos * aside * out,
  }
  const bone = (start: Point, end: Point, long: number) => {
    const [x, y] = [(end.x - start.x) * way, end.y - start.y]
    return { turn: Math.atan2(y, x), wide: Math.hypot(x, y) / long - 1 }
  }
  const upper = bone(from, joint, one)
  const lower = bone(joint, to, two)
  return {
    upper: { ...from, ...upper, turn: upper.turn * way },
    lower: { ...joint, ...lower, turn: lower.turn * way },
    second: lower.turn,
  }
}

/** The same turn from -270 to 90 degrees, as an arm goes up past its shoulder. */
const hanging = (turn: number) => (turn > 2 ? turn - Math.PI * 2 : turn)

/** Steps as a crab does: a foot stays where it is on the floor, and then is set ahead. */
const STRIDE = 34
const LONG_STRIDE = 44
const STANDS_FOR = 0.62
const strideOf = (walked: number, phase: number, isRunning: boolean) => {
  const stride = isRunning ? LONG_STRIDE : STRIDE
  const cycle = (2 * stride) / STANDS_FOR
  const at = walked / SCALE / cycle + phase
  const part = at - Math.floor(at)
  if (part < STANDS_FOR) {
    return { x: stride - (part / STANDS_FOR) * 2 * stride, up: 0 }
  }
  const swung = (part - STANDS_FOR) / (1 - STANDS_FOR)
  const lift = Math.sin(swung * Math.PI)
  return {
    x: -stride + smooth(swung) * 2 * stride,
    up: lift * (isRunning ? 34 : 26),
  }
}

type Moment = Readonly<{
  foe: Foe
  time: number
  walked: number
  ahead: number
  down: number
  flung: Flung
}>

/** A streak from where something is to where it has just been. */
const smearOf = (
  now: Point,
  was: Point | undefined,
  isSeen: boolean,
): Place => {
  if (!isSeen || !was) return { x: now.x, y: now.y, ...GONE }
  const [x, y] = [was.x - now.x, was.y - now.y]
  const length = Math.hypot(x, y)
  if (length < 26) return { x: now.x, y: now.y, ...GONE }
  return {
    x: now.x,
    y: now.y,
    turn: Math.atan2(y, x),
    wide: (length * 1.7) / SMEAR - 1,
    tall: 0,
  }
}

/** One habit begins so long into its walk, lasts so long, and the next comes after that. */
const HABIT_AFTER = 6
const HABIT_STEPS = 32
const HABIT_EACH = 42

/** The last bell falls for so many steps, from so far up. */
const BELL_FALLS = 9
const FROM_ABOVE = 1700
/** How high over it that is, or null while there is none. */
const lastBellAt = (steps: number): number | null => {
  const left = (LAST_BELL - steps) / BELL_FALLS
  return left > 1 ? null : FROM_ABOVE * (1 - (1 - Math.max(0, left)) ** 2)
}

/** Where its claws are in the end, from the step on that stands first: in pixels. */
const LAST_CLAWS = [
  [0, 168, 236, 170, 226],
  [9, 206, 120, 196, 150],
  [16, 96, 262, 104, 250],
  [24, 58, 250, 64, 246],
  [LAST_BELL, 232, 40, 232, 34],
  [LAST_BELL + 5, 214, 62, 214, 52],
  [LAST_BELL + 12, 218, 26, 218, 26],
] as const
const CLAWS_MOVE = 6
/** They fly up, are held out against what comes, and are flung to the floor by it. */
const lastClawsOf = (foe: Foe) => {
  const i = LAST_CLAWS.findLastIndex(([at]) => foe.moodSteps >= at)
  const [at, ...to] = LAST_CLAWS[Math.max(0, i)]
  const calm = placesOf({ ...foe, attack: "ends", moodSteps: 1000 })
  const first = [calm[0].ahead, calm[0].up, -calm[1].ahead, calm[1].up]
  const from = i > 0 ? LAST_CLAWS[i - 1].slice(1) : first
  const steps = at === LAST_BELL ? 2 : CLAWS_MOVE
  const part = smooth(clamp01((foe.moodSteps - at + 1) / steps))
  const [a, b, c, d] = to.map((one, k) => mix(from[k], one, part))
  return [
    { ahead: a, up: b },
    { ahead: -c, up: d },
  ]
}

/** It ducks on its legs, its stalks whip after it, and its bell lifts off its back. */
const takesIt = (pose: Stance, flung: Flung) => {
  const [now, soon, late] = [flung(), flung(2), flung(4)]
  pose.x += now * 20
  pose.y += Math.abs(now) * 16
  pose.turn += now * 0.12
  pose.bellY -= Math.abs(soon) * 22
  pose.curlTurn += late * 0.2
  pose.far += soon * 0.9
  pose.near += late * 1.1
  pose.farLong -= Math.abs(now) * 0.4
  pose.nearLong -= Math.abs(now) * 0.4
}

export const moveCrab = (moment: Moment) => {
  const { foe, time, walked, ahead, down, flung } = moment
  const { mood, attack, moodSteps, cracks, mind, facing } = foe
  const body = bodyOf(foe)
  const aim = aimOf(foe)
  const pose: Stance = {
    ...body.poser({
      key: aim.name,
      pose: { ...CALM, ...aim.pose },
      steps: aim.steps,
      ease: aim.ease ?? smooth,
    }),
  }
  takesIt(pose, flung)
  const beat = mood === "windup" ? beatOf(foe) : null
  const isCalm = mood === "idle"
  const isRunning = mood === "strike" && RUNS.includes(attack)
  const ends = isEnding(foe)
  const above = ends ? lastBellAt(moodSteps) : 0
  const isBare = ends ? above === null : cracks > 1 || !!mind?.isOut
  const isPanting = mood === "rest" && attack === "tired" && moodSteps > 14
  const isDazed = ends && moodSteps > LAST_BELL
  const isReeling = mood === "rest" && STAGGERS.includes(attack)
  if (ends && moodSteps === LAST_BELL) body.bell.kick(0.05)
  const isStuck = isReeling && mind?.by === "wall" && moodSteps < STUCK_STEPS

  // It turns round with all of it, and its bell only comes after.
  body.sinceTurn += 1
  if (body.facing !== facing) {
    body.facing = facing
    body.sinceTurn = 0
    body.bell.set(-body.bell.now())
    body.bell.kick(-0.07)
    body.curl.kick(-0.05)
    body.was = {}
  }
  const turned = Math.max(0, 1 - body.sinceTurn / 12)

  // Its bell stays behind as it sets off, and goes on as it stops.
  const gained = Math.max(-9, Math.min(9, ahead - body.ahead))
  body.ahead = ahead
  body.bell.kick(-gained * 0.006)
  body.curl.kick(-gained * 0.009)
  body.sinceLanding += 1
  if (down === 0 && body.wasDown > 6) body.sinceLanding = 0
  body.wasDown = down
  const landed = Math.exp(-body.sinceLanding / 7)
  const bounce = landed * Math.cos(body.sinceLanding * 0.55)

  // Each blow has the bell swing, and more so the more of them there were.
  const { ring = 0, since = 1000, way: from = 1 } = mind ?? {}
  const swung =
    Math.sin(since * 0.4) * (0.1 + ring * 0.28) * Math.exp(-since / 15)
  const rocks = isReeling && !isStuck ? Math.exp(-moodSteps / 40) : 0
  const rocking = Math.sin(moodSteps * 0.28) * 0.34 * rocks

  const breath = Math.sin(time * 0.06)
  const pant = isPanting ? Math.sin(moodSteps * 0.21) : 0
  /** It strains as it holds its breath, more and more. */
  const strain =
    beat === "holds"
      ? partOf(foe, "holds") * Math.sin(time * 1.5)
      : beat === "last"
        ? 0.3 * Math.sin(time * 2.1)
        : 0
  const stride = walked / SCALE / ((2 * STRIDE) / STANDS_FOR)
  const isWalking = isCalm && foe.isGrounded && Math.abs(ahead) > 0.3
  /** It sinks onto each foot, and its bell tolls along. */
  const sinks = isWalking ? Math.abs(Math.sin(stride * Math.PI * 2)) : 0
  const sways = isWalking ? Math.sin(stride * Math.PI * 2) : 0
  // Each time that it walks it has one of its habits, whole, and then the next one.
  const habit = (foe.turns + Math.floor(moodSteps / HABIT_EACH)) % 3
  const into = ((moodSteps % HABIT_EACH) - HABIT_AFTER) / HABIT_STEPS
  const has = (which: number) =>
    isCalm && foe.isGrounded && habit === which && into > 0 && into < 1
  /** It hitches its bell up, as others do their trousers. */
  const hitches = has(0) ? Math.sin(into * Math.PI) ** 2 : 0
  const shimmies = has(0) ? Math.sin(into * Math.PI * 4) * hitches : 0
  /** It looks over its own bell with one eye, and keeps the other on the hero. */
  const spies = has(1) ? Math.sin(into * Math.PI) ** 0.6 : 0
  /** Click, click, with one claw and then the other. */
  const click = (from: number) =>
    has(2) && into > from && into < from + 0.5
      ? Math.abs(Math.sin((into - from) * 4 * Math.PI))
      : 0
  const gallop = isRunning
    ? walked / SCALE / ((2 * LONG_STRIDE) / STANDS_FOR)
    : 0
  const gallops = isRunning ? Math.sin(gallop * Math.PI * 2) : 0

  /** Three heaves, as it hauls at a rope, and three wiggles before it leaps. */
  const gathers = beat === "gathers" || beat === "holds"
  const along = clamp01(
    (partOf(foe, "gathers") * 0.62 + partOf(foe, "holds") * 0.38) * 1.02,
  )
  const isHauling =
    gathers && (attack === "pull" || attack === "hang" || attack === "swing")
  const heaves = isHauling ? Math.abs(Math.sin(along * 3 * Math.PI)) : 0
  const wiggles =
    beat === "holds" && attack.startsWith("pounce")
      ? Math.sin(partOf(foe, "holds") * Math.PI * 6)
      : 0
  /** Its splinters rattle in its bell, faster and faster. */
  const rattles =
    attack === "peal" && (beat === "holds" || beat === "last")
      ? Math.sin(moodSteps * moodSteps * 0.045)
      : 0
  const tugs = isStuck && moodSteps > 14 ? Math.sin(moodSteps * 0.38) : 0
  const reels = isReeling && !isStuck ? Math.sin(time * 0.11) : 0
  /** Round and round goes the clapper, and the crab with it. */
  const whirled = whirledOf(foe)

  /** How far it and its rope are from hanging straight down. */
  const lean = leanOf(foe)
  const aslant = lean ? -Math.asin(lean.sin) * facing : 0
  const isUp =
    !!lean || attack === "hang" || (attack === "drop" && mood === "windup")
  const isHung = isUp && mood !== "idle" && !foe.isGrounded
  const dangle = isHung ? Math.sin(time * 0.16) : 0
  const hangs = isHung && attack !== "swing" ? 1 : 0

  const torso = {
    x: pose.x + gallops * 5 + tugs * 12 + reels * 9 + wiggles * 15,
    y:
      BODY_AT +
      pose.y +
      breath * 1.6 +
      sinks * 15 -
      pant * 5 -
      heaves * 13 +
      bounce * 26 -
      hitches * 8 +
      gallops * 7 +
      Math.abs(wiggles) * -3 +
      turned * 12,
    turn:
      pose.turn +
      sways * 0.07 +
      gallops * 0.05 +
      reels * 0.07 +
      wiggles * 0.06 +
      tugs * 0.05 +
      strain * 0.008,
    wide: pose.wide + landed * 0.05 + pant * 0.02,
    tall: pose.tall - bounce * 0.09 + pant * 0.045 + breath * 0.008,
  }
  const house = {
    x: pose.bellX + rattles * 3,
    y:
      pose.bellY -
      (above ?? 0) -
      hitches * 26 -
      sinks * 3 +
      strain * 3 -
      pant * 4 +
      bounce * -14 +
      heaves * 5,
    turn:
      pose.bellTurn +
      body.bell.step(0) +
      rocking -
      swung * from * facing +
      strain * 0.014 +
      sways * -0.13 +
      rattles * 0.035 +
      shimmies * 0.16 +
      dangle * 0.03 +
      pant * 0.02,
    wide: pose.bellWide + Math.abs(rattles) * 0.015,
    tall: pose.bellTall,
  }

  const claws = ends ? lastClawsOf(foe) : placesOf(foe)
  const limb = (which: 0 | 1) => {
    const { ahead: off, up } = claws[which]
    const way = which ? -1 : 1
    // It rows along with them, one after the other, as it walks.
    const rows = sways * way * 13
    const at = {
      x: off / SCALE + rows * 0.7,
      y: -up / SCALE + rows - click(which / 2) * 16,
    }
    const shoulder = onto({ x: SHOULDER.x * way, y: SHOULDER.y }, torso)
    const far = Math.hypot(at.x - shoulder.x, at.y - shoulder.y) || 1
    const short = Math.max(0, far - IN_PALM) / far
    const wrist = {
      x: shoulder.x + (at.x - shoulder.x) * short,
      y: shoulder.y + (at.y - shoulder.y) * short,
    }
    const { upper, lower, second } = reach(shoulder, wrist, way, BONE, BONE)
    const raised = which ? pose.backUp : pose.frontUp
    /** Halfway on the way that its arm goes, and then as it holds it. */
    const turn = Math.max(-1.25, Math.min(1, hanging(second) * 0.5 - raised))
    return {
      at,
      arm: upper,
      hand: lower,
      claw: { ...at, turn: turn * way, ...sized(CLAW_SIZE) },
    }
  }
  const front = limb(0)
  const back = limb(1)

  const bellAt = onto({ x: house.x, y: BELL_AT + house.y }, torso)
  // It throws as it goes to rest.
  const isThrowing = mood === "rest" && attack.startsWith("clapper")
  const isFast = (mood === "strike" || isThrowing) && moodSteps <= 5
  const smears = {
    frontSmear: smearOf(front.at, body.was.front, isFast),
    backSmear: smearOf(back.at, body.was.back, isFast),
    bellSmear: smearOf(
      { x: bellAt.x, y: bellAt.y - 60 },
      body.was.bell,
      isFast && !isBare,
    ),
  }
  body.was = {
    front: front.at,
    back: back.at,
    bell: { x: bellAt.x, y: bellAt.y - 60 },
  }

  /** Its feet, each where it stands, or under it if nothing is there to stand on. */
  const isAloft = !foe.isGrounded && foe.y < foe.homeY - 2
  const aloft = isAloft ? 1 : 0
  const legs = Object.fromEntries(
    LEGS.flatMap((i) =>
      ([1, -1] as const).flatMap((way) => {
        const hip = onto({ x: way * (46 + i * 26), y: 16 }, torso)
        const phase = i * 0.37 + (way > 0 ? 0 : 0.5)
        const isStepping = isWalking || isRunning || body.sinceTurn < 12
        const step = isStepping
          ? strideOf(
              walked + (12 - Math.min(12, body.sinceTurn)) * 7,
              phase,
              isRunning,
            )
          : { x: 0, up: 0 }
        const stand = {
          x:
            way * (92 + i * 46) * pose.stance * (isRunning ? 0.86 : 1) + step.x,
          y: -step.up,
        }
        const paws = way > 0 ? pose.rears : 0
        const pawed = {
          x: hip.x + 62 + i * 14 + Math.cos(time * 0.42 + i * 2) * 14,
          y: hip.y + 34 - i * 22 + Math.sin(time * 0.42 + i * 2) * 20,
        }
        const loose = {
          x: hip.x + way * (26 + i * 16) + Math.sin(time * 0.14 + i) * 9,
          y: hip.y + 84 - i * 8 + Math.cos(time * 0.17 + i * 2 + way) * 12,
        }
        const drawn = { x: hip.x + way * (18 + i * 5), y: hip.y + 22 - i * 3 }
        const between = (a: Point, b: Point, part: number) => ({
          x: mix(a.x, b.x, part),
          y: mix(a.y, b.y, part),
        })
        const foot = between(
          between(between(stand, pawed, paws), loose, aloft),
          drawn,
          clamp01(pose.tuck),
        )
        const { upper, lower } = reach(hip, foot, way, THIGH, SHIN)
        const name = way > 0 ? "front" : "back"
        return [
          [`${name}Thigh${i}`, upper],
          [`${name}Shin${i}`, lower],
        ] as const
      }),
    ),
  )

  const snaps = isRunning ? Math.abs(Math.sin(moodSteps * 0.4)) * -0.4 : 0
  /** Its eyes don't look at the same thing for long, unless it means it. */
  const peers = isCalm ? 1 : 0.25
  const roams = Math.sin(time * 0.045) * 0.14 * peers
  const roved = Math.sin(time * 0.051 + 1) * 0.14 * peers
  const spins = isReeling || isDazed ? 0.26 : 0

  /** Its rope leans further than it does, and is thrown up as it winds up. */
  const { hook } = mind ?? {}
  const taut =
    lean && hook !== undefined
      ? Math.atan((foe.x - hook) / (foe.y - MIDDLE - CELL)) * -facing
      : 0
  const thrown =
    mood === "windup" && attack !== "drop" ? clamp01(moodSteps / 26) : 1
  const long = MIDDLE + (foe.y - MIDDLE - CELL) / Math.cos(taut)
  // Its bell may sink on it, or be pressed flat, and it still gets up there.
  const squeezed = (1 + torso.tall) * (1 + house.tall)
  const tied = -bellAt.y + TIED * squeezed
  const toCeiling = Math.max(0, long / SCALE - tied) / HAUL_LENGTH / squeezed
  /** What it pulls its house with comes down to its claws from the ceiling. */
  const isPulling =
    attack === "pull" && (mood === "windup" || mood === "strike")
  // It whips back up there as soon as it is let go.
  const tugged = !isPulling
    ? 0
    : mood === "windup"
      ? clamp01(moodSteps / 9) ** 2
      : clamp01(1 - moodSteps / 7)
  const tugLong = (foe.y - CELL - claws[0].up) / SCALE / Math.cos(TUG_LEAN)
  const hasRope = isUp && mood !== "idle"
  /** A crack is not to be seen before it is there. */
  const isCracked = ends ? moodSteps > LAST_BELL + 24 : cracks > 0
  const pulse = 1 + Math.sin(time * 0.5) * 0.06
  const ember = (glow: number) =>
    glow > 0.02 ? sized(Math.min(1.08, glow) * pulse) : GONE
  const chain = whirled && {
    x: whirled.ahead / SCALE,
    y: -whirled.up / SCALE,
  }
  const chained = chain
    ? Math.atan2(chain.y - front.at.y, chain.x - front.at.x)
    : 0

  /** Round, until it is drawn all the way in. */
  const eye = (longer: number): Place => {
    const size = clamp01((1 + longer) * 2.4)
    return { wide: size - 1, tall: size / Math.max(0.1, 1 + longer) - 1 }
  }

  const places: Record<string, Place> = {
    // It leans about its middle, as that is where it can be hit.
    all: {
      turn: aslant,
      x: (-Math.sin(aslant) * MIDDLE) / SCALE,
      y: ((Math.cos(aslant) - 1) * MIDDLE) / SCALE,
    },
    body: torso,
    bell: isBare ? GONE : house,
    bellSmear: smears.bellSmear,
    haul: {
      turn: taut - aslant - torso.turn - house.turn,
      wide: hasRope ? 0 : -1,
      tall: hasRope ? toCeiling * thrown - 1 : -1,
    },
    tug: {
      x: front.at.x + Math.sin(TUG_LEAN) * tugLong * (1 - tugged),
      y: front.at.y - Math.cos(TUG_LEAN) * tugLong * (1 - tugged),
      turn: TUG_LEAN - torso.turn * 0.2 * tugged,
      wide: tugged ? 0 : -1,
      tall: (tugLong / HAUL_LENGTH) * tugged - 1,
    },
    shell: {
      y: -14 * pose.hides,
      wide: -0.12 * pose.hides,
      tall: -0.72 * pose.hides,
    },
    mouth: pose.hides > 0.5 ? GONE : {},
    window: mind?.idea === "guest" ? sized(WINDOW_SIZE) : GONE,
    clapper:
      chain ||
      (attack.startsWith("clapper") && mood !== "idle" && mood !== "windup")
        ? GONE
        : { y: beat === "last" && attack === "toll" ? 8 : 0 },
    ember: ember(isBare ? 0 : pose.glow),
    curl: {
      turn:
        pose.curlTurn +
        body.curl.step(0) * 1.4 +
        wiggles * 0.12 +
        shimmies * 0.3,
      wide: pose.curlWide - pant * 0.03 + landed * 0.08,
      tall: pose.curlTall + breath * 0.02 + pant * 0.07 - bounce * 0.14,
    },
    leftCrack: isCracked ? {} : GONE,
    rightCrack: isCracked ? {} : GONE,
    farStalk: {
      turn: pose.far + roams - spies * 0.5 + Math.sin(time * 0.17) * spins,
      tall:
        pose.farLong + (isCalm ? Math.max(0, roams) * 1.2 : 0) + spies * 0.9,
    },
    nearStalk: {
      turn: pose.near + roved + Math.cos(time * 0.17) * spins,
      tall: pose.nearLong + (isCalm ? Math.max(0, -roams) * 1.2 : 0),
    },
    // They stay round, however long their stalks are.
    farEye: eye(pose.farLong + spies * 0.9),
    nearEye: eye(pose.nearLong),
    frontArm: front.arm,
    frontHand: front.hand,
    frontClaw: front.claw,
    backArm: back.arm,
    backHand: back.hand,
    backClaw: back.claw,
    frontPincer: { turn: -(pose.frontOpen + click(0) * 0.9 + snaps) * 0.62 },
    backPincer: { turn: (pose.backOpen + click(0.5) * 0.9) * 0.62 },
    frontSmear: smears.frontSmear,
    backSmear: smears.backSmear,
    mace: chain ? { ...chain, turn: chained } : { ...front.at, ...GONE },
    chain: chain
      ? {
          ...front.at,
          turn: chained,
          wide:
            Math.hypot(chain.x - front.at.x, chain.y - front.at.y) / SMEAR - 1,
        }
      : { ...front.at, ...GONE },
    ...legs,
  }
  // It hangs from its claws, and turns a little about them.
  if (hangs) places.all = { ...places.all, turn: dangle * 0.025 }
  return places
}
