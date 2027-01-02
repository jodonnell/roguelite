import { type Box, boxOf, type Direction, overlaps } from "@/src/sim/body"
import { doorPassed } from "@/src/sim/doors"
import type { FurnitureKind, Piece } from "@/src/sim/furniture/piece"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { CELL, type Grid, hasSpikes } from "@/src/sim/grid"
import {
  blowStats,
  bounce,
  type Hero,
  isPlunging,
  stepHero,
  canDash,
} from "@/src/sim/hero"
import { castsIn } from "@/src/sim/conjure"
import { waysHomeOf } from "@/src/sim/homeward"
import { allFurniture } from "@/src/sim/furniture"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { isSpared } from "@/src/sim/loot"
import { boxOfProp } from "@/src/sim/props"
import { tellKnack } from "@/src/sim/knack"
import { isWon } from "@/src/sim/room"
import { draw, type Keeper, pick } from "@/src/sim/random"
import type { Room, Run } from "@/src/sim/state"
import { boxesOf, harmsOf, hurtsByTouch, kindOf } from "@/src/sim/stepFoes"
import { highReach, plungeBox, swingBox } from "@/src/sim/strike"
import { type Forecast, forecast, see, type Sight } from "./forecast"
import { canSew, fencerIn, sewAs } from "./grandmother"
import { boxesInstead, worthOfFall, worthOfProp } from "./chase"
import { fishesNow, wantsKnack } from "./knacks"
import { bracedFor, sacksIn, weightOf } from "./miller"
import { costOfNoise, worthOfEar } from "./hush"
import { boxesOfLure, dangerIn, isNearLure, lureIn, worthOfLure } from "./lures"
import {
  isAtDoor,
  spotsBehindDoor,
  wardIn,
  wardInAir,
  wardOnGround,
} from "./doorward"
import { leavingsIn, lightsIn, plantWorth, spotsToCastFrom } from "./foxglove"
import { acrobatIn, isSameShot, isWorthAPress } from "./magpie"
import { type Bell, bellIn, isTollInVain, DUCKS, PARRY_WORTH } from "./ducking"
import { createDrumming } from "./drumming"
import { PLAYER } from "./playerKnobs"
import { pressAt } from "./lordDoor"
import { createGifts, REACHES } from "./gifts"
import { climbIn } from "./climbing"
import { pageToTurn, worthOfWill } from "./notary"
import { ledgesNow } from "./ledges"
import { type Aim, createStraying } from "./straying"
import { imagine as thinkOf, tryOut } from "./tricks"
import {
  CONJURES,
  inputOf,
  isTrick,
  NEVER,
  OWN_PLANS,
  type Plan,
  plan,
  restOf,
  THEFTS,
  TRICKS,
} from "./plan"
import { holdOnLedges } from "@/src/sim/stepFurniture"
import { boatIn, horseIn, mindOf, statsIn, swarmIn, thinkOn } from "./mind"
import type { Foe } from "@/src/sim/foes/foe"
import type { ShotLook } from "@/src/sim/shots"
import { recordFor, strikeAt } from "./record"
import { nobodyIn } from "@/src/sim/foes/nobodyMind"
import { lampToStrike, STRIKES_LAMP } from "./lamp"
import { isInFreePan, landingOn, slamInPan, spotsOverPan } from "./scales"
import { createFleeing, isShunned } from "./fleeing"
import { holdersOf } from "@/src/sim/hunter/hunter"
import { type Ways, waysNow, waysThrough } from "./ways"
import { clone } from "./clone"
import {
  createLearning,
  createMemory,
  type Learner,
  type Memory,
} from "./learning"

/** How well a bot plays. */
export type Level = Readonly<{
  /** Steps until it knows what it sees. */
  reaction: number
  /** It thinks again after so many steps. */
  thinksEvery: number
  /** The part of its choices in which it only goes on with what it does. */
  goesOn?: number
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
  /** It never goes nearer to a foe than this by itself, and does what it can from there. */
  keepsOff?: number
  /** It fights nobody that it can get away from. */
  isRunner?: boolean
  /** It fights the hunter too, whatever comes of that. */
  isStubborn?: boolean
  /** It doesn't know the foes from the start, but learns them by looking. */
  learns?: Learner
  /** It has met the hunter before, and doesn't strike at hands that are held before gold. */
  isTaught?: boolean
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
  /** Like a player who was watched: see `me.ts`. */
  player: PLAYER,
} satisfies Record<string, Level>
export type LevelName = keyof typeof LEVELS

const NO_RIDE = { x: 0, y: 0 }

/** The same room with a floor and furniture of its own, which feels who lands on it. */
const imagine = (run: Run, hero: Hero, grid: Grid): Run | null => {
  const room = run.rooms[run.at]
  const pieces = room.pieces
    .filter(({ kind }) => "ledges" in allFurniture()[kind])
    .map((piece) => ({ ...piece }))
  if (pieces.length === 0) return null
  const rooms: Room[] = []
  rooms[run.at] = {
    ...room,
    grid: grid as Room["grid"],
    pieces,
    foes: [],
    loot: [],
  }
  const odd = clone(run.odd)
  const secrets = clone(run.secrets)
  // Who only thinks of a bed isn't swallowed by it.
  const hidden = clone(run.hidden)
  const thought = { events: [], odd, secrets, hidden, rooms, shots: [] }
  return { ...run, hero, hunter: null, lucky: null, ...thought }
}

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
/** What it only thinks of where no other way is left: a jump with a late dash. */
const farJumps = [1, -1].flatMap((way) =>
  [12, 18, 26].map((dashAt) => plan({ way, dashAt, jumpAt: 1 })),
)
const lateDashes = [1, -1].flatMap((way) =>
  [4, 8, 14].map((dashAt) => plan({ way, dashAt, jumpAt: 0 })),
)
const casts = WAYS.flatMap((way) => [
  plan({ way, castAt: 1, after: 0, turnAt: 2 }),
  plan({ way, castAt: 6, jumpAt: 1 }),
])
/** Whether it strikes up as all do. These two aim, and have thought of that already. */
const swingsUp = ({ stats: { ownAttack } }: Run) =>
  ownAttack !== "foxglove" && ownAttack !== "beekeeper"
