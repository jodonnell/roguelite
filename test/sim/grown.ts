import {
  type Ringer,
  type Outfit,
  statsOf as statsOfNew,
} from "@/src/sim/ringers"
import type { Levels } from "@/src/sim/upgrades"

const GROWN = { health: 1, might: 1, harm: 1 }

/**
 * A hero that is as strong as its file says, for tests that don't ask how weak its
 * family begins.
 */
export const statsOf = (
  ringer: Ringer,
  levels: Levels = {},
  outfit: Outfit = {},
) => statsOfNew(ringer, levels, { ...outfit, born: GROWN })
