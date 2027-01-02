import {
  type Box,
  boxOf,
  type Direction,
  isClear,
  middleOf,
  moveBody,
} from "@/src/sim/body"
import { ceilingAbove, type Grid, isStoneAt } from "@/src/sim/grid"
import { BAT_HALF, isWayFree, wayThrough } from "@/src/sim/hunter/flight"
import { letFall, thrownBy, throwKept } from "@/src/sim/hunter/coins"
import { spillHoard } from "@/src/sim/hunter/beaten"
import { cunningOf } from "@/src/sim/hunter/hoard"
import type { Loot } from "@/src/sim/loot"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import {
  type Foe,
  type FoeKind,
  flyBy,
  type Hunt,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"
import { opensFor } from "./opening"

/*
 * The vampire of this castle. It has nothing against blood, but gold keeps better. Where
 * it is and when it comes is up to `hunter/`. Here is what it does in the room of the
 * hero: it comes as a bat, which harms nobody and gets everywhere, and within reach it
 * takes its own shape. Only that can strike, and each strike is one that warns.
 */

/** Its shapes: a bat, its own, which fits wherever a hero does, and low as it rushes. */
const BAT = { width: 2 * BAT_HALF, height: 2 * BAT_HALF }
const OWN = { width: 92, height: 174 }
const LOW = { width: 140, height: 96 }
/** Its cloak and its ears can be hit too, but only it itself hurts. */
const CLOAK = { width: 154, height: 266 }
const STOOPED = { width: 190, height: 178 }
const SPREAD = { width: 256, height: 250 }
const EARS = 22
/** As it turns head up again, it is as wide as it is tall. */
const TURNS_STEPS = 34
/** Each wing of the bat, beside its body. */
const WING = { width: 72, height: 112 }

/** How fast the bat is, with an empty and with a full purse. The slowest hero runs 6.8. */
export const BAT_SPEED = [3.3, 5] as const
/** It is off faster than it comes. */
const LEAVES_FASTER = 1.5
const BAT_ACCELERATION = 0.14

/** From so near it takes its own shape. */
export const REACH = 330
/** The hero has got away from it at so far. Then it is a bat again. */
const OUT_OF_REACH = 520
/** For so long it changes, before it can do anything. */
const DON_STEPS = 54
const SHED_STEPS = 34
/** It takes up the room of its other shape as it begins to unfold. */
const CHANGED = 0.08
/** It stands and looks for so long, until it knows what to do. */
const LOOKS = [16, 8] as const
/** Whoever keeps away has more time, and is let go of sooner. */
const AWAY = 290
const LOOKS_AFTER = 36
const DRIFT_SPEED = 1.8
/** It stands so far from a hero, and gets there this fast. */
const KEEPS_OFF = 124
const BACKS_OFF = 2.4

/**
 * It strikes several times in a go, and only then it has to catch its breath. That is
 * one time more once it has lost half of its health, and then its rush comes back too.
 */
const BEATS = 2
const DESPERATE = 0.5
/** Only who stays about so near gets the rest of a go. */
const GOES_ON_WITHIN = 400
/** Between two of a go it only gathers itself, and warns for a little less long. */
const GATHERS = 8
export const QUICKER = 0.84
/**
 * For so long each of them warns. Its body tells of it in several moves, which the
 * drawing fits into that time.
 */
export const WARNS = {
  rush: 50,
  /** It has rushed by, and skids as it turns round. So long one can get at it. */
  turns: 38,
  purse: 60,
  /** Whoever strikes its hands has so long to get away. */
  bites: 42,
  drop: 64,
  throw: 50,
  /** Head down over the hero, until it lets the gold of the family fall. */
  rain: 66,
} as const
/** The rush: it draws back low, and goes right through where the hero was. */
/** From here on it no longer follows with its eyes, so one can get out of its way. */
const RUSH_AIMED = 0.6
/** By then it is down low. */
const STOOPS = 0.5
const RUSH_SPEED = 24
const RUSH_STEPS = 19
const RUSH_REST = 60
/** It rushes no steeper than this. */
const RUSH_SLOPE = 0.55

/** The purse: its cloak opens, and draws all in. Then it snaps shut. */
const PURSE_NEAR = 250
const PURSE_OPENS = 8
/** So much it draws the hero to itself in each step. The slowest gets away from that. */
const PURSE_PULL = 3
const PURSE_PULLS_WITHIN = 420
const PURSE_STEPS = 9
const PURSE_REST = 60
const PURSE_SIZE = { width: 250, height: 176 }
/**
 * A blow into the open lining bursts it. It drops to the floor and crawls after its
 * coins for so long, one after the other, and has no eyes for anything else.
 */
const STUNG_REST = 170
const STUNG_SOFT = 1.5
const CRAWL_SPEED = 3.4
const STUNG_FALLS = { by: 0.9, most: 14 }
const CLIMBS = 2.4
/** It has a coin that is so near, and sees one as far as this. */
const PICKS = { aside: 46, over: 30 }
const SEES_COINS = 700

/** The visit from above: it goes up over the hero, waits, and comes down. */
const DROP_AIMED = 0.72
const DROP_HEIGHT = 270
const DROP_LEAST = 130
const DROP_SPEED = 27
const DROP_STEPS = 34
const DROP_REST = 60
/** What it did last, if it has come down twice: then it doesn't come down a third time. */
const TWICE = "twice"

/** What has knocked the bat down doesn't hit it again on its way to the floor. */
const KNOCKED_SAFE = 20

/**
 * What it learns from each heir that it fells: a rush that comes back, a second visit from
 * above, a purse that is a trap, the throw, a second throw, the rain.
 */
const TURNS = 1
const DROPS_TWICE = 2
const BAITS = 3
const THROWS = 4
const THROWS_TWICE = 5
const RAINS = 6

/** The throw: it takes something of an heir off itself, and has it fly there and back. */
const THROW_FROM = 210
const THROW_STEPS = 10
/** The second one comes so long after the first. */
const THROW_AGAIN = 24
const THROW_REST = 60

/** It opens its cloak, and holds its hands before the gold. Then it opens that too. */
const BAIT_STEPS = 50
/** A blow that comes before its hands could be seen is no mistake. */
const BAIT_SEEN = 16
/** It likes that the more, the more it has learned: so many times in ten, and one more each. */
const BAITS_IN_TEN = 1

/** The rain: head down over the hero, it lets the gold of the family fall. */
const RAIN_HEIGHT = 340
const RAIN_LEAST = 300
const RAIN_EVERY = 54
const RAIN_TIMES = 2
/** Then it comes down itself, behind the last of them. */
const RAIN_STEPS = 88

const MOST_SINK = 5
/** So much room it needs on each side to fly in a curve. */
const SWINGS = 12

/** What it does if nothing tells it what it is after: it is after the hero. */
const PLAIN: Hunt = { to: null, mayTurn: true, hunger: 0.5 }

const huntOf = ({ hunt }: Foe) => hunt ?? PLAIN

export const isBat = ({ width }: Pick<Foe, "width">) => width === BAT.width

const between = ([kind, bold]: readonly [number, number], part: number) =>
  kind + (bold - kind) * part

const ASIDE = [0, 20, -20, 40, -40, 60, -60]
const UP = [0, -20, 20, -40, 40, -60, 60, -84, 84]

/** Takes another shape around the same middle, or as near as it fits. */
const takeShape = (
  foe: Foe,
  grid: Grid,
  shape: Readonly<{ width: number; height: number }>,
): boolean => {
  if (foe.width === shape.width) return true
  const { x, y, width, height } = foe
  const low = y - height / 2 + shape.height / 2
  for (const up of UP) {
    for (const aside of ASIDE) {
      Object.assign(foe, { ...shape, x: x + aside, y: low + up })
      // Its feet may be on a slope, but not in it.
      const isStuck = isStoneAt(grid, foe.x, foe.y - 1)
      if (!isStuck && isClear(foe, grid)) return true
    }
  }
  Object.assign(foe, { x, y, width, height })
  return false
}

/** Makes a bat of it at once, as nobody is there to see it. */
export const foldUp = (foe: Foe) => {
  const { y } = middleOf(foe)
  Object.assign(foe, { ...BAT, y: y + BAT_HALF, vx: 0, vy: 0, attack: "" })
  Object.assign(foe, { stunSteps: 0, heldSteps: 0, dazedSteps: 0 })
  setMood(foe, "idle")
}

/** Whether its own shape has room here, or right beside. */
export const canTurn = (foe: Foe, grid: Grid) =>
  takeShape({ ...foe }, grid, OWN)

const seesHero = (foe: Foe, { hero, rooms, at }: Run) =>
  isWayFree(
    rooms[at].grid,
    middleOf(foe),
    { x: hero.x, y: hero.y - hero.height / 2 },
    10,
  )

const flyOn = (foe: Foe, run: Run) => {
  const { to, mayTurn, hunger } = huntOf(foe)
  const { hero, rooms, at } = run
  const { grid } = rooms[at]
  const here = middleOf(foe)
  const goal = to ?? { x: hero.x, y: hero.y - hero.height / 2 }
  const { next } = wayThrough(grid, here, goal)
  const [x, y] = [next.x - here.x, next.y - here.y]
  const far = Math.hypot(x, y)
  const speed = between(BAT_SPEED, hunger) * (to ? LEAVES_FASTER : 1)
  const part = far === 0 ? 0 : Math.min(speed, far) / far
  foe.vx += (x * part - foe.vx) * (far < 40 ? 1 : BAT_ACCELERATION)
  foe.vy += (y * part - foe.vy) * (far < 40 ? 1 : BAT_ACCELERATION)
  // In a gap that it just fits through it swings to no side, or it would never get in.
  if (far > 0 && !isWayFree(grid, here, next, BAT_HALF + SWINGS)) {
    const along = Math.max(0, (foe.vx * x + foe.vy * y) / far)
    foe.vx = (along * x) / far
    foe.vy = (along * y) / far
  }
  if (Math.abs(foe.vx) > 0.4) foe.facing = foe.vx < 0 ? -1 : 1
  if (to || !mayTurn || wayToHero(foe, run).distance > REACH) return
  if (!seesHero(foe, run) || !canTurn(foe, grid)) return
  foe.attack = "dons"
  turnToHero(foe, run)
  setMood(foe, "windup")
}

const begin = (foe: Foe, attack: string) => {
  foe.solo = attack
  foe.attack = attack
  setMood(foe, "windup")
}

const shed = (foe: Foe) => {
  foe.attack = "sheds"
  setMood(foe, "rest")
}

/** How much room there is over the hero. */
const headroomIn = ({ rooms, at }: Run, { x, y }: Run["hero"]) =>
  y - 126 - ceilingAbove(rooms[at].grid, x, y - 90)
/** Whether that is enough to come down from. */
const hasHeadroom = (run: Run, hero: Run["hero"]) =>
  headroomIn(run, hero) > DROP_LEAST

const hasLostHero = (foe: Foe, run: Run) =>
  !!huntOf(foe).to ||
  wayToHero(foe, run).distance > OUT_OF_REACH ||
  !seesHero(foe, run)

/** Whether it would rather do one of the things that it has learned, now and then. */
const learned = (foe: Foe, run: Run, distance: number): string | null => {
  const cunning = cunningOf(foe)
  if (cunning < THROWS || !foe.hoard) return null
  const luck = draw(run, 10)
  const { kept, gold } = foe.hoard
  const canRain =
    cunning >= RAINS && gold > 0 && headroomIn(run, run.hero) > RAIN_LEAST
  if (canRain && foe.solo !== "rain" && luck < 2) return "rain"
  const canThrow = kept.length > 0 && distance > THROW_FROM
  return canThrow && foe.solo !== "throw" && luck < 5 ? "throw" : null
}

/** What it does next, by where the hero is and by what it did last. */
const choose = (foe: Foe, run: Run) => {
  if (hasLostHero(foe, run)) {
    shed(foe)
    return
  }
  const { x, y, distance } = wayToHero(foe, run)
  turnToHero(foe, run)
  const hasDropped = foe.solo === "drop" || foe.solo === TWICE
  const canDrop = !hasDropped && hasHeadroom(run, run.hero)
  const isFlat = Math.abs(y) <= RUSH_SLOPE * Math.abs(x)
  const trick = learned(foe, run, distance)
  if (trick) begin(foe, trick)
  else if (distance < PURSE_NEAR && foe.solo !== "purse") {
    const baits =
      cunningOf(foe) >= BAITS && draw(run, 10) < BAITS_IN_TEN + cunningOf(foe)
    begin(foe, "purse")
    if (baits) foe.attack = "baits"
  } else if (isFlat && (foe.solo !== "rush" || !canDrop)) {
    begin(foe, "rush")
  } else if (canDrop) begin(foe, "drop")
  else begin(foe, "rush")
}

/** It has lost half of its health, and a plaster on its brow tells so. */
export const isDesperate = ({ health }: Pick<Foe, "health">) =>
  health < vespergilt.health * DESPERATE

const beatsOf = (foe: Foe) => BEATS + Number(isDesperate(foe))

/** How long it warns: the first time in a go a little longer. */
const warnsFor = ({ cracks }: Foe, steps: number) =>
  cracks > 0 ? steps * QUICKER : steps

/** Whether it strikes again before it breathes. */
const goesOn = (foe: Foe, run: Run) =>
  foe.cracks + 1 < beatsOf(foe) &&
  wayToHero(foe, run).distance < GOES_ON_WITHIN &&
  !hasLostHero(foe, run)

/** It strikes again before it breathes, or is ready for the next go. */
const recover = (foe: Foe, run: Run, breath: number) => {
  sink(foe, run)
  if (goesOn(foe, run)) {
    if (foe.moodSteps < GATHERS) return
    // What it throws comes on top of its blows, and whoever strikes it back has it stop.
    if (foe.attack !== "throw") foe.cracks += 1
    choose(foe, run)
    return
  }
  if (foe.moodSteps >= breath) stand(foe)
}

const slowDown = (foe: Foe, by = 0.85) => {
  foe.vx *= by
  foe.vy *= by
}

/** It backs out of a hero who stays where it is, to the side on which there is room. */
const makeRoom = (foe: Foe, { hero, rooms, at }: Run): number => {
  const x = foe.x - hero.x
  if (Math.abs(x) >= KEEPS_OFF || foe.y < hero.y - hero.height) return 0
  const { grid } = rooms[at]
  const side = x === 0 ? -foe.facing : Math.sign(x)
  const isFree = isClear({ ...foe, x: hero.x + side * KEEPS_OFF }, grid)
  return isFree ? side : -side
}

/** Out of breath, it comes down to where a blow reaches it. */
const sink = (foe: Foe, run: Run) => {
  const { hero } = run
  const off = makeRoom(foe, run) * BACKS_OFF
  foe.vx += (off - foe.vx) * 0.1
  const left = hero.y - foe.y
  foe.vy += (Math.max(-1, Math.min(MOST_SINK, left / 12)) - foe.vy) * 0.15
}

/** Tells how far down the hero is. */
const aimRush = (foe: Foe, run: Run): number => {
  turnToHero(foe, run)
  const { x, y } = wayToHero(foe, run)
  const steep = RUSH_SLOPE * Math.abs(x)
  const down = Math.max(-steep, Math.min(steep, y))
  const far = Math.hypot(x, down) || 1
  foe.aimX = x / far
  foe.aimY = down / far
  return y
}

const rush = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  if (foe.mood === "windup") {
    const lasts = warnsFor(foe, WARNS.rush)
    const part = foe.moodSteps / lasts
    if (part <= RUSH_AIMED) {
      const y = aimRush(foe, run)
      // It gets down to the height at which it will go.
      foe.vx = -foe.aimX * 2.4 * (1 - part)
      foe.vy += (Math.max(-4, Math.min(4, y / 14)) - foe.vy) * 0.2
    } else slowDown(foe, 0.7)
    if (part >= STOOPS) takeShape(foe, grid, LOW)
    if (foe.moodSteps < lasts) return
    foe.vx = foe.aimX * RUSH_SPEED
    foe.vy = foe.aimY * RUSH_SPEED
    setMood(foe, "strike")
    return
  }
  if (foe.mood === "strike") {
    foe.vx = foe.aimX * RUSH_SPEED
    if (foe.moodSteps < RUSH_STEPS && !foe.hitWall) return
    slowDown(foe, 0.4)
    const isBack = foe.attack === "turns"
    const comesBack = cunningOf(foe) >= TURNS || isDesperate(foe)
    if (!isBack && comesBack && mayTurnBack(foe, run)) {
      foe.attack = "turns"
      setMood(foe, "windup")
    } else setMood(foe, "rest")
    return
  }
  if (foe.moodSteps > 1) takeShape(foe, grid, OWN)
  recover(foe, run, RUSH_REST)
}

