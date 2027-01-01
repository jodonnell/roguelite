import { MANY_GONE, sinceOf } from "@/src/sim/almanac"
import { boxOf, overlaps } from "@/src/sim/body"
import { type CandleName, candleNames } from "@/src/sim/candles"
import { castsOf, freshSpell } from "@/src/sim/conjure"
import { chronicle } from "@/src/sim/deeds/stepDeeds"
import { enterRoom } from "@/src/sim/doors"
import type { Known } from "@/src/sim/folk/folk"
import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { mostLit } from "@/src/sim/gate"
import { CELL } from "@/src/sim/grid"
import { harmOf } from "@/src/sim/help"
import { drawRingers, type Ringer, statsOf } from "@/src/sim/ringers"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import {
  type Ancestor,
  buy,
  costOf,
  createLegacy,
  endRun,
  leftOf,
  type Legacy,
  startColorOf,
  isHome,
} from "@/src/sim/legacy"
import { draw, seedRandom } from "@/src/sim/random"
import type { QuirkName } from "@/src/sim/quirks"
import { knownPrints, outfitOf } from "@/src/sim/gear/wardrobe"
import type { Worn } from "@/src/sim/gear"
import type { KnownPrints } from "@/src/sim/gear/bag"
import { addCompany } from "@/src/sim/company"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import {
  gridWith,
  readPicture,
  type RoomTemplate,
} from "@/src/sim/rooms/template"
import type { IdeaName } from "@/src/sim/ideas"
import { withIdea } from "../sim/play"
import { partOfLord } from "@/src/sim/parts"
import { onward } from "@/src/sim/descent"
import { startRun, stepRun } from "@/src/sim/run"
import { FIRST_RINGER } from "@/src/sim/firstCastle"
import type { Left } from "@/src/sim/leftBehind"
import { type SpellName, spells } from "@/src/sim/spells"
import type { ShotLook } from "@/src/sim/shots"
import { callHunter, canCall } from "@/src/sim/hunter/bell"
import type { Hoard } from "@/src/sim/hunter/hoard"
import type { Remembered } from "@/src/sim/revenge/memory"
import { isWon } from "@/src/sim/room"
import { isInSight } from "@/src/sim/sight"
import type { Luck } from "@/src/sim/lucky/luck"
import type { Run } from "@/src/sim/state"
import type { GameEvent } from "@/src/sim/events"
import { kindOf } from "@/src/sim/stepFoes"
import { trapKind } from "@/src/sim/stepTraps"
import { type Levels, type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { WeaponName } from "@/src/sim/weapons"
import { visitWardrobe } from "./dress"
import { fairStepsOf, timeUsed } from "@/src/sim/clearing"
import { goldFor, goldInProp } from "@/src/sim/loot"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { PROPS } from "@/src/sim/props"
import { HANDS } from "../tester/hands"
import { daresToCall } from "./fleeing"
import { beginRun, createMemory, type Memory } from "./learning"
import { createBot, type Level, type LevelName, LEVELS } from "./bot"

type Visit = {
  room: RoomName
  steps: number
  lost: number
  healed: number
  /** What cakes would have given back, had it all been wanted. */
  byCakes: number
  /** How many screens it is from the start. */
  away: number
  isBoss: boolean
  isCleared: boolean
  /** Which of the rooms with foes it was: 1 is the first. The boss has none. */
  fight: number
  /** How many foes held it, with those that came later. */
  foes: number
  /** For how many steps it was fought in. */
  fought: number
  screens: number
  /** How long it should take this hero, and took it from the first blow on, in seconds. */
  fair: number
  took: number | null
}
/** So long after a blow or an attack it still counts as a fight. */
const FIGHT_LASTS = 90

/** Whether blows fall, or somebody who is seen is about to deal one. */
const isStruggle = (run: Run) =>
  run.events.some(({ type }) => type === "foeHit" || type === "heroHurt") ||
  run.rooms[run.at].foes.some(
    (foe) =>
      (foe.mood === "windup" || foe.mood === "strike") && isInSight(foe, run),
  )

/**
 * Where gold came from, as it came to light: from foes, from what breaks, and how much of
 * that in rooms with foes, and from clearing rooms. Not all of it is picked up.
 */
type Sources = {
  foes: number
  things: number
  held: number
  cleared: number
  quick: number
}

const noteGold = (run: Run, sources: Sources) => {
  const room = run.rooms[run.at]
  for (const event of run.events) {
    if (event.type === "foeFell" && event.rank !== "copy") {
      sources.foes += goldFor(run, kindOf(event.kind).gold)
    }
    if (event.type === "propHit" && event.isBroken) {
      const kind = PROPS[event.prop]
      const gold = goldFor(run, goldInProp(run, kind))
      sources.things += gold
      if (!kind.isDare && room.lostFoes > 0) sources.held += gold
    }
    if (event.type === "cleared" || event.type === "quick") {
      sources[event.type] += event.gold
    }
  }
}

/** Notes how long it took to clear a room, in the step in which it is done. */
const noteTime = (run: Run, visit: Visit) => {
  if (run.events.every(({ type }) => type !== "cleared")) return
  visit.fair = fairStepsOf(run) / STEPS_PER_SECOND
  visit.took = visit.fair * timeUsed(run)
}

type Hurt = {
  by: string
  room: RoomName
  damage: number
  /** The hero ran into a foe that wasn't striking, and that it wasn't thrown by. */
  isTouch: boolean
}

/** How it went in one part of the castle. */
type Leg = Readonly<{
  part: number
  steps: number
  gold: number
  roomsCleared: number
  /** What it had as it came in, before the lord and after it, as a part of all. */
  healthAtStart: number
  isAtBoss: boolean
  healthAtBoss: number
  bossSteps: number
  hasBeaten: boolean
  healthLeft: number
  /** What the hunter did, if there was one. */
  hunter: Readonly<{
    /** With how much gold the hero was, each time that it came. */
    came: readonly number[]
    shaken: number
    /** How often it was in the room of the hero in its own shape. */
    met: number
    lost: number
    isBeaten: boolean
  }> | null
  /** Where its blueprint was, and whether anybody came by and had it. */
  print: Readonly<{
    by: "treasure" | "guards"
    away: number
    isSeen: boolean
    isFound: boolean
  }> | null
}>

/** What came of one run. */
type Result = Readonly<{
  hero: HeroName
  quirk: QuirkName
  ending: "won" | "home" | "fallen" | "lost"
  steps: number
  /** What it had on it at the end, and what of that came home. */
  gold: number
  brought?: number
  /** For how long it fought before the boss, and in how many halls. */
  foughtSteps: number
  fights: number
  roomsSeen: number
  /** Halls, treasure and all that it has cleared. */
  roomsCleared: number
  /** The room of the boss that this castle has. */
  boss: RoomName
  isAtBoss: boolean
  bossSteps: number
  bossLeft: number
  /** What it had when it came to the boss. */
  healthAtBoss: number
  killer: string
  /** The most health that it can have. */
  health: number
  visits: readonly Visit[]
  sources: Sources
  hurts: readonly Hurt[]
  met: Readonly<Record<string, number>>
  /** Which of the things that only some castles hold were in this one. */
  holds: readonly string[]
  /** It fell while gates were shut. */
  fellBesieged: boolean
  givenUp: readonly RoomName[]
  /** Each part that it has come to. */
  legs: readonly Leg[]
  upgrades: number
  /** What it wore at the end, by name and tier. */
  worn: readonly string[]
  /** What the hunter had of the family before this run, and after it. */
  hoard: Readonly<{ before: number; after: number; cunning: number }>
  /** The blueprints that it had on it in the end, and whether it got home with them. */
  prints: number
  isSafe: boolean
  /** What the workshop has made before this run. */
  made: number
  /** How much gold its family had spent before this run. */
  spent?: number
}>

/** A run that isn't over by then has got stuck. */
const LONGEST = 12 * 60 * 60

const THROWN_BY: Partial<Record<ShotLook, string>> = {
  bell: "tollcrab",
  blot: "sloshpot",
  broth: "butlerfly",
  chick: "battledore",
  button: "eiderdowager",
  mothball: "tallboyar",
  chip: "tollcrab",
  clapper: "tollcrab",
  cloche: "butlerfly",
  groan: "the pair",
  down: "eiderdowager",
  honk: "eiderdowager",
  knell: "tollcrab",
  pillow: "eiderdowager",
  plate: "butlerfly",
  pudding: "butlerfly",
  puddle: "puddlewick",
  puff: "huffkin",
  quaver: "treble",
  squeal: "treble",
  quill: "eiderdowager",
  crown: "vespergilt",
  florin: "vespergilt",
  keepsake: "vespergilt",
  hoot: "eavesdropper",
  seed: "dandelord",
  spoon: "notarantula",
  shard: "tollcrab",
  slate: "sockdolager",
  ounce: "hundredwight",
  tome: "hushpuppet",
  wave: "tollcrab",
}

/** What has just hurt the hero. */
const culpritOf = (
  run: Run,
  { damage, foe: id }: Extract<GameEvent, { type: "heroHurt" }>,
): string => {
  const box = boxOf(run.hero)
  const more = run.stats.harm * run.stats.tender
  const isIt = (harm: number) => harmOf(run, harm * more) === damage
  const foe = run.rooms[run.at].foes.find((one) => one.id === id)
  if (foe) return foe.kind
  const still = run.shots.find(
    (shot) => isIt(shot.damage) && overlaps(box, boxOf(shot)),
  )
  if (still) return THROWN_BY[still.look] ?? still.look
  for (const event of run.events) {
    if (event.type !== "burst") continue
    const thrower = THROWN_BY[event.shot]
    if (thrower) return thrower
  }
  const trap = run.rooms[run.at].traps.find(
    ({ kind, mood }) => mood === "strike" && isIt(trapKind(kind).damage),
  )
  if (trap) return trap.kind
  return "spikes"
}

export type Setting = Readonly<{
  random: number
  ringer: Ringer
  levels: Levels
  level: LevelName
  candles?: readonly CandleName[]
  /** What it sets out in, and the blueprints that the family has. */
  worn?: Worn
  prints?: KnownPrints
  /** And its weapon, if not its own. */
  weapon?: WeaponName
  /** How many ringers went before, and what the last has left. Without it, all is open. */
  gone?: number
  left?: Left
  /** The family has never sent this hero before. */
  isNew?: boolean
  color?: number
  /** Only the part of the castle that ends with this boss, if it is said. */
  boss?: RoomName
  /** The part that it sets out in, and the last. Without it, it is the whole castle. */
  part?: number
  last?: number
  /** What the boss has thought of. */
  idea?: IdeaName
  /** How much gold the family lacks for what it wants next, and when it goes home. */
  lacks?: number
  greed?: Greed
  /** It looks into all rooms before it goes to the lord, and never goes home. */
  looksAround?: boolean
  /** The farthest part that the family has come to. */
  deepest?: number
  /**
   * It is over as soon as it is in the hall of the first lord, or once that lord is
   * beaten: then it is home with all that it has.
   */
  until?: "hall" | "beaten"
  /** It runs past all that it can. */
  isRunner?: boolean
  /** What it has found before it goes in. */
  finds?: readonly FindName[]
  /** Whether it lures foes to what stands in rooms. */
  hasLures?: boolean
  /** Who felled the last ringer, and what it has of that one. */
  luck?: Luck
  /** What the hunter has of the gold of the family. */
  hoard?: Hoard
  remembered?: Remembered
  /** What the folk know of the family. Without it, none of them is there. */
  known?: Known
  /** What is to be tried out with this level. */
  knobs?: Partial<Level>
  /** What it has learnt by now, if it learns. It learns more meanwhile. */
  memory?: Memory
  /** Sees each step that it has played. */
  watch?: (run: Run, input: Input) => void
  /** What is to be known of the castle before anybody has done anything in it. */
  look?: (run: Run) => unknown
}>

const strikingIn = ({ rooms, at }: Run) =>
  rooms[at].foes.filter(({ mood }) => mood === "strike").map(({ id }) => id)

const healthOfBosses = (run: Run) =>
  run.rooms[run.castle.boss].foes
    .filter(({ kind }) => kindOf(kind).isBoss)
    .reduce((sum, { health }) => sum + health, 0)

export const levelOf = ({
  level,
  knobs,
}: Pick<Setting, "level" | "knobs">): Level => ({ ...LEVELS[level], ...knobs })

export const startWith = ({
  random,
  ringer,
  levels,
  boss,
  part = 0,
  last,
  candles,
  worn = {},
  prints = {},
  weapon,
  gone,
  left,
  isNew,
  color = 0,
  known,
  hoard,
  remembered,
  luck,
}: Setting): Run => {
  const only = boss ? partOfLord(boss) : -1
  return startRun({
    random,
    ringer,
    levels,
    stats: statsOf(ringer, levels, { worn, weapon }),
    weapon,
    color,
    candles,
    hoard,
    remembered,
    luck,
    gear: { worn, known: prints },
    // One that isn't open yet would never be found.
    ...(boss ? {} : { gone, left, known, isNew }),
    part: only < 0 ? part : only,
    last: only < 0 ? last : only,
    lord: only < 0 ? undefined : boss,
  })
}

/** When a bot goes home: never, once it is worth it and risky, or at once. */
export type Greed = "greedy" | "sensible" | "timid"
const HURT_ENOUGH = 0.5
const RISKY: Readonly<Record<Exclude<Greed, "greedy">, number>> = {
  sensible: HURT_ENOUGH,
  timid: 2,
}

/**
 * Whoever is strong enough, and comes by its bell, calls the hunter. One that learns
 * doesn't: the player who was watched never did, and it would lose that again and again.
 */
const ring = (run: Run) => {
  const bell = run.rooms[run.at].pieces.find(({ kind }) => kind === "purseBell")
  if (bell && canCall(run) && daresToCall(run)) callHunter(run, bell)
}

const partOfHealth = ({ hero, stats }: Run) => hero.health / stats.health

export const playRun = (setting: Setting) => {
  const { random, ringer, levels } = setting
  const { lacks, greed = "sensible", deepest = 0 } = setting
  let run = startWith(setting)
  const first = setting.look?.(run)
  for (const find of setting.finds ?? []) giveFind(run, find)
  const keeper = { random: seedRandom(random + 7) }
  beginRun(setting.memory, ringer.hero)
  const visits: Visit[] = []
  const hurts: Hurt[] = []
  const met: Record<string, number> = {}
  const legs: Leg[] = []
  const givenUp: RoomName[] = []
  const sources = { foes: 0, things: 0, held: 0, cleared: 0, quick: 0 }
  let foughtSteps = 0
  let fights = 0
  let bossLeft = 0

  /** Plays this part to its end, and tells whether another one comes. */
  const playPart = (): boolean => {
    const { began, gold } = run
    const healthAtStart = partOfHealth(run)
    const bossHealth = healthOfBosses(run)
    const bot = createBot(
      run,
      setting.isRunner
        ? { ...levelOf(setting), isRunner: true, isHurried: true }
        : levelOf(setting),
      keeper,
      setting.hasLures,
      undefined,
      setting.looksAround
        ? { isWorthIt: () => false, isRisky: () => false, isShy: true }
        : lacks === undefined || greed === "greedy"
          ? null
          : {
              // A blueprint is lost in a fall, so it is worth it as well.
              isWorthIt: () => run.gold >= lacks || run.gear.prints.length > 0,
              isRisky: () => partOfHealth(run) < RISKY[greed],
              isShy: run.part >= deepest,
            },
      setting.memory,
    )
    const here = new Map<number, Visit>()
    const fought = new Set<number>()
    let health = run.hero.health
    let bossSteps = 0
    let sinceBlow = Infinity
    let healthAtBoss = 0
    let next = run
    const { hunter } = run
    const wasHunted = !!hunter && !hunter.isBeaten
    const came: number[] = []
    const shakenBefore = hunter?.shaken ?? 0
    const huntsBefore = hunter?.hunts ?? 0
    let faced = 0
    let lostToHunter = 0
    const hangs = run.gear.due ?? run.gear.lying[0]?.room ?? null
    const by = run.gear.due === null ? "treasure" : "guards"
    let isFound = false
    while (!run.ending && next === run && run.step - began < LONGEST) {
      const { at } = run
      if (setting.until === "hall" && visits.at(-1)?.isBoss) break
      const isLords = at === run.castle.boss
      let visit = here.get(at)
      if (!visit) {
        const isFight = !isLords && run.rooms[at].lostFoes > 0
        visit = {
          room: run.castle.rooms[at].template,
          steps: 0,
          lost: 0,
          healed: 0,
          byCakes: 0,
          away: run.castle.rooms[at].away,
          isBoss: isLords,
          isCleared: false,
          fight: isFight
            ? 1 + visits.filter(({ fight }) => fight > 0).length
            : 0,
          foes: run.rooms[at].lostFoes,
          fought: 0,
          screens: run.rooms[at].screens.length,
          fair: 0,
          took: null,
        }
        here.set(at, visit)
        visits.push(visit)
        for (const { kind } of run.rooms[at].foes)
          met[kind] = (met[kind] ?? 0) + 1
      }
      if (isLords) {
        if (bossSteps === 0) healthAtBoss = partOfHealth(run)
        if (!run.way) bossSteps += 1
      }
      if (hunter && !hunter.isCalled && !levelOf(setting).learns) ring(run)
      const striking = new Set(strikingIn(run))
      const input = bot.input()
      stepRun(run, input)
      setting.watch?.(run, input)
      for (const id of strikingIn(run)) striking.add(id)
      visit.steps += 1
      visit.isCleared = isWon(run.rooms[at])
      noteTime(run, visit)
      noteGold(run, sources)
      sinceBlow = isStruggle(run) ? 0 : sinceBlow + 1
      if (!isLords && sinceBlow < FIGHT_LASTS) {
        foughtSteps += 1
        visit.fought += 1
        fought.add(at)
      }
      let left = health
      if (hunter && hunter.hunts > huntsBefore + came.length)
        came.push(run.gold)
      if (hunter?.foe.attack === "dons" && hunter.foe.moodSteps === 1)
        faced += 1
      for (const event of run.events) {
        if (event.type === "printTaken" && at === hangs) isFound = true
        if (event.type === "cake") visit.byCakes += event.value
        if (event.type !== "heroHurt") continue
        const damage = Math.min(event.damage, health)
        left -= damage
        visit.lost += damage
        const by = culpritOf(run, event)
        if (by === "vespergilt") lostToHunter += damage
        const { foe, shot } = event
        const isStruck = foe !== undefined && striking.has(foe)
        const isTouch = foe !== undefined && !shot && !isStruck
        hurts.push({ by, room: visit.room, damage, isTouch })
      }
      // The last blow often takes more than there was.
      visit.healed += Math.max(0, run.hero.health - Math.max(0, left))
      health = run.hero.health
      next = onward(run)
    }
    // What the boss leaves is gathered while the end is shown.
    for (let i = 0; run.ending === "won" && i < 200; i += 1) {
      stepRun(run, { ...run.hero.held, attack: false, jump: false })
    }
    const isAtBoss = here.has(run.castle.boss)
    const hasBeaten = run.ending === "won" || run.way !== null
    fights += fought.size
    givenUp.push(
      ...[...bot.givenUp].map((room) => run.castle.rooms[room].template),
    )
    bossLeft = isAtBoss ? healthOfBosses(run) / bossHealth : 0
    legs.push({
      part: run.part,
      steps: run.step - began,
      gold: run.gold - gold,
      roomsCleared: [...here.values()].filter((v) => v.isCleared).length,
      healthAtStart,
      isAtBoss,
      healthAtBoss,
      bossSteps,
      hasBeaten,
      healthLeft: hasBeaten ? partOfHealth(run) : 0,
      hunter: wasHunted
        ? {
            came,
            shaken: hunter.shaken - shakenBefore,
            met: faced,
            lost: lostToHunter,
            isBeaten: hunter.isBeaten,
          }
        : null,
      print:
        hangs === null
          ? null
          : {
              by,
              away: run.castle.rooms[hangs].away,
              isSeen: here.has(hangs),
              isFound,
            },
    })
    if (next === run || setting.until === "hall") return false
    if (setting.until === "beaten") {
      run.ending = "home"
      return false
    }
    run = next
    return true
  }
  while (playPart());

  const last = legs[legs.length - 1]
  const result: Result = {
    hero: ringer.hero,
    quirk: ringer.quirk,
    ending: run.ending ?? "lost",
    steps: run.step,
    gold: run.gold,
    foughtSteps,
    fights,
    roomsSeen: visits.length,
    roomsCleared: visits.filter((v) => v.isCleared).length,
    boss: run.castle.rooms[run.castle.boss].template,
    isAtBoss: last.isAtBoss,
    bossSteps: last.bossSteps,
    bossLeft,
    healthAtBoss: last.healthAtBoss,
    killer:
      run.ending === "fallen"
        ? run.felledBy && "kind" in run.felledBy
          ? run.felledBy.kind
          : (hurts.at(-1)?.by ?? "")
        : "",
    health: run.stats.health,
    visits,
    sources,
    holds: [...new Set([...(run.past?.attractions ?? []), ...run.holds])],
    fellBesieged:
      run.ending === "fallen" && run.rooms[run.at].siege?.state === "shut",
    hurts,
    met,
    givenUp,
    legs,
    upgrades: sum(Object.values(levels)),
    prints: run.gear.prints.length,
    isSafe: isHome(run),
    worn: Object.values(run.gear.worn).map(
      ({ piece, tier }) => `${piece} ${tier}`,
    ),
    hoard: {
      before: setting.hoard?.gold ?? 0,
      after: run.hoard.gold,
      cunning: run.hoard.cunning,
    },
    made: 0,
  }
  return { run, result, first }
}

/** To see what the lucky one gives a family, it can be left at home: `NO_LUCKY=1`. */
const luckNow = ({ luck }: Legacy): Luck | undefined =>
  process.env.NO_LUCKY ? undefined : luck

/** Longer than anybody takes to clear a room. */
const LONGEST_VISIT = 100 * 60
/** The room is as far from the start as this: it has company. */
const AWAY = 4
const BOLDNESS = 0.5

/** Fights in one room alone, unhurt when it comes in, and tells what did the harm. */
export const playRoom = (setting: Setting, name: RoomName) => {
  const run = startWith(setting)
  const template: RoomTemplate = rooms[name]
  const plan = readPicture(template)
  const at = run.at === 0 ? 1 : 0
  const room = createRoom(plan, plan.doors, 0, template.furniture)
  const keeper = { random: seedRandom(setting.random + 7) }
  room.boldness = BOLDNESS
  addCompany(keeper, room, plan, {
    away: AWAY,
    gone: MANY_GONE,
    isCrowded: false,
  })
  run.rooms[at] = room
  // All of its doors are walled up behind the hero.
  const castleRooms = run.castle.rooms.map((one, i) =>
    i === at ? { ...one, template: name, exits: [] } : one,
  )
  Object.assign(run, { castle: { ...run.castle, rooms: castleRooms } })
  const sides = plan.doors.flatMap(({ side }, i) =>
    side === "left" || side === "right" ? [i] : [],
  )
  enterRoom(run, at, sides[draw(keeper, sides.length)])
  room.grid = gridWith(plan, [])
  const lures = setting.hasLures
  const bot = createBot(run, LEVELS[setting.level], keeper, lures)
  const harm = { all: 0, byThings: 0, toDazed: 0 }
  let lost = 0
  let setOff = 0
  let felled = 0
  while (!run.ending && room.foes.length > 0 && run.step < LONGEST_VISIT) {
    const before = room.foes.map((foe) => ({ foe, was: foe.health }))
    const dazed = before.filter(({ foe }) => foe.dazedSteps > 0)
    stepRun(run, bot.input())
    const lostBy = ({ foe, was }: (typeof before)[number]) =>
      was - Math.max(0, foe.health)
    harm.all += before.reduce((sum, one) => sum + lostBy(one), 0)
    harm.toDazed += dazed.reduce((sum, one) => sum + lostBy(one), 0)
    for (const event of run.events) {
      if (event.type === "crushed") {
        harm.byThings += event.harm
        if (!room.foes.some(({ id }) => id === event.foe)) felled += 1
      }
      if (event.type === "furniture" && event.what === "warns") setOff += 1
      if (event.type === "heroHurt") lost += event.damage
    }
  }
  const isCleared = room.foes.length === 0
  return { room: name, harm, lost, setOff, felled, isCleared, steps: run.step }
}

/** How a fight went that began at the door of the boss. */
type Fight = Readonly<{
  isWon: boolean
  steps: number
  hits: number
  /** What was left of the boss, and of the hero. */
  left: number
  kept: number
}>

/** Nobody hammers on for longer than this. */
const LONGEST_FIGHT = 5 * 60 * 60

/** From so near, a spell gets at a foe. */
const CASTS_WITHIN = 5 * CELL

/**
 * Whether somebody would cast the found spell now: at once if a foe is ahead and
 * near, or, if it is to turn a hurt back, as soon as that was noticed.
 */
const createCaster = (run: Run, { reaction }: { reaction: number }) => {
  let hurtAt = -Infinity
  return (): boolean => {
    const { hero, spell, events, step } = run
    if (events.some(({ type }) => type === "heroHurt")) hurtAt = step
    if (!spell || castsOf(run) < 1 || step % 2 > 0) return false
    if (spells[spell.name].isReflex) {
      const since = step - hurtAt
      return since >= reaction && since < 3 * reaction
    }
    return run.rooms[run.at].foes.some(
      ({ x, y }) =>
        (x - hero.x) * hero.facing > 0 &&
        Math.hypot(x - hero.x, y - hero.y) < CASTS_WITHIN,
    )
  }
}

/** Goes straight to the boss, unhurt: with a bot, or with hands that only mash. */
export const playBoss = (
  setting: Setting,
  hands: LevelName | "mashing",
  spell?: SpellName,
): Fight => {
  const run = startWith(setting)
  if (spell) run.spell = freshSpell(spell)
  const { rooms, boss } = run.castle
  const [{ door }] = rooms[boss].exits
  const health = healthOfBosses(run)
  enterRoom(run, boss, door)
  if (setting.idea) withIdea(run, setting.idea)
  const keeper = { random: seedRandom(setting.random + 7) }
  const bot = hands === "mashing" ? null : createBot(run, LEVELS[hands], keeper)
  const mash = HANDS.mashing(keeper)
  const casts = bot && createCaster(run, LEVELS[setting.level])
  let hits = 0
  // Only the last lord ends a run. After any other the winner would walk on, and on the
  // way down no step is counted.
  const isOver = () => run.ending || run.rooms[boss].foes.length === 0
  while (!isOver() && run.step < LONGEST_FIGHT) {
    stepRun(run, bot ? { ...bot.input(), conjure: !!casts?.() } : mash(run))
    hits += run.events.filter(({ type }) => type === "heroHurt").length
  }
  const left = healthOfBosses(run) / health
  const kept = Math.max(0, run.hero.health / run.stats.health)
  const isWon = run.ending === "won" || (!run.ending && left === 0)
  return { isWon, steps: run.step, hits, left, kept }
}

/** Rooms of all kinds in which the hunter is met: even ones, and some with ledges. */
const DUEL_ROOMS = [
  "dryDock",
  "twoStairs",
  "toadstools",
  "honeyCellar",
] as const

/** How it went between somebody who doesn't run and the hunter. */
type Duel = Fight &
  Readonly<{
    /** How often it broke off, and whether the hero had stood that the first time. */
    fled: number
    hasStoodOne: boolean
    /** How long the first meeting took. */
    firstSteps: number
    /** What it was hit by. */
    by: Readonly<Record<string, number>>
  }>

/**
 * Has somebody fight the hunter to the end, unhurt at first and with no way out. If it
 * breaks off it is sent back at once, so this is harder than the same in a castle.
 */
export const playDuel = (
  setting: Setting,
  hands: LevelName | "mashing",
  gold: number,
  isTaught = false,
): Duel => {
  const run = startWith({ ...setting, gone: setting.gone ?? 2 })
  const name = DUEL_ROOMS[setting.random % DUEL_ROOMS.length]
  const template: RoomTemplate = rooms[name]
  const plan = readPicture(template)
  const at = run.at === 0 ? 1 : 0
  run.rooms[at] = createRoom(plan, plan.doors, 0, template.furniture)
  const castleRooms = run.castle.rooms.map((one, i) =>
    i === at ? { ...one, template: name, exits: [] } : one,
  )
  Object.assign(run, { castle: { ...run.castle, rooms: castleRooms } })
  const side = plan.doors.findIndex(
    (door) => door.side === "left" || door.side === "right",
  )
  enterRoom(run, at, side)
  run.rooms[at].grid = gridWith(plan, [])
  const { hunter } = run
  if (!hunter) throw new Error("Nobody hunts here")
  const { foe } = hunter
  const health = foe.health
  const come = () => Object.assign(hunter, { mood: "hunts", fresh: foe.health })
  hunter.room = at
  come()
  const keeper = { random: seedRandom(setting.random + 7) }
  const bot =
    hands === "mashing"
      ? null
      : createBot(run, { ...LEVELS[hands], isStubborn: true, isTaught }, keeper)
  const mash = HANDS.mashing(keeper)
  const by: Record<string, number> = {}
  let [hits, fled, firstSteps] = [0, 0, 0]
  while (!run.ending && !hunter.isBeaten && run.step < LONGEST_FIGHT) {
    // It smells the same all the time, whatever falls out of it.
    run.gold = gold
    const { attack } = foe
    stepRun(run, bot ? bot.input() : mash(run))
    for (const { type } of run.events) {
      if (type !== "heroHurt") continue
      hits += 1
      by[attack] = (by[attack] ?? 0) + 1
    }
    if (hunter.mood === "hunts" || hunter.isBeaten) continue
    fled += run.events.some((e) => e.type === "hunter" && e.what === "flees")
      ? 1
      : 0
    firstSteps ||= run.step
    come()
  }
  return {
    isWon: hunter.isBeaten,
    steps: run.step,
    hits,
    left: Math.max(0, foe.health) / health,
    kept: Math.max(0, run.hero.health / run.stats.health),
    fled,
    hasStoodOne: fled > 0 || hunter.isBeaten,
    firstSteps: firstSteps || run.step,
    by,
  }
}

const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0)
const namesOf = (all: typeof upgrades) => Object.keys(all) as UpgradeName[]

