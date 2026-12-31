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
import { drawHeirs, type Heir, statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import {
  type Ancestor,
  buy,
  costOf,
  createLegacy,
  endRun,
  leftOf,
  type Legacy,
  startColorOf,
} from "@/src/sim/legacy"
import { draw, seedRandom } from "@/src/sim/random"
import type { QuirkName } from "@/src/sim/quirks"
import { outfitOf, renownOf } from "@/src/sim/gear/wardrobe"
import type { Worn } from "@/src/sim/gear"
import { addCompany } from "@/src/sim/company"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import {
  gridWith,
  readPicture,
  type RoomTemplate,
} from "@/src/sim/rooms/template"
import { startRun, stepRun } from "@/src/sim/run"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import type { Left } from "@/src/sim/leftBehind"
import { type SpellName, spells } from "@/src/sim/spells"
import type { ShotLook } from "@/src/sim/shots"
import { isWon } from "@/src/sim/room"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { harmsOf, kindOf } from "@/src/sim/stepFoes"
import { trapKind } from "@/src/sim/stepTraps"
import { type Levels, type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { comeHome, dressUp, visitWorkshop } from "./dress"
import { HANDS } from "../tester/hands"
import { createBot, type LevelName, LEVELS } from "./bot"

type Visit = {
  room: RoomName
  steps: number
  lost: number
  healed: number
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

type Hurt = { by: string; room: RoomName; damage: number }

/** What came of one run. */
type Result = Readonly<{
  hero: HeroName
  quirk: QuirkName
  ending: "won" | "fallen" | "lost"
  steps: number
  gold: number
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
  hurts: readonly Hurt[]
  met: Readonly<Record<string, number>>
  /** Which of the things that only some castles hold were in this one. */
  holds: readonly string[]
  /** It fell while gates were shut. */
  fellBesieged: boolean
  givenUp: readonly RoomName[]
  upgrades: number
  /** What it wore at the end, by name and tier. */
  worn: readonly string[]
  /** What the workshop has made before this run. */
  made: number
}>

/** A run that isn't over by then has got stuck. */
const LONGEST = 25 * 60 * 60

const THROWN_BY: Partial<Record<ShotLook, string>> = {
  bell: "tollcrab",
  blot: "sloshpot",
  chick: "battledore",
  button: "eiderdowager",
  chip: "tollcrab",
  clapper: "tollcrab",
  groan: "the pair",
  down: "eiderdowager",
  honk: "eiderdowager",
  knell: "tollcrab",
  pillow: "eiderdowager",
  puddle: "puddlewick",
  puff: "huffkin",
  quaver: "treble",
  squeal: "treble",
  quill: "eiderdowager",
  hoot: "eavesdropper",
  seed: "dandelord",
  shard: "tollcrab",
  ounce: "hundredwight",
  wave: "tollcrab",
}

/** What has just hurt the hero. */
const culpritOf = (run: Run, damage: number): string => {
  const box = boxOf(run.hero)
  const more = run.stats.harm * run.stats.tender
  const isIt = (harm: number) => harmOf(run, harm * more) === damage
  const foe = run.rooms[run.at].foes.find(
    (one) =>
      isIt(kindOf(one.kind).touch) &&
      harmsOf(one).some((harm) => overlaps(box, harm)),
  )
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
  heir: Heir
  levels: Levels
  level: LevelName
  candles?: readonly CandleName[]
  /** What it sets out in, and whether it takes what it finds. */
  worn?: Worn
  renown?: number
  isPlain?: boolean
  /** How many heirs went before, and what the last has left. Without it, all is open. */
  gone?: number
  left?: Left
  color?: number
  /** Only castles with this boss room, if it is said. All is open in these. */
  boss?: RoomName
  /** What it has found before it goes in. */
  finds?: readonly FindName[]
  /** Whether it lures foes to what stands in rooms. */
  hasLures?: boolean
  /** What the folk know of the family. Without it, none of them is there. */
  known?: Known
  /** What is to be known of the castle before anybody has done anything in it. */
  look?: (run: Run) => unknown
}>

const healthOfBosses = (run: Run) =>
  run.rooms[run.castle.boss].foes
    .filter(({ kind }) => kindOf(kind).isBoss)
    .reduce((sum, { health }) => sum + health, 0)

/** The run of this seed, or of the next one that has the right boss. */
const startWith = ({
  random,
  heir,
  levels,
  boss,
  candles,
  worn = {},
  renown = 0,
  gone,
  left,
  color = 0,
  known,
}: Setting): Run => {
  for (let i = 0; ; i += 1) {
    const run = startRun({
      random: random + i,
      heir,
      levels,
      stats: statsOf(heir, levels, null, worn),
      color,
      candles,
      gear: { worn, renown },
      // One that isn't open yet would never be found.
      ...(boss ? {} : { gone, left, known }),
    })
    const { rooms, boss: at } = run.castle
    if (!boss || rooms[at].template === boss) return run
  }
}

export const playRun = (setting: Setting) => {
  const { random, heir, level, levels, isPlain = false } = setting
  const run = startWith(setting)
  const first = setting.look?.(run)
  for (const find of setting.finds ?? []) giveFind(run, find)
  const bossHealth = healthOfBosses(run)
  const keeper = { random: seedRandom(random + 7) }
  const bot = createBot(run, LEVELS[level], keeper, setting.hasLures)
  const templateAt = () => run.castle.rooms[run.at].template
  const visits = new Map<number, Visit>()
  const hurts: Hurt[] = []
  const met: Record<string, number> = {}
  let health = run.hero.health
  let bossSteps = 0
  let foughtSteps = 0
  let sinceBlow = Infinity
  const fights = new Set<number>()
  let healthAtBoss = 0
  let fightsFound = 0
  while (!run.ending && run.step < LONGEST) {
    const { at } = run
    let visit = visits.get(at)
    if (!visit) {
      const isFight = at !== run.castle.boss && run.rooms[at].lostFoes > 0
      if (isFight) fightsFound += 1
      visit = {
        room: templateAt(),
        steps: 0,
        lost: 0,
        healed: 0,
        away: run.castle.rooms[at].away,
        isBoss: at === run.castle.boss,
        isCleared: false,
        fight: isFight ? fightsFound : 0,
        foes: run.rooms[at].lostFoes,
        fought: 0,
      }
      visits.set(at, visit)
      for (const { kind } of run.rooms[at].foes)
        met[kind] = (met[kind] ?? 0) + 1
    }
    if (at === run.castle.boss) {
      if (bossSteps === 0) healthAtBoss = run.hero.health / run.stats.health
      bossSteps += 1
    }
    stepRun(run, bot.input())
    if (!isPlain) dressUp(run)
    visit.steps += 1
    visit.isCleared = isWon(run.rooms[at])
    sinceBlow = isStruggle(run) ? 0 : sinceBlow + 1
    if (at !== run.castle.boss && sinceBlow < FIGHT_LASTS) {
      foughtSteps += 1
      visit.fought += 1
      fights.add(at)
    }
    let left = health
    for (const event of run.events) {
      if (event.type !== "heroHurt") continue
      const damage = Math.min(event.damage, health)
      left -= damage
      visit.lost += damage
      const foe = run.rooms[at].foes.find(({ id }) => id === event.foe)
      const by = foe?.kind ?? culpritOf(run, event.damage)
      hurts.push({ by, room: visit.room, damage })
    }
    // The last blow often takes more than there was.
    visit.healed += Math.max(0, run.hero.health - Math.max(0, left))
    health = run.hero.health
  }
  // What the boss leaves is gathered while the end is shown.
  for (let i = 0; run.ending === "won" && i < 200; i += 1) {
    stepRun(run, { ...run.hero.held, attack: false, jump: false })
  }
  const isAtBoss = visits.has(run.castle.boss)
  const halls = [...visits.values()].filter((v) => v.isCleared)
  const result: Result = {
    hero: heir.hero,
    quirk: heir.quirk,
    ending: run.ending ?? "lost",
    steps: run.step,
    gold: run.gold,
    foughtSteps,
    fights: fights.size,
    roomsSeen: visits.size,
    roomsCleared: halls.length,
    boss: run.castle.rooms[run.castle.boss].template,
    isAtBoss,
    bossSteps,
    bossLeft: isAtBoss ? healthOfBosses(run) / bossHealth : 0,
    healthAtBoss,
    killer:
      run.ending === "fallen"
        ? run.felledBy && "kind" in run.felledBy
          ? run.felledBy.kind
          : (hurts.at(-1)?.by ?? "")
        : "",
    health: run.stats.health,
    visits: [...visits.values()],
    holds: run.holds,
    fellBesieged:
      run.ending === "fallen" && run.rooms[run.at].siege?.state === "shut",
    hurts,
    met,
    givenUp: [...bot.givenUp].map((room) => run.castle.rooms[room].template),
    upgrades: sum(Object.values(levels)),
    worn: Object.values(run.gear.worn).map(
      ({ piece, tier }) => `${piece} ${tier}`,
    ),
    made: 0,
  }
  return { run, result, first }
}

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
  const keeper = { random: seedRandom(setting.random + 7) }
  const bot = hands === "mashing" ? null : createBot(run, LEVELS[hands], keeper)
  const mash = HANDS.mashing(keeper)
  const casts = bot && createCaster(run, LEVELS[setting.level])
  let hits = 0
  while (!run.ending && run.step < LONGEST_FIGHT) {
    stepRun(run, bot ? { ...bot.input(), conjure: !!casts?.() } : mash(run))
    hits += run.events.filter(({ type }) => type === "heroHurt").length
  }
  const left = healthOfBosses(run) / health
  const kept = Math.max(0, run.hero.health / run.stats.health)
  return { isWon: run.ending === "won", steps: run.step, hits, left, kept }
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
  // Nobody buys anything before the first heir has fallen.
  // One of each kind is among them, so that every branch is there.
  legacy.family = Array.from({ length: GONE_FOR_ALL }, (_, i) => ({
    ...ANCESTOR,
    hero: HERO_NAMES[i % HERO_NAMES.length],
  }))
  legacy.bosses = 1
  legacy.gold = gold
  // Another hero makes this one no stronger.
  shop(legacy, false)
  return legacy.levels
}

/**
 * Heir after heir, with as many candles as the family may light, until it has won
 * with all ten. Tells how many burnt for each heir, and how that went.
 */
export const playCandles = (seed: number, level: LevelName, most: number) => {
  const legacy = createLegacy(seed)
  const heirs: { lit: number; upgrades: number; result: Result }[] = []
  while (heirs.length < most && legacy.brightest < candleNames.length) {
    const [heir] = drawHeirs(legacy, undefined, legacy.deeds)
    visitWorkshop(legacy)
    shop(legacy)
    const candles = candleNames.slice(0, mostLit(legacy))
    const random = draw(legacy, 2 ** 32)
    const { run, result } = playRun({
      random,
      heir,
      levels: legacy.levels,
      level,
      candles,
      worn: outfitOf(legacy.gear),
      renown: renownOf(legacy),
    })
    endRun(legacy, run)
    comeHome(legacy)
    chronicle(legacy, run.deeds.done)
    heirs.push({ lit: candles.length, upgrades: result.upgrades, result })
  }
  return heirs
}

/**
 * Heir after heir, for as long as there is something to buy, or until this many are
 * gone. Tells what each brought home, how long that took, and what could be bought.
 */
export const playHen = (seed: number, level: LevelName, most: number) => {
  const legacy = createLegacy(seed)
  const heirs: {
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
  while (heirs.length < most) {
    const gone = legacy.family.length
    const heir =
      gone > 0 ? drawHeirs(legacy, undefined, legacy.deeds)[0] : FIRST_HEIR
    visitWorkshop(legacy)
    const had = levelsOf()
    shop(legacy)
    const levels = levelsOf()
    const candles = candleNames.slice(0, mostLit(legacy))
    const { run, result } = playRun({
      random: draw(legacy, 2 ** 32),
      heir,
      levels: legacy.levels,
      level,
      candles,
      worn: outfitOf(legacy.gear),
      renown: renownOf(legacy),
      gone,
      left: leftOf(legacy),
    })
    endRun(legacy, run)
    comeHome(legacy)
    chronicle(legacy, run.deeds.done)
    const costs = namesOf(upgrades).map((name) => costOf(legacy, name))
    heirs.push({
      gold: run.gold,
      steps: result.steps,
      hasWon: run.ending === "won",
      lit: candles.length,
      bought: levels - had,
      levels,
      next: Math.min(...costs.map((cost) => cost ?? Infinity)),
    })
  }
  return heirs
}

/** Heir after heir, until the boss is beaten or this many have fallen. */
export const playLegacy = (
  seed: number,
  level: LevelName,
  most: number,
  boss?: RoomName,
  isPlain = false,
) => {
  const legacy = createLegacy(seed)
  const results: Result[] = []
  while (results.length < most && legacy.bosses === 0) {
    const gone = legacy.family.length
    const heir = gone > 0 ? drawHeirs(legacy)[0] : FIRST_HEIR
    // The workshop comes first, as what it makes is cheap beside a feather.
    const made = isPlain ? 0 : visitWorkshop(legacy)
    shop(legacy)
    const random = draw(legacy, 2 ** 32)
    const { run, result } = playRun({
      random,
      heir,
      levels: legacy.levels,
      level,
      isPlain,
      worn: outfitOf(legacy.gear),
      renown: renownOf(legacy),
      gone,
      left: leftOf(legacy),
      known: gone > 0 ? legacy.folk : undefined,
      boss,
      color: startColorOf(legacy),
    })
    endRun(legacy, run)
    if (!isPlain) comeHome(legacy)
    results.push({ ...result, made })
  }
  return results
}