const mayTurnBack = (foe: Foe, run: Run) =>
  wayToHero(foe, run).distance < GOES_ON_WITHIN && !hasLostHero(foe, run)

/** It turns on its heel, and goes back to where the hero was as it did. */
const turnBack = (foe: Foe, run: Run) => {
  if (foe.mood !== "windup") {
    rush(foe, run)
    return
  }
  slowDown(foe, 0.86)
  if (foe.moodSteps <= WARNS.turns * RUSH_AIMED) aimRush(foe, run)
  if (foe.moodSteps < WARNS.turns) return
  foe.vx = foe.aimX * RUSH_SPEED
  foe.vy = foe.aimY * RUSH_SPEED
  setMood(foe, "strike")
}

/** So much of it is around its middle, from a little higher up. */
const around = (
  foe: Foe,
  { width, height }: Readonly<{ width: number; height: number }>,
  up = 0,
): Box => {
  const middle = middleOf(foe)
  const { x } = middle
  const y = middle.y - up
  return {
    left: x - width / 2,
    right: x + width / 2,
    top: y - height / 2,
    bottom: y + height / 2,
  }
}
const isPurse = ({ attack }: Foe) => attack === "purse" || attack === "bites"
const purseBox = (foe: Foe) => around(foe, PURSE_SIZE)