/** Buys as somebody does who takes what can be had, and likes some more. */
export const shop = (legacy: Legacy, takesEggs = true) => {
  for (;;) {
    const names = namesOf(upgrades).filter((name) => {
      if (!takesEggs && name.endsWith("Comes")) return false
      const cost = costOf(legacy, name)
      return cost !== null && cost <= legacy.gold
    })
    if (names.length === 0) return
    buy(legacy, names[draw(legacy, names.length)])
  }
}

/** So many have to go before one for whom all upgrades are open. */
const GONE_FOR_ALL = Math.max(
  ...namesOf(upgrades).map((name) => sinceOf("upgrade", name)),
)
const HERO_NAMES = Object.keys(heroes) as HeroName[]
const ANCESTOR: Ancestor = {
  name: "Bot",
  hero: "bellguard",
  quirk: "storyteller",
  gold: 0,
  rooms: 1,
  hasWon: false,
}

/** The upgrades that somebody has whose family has spent this much gold. */
export const outfitFor = (gold: number, seed: number): Levels => {
  const legacy = createLegacy(seed)
  // Nobody buys anything before the first ringer has fallen.
  // One of each kind is among them, so that every branch is there.
  legacy.family = Array.from({ length: GONE_FOR_ALL }, (_, i) => ({
    ...ANCESTOR,
    hero: HERO_NAMES[i % HERO_NAMES.length],
  }))
  legacy.deepest = 1
  legacy.gold = gold
  // Another hero makes this one no stronger.
  shop(legacy, false)
  return legacy.levels
}

