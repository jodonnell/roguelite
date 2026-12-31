import { almanacFor, MANY_GONE } from "./almanac"
import { holdStill } from "./body"
import { arrange, buildCastle } from "./castle"
import { crownSome } from "./champions/court"
import { addCompany } from "./company"
import { colorRoom } from "./color"
import { castFound, chargeSpell, stepConjured, watchSpell } from "./conjure"
import { goThroughDoors } from "./doors"
import { createFinds } from "./finds/bag"
import { canOpen, chooseCard } from "./finds/offers"
import { placeSeller } from "./finds/seller"
import { FIRST_CASTLE, MOST_AT_FIRST } from "./firstCastle"
import { holdFinds, stepFinds } from "./finds/stepFinds"
import type { Heir } from "./heirs"
import { NO_HELP } from "./help"
import { leaveBehind, type Left, placeByDoor } from "./leftBehind"
import { createHero, readInput, stepHero } from "./hero"
import { touchFoes, touchSpikes } from "./hurt"
import { type Input, NO_INPUT } from "./input"
import { createKnack, tellKnack } from "./knack"
import { placeSpells, readLectern, rewardWithSpell } from "./lecterns"
import { stepLeaves } from "./leaves"
import { stepLoot } from "./loot"
import { stepPairs } from "./pairs/stepPairs"
import { quirks } from "./quirks"
import type { Quirk } from "./quirks/quirk"
import { seedRandom } from "./random"
import { crownOne, introduce, replaceClosed, thinOut } from "./newcomers"
import { createRoom } from "./room"
import { rooms } from "./rooms"
import { readPicture, type RoomTemplate } from "./rooms/template"
import { besiegeOne, stepSiege } from "./siege"
import { castSpell } from "./spell"
import { type SpellName, spells } from "./spells"
import type { Run } from "./state"
import { stepFoes } from "./stepFoes"
import { holdPiece } from "./furniture/piece"
import { holdOnLedges, stepFurniture } from "./stepFurniture"
import { stepShots } from "./stepShots"
import { strike } from "./strike"
import type { Stats } from "./stats"
import { stepThrown } from "./thrown"
import { placeWeapons, rewardRoom, takeWeapon } from "./stands"
import { stepSweep } from "./sweep"
import { stepTricks } from "./tricks"
import type { Levels } from "./upgrades"
import { type WeaponName, weapons } from "./weapons"

type RunOptions = Readonly<{
  random: number
  heir: Heir
  levels?: Levels
  stats: Stats
  /** The color that every room has from the start, from 0 to 1. */
  color: number
  /** How many heirs went before, as long as not all has been met: see `almanac.ts`. */
  gone?: number
  /** What the heir before this one has left at the start. */
  left?: Left
}>

export const startRun = ({
  random,
  heir,
  levels = {},
  stats,
  color,
  gone = MANY_GONE,
  left,
}: RunOptions): Run => {
  const keeper = { random }
  const almanac = almanacFor(gone)
  const castle = gone > 0 ? buildCastle(keeper, almanac) : arrange(FIRST_CASTLE)
  const plans = castle.rooms.map(({ template }) => readPicture(rooms[template]))
  const furnitureIn = (room: number): RoomTemplate["furniture"] =>
    rooms[castle.rooms[room].template].furniture
  const start = plans[castle.start].marks.find(({ mark }) => mark === "@")
  if (!start) throw new Error("The start room has no @ for the hero")
  const built = plans.map((plan, room) =>
    createRoom(
      plan,
      castle.rooms[room].exits.map(({ door }) => plan.doors[door]),
      color,
      furnitureIn(room),
    ),
  )
  for (const room of built) replaceClosed(keeper, room, almanac)
  introduce(keeper, built, almanac)
  if (gone === 0) for (const room of built) thinOut(room, MOST_AT_FIRST)
  // Champions have numbers of their own, so that the rest of a run is as before.
  const court = { random: seedRandom(random + 1) }
  built.forEach((room, i) => {
    const { away } = castle.rooms[i]
    addCompany(keeper, room, plans[i], { away, gone })
    if (almanac.has("custom", "champions")) {
      crownSome(court, room, plans[i], away)
    }
  })
  besiegeOne(court, castle, built, plans, almanac)
  if (almanac.isNew("custom", "champions")) crownOne(court, built, plans)
  const first = built[castle.start]
  // The first heir has all the time in the world. Those after it know the way.
  const [door] = gone > 0 ? first.doors : []
  const from = (door && placeByDoor(first, door)) ?? start
  if (door && left) leaveBehind(court, first, door, left)
  const run: Run = {
    random: keeper.random,
    step: 0,
    heir,
    levels,
    gone,
    stats,
    help: NO_HELP,
    castle,
    rooms: built,
    at: castle.start,
    enteredBy: null,
    hero: createHero(from.x, from.y, stats, createKnack(heir.hero, stats)),
    lure: null,
    weapon: null,
    hasMap: gone > 0,
    unfound: (Object.keys(weapons) as WeaponName[]).filter(
      (name) => almanac.has("weapon", name) && name !== left?.weapon,
    ),
    shots: [],
    spell: null,
    unread: almanac.has("custom", "spells")
      ? (Object.keys(spells) as SpellName[])
      : [],
    conjured: [],
    pairRest: 0,
    finds: createFinds(castle.start),
    gold: 0,
    freeze: 0,
    ending: null,
    endingSteps: 0,
    events: [],
  }
  if (door)
    run.hero.facing = from.x < (door.box.left + door.box.right) / 2 ? 1 : -1
  placeWeapons(run)
  placeSeller(run)
  run.rooms[run.at].isVisited = true
  colorRoom(run.rooms[run.at])
  placeSpells(run, almanac.isNew("custom", "spells"))
  return run
}

/** Plays one step with the buttons that are held. */
export const stepRun = (run: Run, input: Input) => {
  run.events = []
  const { hero } = run
  const { grid, foes, loot, pieces } = run.rooms[run.at]
  if (run.ending) run.endingSteps += 1
  stepSweep(run)
  const held = run.ending === "fallen" ? NO_INPUT : input
  const { offer } = run.finds
  if (offer || run.freeze > 0) {
    if (offer) chooseCard(run, offer, held)
    else {
      run.freeze -= 1
      readInput(hero, held)
    }
    const moving = [hero, ...foes, ...run.shots, ...run.conjured, ...loot]
    for (const body of moving) holdStill(body)
    for (const piece of pieces) holdPiece(piece)
    holdFinds(run)
    if (hero.thrown) holdStill(hero.thrown)
    return
  }
  const ride = stepFurniture(run)
  const wasGrounded = hero.isGrounded
  stepHero(hero, run.stats, held, grid, run.events, (what) =>
    tellKnack(run, what),
  )
  if (holdOnLedges(run, wasGrounded, ride)) tellKnack(run, "landed")
  run.step += 1
  const { step }: Quirk = quirks[run.heir.quirk]
  if (!run.ending) step?.(run)
  if (!canOpen(run)) takeWeapon(run)
  castSpell(run)
  readLectern(run)
  castFound(run)
  stepTricks(run)
  const before = run.events.length
  strike(run)
  stepThrown(run)
  chargeSpell(run, run.events.slice(before))
  stepLeaves(run)
  stepPairs(run)
  stepFoes(run)
  stepConjured(run)
  stepShots(run)
  rewardRoom(run)
  stepLoot(run)
  touchFoes(run)
  touchSpikes(run)
  tellKnack(run, "after")
  watchSpell(run)
  rewardWithSpell(run)
  stepFinds(run)
  goThroughDoors(run)
  stepSiege(run)
}