/** Moves the hero a little nearer, as far as no wall is in its way. */
const drawIn = (foe: Foe, { hero, rooms, at }: Run) => {
  const x = foe.x - hero.x
  if (Math.abs(x) < 30) return
  const y = foe.y - hero.y
  if (Math.hypot(x, y) > PURSE_PULLS_WITHIN || hero.move === "dash") return
  const drawn = { ...hero, vx: Math.sign(x) * PURSE_PULL, vy: 0 }
  moveBody(drawn, rooms[at].grid)
  hero.x = drawn.x
  if (hero.isGrounded) hero.y = drawn.y
}

const purse = (foe: Foe, run: Run) => {
  if (foe.mood === "windup") {
    const { y } = wayToHero(foe, run)
    slowDown(foe)
    foe.vy += Math.max(-0.5, Math.min(0.5, y / 60))
    if (foe.attack === "bites") {
      if (foe.moodSteps >= WARNS.bites) setMood(foe, "strike")
      return
    }
    if (foe.moodSteps < PURSE_OPENS) turnToHero(foe, run)
    else drawIn(foe, run)
    if (foe.moodSteps >= warnsFor(foe, WARNS.purse)) setMood(foe, "strike")
    return
  }
  if (foe.mood === "strike") {
    slowDown(foe, 0.5)
    if (foe.moodSteps >= PURSE_STEPS) setMood(foe, "rest")
    return
  }
  recover(foe, run, PURSE_REST)
}

