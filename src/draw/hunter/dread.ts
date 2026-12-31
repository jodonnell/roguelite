import { nearingOf } from "@/src/sim/hunter/nearing"
import type { Run } from "@/src/sim/state"

/** What is left of the light of a room, next door to the hunter and with it in there. */
const NEXT_DOOR = { hunts: 0.42, prowls: 0.8 }
const IN_HERE = 0.72
/** How fast the lamps go down, and how slowly they get over it. */
const SINKS = 0.03
const RISES = 0.012

const wantedIn = (run: Run): number => {
  const nearing = nearingOf(run)
  if (!nearing || nearing.rooms > 1 || run.ending) return 1
  const isHunting = run.hunter?.mood === "hunts"
  if (nearing.rooms === 0) return isHunting ? IN_HERE : 1
  const least = NEXT_DOOR[isHunting ? "hunts" : "prowls"]
  return 1 - (1 - least) * nearing.near
}

/** The lamps go low as the hunter comes nearer: how much of their light is left. */
export const createDread = () => {
  let light = 1
  return (run: Run): number => {
    const wanted = wantedIn(run)
    light += (wanted - light) * (wanted < light ? SINKS : RISES)
    return light
  }
}