/** What the family lacks for the cheapest thing that it could buy. */
const lackOf = (legacy: Legacy) => {
  const costs = namesOf(upgrades).map((name) => costOf(legacy, name))
  const least = Math.min(...costs.map((cost) => cost ?? Infinity))
  return Math.max(0, least - legacy.gold)
}

/**
 * Ringer after ringer, with as many candles as the family may light, until it has won
 * with all ten. Tells how many burnt for each ringer, and how that went.
 */
export const playCandles = (seed: number, level: LevelName, most: number) => {
  const legacy = createLegacy(seed)
  const memory = createMemory()
  const ringers: { lit: number; upgrades: number; result: Result }[] = []
  while (ringers.length < most && legacy.brightest < candleNames.length) {
    const [ringer] = drawRingers(legacy, undefined, legacy.deeds)
    visitWardrobe(legacy)
    shop(legacy)
    const candles = candleNames.slice(0, mostLit(legacy))
    const random = draw(legacy, 2 ** 32)
    const { run, result } = playRun({
      random,
      ringer,
      levels: legacy.levels,
      level,
      candles,
      worn: outfitOf(legacy.gear),
      prints: knownPrints(legacy.gear),
      lacks: lackOf(legacy),
      deepest: legacy.deepest,
      memory,
    })
    endRun(legacy, run)
    chronicle(legacy, run.deeds.done)
    ringers.push({ lit: candles.length, upgrades: result.upgrades, result })
  }
  return ringers
}