/** It looks as if its purse were open, but there is nothing to get at yet. */
const bait = (foe: Foe, run: Run) => {
  turnToHero(foe, run)
  slowDown(foe)
  if (foe.moodSteps < BAIT_STEPS) return
  foe.attack = "purse"
  setMood(foe, "windup")
}

/** The coin that it goes for: the nearest that nobody has yet. */
const coinFor = (foe: Foe, { rooms, at }: Run): Loot | undefined => {
  const farTo = ({ x, y }: Loot) => Math.hypot(x - foe.x, y - foe.y)
  return rooms[at].loot
    .filter((one) => one.look === "coin" && !one.isTaken && !one.isLuckys)
    .filter((one) => one.due === undefined && farTo(one) < SEES_COINS)
    .sort((a, b) => farTo(a) - farTo(b))[0]
}

/** On all fours it goes from coin to coin, and gets them back into its purse. */
const stung = (foe: Foe, run: Run) => {
  const room = run.rooms[run.at]
  if (foe.moodSteps >= STUNG_REST) {
    takeShape(foe, room.grid, OWN)
    stand(foe)
    return
  }
  // It may have room for that only after a step or two.
  takeShape(foe, room.grid, LOW)
  const coin = coinFor(foe, run)
  const aside = coin ? coin.x - foe.x : 0
  const wanted = Math.max(-CRAWL_SPEED, Math.min(CRAWL_SPEED, aside / 6))
  foe.vx += (wanted - foe.vx) * 0.16
  if (Math.abs(aside) > 20) foe.facing = aside < 0 ? -1 : 1
  const down = (coin ? coin.y : Math.max(foe.y, run.hero.y)) - foe.y
  foe.vy =
    down > 0
      ? Math.min(down, STUNG_FALLS.most, Math.max(0, foe.vy) + STUNG_FALLS.by)
      : Math.max(-CLIMBS, down)
  if (!coin?.isGrounded) return
  if (Math.abs(aside) > PICKS.aside || Math.abs(down) > PICKS.over) return
  room.loot = room.loot.filter((one) => one !== coin)
  foe.purse += coin.value
  run.events.push({ type: "hunter", what: "picks", x: coin.x, y: coin.y })
}

