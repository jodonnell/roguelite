import { foes } from "@/src/sim/foes"
import { heroes } from "@/src/sim/heroes"
import type { Legacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"

const TIMES = ["", "once", "twice", "three times"]
const timesOf = (count: number, had: number) =>
  `${TIMES[count] ?? `${count} times`}${had > 0 ? " more" : ""}`

/** What the family has to do before an upgrade opens, in a few words. */
export const taskOf = (legacy: Legacy, name: UpgradeName): string => {
  const { needs }: Upgrade = upgrades[name]
  switch (needs?.type) {
    case "lit": {
      const upgrade = needs.upgrade as UpgradeName
      const had = legacy.levels[upgrade] ?? 0
      return `Light ${upgrades[upgrade].name} ${timesOf(needs.level - had, had)}`
    }
    case "bosses": {
      const had = legacy.bosses
      return `Quiet the ${foes.tollcrab.name} ${timesOf(needs.count - had, had)}`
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
  return needs ? `${taskOf(legacy, name)}. ${REASONS[needs.type]}` : ""
}
