import { type Heir, type Outfit, statsOf as statsOfNew } from "@/src/sim/heirs"
import type { Levels } from "@/src/sim/upgrades"

const GROWN = { health: 1, might: 1, harm: 1 }

/**
 * A hero that is as strong as its file says, for tests that don't ask how weak its
 * family begins.
 */
export const statsOf = (heir: Heir, levels: Levels = {}, outfit: Outfit = {}) =>
  statsOfNew(heir, levels, { ...outfit, born: GROWN })