/** Its purse bursts, and the coins fly all over the place. */
export const burst = (foe: Foe, run: Run) => {
  foe.attack = "stung"
  setMood(foe, "rest")
  spillHoard(run, foe)
}

/** A blow that would have felled the bat knocks it down to the floor in its own shape. */
export const knockDown = (foe: Foe, run: Run): boolean => {
  if (!isBat(foe) || !takeShape(foe, run.rooms[run.at].grid, LOW)) return false
  Object.assign(foe, { health: 1, safeSteps: KNOCKED_SAFE, vx: 0, vy: 0 })
  burst(foe, run)
  return true
}

/** Flies to over the hero, so high, to be there when so many steps are over. */
const riseOver = (foe: Foe, run: Run, height: number, left: number) => {
  const { hero, rooms, at } = run
  const roof = ceilingAbove(rooms[at].grid, hero.x, hero.y - 90)
  const top = Math.max(roof + foe.height + 4, hero.y - height)
  turnToHero(foe, run)
  const soon = Math.max(6, left) / 3
  foe.vx = Math.max(-13, Math.min(13, (hero.x - foe.x) / soon))
  foe.vy = Math.max(-13, Math.min(13, (top - foe.y) / soon))
}

const hurl = (foe: Foe, run: Run) => {
  if (foe.mood === "windup") {
    turnToHero(foe, run)
    slowDown(foe)
    const { y } = wayToHero(foe, run)
    foe.vy += Math.max(-0.5, Math.min(0.5, y / 60))
    if (foe.moodSteps < warnsFor(foe, WARNS.throw)) return
    throwKept(run, foe)
    setMood(foe, "strike")
    return
  }
  if (foe.mood === "strike") {
    slowDown(foe)
    const { moodSteps } = foe
    const isTwice = cunningOf(foe) >= THROWS_TWICE
    if (isTwice && moodSteps === THROW_AGAIN) throwKept(run, foe, 1)
    // It doesn't wait for them to come back, and strikes as they do.
    if (moodSteps < THROW_STEPS + (isTwice ? THROW_AGAIN : 0)) return
    if (wayToHero(foe, run).distance < GOES_ON_WITHIN) choose(foe, run)
    else setMood(foe, "rest")
    return
  }
  recover(foe, run, THROW_REST)
}

