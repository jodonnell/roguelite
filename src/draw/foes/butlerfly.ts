import { clamp } from "@/src/sim/between"
import { windupOf } from "@/src/sim/foes/butlerfly"
import { isRally, RINGS_BEFORE } from "@/src/sim/foes/butlerflyAttacks"
import { type DishName, leanOf, trayOf } from "@/src/sim/foes/butlerflyTray"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { mix } from "../between"
import { type Act, createActor, GONE, lay, sized, type Stance } from "./butlerflyRig" // prettier-ignore
import { IDLES, RESTS, STRIKES, WINDUPS } from "./butlerflyActs"
import * as glass from "./butlerflyGlass"
import type { FoeGlass } from "./figure"
import { LORDLY } from "./flinch"

const DOWN = Math.PI / 2
type Stirs = NonNullable<FoeGlass["stirs"]>
type Moment = Parameters<Stirs>[0]

/** What is remembered of each from step to step. */
type Memory = {
  act: ReturnType<typeof createActor>
  facing: number
  sinceTurn: number
  /** From on his feet to in the air. */
  floats: number
  /** How much he walks now, and how far he has come with it. */
  walks: number
  walked: number
  /** From an arm up under his tower to one with nothing to carry. */
  empties: number
  /** How far the tower leans as he struts. */
  struts: number
  /** How hard each dish jumps: when it is new, or he was hit. */
  rattles: number
  dishes: readonly DishName[]
  health: number
}
const memories = new WeakMap<Foe, Memory>()
const memoryOf = (foe: Foe): Memory => {
  const found = memories.get(foe)
  if (found) return found
  const made: Memory = {
    act: createActor(),
    facing: foe.facing,
    sinceTurn: 99,
    floats: 0,
    walks: 0,
    walked: 0,
    empties: 0,
    struts: 0,
    rattles: 0,
    dishes: [],
    health: foe.health,
  }
  memories.set(foe, made)
  return made
}

const actOf = (foe: Foe): readonly [string, Act] => {
  const { mood, attack, cracks } = foe
  if (mood === "windup") return [attack, WINDUPS[attack] ?? IDLES[""]]
  if (mood === "strike") {
    const { rally } = trayOf(foe)
    const name = rally > 0 ? "returns" : attack
    return [`${name}!${rally}`, STRIKES[name] ?? IDLES[""]]
  }
  if (mood === "rest") return [`${attack}.`, RESTS[attack] ?? RESTS[""]]
  const name = attack === "crack" ? (cracks < 2 ? "opens" : "lights") : attack
  return [`${name}?`, IDLES[name] ?? IDLES[""]]
}

/** From 0 up to 1 and down again, between two times of something that comes round. */
const during = (at: number, from: number, to: number) =>
  at <= from || at >= to
    ? 0
    : Math.min(1, 4 * Math.sin((Math.PI * (at - from)) / (to - from)) ** 2)

/** So wide are his steps: small ones, and many. Over them nothing of him ever moves. */
const STRIDE = 64
/** Where a foot is in its step, and how high: on the floor it stays where it is. */
const footAt = (phase: number, stride: number) => {
  const part = phase - Math.floor(phase)
  if (part < 0.5) return { x: stride * (0.5 - part * 2), y: 0, toe: 0 }
  const up = (part - 0.5) * 2
  return {
    x: stride * (up * up * (3 - 2 * up) - 0.5),
    y: Math.sin(up * Math.PI) * 30,
    toe: 0.55 * Math.cos(up * Math.PI),
  }
}

/** For so many steps he turns round, and his wings come after him. */
const TURNS = 9
/** A figure is made narrow in the first steps after a turn. He does that himself. */
const NARROWED = [0.5, 0.85]
const widthIn = (sinceTurn: number) => {
  if (sinceTurn >= TURNS) return 0
  const way = -Math.cos((Math.PI * (sinceTurn + 1)) / (TURNS + 1))
  const wide = Math.sign(way) * Math.max(0.5, Math.abs(way))
  return wide / (NARROWED[sinceTurn] ?? 1) - 1
}

