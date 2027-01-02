import { almanacFor, MANY_GONE } from "./almanac"
import { type Attraction, castleOf, chooseAttractions } from "./attractions"
import { beginAt, type BeginsAt } from "./beginAt"
import { holdStill } from "./body"
import { type CandleName, richesOf } from "./candles"
import { CHAMPIONS } from "./candles/fullHouse"
import { moveIn } from "./candles/lodger"
import { createCandles } from "./candles/candles"
import { stepCandles } from "./candles/stepCandles"
import { addFrontHall, arrange, buildCastle } from "./castle"
import { crownSome } from "./champions/court"
import { carryOver } from "./carry"
import { stepClearing } from "./clearing"
import { amongTraps, boldnessAt } from "./climb"
import { castRooms } from "./casting"
import { addCompany } from "./company"
import { colorRoom } from "./color"
import type { DeedName } from "./deeds"
import { createDeeds, stepDeeds } from "./deeds/stepDeeds"
import {
  castFound,
  chargeSpell,
  leaveSpells,
  stepConjured,
  watchSpells,
} from "./conjure"
import { moveCraft, stepCraft } from "./craft"
import { goThroughDoors, stayUnderSky } from "./doors"
import { makeRoom } from "./elbowRoom"
import {
  clearThreshold,
  hangDoors,
  inputAtDoor,
  stepLordDoors,
} from "./lordDoors"
import { createFinds } from "./finds/bag"
import { chooseCard } from "./finds/offers"
import { holdOnCarpet } from "./finds/flightyCarpet"
import { placeSeller } from "./finds/seller"
import {
  FIRST_CAKE,
  FIRST_CASTLE,
  IN_ONE_GO,
  LESSONS,
  MOST_AT_FIRST,
  THINNED,
} from "./firstCastle"
import { holdFinds, meetFoes, stepFinds } from "./finds/stepFinds"
import { keepBoons } from "./folk/boons"
import type { Known } from "./folk/folk"
import {
  chooseParty,
  createCompany,
  makeRoomFor,
  seatGuests,
} from "./folk/guests"
import { meetAgain, useKeepsakes } from "./folk/keepsakes"
import { stepFolk } from "./folk/stepFolk"
import { stepTalk } from "./folk/talk"
import { stepGale } from "./gale"
import { createGear, type GearOptions } from "./gear/bag"
import { placePieces } from "./gear/ground"
import { stepGear } from "./gear/stepGear"
import { stepPowers } from "./gear/powers"
import { makeHaste } from "./haste"
import type { Heir } from "./heirs"
import { stepFriend } from "./hidden/friend"
import { stepHidden } from "./hidden/goIn"
import {
  heldInBasket,
  NO_WAY_HOME,
  placeHomeward,
  stepHomeward,
} from "./homeward"
import { CELL } from "./grid"
import { createHidden } from "./hidden/hidden"
import { placeHidden, placeLegends } from "./hidden/lay"
import type { Lore } from "./hidden/lore"
import { type Beaten, drawIdea } from "./ideas"
import { placeBell, ringBell } from "./hunter/bell"
import { type Hoard, NO_HOARD, takePurse } from "./hunter/hoard"
import { releaseHunter, stepHunter } from "./hunter/stepHunter"
import { gatherSwarms } from "./swarms"
import { NO_HELP } from "./help"
import { leaveBehind, type Left, placeAcross } from "./leftBehind"
import { createHero, type Hero, readInput, stepHero } from "./hero"
import { stepFalls } from "./falls"
import { touchFoes, touchSpikes } from "./hurt"
import { type Luck, luckOf, NO_LUCK } from "./lucky/luck"
import { placeLucky, stepLucky } from "./lucky/stepLucky"
import { type Input, NO_INPUT } from "./input"
import { createKnack, tellKnack } from "./knack"
import { placeSpells, readLectern, rewardWithSpell } from "./lecterns"
import { stepRubbed } from "./rubbed"
import { stepLeaves } from "./leaves"
import { layCake, stepLoot } from "./loot"
import { stepPairs } from "./pairs/stepPairs"
import { quirksOf } from "./quirks"
import { createOdd } from "./quirks/odd"
import { LAST_PART, lordFor } from "./parts"
import { seedRandom } from "./random"
import { introduce, replaceClosed, thinOut } from "./newcomers"
import { createRoom } from "./room"
import { type RoomName, rooms } from "./rooms"
import { placeHigh } from "./secrets/high/lay"
import { placeSecrets } from "./secrets/lay"
import { placeLittle } from "./secrets/little/lay"
import { placeLow } from "./secrets/low/lay"
import type { Remembered } from "./revenge/memory"
import { stepRevenge } from "./revenge/revenge"
import type { Recipe } from "./secrets/recipe"
import { NO_SECRETS } from "./secrets/secret"
import { stepSecrets } from "./secrets/stepSecrets"
import type { Panes } from "./secrets/window"
import { planOf } from "./rooms/plans"
import { isHighUp, type RoomTemplate, trapsOf } from "./rooms/template"
import { layToSleep, stepSleepers } from "./sleep"
import { sendMore, stepSiege } from "./siege"
import { foldSpikes } from "./spikes"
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
import { stepSweep } from "./sweep"
import { trampleFoes } from "./trample"
import { stepTrial } from "./trial"
import { stepTricks } from "./tricks"
import { beginTricks, hearBought, stepBought } from "./tricks/bought"
import type { Levels } from "./upgrades"
import { inviteOne } from "./visitor"
import { stepPassing, stepWay } from "./way"
import type { WeaponName } from "./weapons"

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
  /** Those of them that help this heir: all, but for the castle of a day. */
  boons?: readonly DeedName[]
  /** What the family has of its great window. */
  panes?: Panes
  /** And of the recipe for its soup. */
  recipe?: Recipe
  /** What the folk know of the family. Without it, none of them is there. */
  known?: Known
  /** What the family knows of hidden rooms. Without it, there are none. */
  lore?: Lore
  /** It begins in the small house, and chooses there where it goes on. */
  isBySmallDoor?: boolean
  /** What it sets out in. Its `stats` must be with that on. */
  gear?: GearOptions
  /** And with which weapon, if not with its own. Its `stats` must be with that as well. */
  weapon?: WeaponName | null
  /** How many heirs went before, as long as not all has been met: see `almanac.ts`. */
  gone?: number
  /** The halls of lords that the family has been in, one for each time. */
  met?: readonly RoomName[]
  /** And how often it has beaten them: see `ideas.ts`. */
  beaten?: Beaten
  /** Whom those have felled last: see `revenge/memory.ts`. */
  remembered?: Remembered
  /** Whether the family has never sent this hero before: see `rooms/fittingRoom.ts`. */
  isNew?: boolean
  /** What the heir before this one has left, and what its castle was like. */
  left?: Left
  /** The hall of the lord of this part, if the seed isn't to decide between them. */
  lord?: RoomName
  /** The part of the castle that it sets out in, and the last that it can get to. */
  part?: number
  last?: number
  /** Where in that part, if not at its entrance. Only who tries something out says so. */
  beginsAt?: BeginsAt
  /** It is hurt as ever, but nothing fells it. This too is only for trying out. */
  cannotFall?: boolean
  /** In a part further in: where it set out, and its run until now. */
  from?: number
  before?: Run
  /** What there is to this part, if it isn't to be drawn: see `attractions.ts`. */
  holds?: readonly Attraction[]
  /** What the hunter has of the family's gold. */
  hoard?: Hoard
  /** Who has the hat and half of the gold of the heir before. */
  luck?: Luck
}>