const rain = (foe: Foe, run: Run) => {
  if (foe.mood === "windup") {
    const lasts = warnsFor(foe, WARNS.rain)
    riseOver(foe, run, RAIN_HEIGHT, lasts - foe.moodSteps)
    if (foe.moodSteps >= lasts) setMood(foe, "strike")
    return
  }
  if (foe.mood === "strike") {
    slowDown(foe, 0.8)
    const { moodSteps } = foe
    const isTime = moodSteps % RAIN_EVERY === 1
    if (isTime && moodSteps < RAIN_EVERY * RAIN_TIMES) letFall(run)
    if (moodSteps < RAIN_STEPS) return
    begin(foe, "drop")
    foe.solo = TWICE
    return
  }
  recover(foe, run, DROP_REST)
}

/** Once it has learned to, it goes straight up again, with the same warning. */
const dropsAgain = (foe: Foe, run: Run) =>
  cunningOf(foe) >= DROPS_TWICE &&
  mayTurnBack(foe, run) &&
  hasHeadroom(run, run.hero)

const drop = (foe: Foe, run: Run) => {
  const { hero } = run
  if (foe.mood === "windup") {
    const lasts = warnsFor(foe, WARNS.drop)
    const part = foe.moodSteps / lasts
    if (part <= DROP_AIMED) {
      foe.aimX = hero.x
      foe.aimY = hero.y
      riseOver(foe, run, DROP_HEIGHT, lasts * DROP_AIMED - foe.moodSteps)
    } else slowDown(foe, 0.4)
    if (foe.moodSteps < lasts) return
    foe.vx = 0
    foe.vy = DROP_SPEED
    setMood(foe, "strike")
    return
  }
  if (foe.mood === "strike") {
    foe.vx = 0
    const isDown = foe.isGrounded || foe.y >= foe.aimY
    if (!isDown && foe.moodSteps < DROP_STEPS) return
    run.events.push({ type: "thud", x: foe.x, y: foe.y })
    foe.vy = 0
    if (foe.solo !== TWICE && dropsAgain(foe, run)) {
      begin(foe, "drop")
      foe.solo = TWICE
      foe.cracks += 1
      return
    }
    setMood(foe, "rest")
    return
  }
  recover(foe, run, DROP_REST)
}

const stand = (foe: Foe) => {
  foe.cracks = 0
  foe.attack = "stands"
  setMood(foe, "idle")
}

/** With the purse of whom it felled in its hands it has all that it came for. */
const count = (foe: Foe, run: Run) => {
  if (foe.attack !== "stands") {
    takeShape(foe, run.rooms[run.at].grid, OWN)
    stand(foe)
    turnToHero(foe, run)
  }
  slowDown(foe, 0.8)
}

const don = (foe: Foe, run: Run) => {
  slowDown(foe, 0.8)
  turnToHero(foe, run)
  if (foe.moodSteps === Math.round(DON_STEPS * CHANGED)) {
    if (!takeShape(foe, run.rooms[run.at].grid, OWN)) {
      foldUp(foe)
      return
    }
  }
  if (foe.moodSteps >= DON_STEPS) stand(foe)
}

/** What it breathes for after each of these. */
const BREATHS: Readonly<Record<string, number>> = {
  rush: RUSH_REST,
  turns: RUSH_REST,
  purse: PURSE_REST,
  bites: PURSE_REST,
  throw: THROW_REST,
  rain: DROP_REST,
  drop: DROP_REST,
  stung: STUNG_REST,
}