/** What goes on by itself, whatever he does. */
const live = (s: Stance, moment: Moment, memory: Memory) => {
  const { foe, time, ahead } = moment
  const { attack, mood, moodSteps } = foe
  const isIdle = mood === "idle" && attack === ""
  const { floats, walks, walked } = memory
  const isSliding = attack === "cloche" && mood === "strike"

  // On his feet
  const stride = isSliding ? 130 : STRIDE
  const pace = walked / (stride * 2)
  const near = footAt(pace, stride)
  const far = footAt(pace + 0.5, stride)
  const goes = isSliding ? 0.8 : walks
  s.nearX = mix(s.nearX, near.x + (isSliding ? -40 : 0), goes)
  s.nearY = mix(s.nearY, near.y, goes)
  s.nearToe = mix(s.nearToe, near.toe, goes)
  s.farX = mix(s.farX, far.x + (isSliding ? -34 : 4), goes)
  s.farY = mix(s.farY, far.y, goes)
  s.farToe = mix(s.farToe, far.toe, goes)
  // He struts: up on each foot as he goes over it, his chest out and his nose up, and his
  // tails and his tower come after him.
  const strut = walks * (isSliding ? 0 : 1)
  const ups = Math.cos(pace * 4 * Math.PI)
  s.hipY += strut * (4 + ups * 5)
  s.lean += strut * (Math.sin(pace * 2 * Math.PI) * 0.05 - 0.04)
  s.head += strut * (Math.sin(pace * 4 * Math.PI - 0.9) * 0.07 - 0.08)
  s.lift += strut * Math.sin(pace * 4 * Math.PI - 1.4) * 0.12
  s.near += strut * Math.sin(pace * 2 * Math.PI - 0.5) * 0.12
  s.feeler += strut * Math.sin(pace * 4 * Math.PI - 1.8) * 0.16
  memory.struts = strut * Math.sin(pace * 2 * Math.PI - 0.7)

  // In the air his feet hang, one behind the other, and come after him.
  const beat = time * 0.3
  const drags = clamp(ahead * 2.4, -26, 26)
  const hangs = 1 - floats
  s.nearX = s.nearX * hangs + (s.hipX - 20 - drags + Math.sin(time * 0.07) * 3) * floats // prettier-ignore
  s.farX = s.farX * hangs + (s.hipX + 4 - drags * 0.8) * floats
  s.nearY = s.nearY * hangs + (16 - s.hipY * 0.8) * floats
  s.farY = s.farY * hangs + (4 - s.hipY * 0.8) * floats
  s.nearToe = s.nearToe * hangs + 0.85 * floats
  s.farToe = s.farToe * hangs + 0.6 * floats
  if (floats > 0 && s.cloak < 0.5) {
    s.hipY += Math.cos(beat) * 5 * floats
    // He holds his wings still, too, before he lets go.
    const isHeld = mood === "windup"
    if (!isHeld) s.open = Math.max(s.open, 0.72 * floats)
    s.lift += Math.sin(beat) * (isHeld ? 0.12 : 0.34) * floats
  }

  // He breathes with his wings.
  const breath = Math.sin(time * 0.06)
  s.open += breath * 0.02
  s.chest += breath * 0.015
  s.feeler += Math.sin(time * 0.045) * 0.12
  s.whisker += Math.sin(time * 0.05 + 1) * 0.06

  if (isIdle) {
    // He sets his bow right, strokes half of his moustache, or looks down his nose.
    const at = time % 420
    const isCalm = clamp(moodSteps / 20 - 0.6, 0, 1)
    const bows = during(at, 20, 84) * isCalm
    const strokes = during(at, 160, 230) * isCalm
    const sniffs = during(at, 290, 350) * isCalm
    const busy = Math.max(bows, strokes)
    s.near = mix(s.near, bows > strokes ? 1.2 : 2.1, busy)
    s.nearFar = mix(s.nearFar, bows > strokes ? 0.36 : 0.52, busy)
    s.nearFar += busy * Math.sin(time * 0.5) * 0.035
    s.head += -sniffs * 0.26 - strokes * 0.1 + bows * 0.08
    s.whisker += strokes * (0.7 + 0.3 * Math.sin(time * 0.5))
    s.brow += sniffs * 0.8 + strokes * 0.5
    s.lookX += 0.5
  }
  if (attack === "wake" && moodSteps < 36) {
    const nods = Math.sin(moodSteps * 0.12)
    s.head += nods * 0.07
    s.hipY += nods * 2
    // It wants out.
    const stirs = clamp((moodSteps - 14) / 20, 0, 1)
    s.hipX += Math.sin(moodSteps * 1.3) * stirs * 7
    s.lean += Math.sin(moodSteps * 1.3 - 0.7) * stirs * 0.06
  }
  if (attack === "breath" && moodSteps < 134) {
    const pants = Math.sin(moodSteps * 0.21)
    s.hipY += pants * 5
    s.lean += pants * 0.07
    s.head += Math.sin(moodSteps * 0.21 - 0.8) * 0.12
    s.chest += pants * 0.09
    s.mouth *= 0.82 + pants * 0.18
    s.open += 0.05 + pants * 0.05
    s.far += Math.sin(moodSteps * 0.09) * 0.14
  }
  if (attack === "down" && moodSteps < 170) {
    s.head += Math.sin(time * 0.11) * 0.16
    s.lean += Math.sin(time * 0.11 - 0.8) * 0.05
    s.feeler += Math.sin(time * 0.2) * 0.3
  }
  // From the plate to his mouth, and no faster than is proper.
  if (attack === "supper") {
    const spoons = Math.max(0, Math.sin(time / 15))
    s.near += spoons * 1.1
    s.nearFar -= spoons * 0.22
    s.mouth = Math.max(0, spoons - 0.6) * 1.6
    s.head += spoons * 0.06
  }
  if ((attack === "tray" || attack === "pudding") && mood === "rest") {
    // From one foot to the other
    const hops = Math.sin(moodSteps * 0.24)
    s.hipX += hops * 8
    s.hipY += Math.abs(hops) * 6
    s.nearY += Math.max(0, hops) * 9
    s.farY += Math.max(0, -hops) * 9
  }
  if (mood === "windup") {
    // What he holds back is felt in all of him, more and more, until he rings. Then he is still.
    const left = windupOf(foe) - moodSteps
    const strains = left < RINGS_BEFORE ? 0 : clamp(moodSteps / 50 - 0.4, 0, 1)
    const shakes = Math.sin(time * 1.5) * strains
    s.near += shakes * 0.025
    s.lean += shakes * 0.008
    s.open += Math.sin(time * 0.9) * strains * 0.035
    s.domeTurn += Math.sin(time * 0.7) * strains * 0.03
    s.lashTurn += Math.sin(time * 0.3) * 0.16
    // A shoe that scrapes the floor, twice, as a bull would
    if (attack === "cloche" && moodSteps > 30 && left > RINGS_BEFORE) {
      const scrapes = Math.sin((moodSteps - 30) * 0.42)
      s.nearX += scrapes * 17
      s.nearY += Math.max(0, Math.cos((moodSteps - 30) * 0.42)) * 13
    }
  }
}

