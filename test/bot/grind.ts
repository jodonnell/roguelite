import { appendFileSync } from "node:fs"
import { chronicle } from "@/src/sim/deeds/stepDeeds"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { knownPrints, outfitOf } from "@/src/sim/gear/wardrobe"
import {
  affordable,
  buy,
  costOf,
  createLegacy,
  endRun,
  goalOf,
  isHome,
  leftOf,
  type Legacy,
  startColorOf,
} from "@/src/sim/legacy"
import { carriedBy, isHunted } from "@/src/sim/heaps"
import { draw } from "@/src/sim/random"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import type { LevelName } from "./bot"
import { createMemory } from "./learning"
import { visitWardrobe } from "./dress"
import { playRun } from "./measure"
import { chooseVow } from "./vows"

/*
 * How the grind for upgrades goes, heir after heir: what each brings home, what the page
 * of the hen has for the next one, and what that one buys there.
 */

/** What somebody buys first: what does something new, what makes numbers larger, or any. */
export type Taste = "tricks" | "numbers" | "any"

export type Visit = Readonly<{
  heir: number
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
  /** All steps that the family owned as this heir set out. */
  levels: number
  /** How its run went. */
  ending: "home" | "won" | "hunter" | "fallen" | "lost"
  carried: number
  home: number
  hoard: number
  /** What it has promised, whether that was kept, and what it was paid for it. */
  vow: string | null
  hasKept: boolean
  paid: number
  rooms: number
  part: number
  minutes: number
}>

const names = Object.keys(upgrades) as UpgradeName[]
const isNumber = (name: UpgradeName) =>
  (upgrades[name] as Upgrade).shows !== undefined

/** Takes the dearest thing of its taste that it can pay, until there is none. */
const shopFor = (legacy: Legacy, taste: Taste): string[] => {
  const bought: string[] = []
  for (;;) {
    const all = affordable(legacy)
    if (all.length === 0) return bought
    const liked = all.filter((name) => isNumber(name) === (taste === "numbers"))
    const some = taste === "any" || liked.length === 0 ? all : liked
    const name = some[draw(legacy, some.length)]
    buy(legacy, name)
    bought.push(`${name} ${legacy.levels[name]}`)
  }
}

const cheapestOf = (legacy: Legacy): number | null => {
  const costs = names.flatMap((name) => costOf(legacy, name) ?? [])
  return costs.length > 0 ? Math.min(...costs) : null
}

export const playGrind = (
  seed: number,
  level: LevelName,
  taste: Taste,
  most: number,
): Visit[] => {
  const legacy = createLegacy(seed)
  const memory = createMemory()
  const visits: Visit[] = []
  while (visits.length < most) {
    const { family } = legacy
    const gone = family.length
    const heir = gone > 0 ? chooseVow(legacy, process.env.VOWS) : FIRST_HEIR
    const had = legacy.gold
    const made = visitWardrobe(legacy)
    const { gold } = legacy
    const at = {
      heir: gone + 1,
      hero: heir.hero,
      gold,
      could: affordable(legacy).length,
      cheapest: cheapestOf(legacy),
      missing: goalOf(legacy)?.missing ?? null,
    }
    const bought = gone > 0 ? shopFor(legacy, taste) : []
    const cheapest = cheapestOf(legacy) ?? 0
    const { run, result } = playRun({
      random: draw(legacy, 2 ** 32),
      heir,
      levels: legacy.levels,
      level,
      worn: outfitOf(legacy.gear),
      prints: knownPrints(legacy.gear),
      gone,
      isNew: gone > 0 && family.every(({ hero }) => hero !== heir.hero),
      left: leftOf(legacy),
      known: gone > 0 ? legacy.folk : undefined,
      hoard: legacy.hoard,
      remembered: legacy.remembered,
      luck: legacy.luck,
      color: startColorOf(legacy),
      lacks: Math.max(0, cheapest - legacy.gold),
      deepest: legacy.deepest,
      memory,
    })
    const spent = gold - legacy.gold
    const carried = isHome(run) ? run.gold : carriedBy(run)
    endRun(legacy, run)
    chronicle(legacy, run.deeds.done)
    const last = legacy.family[gone]
    const visit: Visit = {
      ...at,
      bought,
      spent,
      made,
      madeFor: had - gold,
      levels: Object.values(legacy.levels).reduce((a, b) => a + b, 0),
      ending: isHunted(run) ? "hunter" : (run.ending ?? "lost"),
      carried,
      home: last.gold,
      hoard: legacy.hoard.gold,
      vow: run.vow?.vow.kind ?? null,
      hasKept: !!last.hasKept,
      paid: last.paid ?? 0,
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