/** What it thinks of only while somebody is over it: to strike up, also out of a jump. */
const ups = (run: Run, boxes: readonly Box[], isUp: boolean): Plan[] => {
  const { hero, stats } = run
  const isOver = boxes.some(
    ({ left, right, bottom }) =>
      left < hero.x + OVER_IT.aside &&
      right > hero.x - OVER_IT.aside &&
      bottom < hero.y - hero.height / 2 &&
      bottom > hero.y - OVER_IT.high,
  )
  const { repeats, chargeSteps } = stats
  if (!isOver || !swingsUp(run)) return []
  const attackFor = repeats ? 40 : 1
  return WAYS.flatMap((way) => [
    plan({ way, up: true, attackAt: 1, attackFor }),
    ...(chargeSteps > 0 && !isUp
      ? [14, 52].map((holds) =>
          plan({ way, up: true, attackAt: 0, attackFor: holds }),
        )
      : []),
    ...(isUp
      ? [plan({ way, up: true, attackAt: 7, attackFor })]
      : [plan({ way, up: true, jumpAt: 1, attackAt: 9, attackFor })]),
  ])
}
const OVER_IT = { aside: 4 * CELL, high: 9 * CELL }
const ducks = DUCKS.flatMap((castAt) => [
  plan({ castAt }),
  plan({ castAt, attackAt: castAt + 17 }),
])
/** What a press of the knack brings, for those who press it as they please. */
const casterIn = (run: Run) => (canSew(run) ? sewAs : null)
const airJumps = WAYS.map((way) => plan({ way, jumpAt: 1 }))
const GROUND_PLANS = onGround()
const AIR_PLANS = inAir()

const LONGEST = 64
/** In peace it sees where even the longest fall ends. */
const LONGEST_FALL = 300
/** It looks ahead for at least so long. */
const LOOKAHEAD = 32
/** What a step is worth, in health. */
const STEP_COST = 0.07
const HIT_WORTH = 1
const FELL_WORTH = 4
/** An answer that stops a boss leaves it open for a while. */
const ANSWER_WORTH = 20
/** What a bite of the hunter takes, so that nobody is out for one. */
const BITTEN = 60
/** Whoever hides from nothing can't do anything else meanwhile. */
const IN_VAIN_COST = 8
/** What it minds to stand with its back to a lord, in health. */
const BACK_COST = 2
const SPIKES_DAMAGE = 15
/** So far away it begins to think of tricks. */
const TRICKS_WITHIN = 760
/** It is in so much more of a hurry as it runs from the hunter. */
const FLIGHT_HASTE = 3
/** What lords send out that does more to themselves. */
const SENT_BACK: readonly ShotLook[] = [
  "clapper",
  "honk",
  "boot",
  "slipper",
  "spoon",
  "plate",
  "cloche",
  "pudding",
  "ounce",
]
/** What it is worth to turn that against them. */
const CLAPPER_WORTH = 40
const HOUSE_WORTH = 40
const HOUSE_DAMAGE = 22
const LIFTS: readonly string[] = ["toll", "hang", "drop", "guest"]
const LIFT_WORTH = 15
const LURES_WITHIN = 7 * CELL
const LURE_WORTH = 0.03
/** After so long without any progress it gives a room up. */
const PATIENCE = 40 * 60
/** And so long for gold that it can't get at. */
const LOOT_PATIENCE = 4 * 60
/** After so long without coming nearer it looks at the room anew, and tries anything. */
const LOST_AFTER = 5 * 60
const TRIES_FOR = 90
/** Foes that are farther away than this are nothing to think about yet. */
const FAR = 1100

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
  /** It runs, from the hunter or past everybody, and strikes at nobody. */
  isFlight?: boolean
  /** It would rather look at whoever it keeps away from. */
  watches?: number
  /** Furniture that it wants to strike, as there may be a way then. */
  boxes?: readonly Box[]
}>

/** What can be struck of the furniture. */
const strikable = (run: Run): Box[] =>
  run.rooms[run.at].pieces.flatMap((piece) => {
    const kind: FurnitureKind = allFurniture()[piece.kind]
    return kind.struck ? [...(kind.boxes?.(piece, run) ?? [])] : []
  })

/** A place on a floor where it would like to stand. */
export type Want = Readonly<{ x: number; y: number }>

export type Bot = Readonly<{
  /** The buttons for the next step. */
  input: () => Input
  /** The rooms in which it left foes, as it couldn't get at them. */
  givenUp: ReadonlySet<number>
}>

/** Where something of the furniture holds a hero now, or did before it broke. */
const placesOf = (run: Run, pieces: readonly Piece[]) =>
  pieces
    .map((piece) => {
      const { ledges }: FurnitureKind = allFurniture()[piece.kind]
      const places = (ledges?.(piece, run) ?? []).map(({ left, y }) =>
        [left, y].map((at) => Math.round(at / 30)).join(),
      )
      return ledges || piece.kind === "boards" ? [piece.state, ...places] : ""
    })
    .join(" ")

/** As it is when nobody has touched it, which is how a room is known. */
const atRest = (piece: Piece): Piece => ({
  ...piece,
  x: piece.homeX,
  y: piece.homeY,
  state: "",
  steps: 0,
})

/** For so many steps it goes on with what it does, if it does. */
const LAPSE = 45

const LOOKS_AROUND_FOR = 4 * 60 * STEPS_PER_SECOND
/** After so long in a part it has lost its way home, and goes on. */
const GOES_ON_AFTER = 2 * LOOKS_AROUND_FOR