/** The lessons, and the front hall before them. */
const firstCastle = () => {
  const lessons = arrange(FIRST_CASTLE)
  return addFrontHall(lessons) ?? lessons
}

const layFirstCake = (run: Run) => {
  const { room, column, row } = FIRST_CAKE
  const at = run.castle.rooms.findIndex(({ template }) => template === room)
  layCake(run, at, (column + 0.5) * CELL, row * CELL)
}

/** From numbers of its own, so that nothing else depends on what is drawn. */
const OWN_NUMBERS = 31
const OWN_NUMBERS_OF_CAST = 41

export const startRun = ({
  random,
  heir,
  levels = {},
  stats,
  color,
  candles = [],
  deeds = [],
  boons = deeds,
  panes = {},
  recipe = [],
  known,
  lore,
  isBySmallDoor,
  gear,
  weapon = null,
  gone = MANY_GONE,
  met = [],
  beaten = {},
  remembered,
  isNew = false,
  left,
  lord,
  part = 0,
  last = LAST_PART,
  beginsAt,
  cannotFall: isSafe,
  from = part,
  before,
  holds: wanted,
  hoard,
  luck = NO_LUCK,
}: RunOptions): Run => {
  const keeper = { random }
  // Some of them change while it is on its way.
  const own = { ...stats }
  const almanac = almanacFor(gone, part)
  const seen = before && castleOf(before)
  const lately = left?.castle
  const holds =
    wanted ??
    chooseAttractions({ random: seedRandom(random + OWN_NUMBERS) }, almanac, {
      seen: seen?.attractions,
      lately: lately?.attractions,
    })
  // The first castle of a family teaches, and is always the same.
  const isFirst = gone === 0 && part === 0
  // One of the lords from further up lodges on the way to the last.
  const hasLodger = part === last && candles.includes("lodger")
  const built = isFirst
    ? firstCastle()
    : buildCastle(keeper, almanac, {
        hasLodger,
        part,
        lord: lord ?? lordFor(part, met, beaten),
        // Further in, the entrance of the part is the place for that.
        isTrial: isNew && part === 0,
        hasTraps: holds.includes("traps"),
        halls: { seen: seen?.halls, lately: lately?.halls },
      })
  // From numbers of its own, so that the rest is as it would be without anybody.
  const host = { random: keeper.random }
  const party =
    known && holds.includes("folk")
      ? chooseParty(host, known, before?.folk.guests, before?.folk.past)
      : null
  const castle = makeRoomFor(host, built, party)
  const plans = castle.rooms.map(({ template }) => planOf(template))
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
      trapsOf(rooms[castle.rooms[room].template]),
      isHighUp(rooms[castle.rooms[room].template]),
    ),
  )
  const lordDoors = hangDoors(castle, inside, met)
  for (const room of inside) replaceClosed(keeper, room, almanac)
  for (const door of lordDoors) clearThreshold(inside[door.room], door)
  if (gone <= THINNED && part === 0)
    for (const room of inside) thinOut(room, MOST_AT_FIRST)
  const troupe = { random: seedRandom(random + OWN_NUMBERS_OF_CAST) }
  if (part > 0) castRooms(troupe, castle, inside, almanac)
  // Champions have numbers of their own, so that the rest of a run is as before.
  const isFull = candles.includes("fullHouse")
  const court = { random: seedRandom(random + 1) }
  inside.forEach((room, i) => {
    const { template, away } = castle.rooms[i]
    const isCrowded = rooms[template].kind === "trap"
    const more = isFull && i !== castle.start ? 1 : 0
    const isKind =
      i === castle.boss || i === castle.lodger || LESSONS.includes(template)
    room.boldness = isKind
      ? 0
      : boldnessAt(away, castle, part) * (isCrowded ? amongTraps(part) : 1)
    // Further in, who comes along is of the cast, and changes no other numbers either.
    addCompany(part > 0 ? troupe : keeper, room, plans[i], {
      away,
      gone,
      isCrowded,
      more,
      part,
    })
    room.riches *= richesOf(candles)
  })
  if (castle.lodger !== null) moveIn(inside[castle.lodger])
  if (isFull && almanac.has("custom", "champions")) {
    crownSome(court, castle, inside, plans, {
      count: CHAMPIONS,
      isCrowded: true,
    })
  } else if (holds.includes("champions")) {
    crownSome(court, castle, inside, plans)
  }
  // After the crowning, as some of the others stay away from a champion.
  introduce(keeper, inside, almanac)
  for (const room of inside) gatherSwarms(room)
  const inOneGo = isFirst ? IN_ONE_GO : []
  sendMore(
    court,
    castle,
    inside,
    plans,
    almanac,
    holds,
    { part, gone },
    inOneGo,
  )
  // From numbers of its own, so that the rest is as it would be without a visitor.
  inviteOne({ random: seedRandom(random + 2) }, castle, inside, plans, {
    part,
    gone,
    isNew: (name) => almanac.isNew("foe", name),
  })
  const first = inside[castle.start]
  const [door] = first.doors
  // One comes in by the front door, or further in at the side across from the way on. But
  // a new hero begins before its first mirror there.
  const isByMark = part === 0 || isNew
  const place = (!isByMark && placeAcross(first, door)) || start
  if (left && !before) leaveBehind(court, first, place, door, left)
  const cannotFall = isSafe ?? before?.cannotFall
  const run: Run = {
    random: keeper.random,
    step: 0,
    heir,
    levels,
    gone,
    part,
    from,
    last,
    began: 0,
    seenBefore: 0,
    past: seen ?? null,
    way: null,
    lordDoors,
    met,
    beaten,
    idea: drawIdea(random, castle.rooms[castle.boss].template, beaten),
    remembered: remembered ?? before?.remembered ?? {},
    revenge: null,
    passing: null,
    isNew,
    left,
    stats: own,
    tricks: {},
    grudges: left?.grudges ?? [],
    help: NO_HELP,
    castle,
    holds,
    candles: createCandles(candles, castle),
    deeds: createDeeds(deeds, boons, castle.start),
    rooms: inside,
    at: castle.start,
    enteredBy: null,
    hero: createHero(place.x, place.y, own, createKnack(heir.hero, own)),
    lure: null,
    weapon,
    hasMap: !isFirst,
    shots: [],
    spell: null,
    pocket: null,
    unread: almanac.has("custom", "spells")
      ? (Object.keys(spells) as SpellName[])
      : [],
    conjured: [],
    pairRest: 0,
    odd: createOdd(),
    finds: createFinds(castle.start, random),
    secrets: { ...NO_SECRETS, laid: [] },
    panes,
    recipe,
    hidden: createHidden(lore),
    hunter: null,
    hoard: hoard ?? before?.hoard ?? NO_HOARD,
    lucky: null,
    folk: createCompany(castle.start, known),
    gear: createGear(random, {
      ...gear,
      ...(!almanac.has("custom", "gear") && { known: null }),
    }),
    gold: 0,
    homeward: NO_WAY_HOME,
    freeze: 0,
    ending: null,
    endingSteps: 0,
    felledBy: null,
    felledWith: null,
    events: [],
    ...(cannotFall && { cannotFall }),
  }
  run.hero.facing = place.x < door.box.left ? 1 : -1
  // It walks in, and then it is for the player to say where to.
  if (!before) run.hero.vx = run.hero.facing * own.speed
  if (before) carryOver(before, run)
  // Before all else that is put down, so that there is always a place for it.
  placeHomeward(run)
  placeSeller(run)
  seatGuests(run, party)
  if (before) meetAgain(run)
  else useKeepsakes(run)
  run.rooms[run.at].isVisited = true
  colorRoom(run.rooms[run.at])
  placeSpells(run)
  placePieces(run)
  // What needs the most room is laid first, or it is never there.
  placeHidden(run, isBySmallDoor)
  placeSecrets(run)
  if (before) {
    leaveSpells(run)
    tellKnack(run, "enteredRoom")
    moveCraft(run)
  }
  // Last, so that the castle is the same without it.
  placeLegends(run, isBySmallDoor)
  placeLow(run)
  placeHigh(run)
  placeLittle(run)
  layToSleep(run)
  if (gone > 0 && almanac.has("custom", "hunter"))
    releaseHunter(run, before?.hunter)
  placeBell(run)
  // Nor does anything depend on this one.
  placeLucky(run, before ? luckOf(before) : luck, before?.lucky)
  beginTricks(run)
  if (isFirst) layFirstCake(run)
  if (beginsAt) beginAt(run, beginsAt)
  return run
}