const WAYS: Readonly<Record<string, (foe: Foe, run: Run) => void>> = {
  dons: don,
  rush,
  turns: turnBack,
  purse,
  baits: bait,
  bites: purse,
  drop,
  throw: hurl,
  rain,
  stung,
  sheds(foe) {
    slowDown(foe)
    if (foe.moodSteps >= SHED_STEPS) foldUp(foe)
  },
  stands(foe, run) {
    // Something has dazed it.
    if (foe.mood !== "idle") {
      stand(foe)
      return
    }
    const { x, y, distance } = wayToHero(foe, run)
    turnToHero(foe, run)
    const off = makeRoom(foe, run)
    if (off !== 0) flyBy(foe, off * KEEPS_OFF, y, BACKS_OFF, 0.1)
    else if (Math.abs(x) > KEEPS_OFF + 20) flyBy(foe, x, y, DRIFT_SPEED, 0.1)
    else flyBy(foe, 0, y, DRIFT_SPEED, 0.1)
    const looks = between(LOOKS, huntOf(foe).hunger)
    if (foe.moodSteps >= (distance > AWAY ? LOOKS_AFTER : looks))
      choose(foe, run)
  },
}

/** Whether its cloak stands open, and its lining with it. */
export const isOpen = ({ attack, mood, moodSteps }: Foe) =>
  attack === "purse" && mood === "windup" && moodSteps >= PURSE_OPENS

/** It crawls after its coins. */
const isStung = ({ attack, mood }: Foe) => attack === "stung" && mood === "rest"

/** It has rushed by, and can't do anything about who is right behind it. */
const isSkidding = ({ attack, mood }: Foe) =>
  attack === "turns" && mood === "windup"

/** What only somebody who is there can do. */
const NEAR: readonly BlowKind[] = ["swing", "plunge", "knack"]

/** Its wings, which a blow meets as well. */
type Spread = Readonly<{
  /** From here on, in steps, or for a warning in parts of it. */
  from: number
  ahead: number
  behind: number
  up: number
}>
/** How far its great wings are out of its cloak, which it does for each in its own way. */
const LANDS = { from: 0, ahead: 250, behind: 190, up: 230 }
const WORN_OUT = { from: 28, ahead: 125, behind: 172, up: 140 }
const DARTS = { from: 0, ahead: 125, behind: 215, up: 195 }
const CLAPS = { from: 0, ahead: 235, behind: 200, up: 250 }
/** They are still out as it goes on to something else, and then it folds them up. */
const FOLDS = { from: 0, ahead: 170, behind: 190, up: 215 }
const IN = { ahead: 0, behind: 0, up: 0 }
const SPREADS: Readonly<Record<string, readonly Spread[]>> = {
  "windup rush": [
    { from: 0, ahead: 95, behind: 190, up: 240 },
    { from: 0.3, ahead: 75, behind: 240, up: 285 },
  ],
  "windup turns": [
    { from: 0, ahead: 180, behind: 140, up: 225 },
    { from: 0.3, ahead: 190, behind: 212, up: 325 },
    { from: 0.9, ahead: 95, behind: 135, up: 150 },
  ],
  "idle stands": [FOLDS, { ...IN, from: 10 }],
  "windup purse": [
    FOLDS,
    { from: 0.15, ahead: 165, behind: 220, up: 195 },
    { from: 0.78, ahead: 200, behind: 230, up: 325 },
  ],
  "windup bites": [{ from: 0, ahead: 195, behind: 255, up: 320 }],
  "windup drop": [
    FOLDS,
    { from: 0.25, ahead: 70, behind: 70, up: 195 },
    { from: 0.78, ahead: 265, behind: 265, up: 190 },
  ],
  "windup throw": [{ from: 0, ahead: 190, behind: 215, up: 265 }],
  "strike rush": [DARTS],
  "strike turns": [DARTS],
  "strike purse": [CLAPS],
  "strike bites": [CLAPS],
  "strike drop": [{ from: 0, ahead: 150, behind: 150, up: 240 }],
  "strike throw": [{ from: 0, ahead: 185, behind: 120, up: 235 }],
  "strike rain": [{ from: 0, ahead: 212, behind: 212, up: 145 }],
  "rest rush": [LANDS, WORN_OUT],
  "rest turns": [LANDS, WORN_OUT],
  "rest purse": [LANDS, WORN_OUT],
  "rest bites": [LANDS, WORN_OUT],
  "rest throw": [LANDS, WORN_OUT],
  "rest drop": [{ from: 0, ahead: 285, behind: 272, up: 180 }, WORN_OUT],
}