/** Whoever is the first of its kind begins in the Fitting Room, as in the game. */
const isNewTo = ({ family }: Legacy, { hero }: Ringer) =>
  family.length > 0 && family.every((one) => one.hero !== hero)

/**
 * Ringer after ringer, for as long as there is something to buy, or until this many are
 * gone. Tells what each brought home, how long that took, and what could be bought.
 */
export const playHen = (seed: number, level: LevelName, most: number) => {
  const legacy = createLegacy(seed)
  const memory = createMemory()
  const ringers: {
    gold: number
    steps: number
    hasWon: boolean
    lit: number
    bought: number
    levels: number
    /** What the cheapest thing costs that is left to buy. */
    next: number
  }[] = []
  const levelsOf = () => sum(Object.values(legacy.levels))
  while (ringers.length < most) {
    const gone = legacy.family.length
    const ringer =
      gone > 0 ? drawRingers(legacy, undefined, legacy.deeds)[0] : FIRST_RINGER
    visitWardrobe(legacy)
    const had = levelsOf()
    shop(legacy)
    const levels = levelsOf()
    const candles = candleNames.slice(0, mostLit(legacy))
    const { run, result } = playRun({
      random: draw(legacy, 2 ** 32),
      ringer,
      levels: legacy.levels,
      level,
      candles,
      worn: outfitOf(legacy.gear),
      prints: knownPrints(legacy.gear),
      gone,
      isNew: isNewTo(legacy, ringer),
      left: leftOf(legacy),
      hoard: legacy.hoard,
      remembered: legacy.remembered,
      luck: luckNow(legacy),
      lacks: lackOf(legacy),
      deepest: legacy.deepest,
      memory,
    })
    endRun(legacy, run)
    chronicle(legacy, run.deeds.done)
    const costs = namesOf(upgrades).map((name) => costOf(legacy, name))
    ringers.push({
      gold: legacy.family[legacy.family.length - 1].gold,
      steps: result.steps,
      hasWon: run.ending === "won",
      lit: candles.length,
      bought: levels - had,
      levels,
      next: Math.min(...costs.map((cost) => cost ?? Infinity)),
    })
  }
  return ringers
}