/** His tower is a part of him, and goes where his hand goes. */
const { saucer, cloche, pudding } = glass.dishes
const firstDish = (foe: Foe) => (isBurning(foe) ? "pudding" : "idle")
const isLifted = ({ attack, mood, moodSteps }: Foe) =>
  attack === "pudding" && mood === "windup" && moodSteps > 9
const isBurning = (foe: Foe) => trayOf(foe).dishes[0] === "pudding"
const hasLost = ({ attack }: Foe) => attack === "down" || attack === "supper"
/** What is seen for so many steps of what goes too fast. */
const SMEARED = 4

const towerPose = (foe: Foe, time: number, memory: Memory) => {
  const { isBare, dishes } = trayOf(foe)
  const isGone = hasLost(foe)
  const lean = leanOf(foe)
  const sways =
    Math.sin(time / (24 - 15 * lean)) * (0.012 + 0.06 * lean) +
    memory.struts * 0.045
  const isTold = foe.mood === "windup" && foe.attack !== "pudding"
  const tells = isTold ? clamp(foe.moodSteps / 60 - 0.3, 0, 1) * 0.014 : 0
  const isEmpty =
    isGone || isBare || isLifted(foe) || (foe.cracks >= 2 && !dishes.length)
  const dish = (i: number) =>
    isEmpty || i >= dishes.length
      ? GONE
      : {
          turn:
            sways +
            Math.sin(time * 1.3 + i * 2) * (memory.rattles * 0.09 + tells),
          y: -memory.rattles * (3 + i * 3) * Math.abs(Math.sin(time * 0.7 + i)),
        }
  return {
    salver: isEmpty ? GONE : { turn: sways * 0.6, y: -memory.rattles * 2 },
    dish0: dish(0),
    dish1: dish(1),
    dish2: dish(2),
    dish3: dish(3),
    fire: isBurning(foe) && !isEmpty ? flicker(time, 1) : GONE,
  }
}
const flicker = (time: number, size: number) => ({
  wide: size * (1 + Math.sin(time * 0.5) * 0.1) - 1,
  tall:
    size * (1 + Math.sin(time * 0.37) * 0.16 + Math.sin(time * 0.9) * 0.07) - 1,
  turn: Math.sin(time * 0.23) * 0.07,
})

