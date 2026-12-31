import { sinceOf } from "@/src/sim/almanac"
import { heroes } from "@/src/sim/heroes"
import type { Legacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"

const TIMES = ["", "once", "twice", "three times"]
const timesOf = (count: number, had: number) =>
  `${TIMES[count] ?? `${count} times`}${had > 0 ? " more" : ""}`

/** How many heirs have to go first, whatever they do there. */
const heirsMissing = ({ family }: Legacy, name: UpgradeName) =>
  Math.max(0, sinceOf("upgrade", name) - family.length)

/** What the family has to do before an upgrade opens, in a few words. */
export const taskOf = (legacy: Legacy, name: UpgradeName): string => {
  const { needs }: Upgrade = upgrades[name]
  const missing = heirsMissing(legacy, name)
  if (missing > 0) {
    return `Send ${missing === 1 ? "one more heir" : `${missing} more heirs`} into the castle`
  }
  switch (needs?.type) {
    case "lit": {
      const upgrade = needs.upgrade as UpgradeName
      const had = legacy.levels[upgrade] ?? 0
      return `Light ${upgrades[upgrade].name} ${timesOf(needs.level - had, had)}`
    }
    case "bosses": {
      const had = legacy.bosses
      return `Beat a lord of the castle ${timesOf(needs.count - had, had)}`
    }
    case "gone":
      return `Send a ${heroes[needs.hero].name} into the castle`
    case undefined:
      return ""
  }
}

const REASONS = {
  lit: "It stands in the light of this one.",
  bosses: "This one can't sleep for the noise.",
  gone: "Whatever happens there, something stays with the family.",
}

/** The same, and what it has to do with it. */
export const hintOf = (legacy: Legacy, name: UpgradeName): string => {
  const { needs }: Upgrade = upgrades[name]
  if (heirsMissing(legacy, name) > 0) {
    return `${taskOf(legacy, name)}. The hen is still hatching this one.`
  }
  return needs ? `${taskOf(legacy, name)}. ${REASONS[needs.type]}` : ""
}
