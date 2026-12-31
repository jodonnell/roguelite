import { holdStill } from "./body"
import { buildCastle } from "./castle"
import { crownSome } from "./champions/court"
import { addCompany } from "./company"
import { colorRoom } from "./color"
import { castFound, chargeSpell, stepConjured, watchSpell } from "./conjure"
import { goThroughDoors } from "./doors"
import { createFinds } from "./finds/bag"
import { canOpen, chooseCard } from "./finds/offers"
import { placeSeller } from "./finds/seller"
import { holdFinds, stepFinds } from "./finds/stepFinds"
import { createGear, type GearOptions } from "./gear/bag"
import { pieceNear, placePieces, takePiece } from "./gear/ground"
import { stepGear } from "./gear/stepGear"
import { stepPowers } from "./gear/powers"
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
import { quirksOf } from "./quirks"
import { createOdd } from "./quirks/odd"
import { seedRandom } from "./random"
import { createRoom } from "./room"
import { rooms } from "./rooms"
import { readPicture, type RoomTemplate, trapsOf } from "./rooms/template"
import { besiegeOne, stepSiege } from "./siege"
import { castSpell } from "./spell"
import { type SpellName, spells } from "./spells"
import type { Run } from "./state"
import { stepFoes } from "./stepFoes"
import { holdPiece } from "./furniture/piece"
import { holdOnLedges, stepFurniture } from "./stepFurniture"
import { stepShots } from "./stepShots"
import { holdTraps, stepTraps } from "./stepTraps"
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
  /** What it sets out in. Its `stats` must be with that on. */
  gear?: GearOptions
}>

export const startRun = ({
  random,
  heir,
  levels = {},
  stats,
  color,
  gear,
}: RunOptions): Run => {
  const keeper = { random }
  const castle = buildCastle(keeper)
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
      trapsOf(rooms[castle.rooms[room].template]),
    ),
  )
  // Champions have numbers of their own, so that the rest of a run is as before.
  const court = { random: seedRandom(random + 1) }
  built.forEach((room, i) => {
    const { template, away } = castle.rooms[i]
    const isCrowded = rooms[template].kind === "trap"
    addCompany(keeper, room, plans[i], { away, isCrowded })
    crownSome(court, room, plans[i], away)
  })
  besiegeOne(court, castle, built, plans)
  const run: Run = {
    random: keeper.random,
    step: 0,
    heir,
    levels,
    stats,
    help: NO_HELP,
    castle,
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
    odd: createOdd(),
    finds: createFinds(castle.start),
    gear: createGear(random, gear),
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
  placePieces(run)
  return run
}

/** Plays one step with the buttons that are held. */
export const stepRun = (run: Run, input: Input) => {
  run.events = []
  const { hero, odd } = run
  const { grid, foes, loot, pieces } = run.rooms[run.at]
  if (run.ending) run.endingSteps += 1
  const isBusy = run.ending === "fallen" || odd.busySteps > 0
  const held = isBusy ? NO_INPUT : input
  odd.isTold = Object.values(input).some(Boolean)
  const { offer } = run.finds
  if (offer || run.freeze > 0) {
    // Whoever is busy can still choose.
    if (offer) chooseCard(run, offer, run.ending ? held : input)
    else {
      run.freeze -= 1
      readInput(hero, held)
    }
    const moving = [hero, ...foes, ...run.shots, ...run.conjured, ...loot]
    for (const body of moving) holdStill(body)
    for (const piece of pieces) holdPiece(piece)
    holdTraps(run.rooms[run.at])
    holdFinds(run)
    if (hero.thrown) holdStill(hero.thrown)
    if (odd.goose) holdStill(odd.goose)
    return
  }
  const ride = stepFurniture(run)
  const wasGrounded = hero.isGrounded
  const paced = { ...run.stats, speed: run.stats.speed * odd.pace }
  stepHero(hero, paced, held, grid, run.events, (what) => tellKnack(run, what))
  if (holdOnLedges(run, wasGrounded, ride)) tellKnack(run, "landed")
  run.step += 1
  Object.assign(odd, { blow: 1, pace: 1 })
  odd.busySteps = Math.max(0, odd.busySteps - 1)
  const quirks = quirksOf(run.heir)
  if (!run.ending) for (const { step } of quirks) step?.(run)
  if (!canOpen(run)) (pieceNear(run) ? takePiece : takeWeapon)(run)
  castSpell(run)
  readLectern(run)
  castFound(run)
  stepTricks(run)
  stepPowers(run)
  const before = run.events.length
  strike(run)
  stepThrown(run)
  chargeSpell(run, run.events.slice(before))
  stepLeaves(run)
  stepTraps(run)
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
  stepGear(run)
  goThroughDoors(run)
  stepSiege(run)
  for (const { react } of quirks) react?.(run)
}