/** Ringer after ringer, until the last boss is beaten or this many have fallen. */
export const playLegacy = (
  seed: number,
  level: LevelName,
  most: number,
  boss?: RoomName,
  isPlain = false,
  greed?: Greed,
  more: Readonly<{
    knobs?: Setting["knobs"]
    /** Gives who looks at each step of the next run. */
    watch?: () => Setting["watch"]
  }> = {},
) => {
  const legacy = createLegacy(seed)
  const memory = createMemory()
  const results: Result[] = []
  let earned = 0
  while (results.length < most && legacy.wins === 0) {
    const gone = legacy.family.length
    const ringer = gone > 0 ? drawRingers(legacy)[0] : FIRST_RINGER
    // The wardrobe comes first, as what is made there helps more than a feather.
    const made = isPlain ? 0 : visitWardrobe(legacy)
    shop(legacy)
    const spent = earned - legacy.gold
    const random = draw(legacy, 2 ** 32)
    const { run, result } = playRun({
      random,
      ringer,
      levels: legacy.levels,
      level,
      worn: outfitOf(legacy.gear),
      prints: knownPrints(legacy.gear),
      gone,
      isNew: isNewTo(legacy, ringer),
      left: leftOf(legacy),
      known: gone > 0 ? legacy.folk : undefined,
      hoard: legacy.hoard,
      remembered: legacy.remembered,
      luck: luckNow(legacy),
      boss,
      color: startColorOf(legacy),
      lacks: lackOf(legacy),
      deepest: legacy.deepest,
      memory,
      greed,
      knobs: more.knobs,
      watch: more.watch?.(),
    })
    endRun(legacy, run)
    const { gold: brought } = legacy.family[legacy.family.length - 1]
    earned += brought
    results.push({ ...result, made, brought, spent })
  }
  return results
}