/** Its wings can be struck as far as they reach, but they hurt nobody. */
const spreadOf = (foe: Foe) => {
  const { mood, attack, moodSteps, facing, cracks } = foe
  const lasts = attack in WARNS ? WARNS[attack as keyof typeof WARNS] : 1
  const isQuick = cracks > 0 && attack !== "turns" && attack !== "bites"
  const passed =
    mood === "windup"
      ? moodSteps / (isQuick ? lasts * QUICKER : lasts)
      : moodSteps
  const spread = SPREADS[`${mood} ${attack}`]?.findLast(
    ({ from }) => passed >= from,
  )
  if (!spread?.ahead) return []
  const { x, y } = middleOf(foe)
  const [left, right] =
    facing > 0 ? [spread.behind, spread.ahead] : [spread.ahead, spread.behind]
  const box = {
    left: x - left,
    right: x + right,
    top: y - spread.up,
    bottom: y + foe.height / 2,
  }
  return [{ box, hurts: false }]
}

const wingsOf = (foe: Foe) => {
  const { x, y } = middleOf(foe)
  return ([-1, 1] as const).map((side: Direction) => {
    const near = x + (side * foe.width) / 2
    const far = near + side * WING.width
    return {
      hurts: false,
      box: {
        left: Math.min(near, far),
        right: Math.max(near, far),
        top: y - WING.height / 2,
        bottom: y + WING.height / 2,
      },
    }
  })
}

export const vespergilt: FoeKind = {
  name: "The Vespergilt",
  mark: "V",
  ...BAT,
  health: 1200,
  weight: 9,
  touch: 44,
  flies: true,
  gold: 260,
  isHarmless: ({ mood }) => mood !== "strike",
  parts(foe) {
    const { attack, mood, moodSteps, height } = foe
    const wings = spreadOf(foe)
    const isChanging = attack === "dons" || attack === "sheds"
    if (isBat(foe) && !isChanging) return wingsOf(foe)
    const turns =
      (attack === "drop" || attack === "rain") &&
      (mood === "windup" ||
        (attack === "rain" && mood === "strike") ||
        (mood === "rest" && moodSteps < TURNS_STEPS))
    // A blow into the open cloak is one into its lining.
    const isSpreading =
      (attack === "purse" || attack === "baits") && mood === "windup"
    // In a go it may still be turning as it draws back for the next strike.
    const goesOn =
      foe.cracks > 0 &&
      attack === "rush" &&
      mood === "windup" &&
      height !== LOW.height
    const isWide = isChanging || isSpreading || turns || goesOn
    const isLow = height === LOW.height && mood !== "rest"
    const shape = isWide ? SPREAD : isLow ? STOOPED : CLOAK
    const parts = [{ box: around(foe, shape, EARS), hurts: false }, ...wings]
    const snaps = isPurse(foe) && mood === "strike"
    return snaps ? [...parts, { box: purseBox(foe), hurts: true }] : parts
  },
  // Each blow counts in each of its shapes, and for more as it crawls after its coins.
  softness: (foe) => (isStung(foe) ? STUNG_SOFT : 1),
  // Only once it has to catch its breath, and not as it gathers itself to go on.
  opening(foe, run) {
    const breath = BREATHS[foe.attack]
    if (foe.mood !== "rest" || !breath || isBat(foe)) return null
    if (run.hunter?.hasPurse || (!isStung(foe) && goesOn(foe, run))) return null
    return opensFor(breath - foe.moodSteps, breath)
  },
  tramples: (foe) =>
    foe.mood === "strike"
      ? {
          box: isPurse(foe) ? purseBox(foe) : boxOf(foe),
          damage: 24,
        }
      : null,
  counter: {
    isMet: (foe, kind) =>
      isOpen(foe) || (isSkidding(foe) && NEAR.includes(kind)),
    answer(foe, run) {
      if (!isSkidding(foe)) {
        burst(foe, run)
        return
      }
      // Tripped up, it only stays where it is, and then goes on.
      foe.attack = "rush"
      setMood(foe, "rest")
    },
  },
  feels(foe, _, { kind }) {
    if (foe.attack !== "baits" || foe.moodSteps < BAIT_SEEN) return
    if (kind !== "swing" && kind !== "plunge") return
    foe.attack = "bites"
    setMood(foe, "windup")
  },
  act(foe, run) {
    foe.out = thrownBy(run, foe)
    if (run.hunter?.hasPurse && !isBat(foe)) {
      count(foe, run)
      return
    }
    const way = foe.attack === "" ? undefined : WAYS[foe.attack]
    if (way && !(foe.attack === "dons" && foe.mood !== "windup")) {
      way(foe, run)
      return
    }
    if (!isBat(foe)) stand(foe)
    else {
      if (foe.mood !== "idle") setMood(foe, "idle")
      foe.attack = ""
      flyOn(foe, run)
    }
  },
}
