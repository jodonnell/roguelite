import { sinceOf } from "@/src/sim/almanac"
import { ordinalOf } from "@/src/draw/parts"
import { heroes } from "@/src/sim/heroes"
import { type Legacy, lightsIn } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { beforeOf, branchOf, needOf } from "@/src/sim/upgrades/tree"
import type { Need } from "@/src/sim/upgrades/upgrade"

const TIMES = ["", "once", "twice", "three times"]
const timesOf = (count: number, had: number) =>
  `${TIMES[count] ?? `${count} times`}${had > 0 ? " more" : ""}`

/** How many heirs have to go first, whatever they do there. */
const heirsMissing = ({ family }: Legacy, name: UpgradeName) =>
  Math.max(0, sinceOf("upgrade", name) - family.length)

/** What the family has to do before an upgrade opens, in a few words. */
export const taskOf = (legacy: Legacy, name: UpgradeName): string => {
  const missing = heirsMissing(legacy, name)
  if (missing > 0) {
    return `Send ${missing === 1 ? "one more heir" : `${missing} more heirs`} into the castle`
  }
  const need = needOf(name)
  switch (need?.type) {
    case "before": {
      const before = beforeOf(name)
      if (!before) return ""
      const had = legacy.levels[before] ?? 0
      return `Light ${upgrades[before].name} ${timesOf(need.level - had, had)}`
    }
    case "lights": {
      const left = need.count - lightsIn(legacy, branchOf(name))
      return `Light ${left === 1 ? "one more" : `${left} more`} on this branch`
    }
    case "whole":
      return "Complete this branch"
    case "deep":
      return `Beat the ${ordinalOf(need.count - 1)} lord of the castle`
    case "gone":
      return `Send a ${heroes[need.hero].name} into the castle`
    case undefined:
      return ""
  }
}

const REASONS: Readonly<Record<Need["type"], string>> = {
  before: "It grows out of that one.",
  lights: "It is a great one, and needs their light.",
  whole: "After that, there is no end to it.",
  deep: "This one can’t sleep for the noise.",
  gone: "Whatever happens there, something stays with the family.",
}

/** The same, and what it has to do with it. */
export const hintOf = (legacy: Legacy, name: UpgradeName): string => {
  if (heirsMissing(legacy, name) > 0) {
    return `${taskOf(legacy, name)}. The hen is still hatching this one.`
  }
  const need = needOf(name)
  return need ? `${taskOf(legacy, name)}. ${REASONS[need.type]}` : ""
}
