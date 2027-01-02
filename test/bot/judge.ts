import { enterRoom } from "@/src/sim/doors"
import { debugFamily } from "@/src/sim/debug"
import type { Foe } from "@/src/sim/foes/foe"
import { outfitOf } from "@/src/sim/gear/wardrobe"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import type { IdeaName } from "@/src/sim/ideas"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { partOfLord, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { attacksKnown, isLord } from "@/src/sim/revenge/attacks"
import { type Remembered, seatOf } from "@/src/sim/revenge/memory"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
import { createBot, type Level, LEVELS, type LevelName } from "./bot"
import { enterBoss } from "../sim/play"
import { outfitFor } from "./measure"
import { acquainted, beginRun } from "./learning"
import { createOneThing, type OneThing, oneThings } from "./oneThing"

/*
 * Has a bot fight one lord to the end, and tells what a designer wants to know of that
 * fight: how long it was, how much of it one could do something in, and what staying away
 * wins. The hero gets up again after each hit, or only the first phase would be judged.
 * What it lost is counted, and so whether it would have won with one life.
 */

/** How it fights: as well as it can, only from afar, or with hands that do one thing. */
type Way = LevelName | "far" | OneThing

export type Judged = Readonly<{
  boss: RoomName
  hero: HeroName
  seed: number
  /** With so much gold, and not as the Debug page has it. */
  spent?: number
  way: Way
  idea?: IdeaName | null
  /** It has felled somebody before, by another of its attacks for each seed. */
  hasMemory?: boolean
}>

/** Nobody fights on for longer than this. */
const LONGEST = 3 * 60 * STEPS_PER_SECOND
/** Whoever stays away stays as far as this, where bees still hear their keeper. */
const FAR_OFF = 300
/** So often a player has seen each foe on the way to a lord. */
const SEEN = 60
/** So much of all their health is a loss that is felt. */
const FELT = 0.02
/** A blow that does less than this part of itself is none to wait for. */
export const COUNTS = 0.4

const isOneThing = (way: Way): way is OneThing =>
  (oneThings as readonly Way[]).includes(way)

const LEVEL_OF: Readonly<Record<Exclude<Way, OneThing>, Level>> = {
  ...LEVELS,
  far: { ...LEVELS.decent, keepsOff: FAR_OFF },
}

/** What part of a blow at its side gets through to it now, as one stands there. */
export const openness = (foe: Foe, run: Run): number => {
  const { guards, softness } = kindOf(foe.kind)
  if (foe.safeSteps > 0) return 0
  if (guards?.(foe, run, foe.x < run.hero.x ? -1 : 1)) return 0
  return softness?.(foe) ?? 1
}

/** A jump gets a blow about so much higher than the floor that it began on. */
const JUMP_HIGH = 5 * CELL
/** Whether a hero who walks there and jumps could hit it now. What a wall is he knows. */
const isInReach = (foe: Foe, floor: number): boolean =>
  foe.safeSteps === 0 &&
  boxesOf(foe).some(
    ({ top, bottom }) => bottom > floor - JUMP_HIGH && top < floor + JUMP_HIGH,
  )

const lordsIn = (run: Run) =>
  run.rooms[run.castle.boss].foes.filter(({ kind }) => kindOf(kind).isBoss)
const healthOf = (run: Run) =>
  lordsIn(run).reduce((sum, { health }) => sum + Math.max(0, health), 0)

/** What they would remember: each attack of theirs in turn. */
const memoryOf = (run: Run, seed: number): Remembered => {
  const all = lordsIn(run).flatMap(({ kind }) =>
    isLord(kind)
      ? attacksKnown(kind).map((attack) => ({ by: kind, attack }))
      : [],
  )
  const deed = all[seed % all.length]
  return { [seatOf(deed.by)]: { name: "Oda", hero: "miller", ...deed } }
}

/** The hero comes into the hall, and whoever holds the keys is ready. */
export const beginFight = (job: Judged) => {
  const { boss, hero, seed, spent, way, idea = null, hasMemory } = job
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  // One lord has no part of his own. He is found in the last.
  const at = partOfLord(boss)
  const part = at < 0 ? parts.length - 1 : at
  // By default it is as strong as the Debug page says that one is there.
  const family = debugFamily({ part, strength: "right", hero }, seed)
  const levels = spent ? outfitFor(spent, seed) : family.levels
  const worn = spent ? {} : outfitOf(family.gear)
  const stats = statsOf(heir, levels, { worn })
  const run = startRun({
    color: 0,
    random: seed,
    heir,
    levels,
    stats,
    part,
    last: part,
    lord: at < 0 ? undefined : boss,
    // Whoever is as poor as `spent` says may be the first to get there.
    beaten: spent ? {} : { [boss]: 1 },
  })
  const [{ door }] = run.castle.rooms[run.castle.boss].exits
  if (at < 0) enterBoss(run, boss)
  else enterRoom(run, run.castle.boss, door)
  run.idea = idea
  if (hasMemory) run.remembered = memoryOf(run, seed)
  const keeper = { random: seedRandom(seed + 7) }
  // Who learns as it plays knows the foes on the way there, and has met this lord once.
  const met = parts.slice(0, part + 1).flatMap(({ foes = [] }) => foes)
  const memory = acquainted(met, null, SEEN)
  for (const { kind } of lordsIn(run)) memory.seen.set(`${kind} *`, 2)
  memory.runs.set(hero, 3)
  beginRun(memory, hero)
  const bot = isOneThing(way)
    ? createOneThing(run, way)
    : createBot(
        run,
        LEVEL_OF[way],
        keeper,
        false,
        undefined,
        null,
        way === "player" ? memory : undefined,
      )
  return { run, bot }
}

export const judgeFight = (job: Judged) => {
  const { boss } = job
  const { run, bot } = beginFight(job)
  const whole = healthOf(run)
  let began = -1
  let open = 0
  let shut = 0
  let longestShut = 0
  let floor = run.hero.y
  let away = 0
  let longestAway = 0
  let mark = whole
  let markedAt = 0
  let longestDry = 0
  let blows = 0
  let before = whole
  let hits = 0
  let lost = 0
  /** What was left of it as an heir with one life would have fallen, and by what. */
  let fell: { left: number; by: string } | null = null
  /** How long each phase was. Of a pair, the second begins as one of them falls. */
  const phases: number[] = []
  /** For how long each attack was gone through, and how often it hit. */
  const attacks: Record<
    string,
    { steps: number; hits: number; times: number }
  > = {}
  /** What each lord did last, and how often in a row. */
  const last = new Map<number, { attack: string; times: number }>()
  const poses = new Map<number, string>()
  let mostInARow = 0
  // Not each lord ends the run as he falls.
  const isOver = () => run.ending === "won" || lordsIn(run).length === 0
  while (!run.ending && !isOver() && run.step < LONGEST) {
    stepRun(run, bot.input())
    const lords = lordsIn(run)
    const [first] = lords
    for (const { id, kind, attack, mood } of lords) {
      const pose = `${attack} ${mood}`
      const isNew = poses.get(id) !== pose
      poses.set(id, pose)
      if (mood !== "windup" && mood !== "strike") continue
      const known = (attacks[`${kind} ${attack}`] ??= {
        steps: 0,
        hits: 0,
        times: 0,
      })
      known.steps += 1
      if (mood !== "windup" || !isNew) continue
      const before = last.get(id)
      if (before?.attack === attack && before.times > 0) before.times += 1
      else last.set(id, { attack, times: 1 })
      known.times += 1
      mostInARow = Math.max(mostInARow, last.get(id)?.times ?? 0)
    }
    for (const event of run.events) {
      if (event.type !== "heroHurt") continue
      hits += 1
      lost += event.damage
      const by = lords.find(({ mood }) => mood === "strike") ?? first
      const known = by && attacks[`${by.kind} ${by.attack}`]
      if (known) known.hits += 1
      if (!fell && lost >= run.stats.health) {
        const name = by ? `${by.kind} ${by.attack}` : "nobody"
        fell = { left: healthOf(run) / whole, by: name }
      }
    }
    if (!isOver()) run.hero.health = run.stats.health
    // It begins with the first wind-up, or the first blow: one that only listens is hit before.
    const hasBegun =
      healthOf(run) < whole || lords.some(({ mood }) => mood === "windup")
    if (began < 0 && !hasBegun) continue
    if (began < 0) {
      began = run.step
      markedAt = run.step
    }
    if (run.freeze > 0) continue
    const phase = boss === "organLoft" ? 2 - lords.length : (first?.cracks ?? 0)
    phases[phase] = (phases[phase] ?? 0) + 1 / STEPS_PER_SECOND
    const isOpen = lords.some((foe) => openness(foe, run) >= COUNTS)
    open += isOpen ? 1 : 0
    shut = isOpen ? 0 : shut + 1
    longestShut = Math.max(longestShut, shut)
    if (run.hero.isGrounded) floor = run.hero.y
    away = lords.some((foe) => isInReach(foe, floor)) ? 0 : away + 1
    longestAway = Math.max(longestAway, away)
    const health = healthOf(run)
    if (health < before) blows += 1
    before = health
    // One that takes heart is no wait.
    if (health > mark) mark = health
    longestDry = Math.max(longestDry, run.step - markedAt)
    if (mark - health < FELT * whole) continue
    mark = health
    markedAt = run.step
  }
  const steps = run.step - Math.max(0, began)
  const lives = lost / run.stats.health
  return {
    isDone: isOver(),
    /** With the one life that an heir has. */
    isWon: isOver() && lives < 1,
    lives,
    attacks,
    mostInARow,
    phases: Array.from(phases, (seconds) => seconds ?? 0),
    seconds: steps / STEPS_PER_SECOND,
    hits,
    /** How many seconds there are between two blows that take something from it. */
    between: steps / STEPS_PER_SECOND / Math.max(1, blows),
    left: healthOf(run) / whole,
    fell,
    open: open / Math.max(1, steps),
    /** The longest time in which no blow would have counted, and in which none did. */
    longestShut: longestShut / STEPS_PER_SECOND,
    /** And the longest in which it was up where no jump gets. */
    longestAway: longestAway / STEPS_PER_SECOND,
    longestDry: longestDry / STEPS_PER_SECOND,
  }
}