/** Plays one step with the buttons that are held, and the side that a mouse aims to. */
export const stepRun = (run: Run, input: Input, aim: Hero["aim"] = 0) => {
  run.events = []
  if (run.passing !== null) {
    stepPassing(run)
    return
  }
  const { hero, odd } = run
  hero.aim = aim
  const { grid, foes, loot, pieces } = run.rooms[run.at]
  if (run.ending) run.endingSteps += 1
  stepSweep(run)
  const isBusy =
    run.ending === "fallen" ||
    run.ending === "home" ||
    odd.busySteps > 0 ||
    run.hidden.going !== null
  const wanted = isBusy ? NO_INPUT : inputAtDoor(run, input)
  odd.isTold = Object.values(input).some(Boolean)
  const { offer } = run.finds
  const { talk } = run.folk
  if (offer || talk || run.freeze > 0) {
    // Whoever is busy can still choose and talk.
    const chosen = run.ending ? wanted : input
    if (offer) chooseCard(run, offer, chosen)
    else if (talk) stepTalk(run, chosen)
    else {
      run.freeze -= 1
      readInput(hero, run.homeward.ride ? NO_INPUT : wanted, run.stats)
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
    holdTraps(run.rooms[run.at])
    holdFinds(run)
    if (hero.thrown) holdStill(hero.thrown)
    if (odd.goose) holdStill(odd.goose)
    return
  }
  const held = heldInBasket(run, wanted)
  const ride = stepFurniture(run)
  const wasGrounded = hero.isGrounded
  const paced = { ...run.stats, speed: run.stats.speed * odd.pace }
  makeHaste(run)
  stepHero(hero, paced, held, grid, run.events, (what) => tellKnack(run, what))
  if (holdOnLedges(run, wasGrounded, ride)) tellKnack(run, "landed")
  if (holdOnCarpet(run, wasGrounded)) tellKnack(run, "landed")
  run.step += 1
  Object.assign(odd, { blow: 1, pace: 1 })
  odd.busySteps = Math.max(0, odd.busySteps - 1)
  const quirks = quirksOf(run.heir)
  if (!run.ending) for (const { step } of quirks) step?.(run)
  keepBoons(run)
  castSpell(run)
  readLectern(run)
  castFound(run)
  stepHomeward(run, wanted)
  ringBell(run)
  stepTricks(run)
  stepPowers(run)
  stepBought(run)
  const before = run.events.length
  strike(run)
  stepThrown(run)
  stepCraft(run)
  chargeSpell(run, run.events.slice(before))
  stepLeaves(run)
  stepRubbed(run)
  stepTraps(run)
  stepPairs(run)
  stepFoes(run)
  makeRoom(run)
  trampleFoes(run)
  stepGale(run)
  stepConjured(run)
  stepShots(run)
  foldSpikes(run)
  stepLoot(run)
  meetFoes(run)
  touchFoes(run)
  touchSpikes(run)
  stepFalls(run)
  tellKnack(run, "after")
  hearBought(run)
  watchSpells(run)
  rewardWithSpell(run)
  stepFinds(run)
  stepSecrets(run)
  stepGear(run)
  stepHidden(run)
  stepFriend(run)
  stayUnderSky(run)
  goThroughDoors(run)
  stepLordDoors(run)
  stepHunter(run)
  stepLucky(run)
  stepWay(run)
  stepSiege(run)
  stepClearing(run)
  stepFolk(run)
  // Before the quirks, as one of them helps whoever falls, also by a candle.
  stepCandles(run)
  for (const { react } of quirks) react?.(run)
  // Somebody may have helped the hero up just now, and then the purse is still its own.
  takePurse(run)
  stepDeeds(run)
  stepSleepers(run)
  stepTrial(run)
  stepRevenge(run)
}
