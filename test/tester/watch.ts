import type { FoeName } from "@/src/sim/foes"
import { STILL_COIN_WORTH } from "@/src/sim/furniture/lastingHour"
import { hasQuirk, type QuirkName } from "@/src/sim/quirks"
import type { FindName } from "@/src/sim/finds"
import { BITE_COST } from "@/src/sim/finds/purseWithTeeth"
import { SERVES_REACH, TABLE_COST } from "@/src/sim/finds/tableForOne"
import { type Body, boxOf } from "@/src/sim/body"
import { champions } from "@/src/sim/champions"
import { CELL, cellAt, type Grid, isSlope, isStoneAt } from "@/src/sim/grid"
import { PROPS } from "@/src/sim/props"
import type { TrapName } from "@/src/sim/traps"
import type { TrapAct } from "@/src/sim/traps/trap"
import { FINE } from "@/src/sim/trinkets/stamp"
import type { Room, Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/** What a hit gives back at most to who has little left. */
const WARMTH = 100

/** The most that a piece of furniture gives away at once, before the hero's share. */
const MOST_GIVEN = 40

/** No room has more jars than this. All fall at once if its model is shaken. */
const MOST_JARS = 14

/** Something that must never be so, and since when it is. */
export type Trouble = Readonly<{ what: string; step: number }>

/** Longer than any blow holds everything still. */
const LONGEST_FREEZE = 60
/** No shot is of any use for longer than this. */
const LONGEST_SHOT = 10 * 60
/** What was thrown is home by then, wherever the hero ran. */
const LONGEST_THROW = 5 * 60
/** A swing lasts no longer than this, if it isn't held back. */
const LONGEST_SWING = 60
/** All the china that two bedsheets smash in a row is over 70 by itself. */
const MOST_SHOTS = 120
/** As many things of spells or finds at once are far more than any of them makes. */
const MOST_THINGS = 60
/** For how long loot may stick in a wall. */
const LONGEST_STUCK = 60
/** Gates open, or somebody comes, long before there has been peace for this long. */
const LONGEST_PEACE = 5 * 60
const MOST_OUT = 20 * CELL
/** A body may stand this deep in a wall: less is a matter of rounding. */
const DEEP = 1

/** Seven stars, once all of them are awake, for whoever gets more than others too. */
const PAID_BY_STARS = 7 * 11 * 4

/** What a trap pays: for each heap under a rug, each blow on a wagon, and the song of a choir. */
const PAID_BY_TRAPS: Partial<
  Record<TrapName, Partial<Record<TrapAct, number>>>
> = {
  rug: { prize: 22 },
  express: { prize: 18 },
  choir: { solved: 120 },
}

/** Whether there is a slope in or right next to a body. */
const isAtSlope = (body: Body, grid: Grid) => {
  const { left, right, top, bottom } = boxOf(body)
  const [first, last] = [left, right].map((x) => Math.floor(x / CELL))
  const [highest, lowest] = [top, bottom].map((y) => Math.floor(y / CELL))
  for (let row = highest; row <= lowest; row += 1) {
    for (let column = first; column <= last; column += 1) {
      if (isSlope(cellAt(grid, column, row))) return true
    }
  }
  return false
}

export const isInWall = (body: Body, grid: Grid) => {
  const { left, right, top, bottom } = boxOf(body)
  // The middle of the feet stands on a slope, so the sides reach into what rises.
  const slope = isAtSlope(body, grid) ? 1 : 0
  for (let y = top + DEEP; ; y = Math.min(y + CELL, bottom - DEEP)) {
    for (let x = left + DEEP; ; x = Math.min(x + CELL, right - DEEP)) {
      const isRise = bottom - y <= Math.abs(x - body.x) * slope + slope * 2
      if (!isRise && isStoneAt(grid, x, y)) return true
      if (x >= right - DEEP) break
    }
    if (y >= bottom - DEEP) return false
  }
}

/** The first number anywhere in a value that isn't one. */
const findBadNumber = (value: unknown, path = ""): string | null => {
  if (typeof value === "number") {
    // Some things never go out by themselves.
    const isForGood = value === Infinity && path.endsWith(".lasts")
    return Number.isFinite(value) || isForGood ? null : path
  }
  if (typeof value !== "object" || value === null) return null
  for (const [key, inner] of Object.entries(value)) {
    const found = findBadNumber(inner, `${path}.${key}`)
    if (found) return found
  }
  return null
}

/** Each weapon there is, wherever it is. The own one of the hero is null. */
const weaponsOf = ({ weapon, unfound, rooms }: Run) =>
  [
    weapon,
    ...unfound,
    ...rooms.flatMap(({ stands }) => stands.map((s) => s.weapon)),
  ]
    .map(String)
    .sort()
    .join()

/** Each spell there is. Before one is taken the hero has none. */
const spellsOf = ({ spell, pocket, unread, rooms }: Run) =>
  [
    ...unread,
    ...[spell, pocket].flatMap((held) => held?.name ?? []),
    ...rooms.flatMap(({ lecterns }) =>
      lecterns.flatMap(({ held }) => held?.name ?? []),
    ),
  ]
    .toSorted()
    .join()

/** Coins that hang in the air are there before they are taken. */
const hanging = ({ pieces }: Pick<Room, "pieces">) =>
  pieces.filter(({ kind, state }) => kind === "stillCoin" && state === "")
    .length * STILL_COIN_WORTH

const goldIn = ({ loot, foes, pieces }: Room) =>
  loot.reduce(
    (sum, { look, value }) => sum + (look === "coin" ? value : 0),
    0,
  ) +
  foes.reduce((sum, { purse }) => sum + purse, 0) +
  hanging({ pieces })
/** What the cousin has flown off with is still his. */
const goldOf = (run: Run) =>
  run.rooms.reduce(
    (sum, room) => sum + goldIn(room),
    run.gold + run.candles.cousin.purse,
  )

/** Finds that eat gold whenever they do something. */
const COST: Partial<Record<FindName, number>> = {
  purseWithTeeth: BITE_COST,
  tableForOne: TABLE_COST,
}

/** The table does other things too, for nothing. */
const isPaidFor = ({ find, reach }: { find: FindName; reach: number }) =>
  find !== "tableForOne" || reach === SERVES_REACH

/** What a jar or a foe pays here, by the hero's share. */
const paid = ({ stats, rooms }: Run, at: number, gold: number) =>
  Math.max(1, Math.round(gold * stats.goldShare * rooms[at].riches))

/**
 * Finds that find gold of their own: coins for a clap, twice as much in the light of a
 * sunset, and what a purse spits out. An egg or a cake of theirs costs or pays nothing.
 */
const PAYING_FINDS: readonly FindName[] = [
  "bottledSunset",
  "jestersApplause",
  "purseWithTeeth",
]
/** Quirks that find gold of their own, and how much of it in one step at most. */
const PAYING: readonly QuirkName[] = [
  "hatLover",
  "jarTalker",
  "magnetic",
  "onStage",
]
const MOST_PAID = 100
/** What a boss brings under the tallest tower, as so many bosses. */
const MOST_BY_HATS = 3
/** Nobody gets well faster in its sleep than that. */
const MOST_SLEPT = 0.2

/**
 * Looks at a run after each of its steps, and tells once of each thing that is
 * wrong with it.
 */
export const watch = (run: Run) => {
  const troubles = new Map<string, Trouble>()
  const tell = (what: string) => {
    if (!troubles.has(what)) troubles.set(what, { what, step: run.step })
  }
  let gold = goldOf(run)
  let { health } = run.hero
  /** The wound that a clock has put off. */
  let late = 0
  let looks = 0
  const allWeapons = weaponsOf(run)
  const allSpells = spellsOf(run)
  let peaceFor = 0
  /** Loot that is in a wall, and since when. */
  const stuck = new Map<object, number>()
  let swungFor = 0
  /** Where the hero was before this step: it may leave just as a foe falls. */
  let room = run.at

  const watchWeapons = () => {
    const { hero, stats, at } = run
    if (weaponsOf(run) !== allWeapons) tell("a weapon lost, or there twice")
    if (hero.soup > stats.ladleful) tell("soup without a ladle")
    if (hero.streak > stats.streakMost) tell("too much of a streak")
    // Whoever attacks in its own way also says itself for how long it waits.
    const isUsual = hero.move === "swing" && !stats.ownAttack
    if (isUsual && hero.charge > stats.chargeSteps) {
      tell("held back for too long")
    }
    const isSwinging = hero.move === "swing" && !hero.held.attack
    swungFor = isSwinging && !run.freeze ? swungFor + 1 : 0
    if (swungFor > LONGEST_SWING) tell(`never done swinging ${run.weapon}`)
    const { thrown } = hero
    if (thrown && !stats.isThrown) tell("thrown, but never held")
    if (thrown && thrown.age > LONGEST_THROW) tell("never comes home")
    if (thrown && room !== at) tell("thrown into another room")
    room = at
  }

  const watchFinds = () => {
    const { finds, conjured, freeze } = run
    if (spellsOf(run) !== allSpells) tell("a spell lost, or there twice")
    if (conjured.length > MOST_THINGS) tell("too much is conjured")
    if (finds.things.length > MOST_THINGS) tell("finds do too much")
    if (new Set(finds.has).size < finds.has.length) tell("a find twice")
    const { offer } = finds
    if (offer && offer.chosen > offer.cards.length) tell("no such card")
    const { grid, siege, foes } = run.rooms[run.at]
    for (const { spell, x, y } of conjured) {
      const isAway =
        x < -MOST_OUT ||
        y < -MOST_OUT ||
        x > grid[0].length * CELL + MOST_OUT ||
        y > grid.length * CELL + MOST_OUT
      if (isAway) tell(`${spell} far outside`)
    }
    const isPeace =
      siege?.state === "shut" && foes.length + siege.coming.length === 0
    if (!isPeace) peaceFor = 0
    else if (!freeze && !offer && !run.ending) peaceFor += 1
    if (peaceFor > LONGEST_PEACE) tell("gates that never open")
  }

  /** Whether cards were looked at before this step: then finds are bought. */
  let hadCards = false

  /** The copies of a page, by number: there is no gold in them. */
  let copies: number[] = []
  /** The last foes of rooms, which pay double. They were so before they fell. */
  let sore = new Set<string>()
  const isSore = ({ kind }: { kind: FoeName }) => sore.has(kind)

  const watchGold = () => {
    let struck = -1
    let shaken = 0
    for (const event of run.events) {
      if (event.type === "foeHit") struck = event.foe
      if (event.type === "foeFell" && copies.includes(struck)) continue
      if (event.type === "find" && isPaidFor(event)) {
        gold -= COST[event.find] ?? 0
      }
      if (event.type === "foeFell" && event.rank !== "copy") {
        const { gold: worth } = kindOf(event.kind)
        gold += paid(run, room, isSore(event) ? worth * 2 : worth)
      }
      if (event.type === "crownFell") {
        gold += paid(run, room, champions[event.kind]?.gold ?? 0)
      }
      if (event.type === "folk") gold += event.gold
      if (event.type === "propHit" && event.isBroken) {
        gold += paid(run, room, PROPS[event.prop].gold)
      }
      if (event.type === "furniture" && event.what === "shakes") {
        shaken += paid(run, room, PROPS.jar.gold * MOST_JARS)
      }
      if (event.type === "furniture" && event.what === "all") {
        shaken += PAID_BY_STARS
      }
      if (event.type === "trap")
        gold += PAID_BY_TRAPS[event.trap]?.[event.act] ?? 0
      if (event.type === "knack" && event.what === "fine") {
        gold += paid(run, room, FINE)
      }
    }
    const now = goldOf(run)
    // Some furniture has gold in it, and says so when it comes out.
    const gives = run.events.some(({ type }) => type === "furniture")
    const pays =
      PAYING.some((name) => hasQuirk(run.heir, name)) ||
      PAYING_FINDS.some((name) => run.finds.has.includes(name))
    const felled = run.events.reduce(
      (sum, event) =>
        sum + (event.type === "foeFell" ? kindOf(event.kind).gold : 0),
      0,
    )
    const extra =
      shaken +
      (hasQuirk(run.heir, "hatLover")
        ? paid(run, room, felled * MOST_BY_HATS)
        : 0) +
      (run.finds.has.includes("bottledSunset") ? paid(run, room, felled) : 0) +
      (gives ? paid(run, room, MOST_GIVEN) : 0) +
      (pays ? paid(run, room, MOST_PAID) : 0)
    // With other things on, the hero's share of gold is another one at once.
    const isAnother = run.events.some(({ type }) => type === "pieceWorn")
    if (now > gold + extra && !hadCards && !isAnother)
      tell("gold out of nothing")
    if (now < gold && !hadCards) tell("gold out of sight")
    gold = now
    copies = run.rooms[run.at].foes.flatMap(({ isCopy, id }) =>
      isCopy ? [id] : [],
    )
    hadCards = run.finds.offer !== null
    const { foes } = run.rooms[run.at]
    sore = new Set(foes.filter((foe) => foe.isSore).map(({ kind }) => kind))
    if (run.gold < 0 || !Number.isInteger(run.gold)) tell("odd gold")
  }

  const watchHealth = () => {
    const { hero, stats, events } = run
    let most = health
    let least = Math.min(health, stats.health)
    for (const event of events) {
      if (event.type === "heroHurt") least -= event.damage
      if (event.type === "cake" || event.type === "hatch") most += event.value
      if (event.type === "folk") {
        most += Math.max(0, event.health)
        least += Math.min(0, event.health)
      }
      if (event.type === "foeFell") most += stats.healthPerFoe
      if (event.type === "picked") most += event.value
      if (event.type === "helpedUp") most = stats.health
      const isMended =
        event.type === "spell" &&
        event.spell === "takeItBack" &&
        event.deed === "worked"
      // Less than nothing only for a tester who has more health than there is.
      if (isMended) most += Math.max(0, event.reach)
      if (event.type === "find" && event.find === "spareTomorrow") {
        most = stats.health
      }
      // The crown takes the wound once more, and the clock brings it when it is late.
      if (event.type === "find" && event.find === "eggshellCrown") {
        for (const other of events) {
          if (other.type === "heroHurt") least -= other.damage
        }
      }
      if (event.type === "find" && event.find === "lateClock") least -= late
      // It has at once what it puts on, and loses what it takes off.
      if (event.type === "pieceWorn") {
        most = stats.health
        least = Math.min(least, 1)
      }
      if (event.type === "power" && event.what === "warm") most += WARMTH
    }
    late = run.finds.tallies.lateClock ?? 0
    if (run.odd.nap?.isAsleep) most += MOST_SLEPT
    if (hero.health > most) tell("health out of nothing")
    if (hero.health < Math.max(0, least)) tell("health lost without a hit")
    if (hero.health > stats.health) tell("too much health")
    if (hero.health <= 0 && !run.ending) tell("alive without health")
    health = hero.health
  }

  const watchPlaces = () => {
    const { hero, shots } = run
    const { grid, foes, loot } = run.rooms[run.at]
    const name = run.castle.rooms[run.at].template
    const isOutside = ({ x, y }: Body, by: number) =>
      x < -by ||
      y < -by ||
      x > grid[0].length * CELL + by ||
      y > grid.length * CELL + by
    if (isInWall(hero, grid)) tell(`hero in a wall of ${name}`)
    if (isOutside(hero, 2 * CELL)) tell(`hero outside of ${name}`)
    for (const foe of foes) {
      // Halfway through a step in flour it may cut a corner.
      if (!foe.lag && isInWall(foe, grid)) tell(`${foe.kind} in a wall`)
      if (isOutside(foe, 0)) tell(`${foe.kind} outside`)
      if (foe.health <= 0) tell(`${foe.kind} without health`)
    }
    if (new Set(foes.map(({ id }) => id)).size < foes.length) {
      tell("two foes with one number")
    }
    // Those that are in the walls come out of them to who is magnetic.
    const isDrawn = hasQuirk(run.heir, "magnetic")
    for (const one of loot) {
      if (isOutside({ ...one, y: Math.max(0, one.y) }, 0))
        tell(`${one.look} outside`)
      // A gate that shuts on a coin pushes it out again.
      const isStuck = !isDrawn && !one.isTaken && isInWall(one, grid)
      // It is pushed out of a ledge, or comes by itself, but not at once.
      const since = stuck.get(one) ?? run.step
      if (!isStuck) stuck.delete(one)
      else stuck.set(one, since)
      if (isStuck && run.step - since > LONGEST_STUCK)
        tell(`${one.look} in a wall`)
    }
    for (const shot of shots) {
      // A chick waits on the floor for as long as its racket is out of sight.
      const isWaiting = shot.look === "chick" && shot.isDown
      // Some wait for as long as somebody has silenced them.
      const isOld = shot.age - (shot.waits ?? 0) > LONGEST_SHOT
      if (isOld && !isWaiting) tell(`${shot.look} never ends`)
      if (isOutside(shot, MOST_OUT)) tell(`${shot.look} far outside`)
    }
    if (shots.length > MOST_SHOTS) tell("too many shots")
  }

  return {
    look() {
      watchGold()
      watchHealth()
      watchPlaces()
      watchWeapons()
      watchFinds()
      if (run.freeze > LONGEST_FREEZE) tell("frozen for too long")
      looks += 1
      if (looks % 30 > 0) return
      const { castle: _, rooms, ...rest } = run
      const bad = findBadNumber({ ...rest, room: rooms[run.at] })
      if (bad) tell(`no number: ${bad}`)
    },
    troubles: (): readonly Trouble[] => [...troubles.values()],
  }
}
