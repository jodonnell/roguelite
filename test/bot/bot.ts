import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { doorPassed } from "@/src/sim/doors"
import { CELL, type Grid, hasSpikes } from "@/src/sim/grid"
import { bounce, type Hero, isPlunging, stepHero } from "@/src/sim/hero"
import { castsOf } from "@/src/sim/conjure"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind, Ledge } from "@/src/sim/furniture/piece"
import { boxOfProp } from "@/src/sim/props"
import { draw, type Keeper, pick } from "@/src/sim/random"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { boxesOf, harmsOf, kindOf } from "@/src/sim/stepFoes"
import { plungeBox, swingBox } from "@/src/sim/strike"
import { type Forecast, forecast, see, type Sight } from "./forecast"
import { createDrumming } from "./drumming"
import { createGifts, REACHES } from "./gifts"
import { imagine, tryOut } from "./tricks"
import { holdOn, ledgesNow } from "./ledges"
import { type Aim, createStraying } from "./straying"
import { boxesOfLure, dangerIn, isNearLure, lureIn, worthOfLure } from "./lures"
import { type Ways, waysThrough } from "./ways"

/** How well a bot plays. */
export type Level = Readonly<{
  /** Steps until it knows what it sees. */
  reaction: number
  /** It thinks again after so many steps. */
  thinksEvery: number
  /** The part of its choices that it makes without looking. */
  slips: number
  /** The part of the attacks that it doesn't see coming. */
  overlooks: number
  /** By how many pixels it misjudges where a foe is. */
  misjudges: number
  /** How much it minds a hit, against dealing one as hard. */
  care: number
  /** How many tricks with its knack, its weapon or a spell come to its mind at once. */
  tricks: number
  /** It goes straight to the boss, and not to every room first. */
  isHurried?: boolean
}>

export const LEVELS = {
  beginner: {
    reaction: 21,
    thinksEvery: 13,
    slips: 0.16,
    overlooks: 0.45,
    misjudges: 45,
    care: 1,
    tricks: 1,
  },
  decent: {
    reaction: 15,
    thinksEvery: 9,
    slips: 0.07,
    overlooks: 0.2,
    misjudges: 24,
    care: 1.6,
    tricks: 4,
  },
  expert: {
    reaction: 12,
    thinksEvery: 6,
    slips: 0.02,
    overlooks: 0.04,
    misjudges: 8,
    care: 2.4,
    tricks: 8,
  },
} satisfies Record<string, Level>
export type LevelName = keyof typeof LEVELS

/** What it may hold from now on. */
type Plan = Readonly<{
  way: number
  after: number
  turnAt: number
  /** For how many steps jump is held, from which step on. */
  jumpAt: number
  jumpFor: number
  /** It lets itself fall through a platform, or plunges. */
  down: boolean
  attackAt: number
  dashAt: number
  /** For how many steps it holds the key of its knack, from which step on. */
  castAt: number
  castFor: number
  /** How long it holds the attack. */
  attackFor: number
  conjureAt: number
  /** It aims up, or down, as it casts. */
  aims: "up" | "down" | null
}>

const NEVER = 1000
const plan = (what: Partial<Plan>): Plan => ({
  way: 0,
  after: what.way ?? 0,
  turnAt: NEVER,
  jumpAt: NEVER,
  jumpFor: NEVER,
  down: false,
  attackAt: NEVER,
  dashAt: NEVER,
  castAt: NEVER,
  castFor: 2,
  attackFor: 1,
  conjureAt: NEVER,
  aims: null,
  ...what,
})
const WAYS = [1, -1, 0] as const

