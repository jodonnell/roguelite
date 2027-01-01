import type { Door } from "@/src/sim/rooms/template"
import { NO_WAY_BACK } from "@/src/sim/doors"
import { hunterOf } from "@/src/sim/hunter/hunter"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import type { Ways } from "./ways"

/*
 * How a bot gets away from the hunter: out by the door that it is at first, and through
 * another room, until that has lost it. Whoever is strong enough stays and fights.
 */

/** It fights if about so many blows would do. */
const BLOWS = 13
const HEALTHY = 0.7
/** A door that the hunter is at is as good as walled up. */
const IN_ITS_WAY = 400
/** So much rather it takes the door that it wants to go through anyway. */
const ONWARDS = 60
/** It doesn't think of another door before it was after one for so long. */
const STICKS_TO = 8 * STEPS_PER_SECOND
/** The hunter flies so far in each step, or a little less. */
const ITS_SPEED = 4.5

const middleOf = ({ box }: Door) => ({
  x: (box.left + box.right) / 2,
  y: (box.top + box.bottom) / 2,
})

/** With so many feathers it wins about half of such fights. */
const FEATHERS = 14

/** Whether it goes and gets back what the hunter has of its family's. */
export const daresToCall = ({ hero, stats, levels, hoard }: Run) =>
  hoard.gold > 0 &&
  hero.health > stats.health * HEALTHY &&
  Object.values(levels).reduce((sum, level) => sum + level, 0) >= FEATHERS

/** Whether it would rather fight the hunter than run. */
const isBrave = ({ hunter, hero, stats }: Run) =>
  !!hunter &&
  (hunter.isCalled ||
    (hunter.foe.health < stats.damage * BLOWS &&
      hero.health > stats.health * HEALTHY))

/** Whether it leaves the hunter alone, and hopes for as much. */
export const isShunned = (run: Run): boolean => !!hunterOf(run) && !isBrave(run)

export const createFleeing = (run: Run) => {
  let chosen: { at: number; door: number; step: number } | null = null
  return {
    /** The door to run to, if it has to. */
    door(ways: Ways, onwards: number | null): number | null {
      const hunter = hunterOf(run)
      const isAfterIt = hunter?.mood === "hunts" && hunter.hasSeen
      if (!hunter || !isAfterIt || !isShunned(run) || run.way) return null
      if (run.rooms[run.at].siege?.state === "shut") return null
      if (chosen?.at === run.at && run.step - chosen.step < STICKS_TO)
        return chosen.door
      const { hero, castle, at } = run
      const { exits } = castle.rooms[at]
      const isHere = hunter.room === at
      let best = Infinity
      let door: number | null = null
      for (const [i, exit] of exits.entries()) {
        if (exit.by === NO_WAY_BACK) continue
        // It would run right into it.
        if (exit.to === hunter.room) continue
        // A room with one door is a trap, but that of a lord is safe.
        const isDeadEnd =
          exit.to !== castle.boss && castle.rooms[exit.to].exits.length < 2
        const mine = ways.from(
          ways.stepsTo(ways.exits[exit.door]),
          hero.x,
          hero.y,
        )
        if (mine > 5000) continue
        const { x, y } = middleOf(ways.plan.doors[exit.door])
        const its = isHere
          ? Math.hypot(hunter.foe.x - x, hunter.foe.y - y) / ITS_SPEED
          : Infinity
        const cost =
          mine +
          (its < mine ? IN_ITS_WAY : 0) +
          (isDeadEnd ? IN_ITS_WAY : 0) -
          (exit.door === onwards ? ONWARDS : 0) +
          i / 100
        if (cost >= best) continue
        best = cost
        door = exit.door
      }
      if (door !== null) chosen = { at, door, step: run.step }
      return door
    },
  }
}
