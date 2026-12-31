import { holdStill } from "./body"
import { type CandleName, richesOf } from "./candles"
import { CROWNED_SOONER } from "./candles/fullHouse"
import { moveIn } from "./candles/lodger"
import { createCandles } from "./candles/candles"
import { stepCandles } from "./candles/stepCandles"
import { buildCastle } from "./castle"
import { crownSome } from "./champions/court"
import { addCompany } from "./company"
import { colorRoom } from "./color"
import type { DeedName } from "./deeds"
import { createDeeds, stepDeeds } from "./deeds/stepDeeds"
import { castFound, chargeSpell, stepConjured, watchSpell } from "./conjure"
import { goThroughDoors } from "./doors"
import { createFinds } from "./finds/bag"
import { canOpen, chooseCard } from "./finds/offers"
import { placeSeller } from "./finds/seller"
import { holdFinds, stepFinds } from "./finds/stepFinds"
import type { Heir } from "./heirs"
import { NO_HELP } from "./help"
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
  /** The candles that burn at the gate. */
  candles?: readonly CandleName[]
  /** What the family has done already. */
  deeds?: readonly DeedName[]
}>

export const startRun = ({
  random,
  heir,
  levels = {},
  stats,
  color,
  candles = [],
  deeds = [],
}: RunOptions): Run => {
  const keeper = { random }
  const hasLodger = candles.includes("lodger")
  const castle = buildCastle(keeper, { hasLodger })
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
  // Champions have numbers of their own, so that the rest of a run is as before.
  const isFull = candles.includes("fullHouse")
  const court = { random: seedRandom(random + 1) }
  built.forEach((room, i) => {
    const { away } = castle.rooms[i]
    addCompany(
      keeper,
      room,
      plans[i],
      away,
      isFull && i !== castle.start ? 1 : 0,
    )
    crownSome(court, room, plans[i], isFull ? away + CROWNED_SOONER : away)
    room.riches *= richesOf(candles)
  })
  if (castle.lodger !== null) moveIn(built[castle.lodger])
  besiegeOne(court, castle, built, plans)
  const run: Run = {
    random: keeper.random,
    step: 0,
    heir,
    levels,
    stats,
    help: NO_HELP,
    castle,
    candles: createCandles(candles, castle),
    deeds: createDeeds(deeds, castle.start, stats.health),
    rooms: built,
    at: castle.start,
    enteredBy: null,
    hero: createHero(start.x, start.y, stats, createKnack(heir.hero, stats)),
    lure: null,
    weapon: null,
    unfound: Object.keys(weapons) as WeaponName[],
    shots: [],
    spell: null,
    unread: Object.keys(spells) as SpellName[],
    conjured: [],
    pairRest: 0,
    finds: createFinds(castle.start),
    gold: 0,
    freeze: 0,
    ending: null,
    endingSteps: 0,
    events: [],
  }
  placeWeapons(run)
  placeSeller(run)
  run.rooms[run.at].isVisited = true
  colorRoom(run.rooms[run.at])
  placeSpells(run)
  return run
}

/** Plays one step with the buttons that are held. */
export const stepRun = (run: Run, input: Input) => {
  run.events = []
  const { hero } = run
  const { grid, foes, loot, pieces } = run.rooms[run.at]
  if (run.ending) run.endingSteps += 1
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
  stepCandles(run)
  stepDeeds(run)
}