const onGround = (): Plan[] => {
  const plans: Plan[] = []
  for (const way of WAYS) {
    plans.push(plan({ way }), plan({ way, attackAt: 1 }))
    plans.push(plan({ way, after: 0, turnAt: 8 }))
    plans.push(plan({ way, jumpAt: 1, down: true, turnAt: 3 }))
    for (const jumpFor of [4, NEVER]) {
      for (const attackAt of [NEVER, 9]) {
        plans.push(plan({ way, jumpAt: 1, jumpFor, attackAt }))
        for (const turnAt of [14, 26]) {
          const after = way === 0 ? (turnAt === 14 ? 1 : -1) : -way
          plans.push(plan({ way, after, turnAt, jumpAt: 1, jumpFor, attackAt }))
        }
      }
    }
    plans.push(plan({ way, jumpAt: 1, down: true, attackAt: 17, turnAt: 40 }))
    if (way !== 0) {
      plans.push(plan({ way, after: 0, turnAt: 4 }))
      plans.push(plan({ way, attackAt: 9 }))
      plans.push(plan({ way, jumpAt: 1, after: 0, turnAt: 14 }))
    }
  }
  return plans
}
const inAir = (): Plan[] => {
  const plans: Plan[] = []
  for (const way of WAYS) {
    for (const jumpFor of [0, NEVER]) {
      plans.push(plan({ way, jumpAt: 0, jumpFor }))
      plans.push(plan({ way, jumpAt: 0, jumpFor, attackAt: 1 }))
      plans.push(
        plan({ way, after: way ? -way : 1, turnAt: 10, jumpAt: 0, jumpFor }),
      )
    }
    plans.push(plan({ way, down: true, attackAt: 1 }))
    plans.push(plan({ way, down: true, attackAt: 9 }))
  }
  return plans
}
const dashes = [1, -1].flatMap((way) => [
  plan({ way, dashAt: 1 }),
  plan({ way, dashAt: 9, jumpAt: 1 }),
])
/** All that may come to its mind besides running, jumping and hitting. */
const TRICKS = [
  ...WAYS.flatMap((way) => [
    plan({ way, castAt: 0 }),
    plan({ way, castAt: 5 }),
    plan({ way, castAt: 0, aims: "up" }),
    plan({ way, castAt: 0, aims: "down" }),
    plan({ way, castAt: 0, attackAt: 12 }),
    plan({ way, castAt: 8, jumpAt: 1 }),
    plan({ way, castAt: 0, castFor: 18 }),
    plan({ way, castAt: 0, castFor: 50 }),
    plan({ way, attackAt: 0, attackFor: 24 }),
    plan({ way, attackAt: 0, attackFor: 60 }),
  ]),
  plan({ castAt: 0, attackAt: 20 }),
  plan({ castAt: 8 }),
]
const conjures = WAYS.flatMap((way) => [
  plan({ way, conjureAt: 0 }),
  plan({ way, conjureAt: 8, jumpAt: 1 }),
])
const airJumps = WAYS.map((way) => plan({ way, jumpAt: 1 }))
const GROUND_PLANS = onGround()
const AIR_PLANS = inAir()

const inputOf = (p: Plan, step: number, hero: Hero): Input => {
  const now = step < p.turnAt ? p.way : p.after
  // Down is held to drop at once, and in a plunge only as it begins.
  const isPlunge = p.down && p.attackAt < NEVER
  return {
    ...NO_INPUT,
    left: now < 0,
    right: now > 0,
    jump: step >= p.jumpAt && step < p.jumpAt + p.jumpFor,
    up: p.aims === "up",
    down:
      p.aims === "down" ||
      (p.down && (isPlunge ? step >= p.attackAt : step < 4)),
    attack:
      p.attackFor > 1
        ? step >= p.attackAt && step < p.attackAt + p.attackFor
        : step === p.attackAt && !hero.held.attack,
    dash: step === p.dashAt,
    spell: step >= p.castAt && step < p.castAt + p.castFor,
    conjure: step === p.conjureAt,
  }
}

/** The rest of a plan that was begun so many steps ago. */
const restOf = (p: Plan, steps: number): Plan => ({
  ...p,
  turnAt: p.turnAt - steps,
  jumpAt: p.jumpAt - steps,
  attackAt: p.attackAt - steps,
  dashAt: p.dashAt - steps,
  castAt: p.castAt - steps,
  conjureAt: p.conjureAt - steps,
})
const isTrick = (p: Plan) =>
  p.castAt < 500 || p.conjureAt < 500 || p.attackFor > 1