/** How one ringer fared on its way to the first lord. */
type OnTheWay = Pick<Result, "ending" | "isAtBoss" | "healthAtBoss" | "steps"> &
  Pick<Result, "roomsSeen" | "roomsCleared" | "killer" | "gold"> & {
    /** How far from the start it fell, and in which room. */
    fell: string
    healed: number
    byCakes: number
    /** The rooms in which there were any. */
    cakesIn: readonly RoomName[]
    lost: number
    health: number
  }
const onTheWay = (result: Result): OnTheWay => {
  const { ending, isAtBoss, healthAtBoss, steps, killer, visits } = result
  const { roomsSeen, roomsCleared, health, gold } = result
  const before = visits.filter(({ isBoss }) => !isBoss)
  const { room = "", away = 0 } = visits.at(-1) ?? {}
  return {
    ending,
    isAtBoss,
    healthAtBoss,
    steps,
    killer: isAtBoss ? "" : killer,
    roomsSeen,
    roomsCleared,
    gold,
    fell: ending === "fallen" && !isAtBoss ? `${away} ${room}` : "",
    healed: sum(before.map(({ healed }) => healed)),
    byCakes: sum(before.map(({ byCakes }) => byCakes)),
    cakesIn: before.flatMap(({ byCakes, room }) => (byCakes > 0 ? room : [])),
    lost: sum(before.map(({ lost }) => lost)),
    health,
  }
}