const stirs: Stirs = (moment) => {
  const { foe, time, ahead } = moment
  const { attack, mood, moodSteps, facing } = foe
  const memory = memoryOf(foe)
  memory.sinceTurn = memory.facing === facing ? memory.sinceTurn + 1 : 0
  memory.facing = facing
  const isUp = foe.homeY - foe.y > 14
  memory.floats = mix(memory.floats, isUp ? 1 : 0, 0.18)
  memory.walked += ahead
  const isStill = mood === "strike" || (mood === "rest" && Math.abs(ahead) < 1)
  const isWalking = Math.abs(ahead) > 1 && !isUp && !isStill
  memory.walks = mix(memory.walks, isWalking ? 1 : 0, 0.3)
  const { dishes, isBare } = trayOf(foe)
  if (dishes.length > memory.dishes.length || foe.health < memory.health)
    memory.rattles = 1
  memory.health = foe.health
  memory.rattles *= 0.88
  memory.dishes = dishes

  const [name, act] = actOf(foe)
  const length = mood === "windup" ? windupOf(foe) : 0
  const s = memory.act(name, act, moodSteps, length)
  // With nothing left to carry, his other arm comes down as well.
  const isEmpty = (isBare || (foe.cracks >= 2 && !dishes.length)) && s.far > 2.5
  memory.empties = mix(memory.empties, isEmpty ? 1 : 0, 0.12)
  s.far = mix(s.far, 0.5, memory.empties)
  s.farFar = mix(s.farFar, 0.9, memory.empties)
  live(s, moment, memory)
  // He bends like a reed, his wings fly open, and his moustache is the last to know.
  const { flung } = moment
  s.hipX += flung() * 9
  s.lean += flung() * 0.2
  s.head += flung(2) * 0.34
  s.whisker += Math.abs(flung(3)) * 0.9
  s.feeler += flung(4) * 0.9
  s.brow += Math.abs(flung()) * 0.8
  s.open += Math.abs(flung(1)) * (s.cloak > 0.5 ? 0 : 0.4)
  const pose = lay(s, foe)

  const isStriking = mood === "strike"
  const isFresh = isStriking && moodSteps < SMEARED
  const part = moodSteps / SMEARED
  const smear = (one: string) =>
    isFresh && attack === one && trayOf(foe).rally === 0
      ? { wide: 0.04 * part, tall: -0.1 * part }
      : GONE
  const turned = widthIn(memory.sinceTurn)
  const has = (one: string) => (attack === one ? s.prop : 0)
  const isHeld = mood === "windup"
  // It goes from one hand to the other, and is never in both.
  const passed = isLifted(foe) ? Math.max(1, s.prop) : 0
  const thrown = isStriking ? Math.floor(moodSteps / 36) + (moodSteps % 36 > 0 ? 1 : 0) : 0 // prettier-ignore
  /** The last one is thrown last, and the one in the middle is there the longest. */
  const plate = (i: number, order: number) =>
    attack !== "china" || mood === "rest" || order < thrown || s.prop < 0.05
      ? GONE
      : { ...sized(s.prop), turn: (i - 1) * 0.62 * s.fans }
  return Object.assign(pose, towerPose(foe, time, memory), {
    all: {
      ...pose.all,
      wide: (1 + (pose.all.wide ?? 0)) * (1 + turned) - 1,
    },
    disc: isHeld ? { ...sized(has("tray")), turn: s.propTurn } : GONE,
    tureen: has("soup") < 0.05 ? GONE : { ...sized(has("soup")), turn: s.propTurn }, // prettier-ignore
    steam:
      has("soup") < 0.05
        ? GONE
        : {
            turn: Math.sin(time * 0.11) * 0.2,
            tall: Math.sin(time * 0.17) * 0.2,
          },
    treat: passed < 0.05 ? GONE : { ...sized(passed), turn: s.propTurn }, // prettier-ignore
    treatFire:
      passed < 0.05
        ? GONE
        : flicker(time, 1 + s.lamp * 0.5 + clamp(moodSteps / 90, 0, 0.5)),
    napkin: s.lash > 0.05 || attack === "cloth" ? GONE : {},
    hat: attack === "down" ? { turn: Math.sin(time * 0.16) * 0.12 - 0.16 } : GONE, // prettier-ignore
    // It goes after his hand until he strikes, and then it is as stiff as a board.
    lash: mood === "windup" ? pose.lash : GONE,
    flag:
      mood !== "windup" && s.lash > 0.3
        ? { ...pose.flag, ...sized(s.lash) }
        : GONE,
    napkinSmear: {
      ...smear("napkin"),
      ...(trayOf(foe).isUpward && { y: -CELL }),
    },
    lidSmear: smear("lid"),
    traySmear: smear("tray"),
    card0: plate(0, 2),
    card1: plate(1, 0),
    card2: plate(2, 1),
  })
}