/** What a bot thinks of going home. With it, it looks around before it goes to a lord. */
type Homing = Readonly<{
  isWorthIt: () => boolean
  isRisky: () => boolean
  /** It won't take its purse to this lord, whom nobody of its family has beaten. */
  isShy: boolean
}>

export const createBot = (
  run: Run,
  calmLevel: Level,
  keeper: Keeper,
  /** Now and then it lures foes to what stands in a room. */
  hasLures = false,
  /** What else it goes for once there is peace. */
  wants: () => readonly Want[] = () => [],
  /** When it goes home, if it ever does. */
  homing: Homing | null = null,
  /** What it has learnt in earlier runs, if it learns. */
  memory: Memory = createMemory(),
): Bot => {
  const chance = (part: number) => draw(keeper, 1000) < part * 1000
  const learning = calmLevel.learns
    ? createLearning(run, calmLevel.learns, memory, chance)
    : null
  const clumsiness = learning?.clumsiness ?? 1
  const level: Level = {
    ...calmLevel,
    slips: calmLevel.slips * clumsiness,
    misjudges: calmLevel.misjudges * clumsiness,
    overlooks: calmLevel.overlooks * clumsiness,
    goesOn: (calmLevel.goesOn ?? 0) * clumsiness,
  }
  /** Whoever doesn't learn knows all that undoes a lord. */
  const knowsTricks = (foes: readonly Foe[]) =>
    learning?.knowsTricks(foes.find(({ kind }) => kindOf(kind).isBoss)) ?? true
  const giveOrTake = (far: number) => ((draw(keeper, 2001) - 1000) / 1000) * far
  const givenUp = new Set<number>()
  /** The rooms from which it has tried in vain to go after the lucky one. */
  const letsGo = new Set<number>()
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
  /** How near it has come to where it wants to be, and when. */
  let nearest = { steps: Infinity, step: 0 }
  let triesUntil = 0
  /** Where the furniture was when it last looked for ways. */
  let knownPlaces = ""
  let dashesFar = false
  let wander = { spot: 0, step: -WANDERS_FOR }
  let progress = { foes: 0, health: 0, props: 0, step: 0 }

  /**
   * Whether all halls but the lord's were looked into, but those that nobody knows of.
   * Some doors are beyond it, so it doesn't look for ever.
   */
  const hasSeenAll = () =>
    run.step - run.began > LOOKS_AROUND_FOR ||
    run.castle.rooms.every(
      ({ exits }) =>
        !exits.some(
          ({ to }) => to !== run.castle.boss && !run.rooms[to].isVisited,
        ),
    )
  /** Whether it looks for a way home now. */
  const hasEnough = () =>
    homing !== null &&
    run.step - run.began < GOES_ON_AFTER &&
    homing.isWorthIt() &&
    (homing.isRisky() || (homing.isShy && hasSeenAll()))
  const straying = createStraying(run, keeper)
  const gifts = createGifts(run, keeper, hasEnough)
  const drumming = createDrumming(run)
  const fleeing = createFleeing(run)

  const roomNow = () => run.rooms[run.at]
  /** The foes that it wants to beat. Most let the hunter be. */
  const rivals = () => {
    if (isRunning()) return []
    return isShunned(run) && !level.isStubborn
      ? holdersOf(roomNow())
      : roomNow().foes.filter(({ isTied }) => !isTied)
  }
  const isQuiet = () => rivals().length === 0
  const isBossRoom = () =>
    run.at === run.castle.boss ||
    run.at === run.castle.lodger ||
    !!nobodyIn(run)
  const isShutIn = () => roomNow().siege?.state === "shut"
  /** Who only runs takes nothing along, and strikes at nobody until a gate is shut. */
  const isRunning = () => !!level.isRunner && !isShutIn() && !isBossRoom()

  const comeIn = () => {
    at = run.at
    sights = []
    path.clear()
    attacks = new Map()
    straying.comeIn()
    drumming.stop()
    ways = waysThrough(run.castle.rooms[at].template, run.heir.hero)
    knownPlaces = placesOf(run, roomNow().pieces.map(atRest))
    progress = { foes: -1, health: 0, props: 0, step: run.step }
    nearest = { steps: Infinity, step: run.step }
    triesUntil = 0
    dashesFar = false
  }

  /**
   * Furniture may have moved, or be in the way as no plan foresees. Whoever gets
   * nowhere looks again, and then does this and that for a while.
   */
  const watchWay = ({ steps }: Goal) => {
    const left = ways.from(steps, run.hero.x, run.hero.y)
    if (run.hero.isGrounded && left < nearest.steps - 5) {
      nearest = { steps: left, step: run.step }
    } else if (run.step - nearest.step > LOST_AFTER) {
      // To look again takes long, so it is done only if tries were in vain too.
      const places =
        triesUntil > 0 ? placesOf(run, roomNow().pieces) : knownPlaces
      if (places !== knownPlaces) {
        ways = waysNow(run)
        dashesFar = true
      }
      knownPlaces = places
      nearest = { steps: Infinity, step: run.step }
      triesUntil = run.step + TRIES_FOR
    }
  }

  /** Whether something still changes in this room. */
  const watchProgress = () => {
    const { props } = roomNow()
    const foes = rivals()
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
  const isWanted = (room: number) => {
    const { isVisited } = run.rooms[room]
    if (level.isHurried) return room === run.castle.boss
    const isLords = room === run.castle.boss
    if (!hasEnough()) return !isVisited && !(homing && isLords && !hasSeenAll())
    const isKnown = waysHomeOf(run).some((way) => way.room === room)
    return isVisited ? isKnown && room !== run.at : !isLords
  }
  /** The door that the lucky one has just run out by. */
  const sideAfterLucky = (): number | null => {
    const { lucky } = run
    if (lucky?.mood !== "flees" || level.isHurried) return null
    const { exits } = run.castle.rooms[run.at]
    return exits.find(({ to }) => to === lucky.room)?.door ?? null
  }
  const sideOnwards = (): number | null => {
    // The lord has fallen, and it goes on as soon as it can.
    if (run.way) return run.way.isOpen && isBossRoom() ? run.way.door : null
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
  /** The door by which it runs from the hunter, if it does. */
  let escape: number | null = null

  /** Spots from which a swing gets at a box, some with a jump. */
  const spotsAt = (goals: Map<number, number>, box: Box, slack = 0) => {
    const { reach } = run.stats
    if (isAtDoor(run, box)) {
      spotsBehindDoor(run, ways.spots, box).forEach((steps, spot) =>
        goals.set(spot, Math.min(goals.get(spot) ?? Infinity, steps)),
      )
      return
    }
    if (run.stats.ownAttack === "foxglove") {
      spotsToCastFrom(run, ways.spots, box).forEach((steps, spot) =>
        goals.set(spot, Math.min(goals.get(spot) ?? Infinity, steps)),
      )
      return
    }
    ways.spots.forEach(({ x, y, rise }, spot) => {
      const aside = Math.max(box.left - x, x - box.right, 0)
      if (aside > reach - 30 + slack) return
      if (box.top > y + 20) return
      // A swing gets a little over the head as well, and one upwards farther.
      const isUnder = aside < run.hero.width / 2 && swingsUp(run)
      // The miller's quickest gets less far than one that he holds.
      const over =
        run.hero.height / 2 + highReach({ ...run.stats, reach: 0 }) - 30
      const above = y - (isUnder ? Math.max(160, over) : 160) - box.bottom
      if (above > rise + slack) return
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
      const { template } = run.castle.rooms[at]
      ways = waysThrough(template, run.heir.hero, ledgesNow(run))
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

  /** The spots that are so far from all foes. If there are none, the farthest will do. */
  const spotsOff = (seen: readonly Foe[], off: number) => {
    const farOf = (at: number) =>
      Math.min(...seen.map((foe) => Math.abs(foe.x - at)))
    const goals = new Map<number, number>()
    ways.spots.forEach(({ x }, spot) => {
      goals.set(spot, Math.max(0, off - farOf(x)) / 4)
    })
    return goals
  }

  const goalNow = (sight: Sight): Goal => {
    const { props, loot } = roomNow()
    const foes = rivals()
    const goals = new Map<number, number>()
    const wayOut = fleeing.door(ways, onwards)
    escape = wayOut
    if (wayOut !== null) {
      const steps = ways.stepsTo(ways.exits[wayOut])
      return { steps, side: wayOut, isFlight: true }
    }
    if (isRunning()) {
      onwards ??= sideOnwards()
      if (straying.hasLeft("door")) {
        onwards = otherSide()
        straying.comeIn()
      }
      if (onwards !== null) {
        const goal = goTo("door", ways.stepsTo(ways.exits[onwards]), onwards)
        return { ...goal, isFlight: true }
      }
    }
    // Whoever runs out with the purse of the family is more than all others here.
    const after = isShutIn() || letsGo.has(at) ? null : sideAfterLucky()
    if (after !== null) {
      const steps = ways.stepsTo(ways.exits[after])
      const isLost = straying.hasLeft("door") || straying.timesFor("door") > 1
      if (isLost) letsGo.add(at)
      onwards = after
      return goTo("door", steps, after)
    }
    if (level.keepsOff && sight.foes.length > 0) {
      const off = spotsOff(sight.foes, level.keepsOff)
      return { steps: ways.stepsTo(off), side: null }
    }
    const climb = climbIn(run)
    if (climb) {
      ways = climb.ways
      return { steps: ways.stepsTo(climb.goals), side: null }
    }
    const isWise = knowsTricks(sight.foes)
    const off = learning?.staysOff() ?? null
    if (off !== null && sight.foes.length > 0) {
      const steps = ways.stepsTo(spotsOff(sight.foes, off))
      return {
        steps,
        side: null,
        isFlight: true,
        watches: sight.foes[0].x,
      }
    }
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
      const lamp = isWise ? lampToStrike(run) : () => null
      for (const way of [1, -1] as const) {
        const box = lamp(way)
        if (!box) continue
        spotsAt(goals, box, 40)
        // From the other side it would only send it away from him.
        const middle = (box.left + box.right) / 2
        ways.spots.forEach(({ x }, spot) => {
          if ((middle - x) * way < 0) goals.delete(spot)
        })
        if (goals.size > 0) return { steps: ways.stepsTo(goals), side: null }
      }
      for (const [spot, steps] of spotsOverPan(run, sight.foes, ways.spots)) {
        goals.set(spot, steps)
      }
      const boxes = foes.flatMap(({ id }) => {
        const seen = sight.foes.find((foe) => foe.id === id)
        if (!seen) return []
        if (!isWise) return boxesOf(seen)
        const instead = strikeAt(run, seen)
        if (instead) return [instead]
        return pageToTurn(run, seen) ?? boxesInstead(run, seen) ?? boxesOf(seen)
      })
      // From some places it just gets there, or the foe comes nearer.
      for (const slack of [0, 40, 160]) {
        if (goals.size === 0) {
          for (const box of boxes) spotsAt(goals, box, slack)
        }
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
      const wanted = loot.filter((one) => !isSpared(run, one))
      for (const { x, y } of isWorthIt ? wanted : []) {
        ways.spots.forEach((spot, i) => {
          const far = Math.hypot(spot.x - x, spot.y - 63 - y)
          if (far < 160) goals.set(i, far / 20)
        })
      }
      for (const { x, y } of wants()) {
        ways.spots.forEach((spot, i) => {
          const far = Math.abs(spot.x - x)
          if (Math.abs(spot.y - y) < 1 && far < 50) goals.set(i, far / 10)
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
    if (!isLeft && !level.isRunner && !isWon(roomNow())) {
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
  const worthOf = (p: Plan, seen: Forecast, goal: Goal, grid: Grid): number => {
    const room = roomNow()
    const { struck, thrown: away } = run.hero
    // To call back what it has thrown in its thoughts must not do so in truth.
    const hero: Hero = {
      ...run.hero,
      craft: clone(run.hero.craft),
      struck: [...struck],
      thrown: away && { ...away, struck: [...away.struck] },
    }
    const bell: Bell | null = bellIn(run, hero)
    const isWise = knowsTricks(seen[0]?.foes ?? [])
    const record = isWise ? recordFor(run, hero) : null
    const lights = lightsIn(run, hero)
    const mind = mindOf(run, hero)
    const stats = statsIn(run, mind)
    const horse = horseIn(run, mind)
    const boat = boatIn(run, mind)
    const swarm = swarmIn(run, mind)
    const ward = wardIn(run, mind)
    const promise = () =>
      ((ward ?? boat)?.promise() ?? 0) + (bell?.promise() ?? 0)
    const promised = promise()
    const landing = landingOn(run, hero)
    const lamp = isWise ? lampToStrike(run) : () => null
    const acrobat = acrobatIn(run, hero)
    const fencer = fencerIn(run, hero)
    const { props } = room
    const imagined = imagine(run, hero, grid)
    let worth = 0
    let isSafeFrom = 0
    let hasRung = false
    let isLoud = false
    const parried: Forecast[number]["shots"][number][] = []
    let isInVain = ducks.includes(p)
    const calm = new Map<number, number>()
    const hurt = (
      plain: number,
      t: number,
      isLight = true,
      /** A "blow" is what somebody strikes, and not that one ran into them or a trap. */
      hit: "shot" | "touch" | "blow" = "touch",
    ) => {
      const damage = plain * (horse?.feels() ?? 1) * bracedFor(run, hero)
      const caught = bell?.take(t, isLight, hit === "blow" ? plain : 0)
      if (caught) {
        isInVain = false
        worth += caught.worth
        const sight = seen[Math.min(t, seen.length - 1)]
        for (const foe of caught.isRung ? (sight?.foes ?? []) : []) {
          calm.set(foe.id, t + (bell?.calms(foe) ?? 0))
        }
        return
      }
      const shield =
        boat?.shields(hit === "shot" ? "shot" : "blow") ??
        swarm?.shields() ??
        null
      if (shield !== null) {
        worth -= shield
        hero.safeSteps = 45
        isSafeFrom = 0
        return
      }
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
    const ringLamp = (box: Box, t: number) => {
      const lit = lamp(hero.facing)
      if (!lit || hasRung || !overlaps(box, lit)) return
      hasRung = true
      worth += STRIKES_LAMP * (1 - t / 130)
    }
    const hitIn = (
      box: Box,
      plain: number,
      t: number,
      how: "swing" | "plunge" | "knack",
      {
        isMighty,
        isPiercing = false,
        stopAt,
        struck: known = hero.struck,
        stops = true,
      }: Partial<ReturnType<typeof weightOf>> &
        Readonly<{
          struck?: number[]
          stops?: boolean
          isPiercing?: boolean
        }> = {},
    ): boolean => {
      let hasHit = false
      const might = bell?.might() ?? 1
      const extra = bell?.pays() ?? 0
      const damage = plain * might + extra
      const sight = seen[Math.min(t, seen.length - 1)]
      const word = record?.strike(box, t, seen.at(-1)?.foes ?? []) ?? 0
      worth += word * (1 - t / 130)
      for (const foe of sight?.foes ?? []) {
        if (foe.isTied) continue
        if (known.includes(foe.id)) continue
        if (!boxesOf(foe).some((one) => overlaps(box, one))) continue
        known.push(foe.id)
        hasHit = true
        const kind = kindOf(foe.kind)
        const way: Direction = hero.facing
        const asIf = { ...run, hero }
        stopAt?.(foe)
        const isStrong =
          isMighty || might > 1 || extra > 0 || !!fencer?.isMighty()
        const isAnswer = isWise && !!kind.counter?.isMet(foe, how, isStrong)
        const isCovered = !isStrong && !isAnswer
        const isGuarded =
          isCovered &&
          !isPiercing &&
          kind.guards?.(foe, asIf, way) &&
          (learning?.knowsGuard(foe) ?? true)
        if (foe.safeSteps > 0 || isGuarded) continue
        const health = left.get(foe.id) ?? foe.health
        const through = (isWise && isCovered && kind.yields?.(foe, how)) || 1
        const soft = (isWise && kind.softness?.(foe)) || 1
        const edge =
          acrobat?.edgeOn(foe) ??
          fencer?.edgeOn(foe) ??
          bell?.edgeOn(foe, t) ??
          1
        // Whoever has heard iron once knows that it is in vain.
        const isIron = foe.kind === "hundredwight" && through < 0.3
        if (isIron) continue
        const dealt = Math.min(health, damage * edge * soft * through)
        left.set(foe.id, health - dealt)
        // Whoever runs doesn't stop for a blow.
        const soon = goal.isFlight ? 0 : 1 - t / 130
        const isLifted =
          isWise &&
          foe.kind === "tollcrab" &&
          foe.mood !== "rest" &&
          LIFTS.includes(foe.attack)
        if (isLifted) worth += LIFT_WORTH * soon
        if (stops && isWise) worth += worthOfFall(foe, box) * soon
        if (stops) worth += worthOfEar(foe, box) * soon
        if (isAnswer) worth += ANSWER_WORTH * soon
        if (level.isTaught && foe.attack === "baits") worth -= BITTEN
        worth += (foe.isWarded ? 4 : dealt * HIT_WORTH) * soon
        if (health > 0 && dealt >= health) worth += FELL_WORTH * soon
        const isTickle =
          !stops || (acrobat?.isTickle(edge) ?? fencer?.isTickle(foe))
        if (health <= dealt) calm.set(foe.id, 1e9)
        else if (kind.weight < 5 && !isTickle)
          calm.set(foe.id, t + (fencer?.isMighty() ? 50 : 18))
      }
      const clapper = sight?.shots.find(
        ({ look, ...shot }) =>
          isWise && SENT_BACK.includes(look) && overlaps(box, boxOf(shot)),
      )
      if (clapper && stops && !hasRung) {
        hasRung = true
        worth += CLAPPER_WORTH * (1 - t / 130)
      }
      if (isWise && sight?.echo && !hasRung && overlaps(box, sight.echo)) {
        hasRung = true
        worth += HOUSE_WORTH * (1 - t / 130)
      }
      const [crab] = sight?.foes ?? []
      const { house } = sight ?? {}
      if (isWise && house && crab && !hasRung && overlaps(box, house)) {
        hasRung = true
        const isItsWay = (crab.x - hero.x) * hero.facing > 0
        if (isItsWay) worth += HOUSE_WORTH * (1 - t / 130)
      }
      const fall =
        isWise && stops && !hasRung
          ? worthOfProp(run, sight?.foes ?? [], box)
          : 0
      if (fall > 0) {
        hasRung = true
        worth += fall * (1 - t / 130)
      }
      const will =
        isWise && stops && !hasRung
          ? worthOfWill(run, sight?.foes ?? [], box)
          : 0
      if (will > 0) {
        hasRung = true
        worth += will * (1 - t / 130)
      }
      if (stops) ringLamp(box, t)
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
        if (known.includes(id) || !overlaps(box, boxOfProp(prop))) continue
        known.push(id)
        hasHit = true
        worth += 2 * (1 - t / 130)
      }
      for (const [i, one] of (goal.boxes ?? []).entries()) {
        if (known.includes(-1 - i) || !overlaps(box, one)) continue
        known.push(-1 - i)
        worth += 6 * (1 - t / 130)
      }
      if (hasHit) bell?.spend()
      return hasHit
    }
    let t = 0
    const longest = seen.length > 0 ? LONGEST : LONGEST_FALL
    for (; t < longest; t += 1) {
      const wasGrounded = hero.isGrounded
      if (t === p.castAt) bell?.duck(t)
      bell?.step(t)
      fencer?.step(seen[Math.min(t, seen.length - 1)])
      const input = inputOf(p, t, hero, stats)
      stepHero(hero, stats, input, grid, events, (what) => {
        if (mind) tellKnack(mind, what)
      })
      // Furniture holds it too, as far as it stays where it is.
      if (imagined && hero.vy >= 0) {
        holdOnLedges(imagined, wasGrounded, NO_RIDE)
        imagined.events.length = 0
      }
      const inSight = seen[Math.min(t, seen.length - 1)]
      const noise: number = isLoud
        ? 0
        : costOfNoise(inSight?.foes ?? [], events)
      isLoud ||= noise > 0
      worth -= noise * (1 - t / 130)
      events.length = 0
      const landed = landing?.(wasGrounded, (later) => {
        return seen[Math.min(t + later, seen.length - 1)]?.foes ?? []
      })
      worth += (landed ?? 0) * (1 - t / 130)
      for (const clang of bell?.clangs(inSight?.foes ?? [], t) ?? []) {
        const { foe, damage, calm: steps } = clang
        const health = left.get(foe.id) ?? foe.health
        const dealt = Math.min(health, damage)
        left.set(foe.id, health - dealt)
        const isFelled = health > 0 && dealt >= health
        worth += (dealt + (isFelled ? FELL_WORTH : 0)) * (1 - t / 130)
        calm.set(foe.id, health <= dealt ? 1e9 : t + steps)
      }
      worth += acrobat?.step(inSight?.foes ?? []) ?? 0
      const passed = doorPassed(ways.plan.doors, hero)
      if (passed >= 0) {
        if (passed === goal.side) return worth - t * STEP_COST
        // The way that it had before is still before it then.
        return worth - 60 + placeWorth(goal, run.hero, 0)
      }
      if (isPlunging(hero)) {
        const { damage, plunge } = blowStats(hero, stats)
        if (hitIn(plungeBox(hero), damage * plunge, t, "plunge")) {
          bounce(hero, stats, events)
          events.length = 0
        }
      }
      const weight = weightOf(run, hero)
      const swing = swingBox(hero, stats)
      if (swing) {
        const { damage } = blowStats(hero, stats)
        const edge = horse?.edge() ?? 1
        if (hitIn(swing, damage * edge, t, "swing", weight)) {
          horse?.hasKicked()
          worth += (boat?.flips() ?? 0) * (1 - t / 130)
          acrobat?.hit()
          fencer?.hit(inSight?.foes ?? [])
        }
      }
      const ride = horse?.ride()
      if (ride && hitIn(ride.box, ride.damage, t, "knack", ride)) {
        const foes = inSight?.foes ?? []
        horse?.hasRidden(foes)
        worth += (horse?.knocks(foes) ?? 0) * (1 - t / 130)
      }
      const leap = horse?.leap(seen[Math.min(t, seen.length - 1)]?.foes ?? [])
      if (leap) {
        const { struck } = leap
        const { length } = struck
        if (hitIn(leap.box, leap.damage, t, leap.how, { struck })) {
          horse?.hasLeapt(struck.slice(length))
        }
      }
      ward?.step(
        (hit) => hitIn(hit.box, hit.damage, t, "knack", hit),
        (door) => {
          worth += slamInPan(run, door, inSight?.foes ?? []) * (1 - t / 130)
        },
      )
      thinkOn(mind)
      const others = seen[Math.min(t, seen.length - 1)]?.foes ?? []
      const stung = swarm?.step(others) ?? 0
      // Her dipper hurts nobody, but it knocks at things as well as any blade.
      const dab = swarm?.dab()
      if (dab) ringLamp(dab, t)
      if (!goal.isFlight) worth += stung * (1 - t / 130)
      for (const thrown of boat?.step(others) ?? []) {
        hitIn(thrown.box, thrown.damage, t + thrown.after, "knack", thrown)
      }
      if (weight.blow) {
        hitIn(weight.blow.box, weight.blow.damage, t, "swing", weight)
      }
      lights?.step(seen[Math.min(t, seen.length - 1)]?.foes ?? [], (one) =>
        hitIn(one.box, one.damage, t, "knack", one),
      )
      if (lights && t === p.castAt)
        worth += plantWorth(run, hero, seen[0]?.foes)
      if (t === p.castAt && run.hero.spellRest <= t && stats.fireflies > 0) {
        const reach: Box = {
          left: hero.facing > 0 ? hero.x : hero.x - 700,
          right: hero.facing > 0 ? hero.x + 700 : hero.x,
          top: hero.y - 260,
          bottom: hero.y + 120,
        }
        const [foe] = seen[Math.min(t, seen.length - 1)].foes.filter((one) =>
          overlaps(reach, boxOf(one)),
        )
        if (foe)
          worth += stats.fireflyDamage * stats.fireflies * HIT_WORTH * 0.8
      }
      const isCasting = t === p.castAt && seen.length > 0 && !goal.isFlight
      const caster = isCasting && casterIn(run)
      if (caster) {
        const cast = caster(run, hero, seen[Math.min(t, seen.length - 1)])
        worth += cast.worth * (1 - t / 130)
        for (const [foe, steps] of cast.calms) calm.set(foe, t + steps)
      }
      const isDashSafe =
        (stats.dashIsSafe && hero.move === "dash") ||
        fencer?.isPassing() ||
        (boat ?? swarm)?.isUnder()
      if (isSafeFrom === 0 && hero.safeSteps === 0 && !isDashSafe) {
        const box = boxOf(hero)
        if (danger && t >= danger.after - 2 && overlaps(box, danger.box)) {
          hurt(15, t)
        }
        const echo = record?.damageIn(t) ?? 0
        if (echo > 0 && !acrobat?.isPassing()) hurt(echo, t)
        const sight = seen[Math.min(t, seen.length - 1)]
        for (const foe of isSafeFrom || acrobat?.isPassing()
          ? []
          : (sight?.foes ?? [])) {
          if ((calm.get(foe.id) ?? -1) >= t || foe.safeSteps > 0) continue
          const { touch } = kindOf(foe.kind)
          const isOff =
            weight.isRolledOver(foe) ||
            acrobat?.hasBlowOf(foe) ||
            bell?.wardsOff(foe) ||
            ward?.isCovered(foe.x) ||
            horse?.isOver(foe)
          if (!hurtsByTouch(foe) || isOff) continue
          if (!harmsOf(foe).some((harm) => overlaps(box, harm))) continue
          hurt(touch, t, true, foe.mood === "strike" ? "blow" : "touch")
          break
        }
        const { house } = sight ?? {}
        if (!isSafeFrom && !hasRung && house && overlaps(box, house)) {
          hurt(HOUSE_DAMAGE, t)
        }
        for (const shot of isSafeFrom ? [] : (sight?.shots ?? [])) {
          if (parried.some((one) => isSameShot(shot, one))) continue
          if (ward?.isCovered(shot.x)) continue
          if (bell?.parries(shot) || ward?.parries(shot)) {
            parried.push(shot)
            worth += PARRY_WORTH
            continue
          }
          if (shot.isDown || !overlaps(box, boxOf(shot))) continue
          hurt(shot.damage, t, true, "shot")
          break
        }
        for (const trap of isSafeFrom ? [] : (sight?.dangers ?? [])) {
          if (!overlaps(box, trap)) continue
          hurt(trap.damage, t, false)
          break
        }
      }
      if (
        isSafeFrom === 0 &&
        hero.safeSteps === 0 &&
        hasSpikes(grid, hero.x - 28, hero.x + 28, hero.y - 1)
      ) {
        hurt(SPIKES_DAMAGE, t, false)
      }
      // It thinks a blow that is held back, or a light that gathers, through to its end.
      const isHeld = (p.gathers || p.attackFor > 1) && hero.move === "swing"
      const looksFar = horse ? LONGEST : LOOKAHEAD
      if (t >= looksFar && hero.isGrounded && !isHeld) break
    }
    // What it has thrown flies on.
    for (let on = t; lights?.isFlying() && on < t + LONGEST; on += 1) {
      lights.fly((one) => hitIn(one.box, one.damage, on, "knack", one))
    }
    // Whoever has seen it knows by now that a wall catches its claw.
    const [crab] = seen[0]?.foes ?? []
    if (isWise && crab?.attack === "scuttle" && crab.mood === "windup") {
      const wide = grid[0].length * CELL
      const toWall = Math.min(hero.x, wide - hero.x)
      worth -= Math.max(0, toWall - LURES_WITHIN) * LURE_WORTH
    }
    // A plan that only stands there gets nowhere.
    if (isInVain) worth -= IN_VAIN_COST
    worth += promise() - promised
    const { watches } = goal
    const isTurned =
      watches !== undefined && (watches - hero.x) * hero.facing < 0
    if (isTurned) worth -= BACK_COST
    return worth + placeWorth(goal, hero, t)
  }

  /** What it costs to get to where it wants to be, from there on. */
  const placeWorth = (
    { steps, side, isFlight }: Goal,
    { x, y }: Hero,
    t: number,
  ) => {
    // One that doesn't know the way from there would rather not go.
    const rest = isInFreePan(run, { x, y })
      ? 0
      : Math.min(3000, ways.from(steps, x, y))
    const haste = isFlight ? FLIGHT_HASTE : side === null ? 1 : 1.5
    return -(t + rest) * STEP_COST * haste
  }

  /** Whether one of its tricks is better than what it would do without. */
  const lookForTrick = (
    plain: Plan,
    ahead: Forecast,
    goal: Goal,
    overlooked: ReadonlySet<number>,
  ): Plan => {
    // To try one is to know all the rules of who is there.
    if (level.tricks === 0 || !knowsTricks(ahead[0].foes)) return plain
    const { hero, spell, pocket } = run
    const canConjure = [spell, pocket].some((one) => one && castsIn(one) >= 1)
    const known = [...TRICKS, ...(canConjure ? CONJURES : [])]
    // In the middle of one, it thinks of going on with it.
    const tricks = isTrick(now) ? [restOf(now, since)] : []
    for (let i = 0; i < level.tricks; i += 1) tricks.push(pick(keeper, known))
    if (hero.knack?.of === "magpie" && isWorthAPress(run)) {
      tricks.push(...THEFTS)
    }
    if (level.tricks > 1) tricks.push(...leavingsIn(run), ...sacksIn(run))
    const imagined = thinkOf(run, ahead, overlooked, draw(keeper, 2 ** 31))
    const worthOfTrying = (p: Plan) =>
      tryOut(imagined, {
        care: level.care,
        lookahead: LOOKAHEAD,
        inputAt: (step, inThought) => inputOf(p, step, inThought, run.stats),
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
    for (const foe of foes) {
      const { id, mood } = foe
      const before = attacks.get(id) ?? { mood: "idle", count: 0 }
      const isNew = mood === "windup" && before.mood !== "windup"
      const count = before.count + (isNew ? 1 : 0)
      attacks.set(id, { mood, count })
      const key = `${at}/${id}/${count}`
      if (!noticed.has(key)) {
        const isMissed = !!learning?.isBehind(foe)
        noticed.set(key, !chance(level.overlooks) && !isMissed)
      }
      if (!noticed.get(key) && (mood === "windup" || mood === "strike")) {
        overlooked.add(id)
      }
      // What it can't read goes on as it is, for all it knows.
      if (learning && !learning.reads(foe)) overlooked.add(id)
    }
    return overlooked
  }

  const think = () => {
    const { hero, stats } = run
    const { foes, pieces } = roomNow()
    let { grid } = roomNow()
    // Only boards break the floor as they are trodden on.
    if (pieces.some(({ kind }) => kind === "boards")) {
      grid = grid.map((cells) => [...cells])
    }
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
      seen.shots.length === 0 &&
      roomNow().traps.length === 0 &&
      seen.foes.every(({ x, y }) => Math.hypot(x - hero.x, y - hero.y) > FAR)
    const overlooked = overlookedIn(seen)
    if (level.goesOn && !isCalm && chance(level.goesOn)) {
      thinkIn = LAPSE
      return
    }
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
    const isRested = canDash(hero, run.stats)
    const more = [
      ...ups(run, goal.boxes ?? seen.foes.map(boxOf), isUp),
      ...(isRested ? dashes : []),
      ...(isRested && dashesFar ? (isUp ? lateDashes : farJumps) : []),
      ...(!isCalm && bellIn(run)?.isReady ? ducks : []),
      ...(stats.fireflies > 0 && hero.spellRest < 6 && !isCalm ? casts : []),
      ...(casterIn(run) && !isCalm ? casts : []),
      ...(stats.ownAttack === "foxglove" && !isCalm ? casts : []),
    ]
    const own =
      run.heir.hero === "doorward"
        ? { ground: wardOnGround, air: wardInAir }
        : OWN_PLANS[run.heir.hero]
    // There is nothing to hit on the way to a door.
    const isIdle = isCalm && !goal.boxes && roomNow().props.length === 0
    const all = [...plans, ...more, ...(own?.[isUp ? "air" : "ground"] ?? [])]
      .filter(({ attackAt }) => !isIdle || attackAt === NEVER)
      .filter((p) => !isTollInVain(run, p))
    thinkIn = Math.max(level.thinksEvery, isCalm ? 20 : 0)
    if (isCalm || run.step - progress.step > LOST_AFTER) watchWay(goal)
    if (chance(run.step < triesUntil ? 0.7 : level.slips)) {
      since = 0
      now = all[draw(keeper, all.length)]
      return
    }
    let best = -Infinity
    let plain: Plan = now
    for (const p of all) {
      const worth = worthOf(p, ahead, goal, grid)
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
    // Nobody ducks just when they mean to.
    if (ducks.includes(now)) {
      const late = Math.round(giveOrTake(level.reaction / 3))
      now = { ...now, castAt: Math.max(0, now.castAt + late) }
      thinkIn = Math.max(thinkIn, now.castAt + 4)
    }
  }

  return {
    givenUp,
    input() {
      if (run.at !== at) {
        comeIn()
        onwards = null
        escape = null
      }
      learning?.watch()
      const { hero, step } = run
      if (run.homeward.ride) return NO_INPUT
      if (run.finds.offer) return gifts.choose(run.finds.offer)
      path.set(step, { x: hero.x, y: hero.y })
      if (run.freeze > 0) return hero.held
      const reaching = isQuiet() && escape === null ? gifts.reach() : null
      if (reaching) {
        thinkIn = 0
        return reaching
      }
      const press = pressAt(run, escape ?? onwards)
      if (press) {
        thinkIn = 0
        return press
      }
      const beat = drumming.top() ? drum() : null
      if (beat) {
        thinkIn = 0
        return beat
      }
      if (fishesNow(run)) {
        thinkIn = 0
        return { ...NO_INPUT, spell: true }
      }
      const hasLanded = hero.isGrounded && now.jumpAt < since && since > 6
      if (thinkIn <= 0 || (hasLanded && thinkIn > 1 && now.jumpAt < NEVER))
        think()
      const input = inputOf(now, since, hero, run.stats)
      since += 1
      thinkIn -= 1
      if (input.spell && !isWorthAPress(run)) return { ...input, spell: false }
      return wantsKnack(run) ? { ...input, spell: !hero.held.spell } : input
    },
  }
}
