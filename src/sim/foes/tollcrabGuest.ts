import { throwBell } from "@/src/sim/furniture/thrownBell"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, setMood, turnToHero } from "./foe"
import type { Attack } from "./tollcrabAttacks"
import { putInto, takeBack, thrownIn } from "./tollcrabIdeas"
import { bonk, mindOf } from "./tollcrabMind"

/*
 * Its toll, turned round: the bell isn't for the crab this time. It throws that over the
 * hero, and has to run and get it back with nothing on.
 */

/** So many blows lay it on its back before it is home, and one more for each crack. */
const BEARS = 3
const ENOUGH = -1e6
const RUN_SPEED = 13
/** Its bell comes down no nearer to a wall. */
const FROM_WALL = 6 * CELL
/** Its bell flies up from here. */
const LIFTED = 40

type Tools = Readonly<{
  sendWaves: (
    from: Readonly<{ x: number; y: number; width: number }>,
    run: Run,
    how: Readonly<{ lasts?: number }>,
  ) => void
  begin: (foe: Foe, attack: string) => void
}>

/** It has been hit too often to go on. It is asked only once for each throw. */
const isLaidDown = (foe: Foe, run: Run): boolean => {
  const mind = mindOf(foe)
  if (mind.blows < BEARS + foe.cracks) return false
  mind.blows = ENOUGH
  bonk(run, foe, "outside", "trip")
  return true
}

/** Its shadow is on the floor where it will come down. */
const aimAt = (foe: Foe, run: Run) => {
  turnToHero(foe, run)
  const shade =
    thrownIn(run) ?? putInto(run, "thrownBell", run.hero.x, foe.homeY)
  shade.state = "aims"
  const width = run.rooms[run.at].grid[0].length * CELL
  // Whoever is in a corner has room there, also once the crab is back in its bell.
  shade.x = Math.max(FROM_WALL, Math.min(width - FROM_WALL, run.hero.x))
}

export const guestAttacks = ({ sendWaves, begin }: Tools) =>
  ({
    /**
     * Heaves its bell up, and throws it over the hero. Get out from under it, and jump
     * the wave. It has nothing on until it is back in there: run under the bell as it
     * flies, and hit it. Or go under it before it throws, as in a toll.
     */
    guest: {
      windupSteps: 62,
      restSteps: 46,
      bears: BEARS,
      isHarmless: true,
      windup: aimAt,
      strike(foe, run) {
        const bell = thrownIn(run)
        const mind = mindOf(foe)
        if (foe.moodSteps === 1 && bell) {
          mind.isOut = true
          mind.blows = 0
          throwBell(bell, run, foe.x, foe.y - LIFTED)
          return false
        }
        turnToHero(foe, run)
        if (isLaidDown(foe, run)) return false
        if (bell && bell.state !== "lies") return false
        if (bell) sendWaves({ x: bell.x, y: foe.homeY, width: 0 }, run, {})
        begin(foe, "fetch")
        return false
      },
    },
    /** Runs home with its claws held before it, and is as soft as it will ever be. Jump, and hit it. */
    fetch: {
      windupSteps: 24,
      restSteps: 58,
      windup(foe, run) {
        const bell = thrownIn(run)
        if (bell) foe.facing = bell.x < foe.x ? -1 : 1
        isLaidDown(foe, run)
      },
      strike(foe, run) {
        const bell = thrownIn(run)
        const far = bell ? (bell.x - foe.x) * foe.facing : 0
        if (far <= RUN_SPEED) {
          if (bell) foe.x = bell.x
          takeBack(foe, run)
          return true
        }
        if (!isLaidDown(foe, run)) foe.vx = foe.facing * RUN_SPEED
        return false
      },
    },
  }) satisfies Record<string, Attack>

/** What it goes on with once it can, as its bell is still out there. */
export const goHome = (foe: Foe) => {
  foe.attack = "fetch"
  setMood(foe, "windup")
}