const handOf = ({ attack, mood }: Foe) => {
  if (attack === "down" || attack === "breath" || attack === "crack")
    return "open"
  if (mood === "windup") return "idle"
  const throws = mood === "strike" && attack !== "napkin"
  return throws || isRally(attack) ? "open" : "idle"
}
const leg = (side: "near" | "far", x: number) =>
  ({
    [`${side}Thigh`]: { at: [x, -104], points: DOWN, glass: glass.thigh },
    [`${side}Shin`]: {
      on: `${side}Thigh`,
      at: [0, 54],
      points: DOWN,
      glass: glass.shin,
    },
    [`${side}Shoe`]: {
      on: `${side}Shin`,
      at: [0, 42],
      points: 0,
      glass: glass.shoe,
    },
  }) as const
const wing = (
  at: readonly [number, number],
  picture: glass.Picture,
  late: number,
) => ({ on: "back", at, late, points: DOWN, glass: picture }) as const
const eyesOf = ({ mood, attack, moodSteps }: Foe) => {
  if (mood === "windup") return moodSteps < 9 ? "wide" : "angry"
  if (mood === "strike") return "angry"
  if (mood === "idle") {
    if (attack === "wake")
      return moodSteps > 60 ? "idle" : moodSteps > 34 ? "wide" : "shut"
    return attack === "crack" ? "wide" : "idle"
  }
  if (attack === "breath") return moodSteps > 138 ? "calm" : "idle"
  if (attack === "down") return "dazed"
  if (attack === "supper") return "shut"
  return ["tray", "pudding", "lid"].includes(attack) ? "wide" : "calm"
}
/** So high the foot of each dish of his tower is over the one below. */
const HIGHER = [0, 15, 15, 46]

/**
 * A butler with the wings of a butterfly, which he wears as the tails of his coat. All that
 * he does is in `butlerflyActs.ts`, and how he is joined together in `butlerflyRig.ts`.
 */
