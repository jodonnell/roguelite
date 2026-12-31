import type { Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { createFoe } from "@/src/sim/stepFoes"

/*
 * Not in `leaflet.ts`: that file and the list of champions need each other, so the
 * list lacks the leaflet if something else reads that file first.
 */

const APART = 8
const UP = 13
const SAFE_STEPS = 18

/** A copy of a page, that flies off this way. */
export const createPage = (foe: Foe, id: number, way: Direction): Foe =>
  Object.assign(createFoe("leaflet", id, foe.x, foe.y), {
    isCopy: true,
    // Any blow tears a copy.
    health: 1,
    homeX: foe.homeX,
    homeY: foe.homeY,
    facing: foe.facing,
    vx: way * APART,
    vy: -UP,
    stunSteps: SAFE_STEPS,
    safeSteps: SAFE_STEPS,
  })
