import type { HeroName } from "@/src/sim/heroes"
import { MOST_TURNS } from "@/src/sim/heroes/knacks/door/wind"
import type { Run } from "@/src/sim/state"

/** It has to have been missing for so long before it is worth a sound. */
const MISSED_STEPS = 20

/** Whether the knack is at hand, or null for one that nobody has to wait for. */
const isAtHand = ({ hero, rooms, at }: Run): boolean | null => {
  const { knack } = hero
  switch (knack?.of) {
    case "beekeeper":
      return knack.bees.every(({ task }) => task === "home")
    case "bellguard":
      return knack.bell === "worn" && knack.rest === 0
    case "doorward":
      return knack.door?.turns === MOST_TURNS
    case "foxglove":
      return !knack.swarm && knack.swarmRest === 0
    case "grandmother":
      return knack.balls > 0
    case "magpie":
      // As long as there is somebody here who has something shiny left.
      return rooms[at].foes.some(({ id }) => !(id in knack.robbed))
    case "miller":
      return knack.handfuls > 0
    case "warhorse":
      return knack.shoes > 0
    default:
      return null
  }
}

/** Tells in which step a hero has its knack at hand again after having missed it. */
export const createReadiness = () => {
  let missed = 0
  let of: Run | null = null
  let room = -1
  return (run: Run): HeroName | null => {
    const isNew = run !== of || run.at !== room
    of = run
    room = run.at
    // What a new room brings along is no news.
    if (isNew) missed = 0
    if (isAtHand(run) === false) {
      missed += 1
      return null
    }
    const isBack = missed >= MISSED_STEPS && !run.ending
    missed = 0
    return isBack ? run.ringer.hero : null
  }
}