export const butlerfly: FoeGlass = {
  scale: 1,
  scatters: 2,
  gives: 0.7,
  glow: { color: "#fff0b8", floor: "#ffe890" },
  acts: (foe) => foe.attack,
  parts: {
    back: { at: [0, -104] },
    farFore: wing([6, -60], glass.wings.farFore, 0.3),
    farHind: wing([6, -56], glass.wings.farHind, 0.38),
    ...leg("far", 7),
    ...leg("near", -6),
    nearFore: wing([-10, -60], glass.wings.nearFore, 0.3),
    nearHind: wing([-12, -56], glass.wings.nearHind, 0.4),
    farSleeve: { on: "back", at: [13, -61], points: DOWN, glass: glass.sleeve },
    farCuff: {
      on: "farSleeve",
      at: [0, 40],
      points: DOWN,
      glass: glass.cuff,
    },
    farHand: {
      on: "farCuff",
      at: [0, 31],
      points: DOWN,
      glass: glass.hands.open,
    },
    salver: {
      isSeldom: true,
      on: "farHand",
      at: [0, 16],
      hangs: true,
      late: 0.12,
      glass: glass.salver,
    },
    ...Object.fromEntries(
      HIGHER.map((high, i) => [
        `dish${i}`,
        {
          on: i === 0 ? "salver" : `dish${i - 1}`,
          at: [[1, 4, -5, 2][i], i === 0 ? -9 : -high],
          late: 0.2,
          isSeldom: true,
          ...(i > 0
            ? { glass: [saucer, saucer, cloche, saucer][i] }
            : { looks: { idle: saucer, pudding }, wears: firstDish }),
        } as const,
      ]),
    ),
    fire: { isSeldom: true, on: "dish0", at: [0, -62], isBehind: true, light: "#ff9a3a", glass: glass.flames }, // prettier-ignore
    body: { at: [0, -104] },
    chest: { on: "body", glass: glass.chest },
    bow: { on: "body", at: [7, -66], hops: 0.15, glass: glass.bow },
    cloak: {
      isSeldom: true,
      isLost: true,
      on: "body",
      at: [0, -6],
      glass: glass.cloak,
    },
    head: { on: "body", at: [3, -77], late: 0.06, glass: glass.face },
    farFeeler: { on: "head", at: [14, -54], isBehind: true, late: 0.3, glass: glass.feeler }, // prettier-ignore
    farBulb: { on: "farFeeler", at: [-33, -25], glass: glass.bulb },
    mouth: {
      isSeldom: true,
      on: "head",
      at: [17, -1],
      points: DOWN,
      glass: glass.mouth,
    },
    nearWhisker: { on: "head", at: [20, -6], late: 0.14, glass: glass.whiskers.near }, // prettier-ignore
    farWhisker: { on: "head", at: [22, -6], late: 0.14, glass: glass.whiskers.far }, // prettier-ignore
    eyes: {
      on: "head",
      at: [2, -24],
      blinks: true,
      looks: {
        idle: glass.eyes("tired"),
        wide: glass.eyes("wide", true),
        angry: glass.eyes("angry", true),
        calm: glass.eyes("calm"),
        shut: glass.eyes("shut"),
        hurt: glass.eyes("shut"),
        dazed: glass.eyes("dazed"),
      },
      wears: eyesOf,
    },
    nearBrow: { on: "head", at: [-5, -40], glass: glass.brow },
    farBrow: { on: "head", at: [23, -40], glass: glass.brow },
    nearFeeler: { on: "head", at: [-10, -55], late: 0.35, glass: glass.feeler },
    nearBulb: { on: "nearFeeler", at: [-33, -25], glass: glass.bulb },
    hat: {
      isSeldom: true,
      isLost: true,
      on: "head",
      at: [-2, -58],
      glass: saucer,
    },
    dome: { isSeldom: true, isLost: true, glass: glass.dome },
    lash: {
      isSeldom: true,
      isLost: true,
      bends: [0, 0, 0, 0, 0, 0],
      late: 0.16,
      points: 0,
      glass: glass.lash,
    },
    flag: {
      isSeldom: true,
      late: 0.25,
      points: 0,
      isLost: true,
      glass: glass.flag,
    },
    nearSleeve: {
      on: "body",
      at: [-14, -60],
      points: DOWN,
      glass: glass.sleeve,
    },
    nearCuff: {
      on: "nearSleeve",
      at: [0, 40],
      points: DOWN,
      glass: glass.cuff,
    },
    napkin: {
      isSeldom: true,
      on: "nearCuff",
      at: [0, 8],
      late: 0.6,
      hangs: true,
      points: DOWN,
      glass: glass.napkin,
    },
    ...Object.fromEntries(
      [0, 1, 2].map((i) => [
        `card${i}`,
        {
          on: "nearCuff",
          isSeldom: true,
          at: [0, 31],
          points: DOWN,
          glass: glass.card,
        } as const,
      ]),
    ),
    disc: {
      isSeldom: true,
      isLost: true,
      on: "nearCuff",
      at: [0, 84],
      glass: glass.disc,
    },
    tureen: { isSeldom: true, isLost: true, on: "nearCuff", at: [0, 46], hangs: true, late: 0.2, glass: glass.tureen }, // prettier-ignore
    steam: {
      isSeldom: true,
      isLost: true,
      on: "tureen",
      at: [0, 0],
      light: "#ffb060",
      glass: glass.steam,
    },
    treat: { isSeldom: true, isLost: true, on: "nearCuff", at: [0, 42], hangs: true, late: 0.1, glass: glass.treat }, // prettier-ignore
    treatFire: { isSeldom: true, isLost: true, on: "treat", at: [0, -68], isBehind: true, light: "#ff9a3a", glass: glass.flames }, // prettier-ignore
    nearHand: {
      on: "nearCuff",
      at: [0, 31],
      points: DOWN,
      looks: { idle: glass.hands.grip, open: glass.hands.open }, // prettier-ignore
      wears: handOf,
    },
    napkinSmear: { isSeldom: true, isLost: true, glass: glass.smears.napkin },
    lidSmear: { isSeldom: true, isLost: true, glass: glass.smears.lid },
    traySmear: { isSeldom: true, isLost: true, glass: glass.smears.tray },
  },
  poses: {
    idle: { pose: {} },
    windup: { pose: {} },
    strike: { pose: {} },
    rest: { pose: {} },
  },
  stirs,
  takes: LORDLY,
  winces: true,
  splinters: [glass.WINGS, glass.PLUM, glass.LINEN, glass.BOW, "#c8d4f8"],
}