/**
 * The first ringers of a family, and how each fares on its way to the first lord: as it
 * lives, if it never went home before it is there, and if it ran past all that it can.
 */
export const playWay = (seed: number, level: LevelName, most: number) => {
  const legacy = createLegacy(seed)
  const memory = createMemory()
  const ringers = []
  while (ringers.length < most) {
    const gone = legacy.family.length
    const ringer = gone > 0 ? drawRingers(legacy)[0] : FIRST_RINGER
    shop(legacy)
    const setting: Setting = {
      random: draw(legacy, 2 ** 32),
      ringer,
      levels: { ...legacy.levels },
      level,
      gone,
      isNew: isNewTo(legacy, ringer),
      left: leftOf(legacy),
      luck: luckNow(legacy),
      known: gone > 0 ? legacy.folk : undefined,
      color: startColorOf(legacy),
      lacks: lackOf(legacy),
      deepest: legacy.deepest,
      memory,
      hoard: legacy.hoard,
      remembered: legacy.remembered,
      until: "beaten",
    }
    const runs = playRun({
      ...setting,
      lacks: undefined,
      until: "hall",
      isRunner: true,
    }).result
    const { run, result } = playRun(setting)
    const isEarly = run.ending === "home" && !result.isAtBoss
    const goesOn = isEarly
      ? playRun({ ...setting, lacks: Infinity, until: "hall" }).result
      : result
    endRun(legacy, run)
    ringers.push({
      hero: ringer.hero,
      upgrades: result.upgrades,
      gold: result.gold,
      brought: legacy.family.at(-1)?.gold ?? 0,
      hasBeaten: result.legs[0].hasBeaten,
      hunted: result.legs[0].hunter?.came.length ?? 0,
      lives: onTheWay(result),
      goesOn: onTheWay(goesOn),
      runs: onTheWay(runs),
    })
  }
  return ringers
}

/**
 * One part of the castle, up to its lord and against it, for somebody who never goes home,
 * and its way to the lord again for who runs past all that it can.
 */
export const playDeep = (setting: Setting, onlyRuns = false) => {
  const runs = playRun({ ...setting, until: "hall", isRunner: true }).result
  const goesOn = onlyRuns
    ? runs
    : playRun({ ...setting, until: "beaten" }).result
  const [{ hasBeaten, bossSteps }] = goesOn.legs
  return {
    hasBeaten,
    bossSteps,
    goesOn: onTheWay(goesOn),
    runs: onTheWay(runs),
  }
}
