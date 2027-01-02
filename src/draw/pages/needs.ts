import { sinceOf } from "@/src/sim/almanac"
import { ordinalOf } from "@/src/draw/parts"
import { heroes } from "@/src/sim/heroes"
import { type Legacy, lightsIn, runsFor } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { beforeOf, branchOf, needOf } from "@/src/sim/upgrades/tree"

/** Nobody saves for longer than this without looking at something else. */
const FORESEEN = 9

const TIMES = ["", "once", "twice", "three times"]
const timesOf = (count: number, had: number) =>
  `${TIMES[count] ?? `${count} times`}${had > 0 ? " more" : ""}`

/** In how many runs there is gold for it, or nothing if that is anybody's guess. */
export const runsLine = (legacy: Legacy, missing: number): string => {
  const runs = runsFor(legacy, missing)
  if (runs === null || runs > FORESEEN) return ""
  return runs === 1 ? "about one more run" : `about ${runs} more runs`
}

/** How many heirs have to go first, whatever they do there. */
const heirsMissing = ({ family }: Legacy, name: UpgradeName) =>
  Math.max(0, sinceOf("upgrade", name) - family.length)

/** What the family has to do before an upgrade opens, in a few words. */
export const taskOf = (legacy: Legacy, name: UpgradeName): string => {
  const missing = heirsMissing(legacy, name)
  if (missing > 0) {
    return `Play ${missing === 1 ? "one more run" : `${missing} more runs`}`
  }
  const need = needOf(name)
  switch (need?.type) {
    case "before": {
      const before = beforeOf(name)
      if (!before) return ""
      const had = legacy.levels[before] ?? 0
      return `Buy ${upgrades[before].name} ${timesOf(need.level - had, had)}`
    }
    case "lights": {
      const left = need.count - lightsIn(legacy, branchOf(name))
      return `Buy ${left === 1 ? "one more" : `${left} more`} on this branch`
    }
    case "whole":
      return "Buy everything on this branch"
    case "deep":
      return `Beat the ${ordinalOf(need.count - 1)} boss`
    case "gone":
      return `Play a run as the ${heroes[need.hero].name}`
    case undefined:
      return ""
  }
}

/** The same, as a sentence, or nothing if it is open to all. */
export const hintOf = (legacy: Legacy, name: UpgradeName): string => {
  const task = taskOf(legacy, name)
  return task && `${task}.`
}
