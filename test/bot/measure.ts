import { boxOf, overlaps } from "@/src/sim/body"
import { castsOf, freshSpell } from "@/src/sim/conjure"
import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { drawHeirs, type Heir, statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import {
  buy,
  costOf,
  createLegacy,
  endRun,
  type Legacy,
} from "@/src/sim/legacy"
import { draw, seedRandom } from "@/src/sim/random"
import type { QuirkName } from "@/src/sim/quirks"
import type { RoomName } from "@/src/sim/rooms"
import { outfitOf, renownOf } from "@/src/sim/gear/wardrobe"
import type { Worn } from "@/src/sim/gear"
import { startRun, stepRun } from "@/src/sim/run"
import { type SpellName, spells } from "@/src/sim/spells"
import type { ShotLook } from "@/src/sim/shots"
import { isWon } from "@/src/sim/room"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { harmsOf, kindOf } from "@/src/sim/stepFoes"
import { type Levels, type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { comeHome, dressUp, visitWorkshop } from "./dress"
import { HANDS } from "../tester/hands"
import { createBot, type LevelName, LEVELS } from "./bot"

type Visit = {
  room: RoomName
  steps: number
  lost: number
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
  wave: "tollcrab",
}

/** What has just hurt the hero. */
const culpritOf = (run: Run, damage: number): string => {
  const box = boxOf(run.hero)
  const foe = run.rooms[run.at].foes.find(
    (one) =>
      kindOf(one.kind).touch === damage &&
      harmsOf(one).some((harm) => overlaps(box, harm)),
  )
  if (foe) return foe.kind
  const still = run.shots.find(
    (shot) => shot.damage === damage && overlaps(box, boxOf(shot)),
  )
  if (still) return THROWN_BY[still.look] ?? still.look
  for (const event of run.events) {
    if (event.type !== "burst") continue
    const thrower = THROWN_BY[event.shot]
    if (thrower) return thrower
  }
  return "spikes"
}

export type Setting = Readonly<{
  random: number
  heir: Heir
  levels: Levels
  level: LevelName
  /** What it sets out in, and whether it takes what it finds. */
  worn?: Worn
  renown?: number
  isPlain?: boolean
  /** Only castles with this boss room, if it is said. */
  boss?: RoomName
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
  worn = {},
  renown = 0,
}: Setting): Run => {
  for (let i = 0; ; i += 1) {
    const run = startRun({
      random: random + i,
      heir,
      levels,
      stats: statsOf(heir, levels, null, worn),
      color: 0,
      gear: { worn, renown },
    })
    const { rooms, boss: at } = run.castle
    if (!boss || rooms[at].template === boss) return run
  }
}

export const playRun = (setting: Setting) => {
  const { random, heir, level, levels, isPlain = false } = setting
  const run = startWith(setting)
  const bossHealth = healthOfBosses(run)
  const bot = createBot(run, LEVELS[level], { random: seedRandom(random + 7) })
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
    for (const event of run.events) {
      if (event.type !== "heroHurt") continue
      const damage = Math.min(event.damage, health)
      visit.lost += damage
      hurts.push({ by: culpritOf(run, event.damage), room: visit.room, damage })
    }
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
    killer: run.ending === "fallen" ? (hurts.at(-1)?.by ?? "") : "",
    health: run.stats.health,
    visits: [...visits.values()],
    hurts,
    met,
    givenUp: [...bot.givenUp].map((room) => run.castle.rooms[room].template),
    upgrades: Object.values(levels).reduce((sum, one) => sum + one, 0),
    worn: Object.values(run.gear.worn).map(
      ({ piece, tier }) => `${piece} ${tier}`,
    ),
    made: 0,
  }
  return { run, result }
}

/** How a fight went that began at the door of the boss. */
type Fight = Readonly<{
  isWon: boolean
  steps: number
  hits: number
  left: number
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
  return { isWon: run.ending === "won", steps: run.step, hits, left }
}

const OLD_FAMILY_BOSSES = 3

/** Buys as somebody does who takes what can be had, and likes some more. */
const shop = (legacy: Legacy) => {
  for (;;) {
    const names = (Object.keys(upgrades) as UpgradeName[]).filter((name) => {
      const cost = costOf(legacy, name)
      return cost !== null && cost <= legacy.gold
    })
    if (names.length === 0) return
    buy(legacy, names[draw(legacy, names.length)])
  }
}

/**
 * The upgrades that somebody has who has spent this much gold. The family is an old
 * one, for which all of them are open.
 */
export const outfitFor = (gold: number, seed: number): Levels => {
  const legacy = createLegacy(seed)
  legacy.gold = gold
  legacy.bosses = OLD_FAMILY_BOSSES
  legacy.family = (Object.keys(heroes) as HeroName[]).map((hero) => {
    const quirk: QuirkName = "storyteller"
    return { name: "Bot", hero, quirk, gold: 0, rooms: 0, hasWon: false }
  })
  shop(legacy)
  return legacy.levels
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
    const [heir] = drawHeirs(legacy)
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
      boss,
    })
    endRun(legacy, run)
    if (!isPlain) comeHome(legacy)
    results.push({ ...result, made })
  }
  return results
}
