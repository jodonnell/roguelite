import { enterRoom } from "@/src/sim/doors"
import type { Feller } from "@/src/sim/feller"
import type { FoeName } from "@/src/sim/foes"
import { statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import { isHunter } from "@/src/sim/hunter/hunter"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { parts } from "@/src/sim/parts"
import { isWon } from "@/src/sim/room"
import { rooms } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import type { Levels, UpgradeName } from "@/src/sim/upgrades"
import { createBot, type LevelName, LEVELS } from "./bot"
import { acquainted, beginRun } from "./learning"
import { outfitFor } from "./measure"

/*
 * Has a bot that dodges fight the halls of a real castle, and tells of each foe whether
 * it got to what it is there for before it fell: one fight is like the next if none does.
 */

export type Halls = Readonly<{
  part: number
  hero: HeroName
  seed: number
  level?: LevelName
  /** What its family has bought, if not what one has by then. */
  family?: keyof typeof FAMILIES
}>

/** Two families that the halls are fought by, to see whether they are too easy or too hard. */
const FAMILIES = {
  /** What a player had after two days, who was almost never hit any more. */
  strong: () =>
    ({
      porridge: 5,
      quiltedVest: 4,
      whetstone: 3,
      cloudBoots: 1,
      deepPurse: 2,
      honeyThimble: 2,
      swallowRibbon: 1,
      luckyPenny: 2,
      warmPie: 1,
      dogEar: 2,
      politeHelm: 1,
      brambleGarters: 2,
      nimbleWrists: 1,
      secondBreakfast: 1,
      secondWind: 1,
      fireflyJar: 1,
      ironPetticoat: 1,
    }) satisfies Levels,
  /** From none to six levels, as one has in the first runs. */
  young: (seed: number): Levels => {
    const first = [
      "whetstone",
      "porridge",
      "quiltedVest",
      "porridge",
      "whetstone",
      "porridge",
    ] as const
    const levels: Partial<Record<UpgradeName, number>> = {}
    for (const name of first.slice(0, seed % 7))
      levels[name] = (levels[name] ?? 0) + 1
    return levels
  },
}
/** So many heirs have gone by then. */
const GONE_OF = { strong: 12, young: 3 }

/** How one foe has fared. */
type Fared = {
  kind: FoeName
  /** How often it has begun an attack, and struck. */
  begun: number
  struck: number
  /** Whether it has let go of what it held back as it fell. */
  letGo: number
  /** For how many seconds it was seen. */
  seen: number
  /** And from when it was first seen on. */
  lived: number
  /** How many blows it took. */
  blows: number
  hasFallen: boolean
}

/** What a family has spent when it gets to each part, as in `src/sim/debug.ts`. */
const SPENT = [1500, 3000, 7000, 14_000, 20_000]
const GONE = 12
/** A hall that takes longer is one that the bot is lost in. */
const LONGEST = 45 * STEPS_PER_SECOND
const LEAST_FOES = 2
/** So often a player has seen each foe by then. */
const SEEN = 60
/** It is watched for a moment after the last has fallen, for what that lets go of. */
const ENDS_AFTER = STEPS_PER_SECOND
/** Of each castle, the halls with the most foes, and as many of the usual ones. */
const HALLS = 3

const hallsOf = ({ rooms: inside, castle }: Run): readonly number[] => {
  const all = inside
    .map(({ foes }, room) => ({ room, count: foes.length }))
    .filter(
      ({ room, count }) =>
        count >= LEAST_FOES &&
        room !== castle.boss &&
        room !== castle.lodger &&
        rooms[castle.rooms[room].template].kind !== "boss",
    )
    .toSorted((a, b) => b.count - a.count || a.room - b.room)
    .map(({ room }) => room)
  const middle = Math.max(HALLS, Math.floor((all.length - HALLS) / 2))
  return [...all.slice(0, HALLS), ...all.slice(middle, middle + HALLS)]
}

/** By then whoever wanted to cut it has done so. */
const LET_GO_AT = 24

/** Of which kinds there is something on its way that they let go of as they fell. */
const letGoBy = ({ shots }: Run) =>
  shots.flatMap(({ isFriendly, age, waits, thrower }) =>
    !isFriendly && waits && age >= LET_GO_AT && thrower?.type === "foe"
      ? [thrower.kind]
      : [],
  )

/** Neither a lord, a champion nor the hunter, nor anything of the castle. */
const isCommon = (by: Feller | null | undefined) =>
  by?.type === "foe" && !by.isChampion && !isHunter(by)

const fight = (
  { part, hero, seed, level = "decent", family }: Halls,
  turn: number,
) => {
  const heir = { name: "Bot", hero, quirk: "storyteller" } as const
  const levels = family ? FAMILIES[family](seed) : outfitFor(SPENT[part], seed)
  const run = startRun({
    random: seed,
    heir,
    levels,
    stats: statsOf(heir, levels, { worn: {} }),
    color: 0,
    gone: family ? GONE_OF[family] : GONE,
    part,
    holds: [],
  })
  run.hunter = null
  const room = hallsOf(run)[turn]
  if (room === undefined) return null
  enterRoom(run, room, run.castle.rooms[room].exits[0].door)
  // Who learns as it plays knows the foes of each part up to here.
  const met = parts.slice(0, part + 1).flatMap(({ foes = [] }) => foes)
  const memory = acquainted(met, hero, SEEN)
  beginRun(memory, hero)
  const bot = createBot(
    run,
    LEVELS[level],
    { random: seed + 7 },
    false,
    undefined,
    null,
    level === "player" ? memory : undefined,
  )
  const all = new Map<number, Fared & { mood: string }>()
  const began = run.step
  let lost = 0
  /** How often somebody common has hit, and what that took. */
  let hits = 0
  let byCommon = 0
  const { health } = run.stats
  const harms: Record<string, number> = {}
  let left = ENDS_AFTER
  while (run.step - began < LONGEST && run.at === room && left > 0) {
    stepRun(run, bot.input())
    for (const event of run.events) {
      if (event.type === "heroHurt") {
        lost += event.damage
        const { by: who } = event
        if (isCommon(who)) {
          hits += 1
          byCommon += event.damage / health
        }
        const by = who ? ("kind" in who ? who.kind : who.type) : "nobody"
        harms[by] = (harms[by] ?? 0) + event.damage / health
      }
      if (event.type !== "foeHit" || event.isLight) continue
      const one = all.get(event.foe)
      if (one) one.blows += 1
    }
    run.hero.health = run.stats.health
    const { foes } = run.rooms[room]
    const isThere = new Set(foes.map(({ id }) => id))
    for (const [id, one] of all) {
      if (!isThere.has(id)) one.hasFallen = true
    }
    // What it lets go of as it falls is its attack too.
    for (const kind of new Set(letGoBy(run))) {
      const last = [...all.values()].findLast(
        (one) => one.kind === kind && one.hasFallen,
      )
      if (last) last.letGo = 1
    }
    for (const foe of foes) {
      if (isHunter(foe) || foe.isCopy) continue
      const fared = all.get(foe.id) ?? {
        kind: foe.kind,
        begun: 0,
        struck: 0,
        letGo: 0,
        seen: 0,
        lived: 0,
        blows: 0,
        hasFallen: false,
        mood: "idle",
      }
      all.set(foe.id, fared)
      fared.hasFallen = false
      const isSeen = isInSight(foe, run)
      if (isSeen) fared.seen += 1 / STEPS_PER_SECOND
      if (isSeen || fared.lived > 0) fared.lived += 1 / STEPS_PER_SECOND
      if (foe.mood !== fared.mood) {
        if (foe.mood === "windup") fared.begun += 1
        if (foe.mood === "strike") fared.struck += 1
      }
      fared.mood = foe.mood
    }
    if (isWon(run.rooms[room])) left -= 1
  }
  return {
    room: run.castle.rooms[room].template,
    hero,
    part,
    seconds: (run.step - began - (ENDS_AFTER - left)) / STEPS_PER_SECOND,
    lives: lost / health,
    hits,
    byCommon,
    isFullest: turn < HALLS,
    harms,
    isCleared: isWon(run.rooms[room]),
    foes: [...all.values()],
  }
}

export const fightHalls = (job: Halls) =>
  Array.from({ length: job.family ? 2 * HALLS : HALLS }, (_, turn) =>
    fight(job, turn),
  ).filter((one) => one !== null)
