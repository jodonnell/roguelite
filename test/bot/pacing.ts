import { MANY_GONE } from "@/src/sim/almanac"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { outfitOf, renownOf } from "@/src/sim/gear/wardrobe"
import { drawHeirs, statsOf } from "@/src/sim/heirs"
import { createLegacy, endRun, leftOf, type Legacy } from "@/src/sim/legacy"
import { draw } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import type { LevelName } from "./bot"
import { comeHome, visitWorkshop } from "./dress"
import { playRun, shop } from "./measure"

/*
 * What the castles of a family hold, one after the other. It is found out by looking
 * into them, and not by asking the rules what they meant to put there.
 */

const LOOKS: Readonly<Record<string, (run: Run) => boolean>> = {
  siege: ({ rooms: all }) => all.some(({ siege }) => siege?.gates.length),
  champion: ({ rooms: all }) =>
    all.some(
      ({ foes, siege }) => siege?.hasLord || foes.some(({ reign }) => reign),
    ),
  traps: ({ castle }) =>
    castle.rooms.some(({ template }) => rooms[template].kind === "trap"),
  folk: ({ folk }) => folk.guests.length > 0,
  lectern: ({ rooms: all }) => all.some(({ lecterns }) => lecterns.length > 0),
  seller: ({ finds }) => finds.seller !== null,
  gear: ({ gear }) => gear.lying.length > 0,
  weapon: ({ rooms: all }) => all.some(({ stands }) => stands.length > 0),
}

/** What was in one castle, before anybody did anything in it. */
const lookInto = (run: Run) => ({
  halls: run.castle.rooms.flatMap(({ template }) =>
    rooms[template].kind === "hall" ? [template as string] : [],
  ),
  count: run.castle.rooms.length,
  systems: Object.keys(LOOKS).filter((name) => LOOKS[name](run)),
})

const heirOf = (legacy: Legacy) =>
  legacy.family.length > 0 ? drawHeirs(legacy)[0] : FIRST_HEIR

/** Looks into the castles of so many heirs, each of whom falls somewhere. */
export const lookAtFamily = (seed: number, heirs: number) => {
  const legacy = createLegacy(seed)
  return Array.from({ length: heirs }, () => {
    const heir = heirOf(legacy)
    const gone = legacy.family.length
    const run = startRun({
      random: draw(legacy, 2 ** 32),
      heir,
      stats: statsOf(heir, {}),
      color: 0,
      gone,
      left: leftOf(legacy),
      known: gone > 0 ? legacy.folk : undefined,
    })
    const seen = lookInto(run)
    run.at = draw(legacy, run.castle.boss)
    run.ending = "fallen"
    endRun(legacy, run)
    return seen
  })
}

/** Heir after heir, whether they win or not, with all that a family has. */
export const playFamily = (seed: number, level: LevelName, heirs: number) => {
  const legacy = createLegacy(seed)
  return Array.from({ length: heirs }, () => {
    const heir = heirOf(legacy)
    visitWorkshop(legacy)
    shop(legacy)
    const gone = legacy.family.length
    const { run, result, first } = playRun({
      random: draw(legacy, 2 ** 32),
      heir,
      levels: { ...legacy.levels },
      level,
      worn: outfitOf(legacy.gear),
      renown: renownOf(legacy),
      gone: Math.min(MANY_GONE, gone),
      left: leftOf(legacy),
      known: gone > 0 ? legacy.folk : undefined,
      look: lookInto,
    })
    endRun(legacy, run)
    comeHome(legacy)
    const { visits: _, hurts: __, ...rest } = result
    return { ...rest, ...(first as ReturnType<typeof lookInto>) }
  })
}
