import { MANY_GONE } from "@/src/sim/almanac"
import { FIRST_RINGER } from "@/src/sim/firstCastle"
import { knownPrints, outfitOf } from "@/src/sim/gear/wardrobe"
import { drawRingers, statsOf } from "@/src/sim/ringers"
import { createGuild, endRun, leftOf, type Guild } from "@/src/sim/guild"
import { draw } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import type { LevelName } from "./bot"
import { visitWardrobe } from "./dress"
import { playRun, shop } from "./measure"

/*
 * What the castles of a guild hold, one after the other. It is found out by looking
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
}

/** What was in one castle, before anybody did anything in it. */
const lookInto = (run: Run) => ({
  halls: run.castle.rooms.flatMap(({ template }) =>
    rooms[template].kind === "hall" ? [template as string] : [],
  ),
  count: run.castle.rooms.length,
  systems: Object.keys(LOOKS).filter((name) => LOOKS[name](run)),
})

const ringerOf = (guild: Guild) =>
  guild.ringers.length > 0 ? drawRingers(guild)[0] : FIRST_RINGER

/** Looks into the castles of so many ringers, each of whom falls somewhere. */
export const lookAtGuild = (seed: number, ringers: number) => {
  const guild = createGuild(seed)
  return Array.from({ length: ringers }, () => {
    const ringer = ringerOf(guild)
    const gone = guild.ringers.length
    const run = startRun({
      random: draw(guild, 2 ** 32),
      ringer,
      stats: statsOf(ringer, {}),
      color: 0,
      gone,
      left: leftOf(guild),
      known: gone > 0 ? guild.folk : undefined,
    })
    const seen = lookInto(run)
    run.at = draw(guild, run.castle.boss)
    run.ending = "fallen"
    endRun(guild, run)
    return seen
  })
}

/** Ringer after ringer, whether they win or not, with all that a guild has. */
export const playPacing = (seed: number, level: LevelName, ringers: number) => {
  const guild = createGuild(seed)
  return Array.from({ length: ringers }, () => {
    const ringer = ringerOf(guild)
    visitWardrobe(guild)
    shop(guild)
    const gone = guild.ringers.length
    const { run, result, first } = playRun({
      random: draw(guild, 2 ** 32),
      ringer,
      levels: { ...guild.levels },
      level,
      worn: outfitOf(guild.gear),
      prints: knownPrints(guild.gear),
      gone: Math.min(MANY_GONE, gone),
      left: leftOf(guild),
      known: gone > 0 ? guild.folk : undefined,
      look: lookInto,
    })
    endRun(guild, run)
    const { visits: _, hurts: __, ...rest } = result
    return { ...rest, ...(first as ReturnType<typeof lookInto>) }
  })
}
