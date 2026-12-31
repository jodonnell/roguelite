import { foes } from "@/src/sim/foes"
import { heroes } from "@/src/sim/heroes"
import type { Legacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"

const TIMES = ["", "once", "twice", "three times"]
const timesOf = (count: number) => TIMES[count] ?? `${count} times`

/** What the family has to do before an upgrade shows itself. */
export const hintOf = (legacy: Legacy, name: UpgradeName): string => {
  const { needs }: Upgrade = upgrades[name]
  switch (needs?.type) {
    case "lit": {
      const upgrade = needs.upgrade as UpgradeName
      const has = legacy.levels[upgrade] ?? 0
      const left = needs.level - has
      return `Light ${upgrades[upgrade].name} ${timesOf(left)}${has > 0 ? " more" : ""}, and see what it was in the way of.`
    }
    case "bosses": {
      const left = needs.count - legacy.bosses
      const more = legacy.bosses > 0 ? " more" : ""
      return `Quiet the ${foes.tollcrab.name} ${timesOf(left)}${more}. This one can't sleep for the noise.`
    }
    case "gone":
      return `Send a ${heroes[needs.hero].name} into the castle. Whatever happens there, something stays with the family.`
    case undefined:
      return ""
  }
}
