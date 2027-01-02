import { MENDS } from "@/src/sim/heroes/knacks/grandmother"
import type { FoeName } from "@/src/sim/foes"
import { payOfIdea } from "@/src/sim/ideas"
import { isOnTheRun } from "@/src/sim/lucky/lucky"
import { STILL_COIN_WORTH } from "@/src/sim/furniture/lastingHour"
import { hasQuirk, type QuirkName } from "@/src/sim/quirks"
import { type Body, boxOf } from "@/src/sim/body"
import { champions } from "@/src/sim/champions"
import { CELL, cellAt, type Grid, isSlope, isStoneAt } from "@/src/sim/grid"
import { goldInProp } from "@/src/sim/loot"
import { PROPS } from "@/src/sim/props"
import type { TrapName } from "@/src/sim/traps"
import type { TrapAct } from "@/src/sim/traps/trap"
import { FINE } from "@/src/sim/trinkets/stamp"
import { blowStats } from "@/src/sim/hero"
import { vespergilt } from "@/src/sim/foes/vespergilt"
import { holdersOf, isHunter } from "@/src/sim/hunter/hunter"
import type { Room, Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/** What a hit gives back at most to who has little left. */
const WARMTH = 100

/** What is paid for one's own thing once it is found, before the hero's share. */
const PAID_BY_OWN_THING = 45
/** The most that a piece of furniture gives away at once, before the hero's share. */
const MOST_GIVEN = 40

/** No room has more jars than this. All fall at once if its model is shaken. */
const MOST_JARS = 14

/** Something that must never be so, and since when it is. */
export type Trouble = Readonly<{ what: string; step: number }>

/** Longer than any blow holds everything still. */
const LONGEST_FREEZE = 60
/** No shot is of any use for longer than this: china flies, and then lies on a table. */
const LONGEST_SHOT = 11 * 60
/** What was thrown is home by then, wherever the hero ran. */
const LONGEST_THROW = 5 * 60
/** So much longer than its blow a swing lasts at most, if it isn't held back. */
const SWING_MORE = 15
/** So long a pancake hangs in one place at most, though it should fly. */
const LONGEST_HANG = 30
/**
 * All the china that two bedsheets smash in a row is over 70 by itself, and a
 * full hall in which wax and paper burn has 120 for a moment. They must not pile up.
 */
const MOST_SHOTS = 160
/** As many things of spells or finds at once are far more than any of them makes. */
const MOST_THINGS = 60
/** For how long loot may stick in a wall. */
const LONGEST_STUCK = 60
/** Gates open, or somebody comes, long before there has been peace for this long. */
const LONGEST_PEACE = 5 * 60
const MOST_OUT = 20 * CELL
/** A body may stand this deep in a wall: less is a matter of rounding. */
const DEEP = 1
/** Under a slanting ceiling it may take a step or two until it is pushed out. */
const LONGEST_DEEP = 6

/** Seven stars, once all of them are awake, for whoever gets more than others too. */
const PAID_BY_STARS = 7 * 11 * 4

/** What a trap pays: for each heap under a rug, each blow on a wagon, and the song of a choir. */
const PAID_BY_TRAPS: Partial<
  Record<TrapName, Partial<Record<TrapAct, number>>>
> = {
  rug: { prize: 22 },
  express: { prize: 18 },
  choir: { solved: 120 },
  upright: { prize: 60 },
  snore: { prize: 60 },
  lastword: { prize: 40, solved: 60 },
  hotoven: { solved: 130 },
  letters: { prize: 6 },
  blot: { solved: 30 },
}

/** These pay by the room and by the hero's share. The others always pay the same. */
const PAYS_BY_ROOM: readonly TrapName[] = ["blot", "snore", "upright"]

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

/** Some things never go out by themselves. */
const isForGood = (value: number, key: string, of: string) =>
  (value === Infinity && key === "lasts") ||
  (key === "highest" && of === "flung")

/** The way to the first number anywhere in a value that isn't one. */
const findBadNumber = (value: object, of = ""): string | null => {
  for (const key in value) {
    const inner = value[key as keyof typeof value] as unknown
    if (typeof inner === "number") {
      if (Number.isFinite(inner) || isForGood(inner, key, of)) continue
      return `.${key}`
    }
    if (typeof inner !== "object" || inner === null) continue
    const found = findBadNumber(inner, key)
    if (found) return `.${key}${found}`
  }
  return null
}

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
/** What the hunter has picked up, while it is in no room that holds its foes. */
const carriedOff = ({ hunter, rooms }: Run) =>
  hunter && !hunter.isBeaten && !rooms[hunter.room].foes.includes(hunter.foe)
    ? hunter.foe.purse
    : 0
/** What the cousin, the hunter and the lucky one have is still there. */
const goldOf = (run: Run) =>
  run.rooms.reduce(
    (sum, room) => sum + goldIn(room),
    run.gold +
      run.candles.cousin.purse +
      run.hoard.gold +
      (run.lucky?.gold ?? 0) +
      carriedOff(run),
  )

/** What a jar or a foe pays here, by the hero's share. */
const paid = ({ stats, rooms }: Run, at: number, gold: number) =>
  Math.max(1, Math.round(gold * stats.goldShare * rooms[at].riches))

/** Quirks that find gold of their own, and how much of it in one step at most. */
const PAYING: readonly QuirkName[] = [
  "birthday",
  "hatLover",
  "jarTalker",
  "magnetic",
  "neverUnpacked",
  "onStage",
]
const MOST_PAID = 300
/** What the hunter has saved for itself. */
const savedBy = ({ stats, part }: Run) =>
  vespergilt.gold * stats.goldShare * (1 + 0.35 * part)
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
  let looks = 0
  const allSpells = spellsOf(run)
  let peaceFor = 0
  /** Loot that is in a wall, and since when. */
  const stuck = new Map<object, number>()
  let swungFor = 0
  /** Where the hero was before this step: it may leave just as a foe falls. */
  let room = run.at

  /** For so many steps in a row a pancake hasn't moved, though it should fly. */
  let hangsFor = 0

  const watchBlows = () => {
    const { hero, stats, at } = run
    if (hero.soup > stats.ladleful) tell("soup without a ladle")
    if (hero.streak > stats.streakMost) tell("too much of a streak")
    // Whoever attacks in its own way also says itself for how long it waits.
    const isUsual = hero.move === "swing" && !stats.ownAttack
    if (isUsual && hero.charge > stats.chargeSteps) {
      tell("held back for too long")
    }
    const isSwinging = hero.move === "swing" && !hero.held.attack
    // The next swing may begin in the step in which the last one ends.
    const isNew = hero.moveSteps === 0
    if (!isSwinging || isNew || run.step > lookedAt + 1) swungFor = 0
    else if (run.step > lookedAt) swungFor += 1
    const { windup, active, recovery } = blowStats(hero, stats)
    if (swungFor > windup + active + recovery + SWING_MORE)
      tell(`never done swinging ${run.weapon}`)
    const { thrown } = hero
    if (thrown && !stats.isThrown) tell("thrown, but never held")
    if (thrown && thrown.age > LONGEST_THROW) tell("never comes home")
    if (thrown && room !== at) tell("thrown into another room")
    const cake = hero.craft?.of === "pancake" ? hero.craft.cake : null
    const hangs = cake && !cake.isDown && cake.x === cake.wasX
    hangsFor = hangs && !run.freeze && cake.y === cake.wasY ? hangsFor + 1 : 0
    if (hangsFor > LONGEST_HANG) tell("a pancake that hangs in the air")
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
      siege?.state === "shut" &&
      holdersOf({ foes }).length + siege.coming.length === 0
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

  let wasLucky = run.lucky !== null

  const watchGold = () => {
    // It comes with the first step, and brings its gold along.
    if (run.lucky && !wasLucky) gold += run.lucky.gold
    wasLucky = run.lucky !== null
    let struck = -1
    let shaken = 0
    for (const event of run.events) {
      if (event.type === "hunter" && event.what === "beaten") {
        gold += Math.round(savedBy(run))
      }
      if (event.type === "hunter" && event.what === "bursts") {
        gold += event.gold ?? 0
      }
      if (event.type === "foeHit") struck = event.foe
      if (event.type === "foeFell" && copies.includes(struck)) continue
      if (event.type === "foeFell" && event.rank !== "copy") {
        const { gold: worth } = kindOf(event.kind)
        // A lord that has thought of something pays more.
        const more = payOfIdea({ ...run, at: room })
        gold += paid(run, room, (isSore(event) ? worth * 2 : worth) * more)
      }
      if (event.type === "crownFell") {
        gold += paid(run, room, champions[event.kind]?.gold ?? 0)
      }
      if (event.type === "folk") gold += event.gold
      if (event.type === "cleared" || event.type === "quick") gold += event.gold
      // It tells how much it has paid for a blow.
      if (event.type === "find" && event.find === "shopkeepersThumb") {
        gold -= event.reach
      }
      if (event.type === "propHit" && event.isBroken) {
        gold += paid(
          run,
          room,
          goldInProp({ ...run, at: room }, PROPS[event.prop]),
        )
      }
      if (event.type === "furniture" && event.what === "shakes") {
        shaken += paid(run, room, PROPS.jar.gold * MOST_JARS)
      }
      if (event.type === "furniture" && event.what === "all") {
        shaken += PAID_BY_STARS
      }
      if (event.type === "trap") {
        const prize = PAID_BY_TRAPS[event.trap]?.[event.act] ?? 0
        const isByRoom = prize > 0 && PAYS_BY_ROOM.includes(event.trap)
        gold += isByRoom ? paid(run, room, prize) : prize
        // Its second word is worth a little more than the first.
        if (event.trap === "lastword") shaken += 10
      }
      if (event.type === "ownThing" && event.what === "found") {
        shaken += paid(run, room, PAID_BY_OWN_THING)
      }
      if (event.type === "knack" && event.what === "fine") {
        gold += paid(run, room, FINE)
      }
    }
    const now = goldOf(run)
    // Some furniture has gold in it, and says so each time that it comes out.
    const gives = run.events.filter(({ type }) => type === "furniture").length
    const pays = PAYING.some((name) => hasQuirk(run.heir, name))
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
      gives * paid(run, room, MOST_GIVEN) +
      (pays ? paid(run, room, MOST_PAID) : 0)
    if (now > gold + extra && !hadCards) tell("gold out of nothing")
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
      if (event.type === "knack" && event.what === "mend")
        most += Math.round(stats.health * MENDS)
      if (event.type === "helpedUp") most = stats.health
      const isMended =
        event.type === "spell" &&
        event.spell === "takeItBack" &&
        event.deed === "worked"
      // Less than nothing only for a tester who has more health than there is.
      if (isMended) most += Math.max(0, event.reach)
      if (event.type === "find") {
        most += Math.max(0, event.value ?? 0)
        least += Math.min(0, event.value ?? 0)
      }
      if (event.type === "power" && event.what === "warm") {
        // A tester may have far more health than there is.
        most += Math.max(WARMTH, stats.health * 0.03)
      }
    }
    if (run.odd.nap?.isAsleep) most += MOST_SLEPT
    if (hero.health > most) tell("health out of nothing")
    // Such parts never add up quite.
    if (hero.health < Math.max(0, least) - 1e-6)
      tell("health lost without a hit")
    if (hero.health > stats.health) tell("too much health")
    if (hero.health <= 0 && !run.ending) tell("alive without health")
    health = hero.health
  }

  let wasEnding = run.ending
  /** Since when the hunter isn't in the room that it says it is in. */
  let wasLostAt = -1
  /** What must hold of the end, of the gates and of the hunter at any time. */
  const watchOrder = () => {
    const { ending, hunter, rooms, at } = run
    if (wasEnding && ending !== wasEnding) tell(`${wasEnding}, then ${ending}`)
    wasEnding = ending
    rooms.forEach(({ siege, foes }, one) => {
      if (one === at) return
      if (siege?.state === "shut") tell("out through shut gates")
      if (foes.some(isHunter)) tell("a hunter left behind")
    })
    if (!hunter || ending) return
    const isSeen = rooms[at].foes.includes(hunter.foe)
    const isThere = isSeen === (hunter.room === at && !hunter.isBeaten)
    // It notices somebody who has just come in with the next step.
    if (!isThere && wasLostAt >= 0 && run.step > wasLostAt)
      tell("a hunter that is where it isn't")
    if (isThere) wasLostAt = -1
    else if (wasLostAt < 0) wasLostAt = run.step
    if (isSeen && rooms[at].siege?.state === "shut")
      tell("locked in with the hunter")
  }

  /** For how many steps in a row somebody has been in a wall. */
  const deepFor = new Map<object, number>()
  let lookedAt = -1
  const isDeep = (body: Body, grid: Grid) => {
    const was = deepFor.get(body) ?? 0
    // Where time stands still, nobody gets out.
    const since = isInWall(body, grid) ? was + Number(run.step > lookedAt) : 0
    deepFor.set(body, since)
    return since > LONGEST_DEEP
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
    if (isDeep(hero, grid)) tell(`hero in a wall of ${name}`)
    if (isOutside(hero, 2 * CELL)) tell(`hero outside of ${name}`)
    for (const foe of foes) {
      // It jumps through corners and out at doors, and is no trouble as it does.
      if (isOnTheRun(foe)) continue
      // Halfway through a step in flour it may cut a corner.
      if (!foe.lag && isDeep(foe, grid)) tell(`${foe.kind} in a wall`)
      if (isOutside(foe, 0)) tell(`${foe.kind} outside`)
      if (foe.health <= 0) tell(`${foe.kind} without health`)
    }
    if (new Set(foes.map(({ id }) => id)).size < foes.length) {
      tell("two foes with one number")
    }
    // Those that are in the walls come out of them to who is magnetic.
    const isDrawn = hasQuirk(run.heir, "magnetic")
    for (const one of loot) {
      // What falls in a door is brought in with its first step.
      if (one.age > 0 && isOutside({ ...one, y: Math.max(0, one.y) }, 0))
        tell(`${one.look} outside`)
      // A gate that shuts on a coin pushes it out again.
      const isStuck = !isDrawn && !one.isTaken && isInWall(one, grid)
      // It is pushed out of a ledge, or comes by itself, but not at once.
      // It stays as it is while the hero is in another room.
      const since = stuck.get(one) ?? one.age
      if (!isStuck) stuck.delete(one)
      else stuck.set(one, since)
      if (isStuck && one.age - since > LONGEST_STUCK)
        tell(`${one.look} in a wall`)
    }
    for (const shot of shots) {
      // A chick waits on the floor for as long as its racket is out of sight.
      // China lies on the table for a while, after all of its way there.
      const isWaiting =
        (shot.look === "chick" || shot.look === "plate") && shot.isDown
      // Some wait for as long as somebody has silenced them.
      const isOld = shot.age - (shot.waits ?? 0) > LONGEST_SHOT
      // A hall has these for as long as its lord likes.
      const isHis =
        shot.look === "plumb" ||
        shot.look === "hoop" ||
        // China that is laid, and pillows on the springs.
        (!!shot.isDown && (shot.look === "plate" || shot.look === "pillow"))
      if (isOld && !isWaiting && !isHis) tell(`${shot.look} never ends`)
      if (isOutside(shot, MOST_OUT)) tell(`${shot.look} far outside`)
    }
    if (shots.length > MOST_SHOTS) tell("too many shots")
  }

  return {
    look() {
      watchGold()
      watchHealth()
      watchPlaces()
      watchOrder()
      watchBlows()
      lookedAt = run.step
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
