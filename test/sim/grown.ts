import { type Heir, statsOf as statsOfNew } from "@/src/sim/heirs"
import type { Levels } from "@/src/sim/upgrades"
import type { DeedName } from "@/src/sim/deeds"
import type { Worn } from "@/src/sim/gear"
import type { WeaponName } from "@/src/sim/weapons"

/**
 * A hero that is as strong as its file says, for tests that don't ask how weak its
 * family begins.
 */
export const statsOf = (
  heir: Heir,
  levels: Levels = {},
  weapon: WeaponName | null = null,
  worn: Worn = {},
  deeds: readonly DeedName[] = [],
) =>
  statsOfNew(heir, levels, weapon, worn, deeds, {
    health: 1,
    might: 1,
    harm: 1,
  })