const LONGEST = 64
/** It looks ahead for at least so long. */
const LOOKAHEAD = 32
/** What a step is worth, in health. */
const STEP_COST = 0.07
const HIT_WORTH = 1
const FELL_WORTH = 4
const SPIKES_DAMAGE = 15
/** So far away it begins to think of tricks. */
const TRICKS_WITHIN = 760
/** What it is worth to turn something of the Tollcrab against it. */
const CLAPPER_WORTH = 40
const HOUSE_WORTH = 40
const HOUSE_DAMAGE = 22
const LIFTS: readonly string[] = ["toll", "hang", "drop"]
const LIFT_WORTH = 15
const LURES_WITHIN = 7 * CELL
const LURE_WORTH = 0.03
/** After so long without any progress it gives a room up. */
const PATIENCE = 40 * 60
/** And so long for gold that it can't get at. */
const LOOT_PATIENCE = 4 * 60
/** Shut in with foes that it finds no way to, it goes somewhere else so often. */
const WANDERS_FOR = 2 * 60

/** It lets a thing in the room that could help be, as often as this. */
const LETS_BE = 0.25
/** So long it waits at one for foes to come, and then lets it be for as long. */
const WAITS = 5 * 60

/** About so long everything warns before it hits. */
const WARNED = 36

type Goal = Readonly<{
  steps: Float64Array
  side: number | null
  /** Furniture that it wants to strike, as there may be a way then. */
  boxes?: readonly Box[]
}>

/** What can be struck of the furniture. */
const strikable = (run: Run): Box[] =>
  run.rooms[run.at].pieces.flatMap((piece) => {
    const kind: FurnitureKind = allFurniture()[piece.kind]
    return kind.struck ? [...(kind.boxes?.(piece, run) ?? [])] : []
  })

export type Bot = Readonly<{
  /** The buttons for the next step. */
  input: () => Input
  /** The rooms in which it left foes, as it couldn't get at them. */
  givenUp: ReadonlySet<number>
}>

