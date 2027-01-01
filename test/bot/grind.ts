import { appendFileSync } from "node:fs"
import { chronicle } from "@/src/sim/deeds/stepDeeds"
import { FIRST_RINGER } from "@/src/sim/firstCastle"
import { drawRingers } from "@/src/sim/ringers"
import { knownPrints, outfitOf } from "@/src/sim/gear/wardrobe"
import {
  affordable,
  buy,
  costOf,
  createGuild,
  endRun,
  goalOf,
  isHome,
  leftOf,
  type Guild,
  startColorOf,
} from "@/src/sim/guild"
import { carriedBy, isHunted } from "@/src/sim/heaps"
import { draw } from "@/src/sim/random"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import type { LevelName } from "./bot"
import { createMemory } from "./learning"
import { visitWardrobe } from "./dress"
import { playRun } from "./measure"

/*
 * How the grind for upgrades goes, ringer after ringer: what each brings home, what the page
 * of the hen has for the next one, and what that one buys there.
 */

/** What somebody buys first: what does something new, what makes numbers larger, or any. */
export type Taste = "tricks" | "numbers" | "any"

export type Visit = Readonly<{
  ringer: number
  hero: string
  /** The gold that there was at the hen, after the workshop, and what could be had. */
  gold: number
  could: number
  /** What the cheapest thing cost, and how much was missing for the nearest dearer one. */
  cheapest: number | null
  missing: number | null
  /** What was bought, as "whetstone 2", and for how much. */
  bought: readonly string[]
  spent: number
  made: number
  madeFor: number
  /** All steps that the guild owned as this ringer set out. */
  levels: number
  /** How its run went. */
  ending: "home" | "won" | "hunter" | "fallen" | "lost"
  carried: number
  home: number
  hoard: number
  rooms: number
  part: number
  minutes: number
}>

const names = Object.keys(upgrades) as UpgradeName[]
const isNumber = (name: UpgradeName) =>
  (upgrades[name] as Upgrade).shows !== undefined

/** Takes the dearest thing of its taste that it can pay, until there is none. */
const shopFor = (guild: Guild, taste: Taste): string[] => {
  const bought: string[] = []
  for (;;) {
    const all = affordable(guild)
    if (all.length === 0) return bought
    const liked = all.filter((name) => isNumber(name) === (taste === "numbers"))
    const some = taste === "any" || liked.length === 0 ? all : liked
    const name = some[draw(guild, some.length)]
    buy(guild, name)
    bought.push(`${name} ${guild.levels[name]}`)
  }
}

const cheapestOf = (guild: Guild): number | null => {
  const costs = names.flatMap((name) => costOf(guild, name) ?? [])
  return costs.length > 0 ? Math.min(...costs) : null
}

export const playGrind = (
  seed: number,
  level: LevelName,
  taste: Taste,
  most: number,
): Visit[] => {
  const guild = createGuild(seed)
  const memory = createMemory()
  const visits: Visit[] = []
  while (visits.length < most) {
    const { ringers } = guild
    const gone = ringers.length
    const ringer =
      gone > 0 ? drawRingers(guild, undefined, guild.deeds)[0] : FIRST_RINGER
    const had = guild.gold
    const made = visitWardrobe(guild)
    const { gold } = guild
    const at = {
      ringer: gone + 1,
      hero: ringer.hero,
      gold,
      could: affordable(guild).length,
      cheapest: cheapestOf(guild),
      missing: goalOf(guild)?.missing ?? null,
    }
    const bought = gone > 0 ? shopFor(guild, taste) : []
    const cheapest = cheapestOf(guild) ?? 0
    const { run, result } = playRun({
      random: draw(guild, 2 ** 32),
      ringer,
      levels: guild.levels,
      level,
      worn: outfitOf(guild.gear),
      prints: knownPrints(guild.gear),
      gone,
      isNew: gone > 0 && ringers.every(({ hero }) => hero !== ringer.hero),
      left: leftOf(guild),
      known: gone > 0 ? guild.folk : undefined,
      hoard: guild.hoard,
      remembered: guild.remembered,
      luck: guild.luck,
      color: startColorOf(guild),
      lacks: Math.max(0, cheapest - guild.gold),
      deepest: guild.deepest,
      memory,
    })
    const spent = gold - guild.gold
    const carried = isHome(run) ? run.gold : carriedBy(run)
    endRun(guild, run)
    chronicle(guild, run.deeds.done)
    const last = guild.ringers[gone]
    const visit: Visit = {
      ...at,
      bought,
      spent,
      made,
      madeFor: had - gold,
      levels: Object.values(guild.levels).reduce((a, b) => a + b, 0),
      ending: isHunted(run) ? "hunter" : (run.ending ?? "lost"),
      carried,
      home: last.gold,
      hoard: guild.hoard.gold,
      rooms: last.rooms,
      part: run.part,
      minutes: result.steps / 3600,
    }
    visits.push(visit)
    const log = process.env.GRIND_LOG
    if (log)
      appendFileSync(
        log,
        `${JSON.stringify({ seed, level, taste, ...visit })}\n`,
      )
  }
  return visits
}
