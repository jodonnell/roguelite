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
import { keepBoons } from "./folk/boons"
import type { Known } from "./folk/folk"
import {
  chooseParty,
  createCompany,
  makeRoomFor,
  seatGuests,
} from "./folk/guests"
import { useKeepsakes } from "./folk/keepsakes"
import { stepFolk } from "./folk/stepFolk"
import { stepTalk } from "./folk/talk"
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
  /** What the folk know of the family. Without it, none of them is there. */
  known?: Known
}>

export const startRun = ({
  random,
  heir,
  levels = {},
  stats,
  color,
  known,
}: RunOptions): Run => {
  const keeper = { random }
  const built = buildCastle(keeper)
  // From numbers of its own, so that the rest is as it would be without anybody.
  const host = { random: keeper.random }
  const party = known ? chooseParty(host, known) : null
  const castle = makeRoomFor(host, built, party)
  const plans = castle.rooms.map(({ template }) => readPicture(rooms[template]))
  const furnitureIn = (room: number): RoomTemplate["furniture"] =>
    rooms[castle.rooms[room].template].furniture
  const start = plans[castle.start].marks.find(({ mark }) => mark === "@")
  if (!start) throw new Error("The start room has no @ for the hero")
  const inside = plans.map((plan, room) =>
    createRoom(
      plan,
      castle.rooms[room].exits.map(({ door }) => plan.doors[door]),
      color,
      furnitureIn(room),
    ),
  )
  // Champions have numbers of their own, so that the rest of a run is as before.
  const court = { random: seedRandom(random + 1) }
  inside.forEach((room, i) => {
    const { away } = castle.rooms[i]
    addCompany(keeper, room, plans[i], away)
    crownSome(court, room, plans[i], away)
  })
  besiegeOne(court, castle, inside, plans)
  const run: Run = {
    random: keeper.random,
    step: 0,
    heir,
    levels,
    stats,
    help: NO_HELP,
    castle,
    rooms: inside,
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
    folk: createCompany(castle.start, known),
    gold: 0,
    freeze: 0,
    ending: null,
    endingSteps: 0,
    events: [],
  }
  placeWeapons(run)
  placeSeller(run)
  seatGuests(run, party)
  useKeepsakes(run)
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
  const { talk } = run.folk
  if (offer || talk || run.freeze > 0) {
    if (offer) chooseCard(run, offer, held)
    else if (talk) stepTalk(run, held)
    else {
      run.freeze -= 1
      readInput(hero, held)
    }
    for (const body of [
      hero,
      ...foes,
      ...run.shots,
      ...run.conjured,
      ...loot,
      ...run.folk.guests,
    ]) {
      holdStill(body)
    }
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
  keepBoons(run)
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
  stepFolk(run)
}
