import { throwBell } from "@/src/sim/furniture/thrownBell"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, setMood, turnToHero } from "./foe"
import type { Attack } from "./tollcrabAttacks"
import { WARNS } from "./tollcrabBeats"
import { putInto, takeBack, thrownIn } from "./tollcrabIdeas"
import { mindOf } from "./tollcrabMind"

/*
 * Its toll, turned round: the bell isn't for the crab this time. It throws that over the
 * hero, and has to run and get it back with nothing on.
 */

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
     * flies, and hit it.
     */
    guest: {
      windupSteps: WARNS.guest,
      isHarmless: true,
      windup: aimAt,
      strike(foe, run) {
        const bell = thrownIn(run)
        mindOf(foe).isOut = true
        if (bell) throwBell(bell, run, foe.x, foe.y - LIFTED)
        setMood(foe, "rest")
        return false
      },
      waits(foe, run) {
        const bell = thrownIn(run)
        turnToHero(foe, run)
        if (bell && bell.state !== "lies") return false
        if (bell) sendWaves({ x: bell.x, y: foe.homeY, width: 0 }, run, {})
        begin(foe, "fetch")
        return false
      },
    },
    /** Runs home with its claws held before it. Jump, and hit it. */
    fetch: {
      windupSteps: WARNS.fetch,
      windup(foe, run) {
        const bell = thrownIn(run)
        if (bell) foe.facing = bell.x < foe.x ? -1 : 1
      },
      strike(foe, run) {
        const bell = thrownIn(run)
        const far = bell ? (bell.x - foe.x) * foe.facing : 0
        if (far <= RUN_SPEED) {
          if (bell) foe.x = bell.x
          takeBack(foe, run)
          return true
        }
        foe.vx = foe.facing * RUN_SPEED
        return false
      },
    },
  }) satisfies Record<string, Attack>

/** What it goes on with once it can, as its bell is still out there. */
export const goHome = (foe: Foe) => {
  foe.attack = "fetch"
  setMood(foe, "windup")
}