export const createBot = (
  run: Run,
  level: Level,
  keeper: Keeper,
  /** Now and then it lures foes to what stands in a room. */
  hasLures = false,
): Bot => {
  const chance = (part: number) => draw(keeper, 1000) < part * 1000
  const giveOrTake = (far: number) => ((draw(keeper, 2001) - 1000) / 1000) * far
  const givenUp = new Set<number>()
  const path = new Map<number, { x: number; y: number }>()
  let sights: Sight[] = []
  let at = -1
  let ways: Ways
  let now: Plan = plan({})
  let since = 0
  let thinkIn = 0
  /** Which attack of which foe was noticed, or not. */
  const noticed = new Map<string, boolean>()
  let attacks = new Map<number, { mood: string; count: number }>()
  let looted = { left: 0, step: 0 }
  let wander = { spot: 0, step: -WANDERS_FOR }
  let progress = { foes: 0, health: 0, props: 0, step: 0 }

  const straying = createStraying(run, keeper)
  const gifts = createGifts(run, keeper)
  const drumming = createDrumming(run)

  const roomNow = () => run.rooms[run.at]
  const isQuiet = () => roomNow().foes.length === 0
  const isBossRoom = () => run.at === run.castle.boss
  const isShutIn = () => roomNow().siege?.state === "shut"

  const comeIn = () => {
    at = run.at
    sights = []
    path.clear()
    attacks = new Map()
    straying.comeIn()
    drumming.stop()
    ways = waysThrough(run.castle.rooms[at].template)
    progress = { foes: -1, health: 0, props: 0, step: run.step }
  }

  /** Whether something still changes in this room. */
  const watchProgress = () => {
    const { foes, props } = roomNow()
    const health = foes.reduce((sum, foe) => sum + foe.health, 0)
    if (
      foes.length !== progress.foes ||
      props.length !== progress.props ||
      health !== progress.health
    ) {
      // Where it can't leave, it tries again after every blow that it lands.
      if (isShutIn()) givenUp.delete(at)
      progress = {
        foes: foes.length,
        health,
        props: props.length,
        step: run.step,
      }
    } else if (run.step - progress.step > PATIENCE && !isBossRoom()) {
      givenUp.add(at)
    }
  }

  /** The door on the way to the nearest room that it hasn't been in. */
  const isWanted = (room: number) =>
    level.isHurried ? room === run.castle.boss : !run.rooms[room].isVisited
  const sideOnwards = (): number | null => {
    const from = new Map<number, number | null>([[run.at, null]])
    for (const [room, first] of from) {
      const exits = [...run.castle.rooms[room].exits]
      if (draw(keeper, 2) === 0) exits.reverse()
      for (const { door, to: next } of exits) {
        if (from.has(next)) continue
        const way = first ?? door
        if (isWanted(next)) return way
        from.set(next, way)
      }
    }
    return null
  }
  let onwards: number | null = null

  /** Spots from which a swing gets at a box, some with a jump. */
  const spotsAt = (goals: Map<number, number>, box: Box) => {
    const { reach } = run.stats
    ways.spots.forEach(({ x, y, rise }, spot) => {
      const aside = Math.max(box.left - x, x - box.right, 0)
      if (aside > reach - 30) return
      if (box.top > y + 20) return
      // A swing gets a little over the head as well.
      const above = y - 160 - box.bottom
      if (above > rise) return
      const steps = (above > 0 ? 14 : 0) + aside / 20
      goals.set(spot, Math.min(goals.get(spot) ?? Infinity, steps))
    })
  }

  /** Some other door, once the right one can't be got at. */
  const otherSide = (): number | null => {
    const { exits } = run.castle.rooms[run.at]
    const others = exits.filter(({ door }) => door !== onwards)
    if (others.length === 0) return onwards
    return others[draw(keeper, others.length)].door
  }

  /** Goes there, or strays if that gets it nowhere. */
  const goTo = (aim: Aim, steps: Float64Array, side: number | null): Goal => {
    const { x, y, isGrounded } = run.hero
    if (!isGrounded) return { steps, side }
    const before = straying.timesFor(aim)
    const stray = straying.look(aim, ways.from(steps, x, y), ways)
    if (!stray) return { steps, side }
    const count = straying.timesFor(aim)
    if (count > before) {
      ways = waysThrough(run.castle.rooms[at].template, ledgesNow(run))
    }
    const boxes = count % 2 === 0 ? strikable(run) : []
    if (boxes.length > 0) {
      const goals = new Map<number, number>()
      for (const box of boxes) spotsAt(goals, box)
      return { steps: ways.stepsTo(goals), side: null, boxes }
    }
    // The spots may be others by now.
    const isSame = stray.length === ways.spots.length
    return { steps: isSame ? stray : steps, side: null }
  }

  /** Whether it is after the thing in this room now, and until when it is so. */
  let luring = { isOn: false, until: 0 }
  const lureNow = (sight: Sight) => {
    const lure = hasLures ? lureIn(run) : undefined
    if (lure?.state !== "" || !isNearLure(lure, sight.foes)) return null
    if (run.step > luring.until) {
      const isOn = !luring.isOn && !chance(LETS_BE)
      luring = { isOn, until: run.step + WAITS }
    }
    return luring.isOn ? lure : null
  }

  const isInReach = (steps: Float64Array) =>
    ways.from(steps, run.hero.x, run.hero.y) < 5000

  /** Plunges on a drum, if no jump gets to the door that it wants. */
  const drum = (): Input | null => {
    if (onwards === null || !isQuiet()) return null
    const { box } = ways.plan.doors[onwards]
    if (!drumming.isPlaying() && isInReach(ways.stepsTo(ways.exits[onwards])))
      return null
    return drumming.play((box.left + box.right) / 2)
  }

  const goalNow = (sight: Sight): Goal => {
    const { foes, props, loot } = roomNow()
    const goals = new Map<number, number>()
    const isLeft = givenUp.has(at)
    let aim: Aim = "foes"
    const lure = lureNow(sight)
    if (lure) {
      for (const box of boxesOfLure(lure, run)) spotsAt(goals, box)
      const steps = ways.stepsTo(goals)
      const isNear = ways.from(steps, run.hero.x, run.hero.y) < 400
      if (goals.size > 0 && isNear) return { steps, side: null }
      goals.clear()
    }
    if (!isLeft || isBossRoom()) {
      for (const { id } of foes) {
        const seen = sight.foes.find((foe) => foe.id === id)
        for (const box of seen ? boxesOf(seen) : []) spotsAt(goals, box)
      }
    }
    const gift = isQuiet() && !straying.hasLeft("gift") ? gifts.next() : null
    if (goals.size === 0 && gift) {
      aim = "gift"
      ways.spots.forEach(({ x, y }, spot) => {
        const far = Math.abs(x - gift.x)
        if (y === gift.y && far < REACHES) goals.set(spot, far / 10)
      })
    }
    if (goals.size === 0) {
      aim = "loot"
      if (loot.length !== looted.left) {
        looted = { left: loot.length, step: run.step }
      }
      const isWorthIt =
        run.step - looted.step < LOOT_PATIENCE && !straying.hasLeft("loot")
      for (const { x, y } of isWorthIt ? loot : []) {
        ways.spots.forEach((spot, i) => {
          const far = Math.hypot(spot.x - x, spot.y - 63 - y)
          if (far < 160) goals.set(i, far / 20)
        })
      }
      if (goals.size === 0 && !isLeft && !straying.hasLeft("props")) {
        aim = "props"
        for (const prop of props) spotsAt(goals, boxOfProp(prop))
      }
    }
    if (goals.size > 0) {
      const steps = ways.stepsTo(goals)
      if (isInReach(steps) || !run.hero.isGrounded)
        return goTo(aim, steps, null)
    }
    // It only knows the floors that stay as they are: furniture moves some of them.
    if (isLeft && isShutIn()) {
      if (run.step - wander.step >= WANDERS_FOR) {
        wander = { spot: draw(keeper, ways.spots.length), step: run.step }
      }
      const steps = ways.stepsTo(new Map([[wander.spot, 0]]))
      return { steps, side: null }
    }
    // More are on their way. It would rather not turn its back on them.
    if (!isLeft && !isWon(roomNow())) {
      return { steps: new Float64Array(ways.spots.length), side: null }
    }
    onwards ??= sideOnwards()
    if (straying.hasLeft("door")) {
      onwards = otherSide()
      straying.comeIn()
    }
    if (onwards === null) return { steps: ways.stepsTo(new Map()), side: null }
    const steps = ways.stepsTo(ways.exits[onwards])
    const skin = drumming.top()
    if (skin && run.hero.isGrounded && !isInReach(steps)) {
      const goals = new Map<number, number>()
      ways.spots.forEach(({ x, y }, spot) => {
        if (y === skin.y && Math.abs(x - skin.x) < 40) goals.set(spot, 0)
      })
      if (goals.size > 0) return { steps: ways.stepsTo(goals), side: null }
    }
    return goTo("door", steps, onwards)
  }

  /** What following a plan would bring, in health. */
  const worthOf = (
    p: Plan,
    seen: Forecast,
    goal: Goal,
    grid: Grid,
    ledges: readonly Ledge[],
  ): number => {
    const { stats } = run
    const { struck, thrown } = run.hero
    // To call back what it has thrown in its thoughts must not do so in truth.
    const hero: Hero = {
      ...run.hero,
      struck: [...struck],
      thrown: thrown && { ...thrown, struck: [...thrown.struck] },
    }
    const { props } = roomNow()
    let worth = 0
    let isSafeFrom = 0
    let hasRung = false
    const calm = new Map<number, number>()
    const hurt = (damage: number) => {
      const isLast = damage >= hero.health
      worth -= damage * level.care * (isLast ? 3 : 1)
      hero.safeSteps = 60
      isSafeFrom = 1
    }
    const left = new Map<number, number>()
    const events: [] = []
    const danger = dangerIn(run)
    const lure = luring.isOn ? lureIn(run) : undefined
    let isSetOff = lure?.state !== ""
    const hitIn = (box: Box, damage: number, t: number): boolean => {
      let hasHit = false
      const sight = seen[Math.min(t, seen.length - 1)]
      for (const foe of sight?.foes ?? []) {
        if (hero.struck.includes(foe.id)) continue
        if (!boxesOf(foe).some((one) => overlaps(box, one))) continue
        hero.struck.push(foe.id)
        hasHit = true
        const kind = kindOf(foe.kind)
        const isGuarded = kind.guards?.(foe, { ...run, hero }, hero.facing)
        if (foe.safeSteps > 0 || isGuarded) continue
        const health = left.get(foe.id) ?? foe.health
        const through = kind.softness?.(foe) ?? 1
        const dealt = Math.min(health, damage * through)
        left.set(foe.id, health - dealt)
        const soon = 1 - t / 130
        const isLifted =
          foe.kind === "tollcrab" &&
          foe.mood !== "rest" &&
          LIFTS.includes(foe.attack)
        if (isLifted) worth += LIFT_WORTH * soon
        worth += (foe.isWarded ? 4 : dealt * HIT_WORTH) * soon
        if (health > 0 && dealt >= health) worth += FELL_WORTH * soon
        if (kind.weight < 5) calm.set(foe.id, health <= dealt ? 1e9 : t + 18)
      }
      const clapper = sight?.shots.find(
        (shot) => shot.look === "clapper" && overlaps(box, boxOf(shot)),
      )
      if (clapper && !hasRung) {
        hasRung = true
        worth += CLAPPER_WORTH * (1 - t / 130)
      }
      const [crab] = sight?.foes ?? []
      const { house } = sight ?? {}
      if (house && crab && !hasRung && overlaps(box, house)) {
        hasRung = true
        const isItsWay = (crab.x - hero.x) * hero.facing > 0
        if (isItsWay) worth += HOUSE_WORTH * (1 - t / 130)
      }
      if (!isSetOff && lure) {
        const isMet = boxesOfLure(lure, run).some((one) => overlaps(box, one))
        // It counts on where they will be by then.
        const later = seen[Math.min(t + WARNED, seen.length - 1)]
        const foes = later?.foes ?? []
        const gain = isMet ? worthOfLure(lure, run, hero.facing, foes) : 0
        if (gain > 0) worth += gain * (1 - t / 130)
        isSetOff ||= isMet
      }
      for (const prop of props) {
        const id = prop.id
        if (hero.struck.includes(id) || !overlaps(box, boxOfProp(prop)))
          continue
        hero.struck.push(id)
        hasHit = true
        worth += 2 * (1 - t / 130)
      }
      for (const [i, one] of (goal.boxes ?? []).entries()) {
        if (hero.struck.includes(-1 - i) || !overlaps(box, one)) continue
        hero.struck.push(-1 - i)
        worth += 6 * (1 - t / 130)
      }
      return hasHit
    }
    let t = 0
    for (; t < LONGEST; t += 1) {
      const wasGrounded = hero.isGrounded
      stepHero(hero, stats, inputOf(p, t, hero), grid, events)
      if (ledges.length > 0) holdOn(ledges, hero, stats, wasGrounded)
      events.length = 0
      const door = doorPassed(ways.plan.doors, hero)
      if (door >= 0) {
        if (door === goal.side) return worth - t * STEP_COST
        return worth - 60
      }
      if (isPlunging(hero)) {
        if (hitIn(plungeBox(hero), stats.damage * stats.plunge, t)) {
          bounce(hero, stats, events)
          events.length = 0
        }
      }
      const swing = swingBox(hero, stats)
      if (swing) hitIn(swing, stats.damage, t)
      const isDashSafe = stats.dashIsSafe && hero.move === "dash"
      if (isSafeFrom === 0 && hero.safeSteps === 0 && !isDashSafe) {
        const box = boxOf(hero)
        if (danger && t >= danger.after - 2 && overlaps(box, danger.box)) {
          hurt(15)
        }
        const sight = seen[Math.min(t, seen.length - 1)]
        for (const foe of sight?.foes ?? []) {
          if ((calm.get(foe.id) ?? -1) >= t || foe.safeSteps > 0) continue
          const { touch, isHarmless } = kindOf(foe.kind)
          if (isHarmless?.(foe)) continue
          if (!harmsOf(foe).some((harm) => overlaps(box, harm))) continue
          hurt(touch)
          break
        }
        const { house } = sight ?? {}
        if (!isSafeFrom && !hasRung && house && overlaps(box, house)) {
          hurt(HOUSE_DAMAGE)
        }
        for (const shot of isSafeFrom ? [] : (sight?.shots ?? [])) {
          if (!overlaps(box, boxOf(shot))) continue
          hurt(shot.damage)
          break
        }
        for (const danger of isSafeFrom ? [] : (sight?.dangers ?? [])) {
          if (!overlaps(box, danger)) continue
          hurt(danger.damage)
          break
        }
      }
      if (
        isSafeFrom === 0 &&
        hero.safeSteps === 0 &&
        hasSpikes(grid, hero.x - 28, hero.x + 28, hero.y - 1)
      ) {
        hurt(SPIKES_DAMAGE)
      }
      if (t >= LOOKAHEAD && hero.isGrounded) break
    }
    // Whoever has seen it knows by now that a wall catches its claw.
    const [crab] = seen[0]?.foes ?? []
    if (crab?.attack === "scuttle" && crab.mood === "windup") {
      const wide = grid[0].length * CELL
      const toWall = Math.min(hero.x, wide - hero.x)
      worth -= Math.max(0, toWall - LURES_WITHIN) * LURE_WORTH
    }
    return worth + placeWorth(goal, hero, t)
  }

  /** What it costs to get to where it wants to be, from there on. */
  const placeWorth = ({ steps, side }: Goal, { x, y }: Hero, t: number) => {
    // One that doesn't know the way from there would rather not go.
    const rest = Math.min(3000, ways.from(steps, x, y))
    return -(t + rest) * STEP_COST * (side === null ? 1 : 1.5)
  }

  /** Whether one of its tricks is better than what it would do without. */
  const lookForTrick = (
    plain: Plan,
    ahead: Forecast,
    goal: Goal,
    overlooked: ReadonlySet<number>,
  ): Plan => {
    const { hero, spell } = run
    const canConjure = spell && castsOf(run) >= 1
    const known = [...TRICKS, ...(canConjure ? conjures : [])]
    // In the middle of one, it thinks of going on with it.
    const tricks = isTrick(now) ? [restOf(now, since)] : []
    for (let i = 0; i < level.tricks; i += 1) tricks.push(pick(keeper, known))
    const imagined = imagine(run, ahead, overlooked, draw(keeper, 2 ** 31))
    const worthOfTrying = (p: Plan) =>
      tryOut(imagined, {
        care: level.care,
        lookahead: LOOKAHEAD,
        inputAt: (step, inThought) => inputOf(p, step, inThought),
        placeWorth: (inThought, t) => placeWorth(goal, inThought, t),
      })
    let best = plain
    // It has to be worth the trouble.
    let most = worthOfTrying(plain) + 1
    for (const p of tricks) {
      const worth = worthOfTrying(p)
      if (worth <= most) continue
      most = worth
      best = p
    }
    if (best === plain || !hero.held) return best
    // Nobody presses just when they mean to.
    if (best.castAt < 0 || best.castAt >= NEVER) return best
    const late = Math.round(giveOrTake(level.reaction / 3))
    return { ...best, castAt: Math.max(0, best.castAt + late) }
  }

  /** Decides for each attack, as it begins, whether it is seen coming. */
  const overlookedIn = ({ foes }: Sight): Set<number> => {
    const overlooked = new Set<number>()
    for (const { id, mood } of foes) {
      const before = attacks.get(id) ?? { mood: "idle", count: 0 }
      const isNew = mood === "windup" && before.mood !== "windup"
      const count = before.count + (isNew ? 1 : 0)
      attacks.set(id, { mood, count })
      const key = `${at}/${id}/${count}`
      if (!noticed.has(key)) noticed.set(key, !chance(level.overlooks))
      if (!noticed.get(key) && (mood === "windup" || mood === "strike")) {
        overlooked.add(id)
      }
    }
    return overlooked
  }

  const think = () => {
    const { hero } = run
    const { foes, grid } = roomNow()
    watchProgress()
    sights.push(see(run))
    while (sights.length > 1 && sights[1].step <= run.step - level.reaction) {
      sights.shift()
    }
    const [sight] = sights
    const isAlive = ({ id }: { id: number }) =>
      foes.some((foe) => foe.id === id)
    const seen: Sight = {
      step: sight.step,
      shots: sight.shots,
      foes: sight.foes.filter(isAlive).map((foe) => ({
        ...foe,
        x: foe.x + giveOrTake(level.misjudges),
      })),
    }
    const isCalm =
      seen.foes.length === 0 &&
      seen.shots.length === 0 &&
      roomNow().traps.length === 0
    const overlooked = overlookedIn(seen)
    const ahead: Forecast = isCalm
      ? []
      : forecast(run, { sight: seen, steps: 44, path, overlooked })
    const goal = goalNow(seen)
    const isUp = !hero.isGrounded && hero.coyote === 0
    // Jump can only be held on. Pressing it anew is another jump.
    const upPlans = AIR_PLANS.filter(
      ({ jumpAt, jumpFor }) =>
        hero.held.jump || jumpAt === NEVER || jumpFor === 0,
    )
    const plans = isUp
      ? [...upPlans, ...(hero.airJumps > 0 ? airJumps : [])]
      : GROUND_PLANS
    const more = [...(hero.dashes > 0 && hero.dashRest === 0 ? dashes : [])]
    // There is nothing to hit on the way to a door.
    const isIdle = isCalm && !goal.boxes && roomNow().props.length === 0
    const all = [...plans, ...more].filter(
      ({ attackAt }) => !isIdle || attackAt === NEVER,
    )
    thinkIn = Math.max(level.thinksEvery, isCalm ? 20 : 0)
    if (chance(level.slips)) {
      since = 0
      now = all[draw(keeper, all.length)]
      return
    }
    let best = -Infinity
    let plain: Plan = now
    const ledges = ledgesNow(run)
    for (const p of all) {
      const worth = worthOf(p, ahead, goal, grid, ledges)
      if (worth <= best) continue
      best = worth
      plain = p
    }
    // Tricks are for fights. Those that are far off don't need any.
    const isNear = seen.foes.some(
      ({ x, y }) => Math.hypot(x - hero.x, y - hero.y) < TRICKS_WITHIN,
    )
    const isFight = goal.side === null && ahead.length > 0
    now =
      isNear && isFight ? lookForTrick(plain, ahead, goal, overlooked) : plain
    since = 0
  }

  return {
    givenUp,
    input() {
      if (run.at !== at) {
        comeIn()
        onwards = null
      }
      const { hero, step } = run
      if (run.finds.offer) return gifts.choose(run.finds.offer)
      path.set(step, { x: hero.x, y: hero.y })
      if (run.freeze > 0) return hero.held
      const reaching = isQuiet() ? gifts.reach() : null
      if (reaching) {
        thinkIn = 0
        return reaching
      }
      const beat = drumming.top() ? drum() : null
      if (beat) {
        thinkIn = 0
        return beat
      }
      const hasLanded = hero.isGrounded && now.jumpAt < since && since > 6
      if (thinkIn <= 0 || (hasLanded && thinkIn > 1 && now.jumpAt < NEVER))
        think()
      const input = inputOf(now, since, hero)
      since += 1
      thinkIn -= 1
      return input
    },
  }
}
