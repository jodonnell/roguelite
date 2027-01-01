import type { GivesUp, Hunt } from "@/src/sim/foes/foe"
import { isAtBeginning } from "@/src/sim/entrance"
import { spillHoard } from "./beaten"
import { BAT_SPEED, foldUp, isBat, vespergilt } from "@/src/sim/foes/vespergilt"
import { CELL } from "@/src/sim/grid"
import { NO_WAY_BACK } from "@/src/sim/doors"
import { waysHomeOf } from "@/src/sim/homeward"
import { isGoingIn } from "@/src/sim/lordDoors"
import { draw } from "@/src/sim/random"
import type { Door } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import {
  BAT_HALF,
  farthestFrom,
  hasRoomFor,
  type Spot,
  wayThrough,
} from "./flight"
import { isAfterLucky } from "@/src/sim/lucky/lucky"
import { cunningIn } from "./hoard"
import { type Hunter, hunterOf, hungerFor, patienceFor } from "./hunter"
import { doorsFrom, isBeforeLord, isOpenTo } from "./roads"

/*
 * Leads the hunter through the castle. In the room of the hero its file among the foes
 * says how it flies and fights, and here is only what it is after.
 */

/** So long after it has lost the hero from its sight, it gives up. */
const LOSES_AFTER = 7 * STEPS_PER_SECOND
/** As far away as this, by the way through the air, it has it in its sight. */
const SMELLS_WITHIN = 21 * CELL
/** Nothing takes its own shape so soon after one of them came in. */
const GRACE_STEPS = 60
/** It comes no nearer than this to a hero who has just come in to where it is. */
const SHIES_WITHIN = 8 * CELL
const SHIES_STEPS = 75
/** It has had enough if so long neither of them has hurt the other. */
const BORED_AFTER = 70 * STEPS_PER_SECOND
/** Blows that took such a part of its health are a bad bargain, if the hero is better off. */
const ENOUGH = 0.34
/** Each hit that it lands mends this part of all its health. */
const FEEDS = 0.12
/** From here on it is a room away, and before that two. */
const COMES_NEARER = 0.55
/** Who walks in on it has it after them, but for so soon after it was driven off. */
const RECOVERED = 0.25
/** It has smelled something before the hero is there, or it would hardly come at first. */
const STARTS_WITH = 0.3
/** Before a door it is out by it. */
const AT_DOOR = 1.4 * CELL
/** A number that nobody else in a room has. */
const ID = 9999

const middleOf = ({ foe }: Hunter): Spot => ({
  x: foe.x,
  y: foe.y - foe.height / 2,
})

const middleOfDoor = ({ box }: Door): Spot => ({
  x: (box.left + box.right) / 2,
  y: (box.top + box.bottom) / 2,
})

const farOf = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y)

/** The place in a room where it hangs and waits: as far from a door as there is one. */
const placeAway = (run: Run, room: number, from: Spot): Spot =>
  farthestFrom(run.rooms[room].grid, from)

const putAt = ({ foe }: Hunter, { x, y }: Spot) =>
  Object.assign(foe, { x, y: y + BAT_HALF, wasX: x, wasY: y + BAT_HALF })

/**
 * Lets it live in the castle, some way in. If the hero comes from another part of the
 * house, it is the same one, with the wounds that it had there.
 */
export const releaseHunter = (run: Run, before?: Hunter | null) => {
  const keeper = { random: (run.random ^ 0x7e59e2) >>> 0 }
  const first = run.castle.rooms.findIndex((_, room) =>
    isAtBeginning(run, room),
  )
  const doors = doorsFrom(run, first)
  const rooms = [...doors].filter(
    ([room, far]) => far > 1 && isOpenTo(run, room) && !isBeforeLord(run, room),
  )
  if (rooms.length === 0) return
  // It can't pass the first room, and nobody is to wait for a way home in peace.
  const [way] = waysHomeOf(run)
  const near = way && doorsFrom(run, way.room)
  const good = rooms.filter(([room]) => near?.has(room))
  const all = good.length > 0 ? good : rooms
  const farthest = Math.max(...all.map(([, far]) => far))
  const choice = all.filter(([, far]) => far * 2 >= farthest)
  const [room] = choice[draw(keeper, choice.length)]
  const foe = before?.foe ?? createFoe("vespergilt", ID, 0, 0)
  foldUp(foe)
  const hunter: Hunter = {
    foe,
    room,
    mood: "prowls",
    steps: 0,
    appetite: before?.appetite ?? STARTS_WITH,
    here: 0,
    hasSeen: false,
    lost: 0,
    idle: 0,
    fresh: foe.health,
    to: null,
    hunts: before?.hunts ?? 0,
    shaken: before?.shaken ?? 0,
    gaveUp: before?.gaveUp ?? null,
    isCalled: false,
    hasPurse: false,
    isBeaten: before?.isBeaten ?? false,
  }
  const [door] = run.rooms[room].doors
  putAt(hunter, placeAway(run, room, middleOfDoor(door)))
  run.hunter = hunter
  foe.hoard = run.hoard
  foe.cunning = cunningIn(run.part)
}

type What =
  "calls" | "nears" | "comes" | "shies" | "tires" | "leaves" | "loses" | "feeds"
const tell = (run: Run, what: What, { x, y }: Spot = run.hero) =>
  run.events.push({ type: "hunter", what, x, y })

const setMood = (hunter: Hunter, mood: Hunter["mood"]) => {
  Object.assign(hunter, {
    mood,
    steps: 0,
    lost: 0,
    idle: 0,
    to: null,
    hasSeen: false,
    fresh: hunter.foe.health,
    gaveUp: null,
  })
}

/** The doors that it can go out by, by their number. */
const waysOut = (run: Run, room: number) =>
  run.castle.rooms[room].exits.flatMap(({ to, by }, door) =>
    by !== NO_WAY_BACK && isOpenTo(run, to) ? [{ to, door }] : [],
  )

/** The door towards the hero, or away from it, or none if it is best where it is. */
const doorNow = (
  run: Run,
  hunter: Hunter,
  doors: ReadonlyMap<number, number>,
): number | null => {
  const { room, mood, appetite } = hunter
  const far = doors.get(room) ?? Infinity
  const ways = waysOut(run, room)
  const farBy = (to: number) => doors.get(to) ?? Infinity
  if (mood === "hunts") {
    return ways.find(({ to }) => farBy(to) < far)?.door ?? null
  }
  const wanted = appetite > COMES_NEARER ? 1 : 2
  const isGood = (one: number) => one !== run.at && !isBeforeLord(run, one)
  if (isGood(room) && far === wanted) return null
  const missBy = (to: number) => Math.abs(Math.min(99, farBy(to)) - wanted)
  const here = isGood(room) ? missBy(room) : Infinity
  const [best] = ways
    .filter(({ to }) => to !== run.at)
    .sort(
      (a, b) =>
        Number(isGood(b.to)) - Number(isGood(a.to)) ||
        missBy(a.to) - missBy(b.to),
    )
  if (best && (missBy(best.to) < here || here === Infinity)) return best.door
  // It is in the way, and there is no other way out than past the hero.
  if (here !== Infinity || best) return null
  return room === run.at ? (ways[0]?.door ?? null) : null
}

/** Takes it through a door into the next room. */
const goThrough = (run: Run, hunter: Hunter, door: number) => {
  const { to, by } = run.castle.rooms[hunter.room].exits[door]
  leaveRoom(run, hunter)
  hunter.room = to
  hunter.to = null
  const { doors } = run.rooms[to]
  const back = run.castle.rooms[to].exits.findIndex((exit) => exit.door === by)
  putAt(hunter, inside(doors[back]))
  if (to === run.at) comeIn(run, hunter)
}

/** Just inside a door, clear of its frame. */
const inside = (door: Door): Spot => {
  const { x, y } = middleOfDoor(door)
  const { left, right, top, bottom } = door.box
  const gap = BAT_HALF + 3
  if (door.side === "left") return { x: right + gap, y }
  if (door.side === "right") return { x: left - gap, y }
  if (door.side === "top") return { x, y: bottom + gap }
  return { x, y: top - gap }
}

/** Nobody who isn't in its room sees it, and it is a bat again. */
const leaveRoom = (run: Run, hunter: Hunter) => {
  const room = run.rooms[hunter.room]
  room.foes = room.foes.filter((foe) => foe !== hunter.foe)
  foldUp(hunter.foe)
}

/** It is in the room of the hero now, by a door or as that came in. */
const comeIn = (run: Run, hunter: Hunter) => {
  hunter.here = 0
  hunter.hasSeen = true
  // It flies its first step there before it knows what it is after.
  hunter.foe.hunt = { to: null, mayTurn: false, hunger: hungerFor(run.gold) }
  run.rooms[run.at].foes.push(hunter.foe)
}

/** On its way through a room that nobody sees. */
const flyUnseen = (run: Run, hunter: Hunter, to: Spot, speed: number) => {
  const here = middleOf(hunter)
  const { next, far } = wayThrough(run.rooms[hunter.room].grid, here, to)
  const left = farOf(here, next)
  if (left === 0 || far === Infinity) return
  const part = Math.min(1, speed / left)
  putAt(hunter, {
    x: here.x + (next.x - here.x) * part,
    y: here.y + (next.y - here.y) * part,
  })
}

const isAt = (hunter: Hunter, door: Door) => {
  const { x, y } = middleOf(hunter)
  const { left, right, top, bottom } = door.box
  const aside = Math.max(left - x, x - right, 0)
  const above = Math.max(top - y, y - bottom, 0)
  return Math.max(aside, above) < AT_DOOR / 2
}

/** What it does while the hero is in another room. */
const stepAway = (run: Run, hunter: Hunter) => {
  if (hunter.here > 0) {
    // The hero has just left it behind.
    foldUp(hunter.foe)
    hunter.here = 0
    hunter.to = null
  }
  const doors = doorsFrom(run, run.at)
  const far = doors.get(hunter.room) ?? Infinity
  if (hunter.mood === "hunts") {
    if (hunter.hasSeen || !isOpenTo(run, run.at)) hunter.lost += 1
    if (hunter.lost >= LOSES_AFTER || far > (hunter.hasSeen ? 1 : 2)) {
      loseTrail(run, hunter)
      return
    }
  }
  const [slow, fast] = BAT_SPEED
  const speed = slow + (fast - slow) * hungerFor(run.gold)
  const door = doorNow(run, hunter, doors)
  if (door === null) {
    // It waits where nobody comes in.
    const [first] = run.rooms[hunter.room].doors
    hunter.to ??= placeAway(run, hunter.room, middleOfDoor(first))
    if (hunter.mood === "prowls") flyUnseen(run, hunter, hunter.to, slow / 2)
    return
  }
  hunter.to = null
  const way = run.rooms[hunter.room].doors[door]
  if (!isAt(hunter, way)) {
    flyUnseen(run, hunter, middleOfDoor(way), speed)
    return
  }
  const wasFar = far
  goThrough(run, hunter, door)
  const isNear = doors.get(hunter.room) === 1 && wasFar > 1
  if (hunter.room === run.at) tell(run, "comes", middleOf(hunter))
  else if (isNear) tell(run, "nears")
}

const breakOff = (hunter: Hunter, why: GivesUp) => {
  setMood(hunter, "prowls")
  hunter.gaveUp = why
  hunter.appetite = 0
  hunter.isCalled = false
  hunter.shaken += 1
}

const loseTrail = (run: Run, hunter: Hunter, why: GivesUp = "lost") => {
  breakOff(hunter, why)
  tell(run, "loses")
}

/** It has nothing against blood, and whatever it hits does it good. */
const feed = (run: Run, hunter: Hunter) => {
  const { foe } = hunter
  const hasHit = run.events.some(
    (event) => event.type === "heroHurt" && event.foe === ID,
  )
  if (!hasHit || foe.health >= vespergilt.health) return
  foe.health = Math.min(
    vespergilt.health,
    foe.health + vespergilt.health * FEEDS,
  )
  tell(run, "feeds", middleOf(hunter))
}

/** It has paid dearly in this meeting, and has less left than the hero. */
const isLosing = ({ hero, stats }: Run, { foe, fresh, isCalled }: Hunter) => {
  // Whoever rings for it gets it.
  if (isCalled) return false
  const { health } = vespergilt
  const hasPaid = fresh - foe.health > health * ENOUGH
  return hasPaid && foe.health / health < hero.health / stats.health
}

/** What it is after in the room that the hero is in. */
const huntHere = (run: Run, hunter: Hunter): Hunt | null => {
  const { foe, here } = hunter
  const { grid, doors } = run.rooms[run.at]
  const hunger = hungerFor(run.gold)
  const isFighting = !isBat(foe) || foe.mood !== "idle"
  const middle = middleOf(hunter)
  const heroAt = { x: run.hero.x, y: run.hero.y - run.hero.height / 2 }
  if (hunter.mood === "hunts") {
    feed(run, hunter)
    const isHurt = run.events.some(
      (event) =>
        (event.type === "heroHurt" || event.type === "foeHit") &&
        event.foe === ID,
    )
    hunter.idle = isHurt ? 0 : hunter.idle + 1
    const { far } = isFighting ? { far: 0 } : wayThrough(grid, middle, heroAt)
    const isComing = far <= SMELLS_WITHIN || run.hero.vx === 0
    hunter.lost = isComing ? Math.max(0, hunter.lost - 2) : hunter.lost + 1
    if (isLosing(run, hunter)) {
      breakOff(hunter, "hurt")
      spillHoard(run, foe)
    } else if (hunter.lost >= LOSES_AFTER || hunter.idle >= BORED_AFTER) {
      loseTrail(run, hunter)
    } else {
      const isShy = here < SHIES_STEPS && hunter.to !== null
      return {
        to: isShy ? hunter.to : null,
        mayTurn: here >= GRACE_STEPS,
        hunger,
      }
    }
  }
  const door = doorNow(run, hunter, doorsFrom(run, run.at))
  const goes = isAfterLucky(run) ? "lucky" : (hunter.gaveUp ?? "lost")
  if (door === null) return { to: middle, mayTurn: false, hunger, goes }
  if (isBat(foe) && isAt(hunter, doors[door])) {
    tell(run, "leaves", middle)
    goThrough(run, hunter, door)
    return null
  }
  return { to: middleOfDoor(doors[door]), mayTurn: false, hunger, goes }
}

/** The hero has come into the room that it is in. */
const meet = (run: Run, hunter: Hunter) => {
  const { hero, rooms, at } = run
  comeIn(run, hunter)
  const isTempted = hunter.appetite >= RECOVERED && !isAfterLucky(run)
  if (hunter.mood === "prowls" && isTempted) {
    setMood(hunter, "hunts")
    hunter.hunts += 1
  }
  const heroAt = { x: hero.x, y: hero.y - hero.height / 2 }
  // Whoever comes in has room to breathe.
  if (farOf(middleOf(hunter), heroAt) < SHIES_WITHIN)
    hunter.to = placeAway(run, at, heroAt)
  const what =
    hunter.mood === "prowls" ? "tires" : hunter.to ? "shies" : "comes"
  tell(run, what, middleOf(hunter))
  // It may have hung where there is no longer any room for it.
  const { foe } = hunter
  if (!hasRoomFor(rooms[at].grid, foe))
    putAt(hunter, placeAway(run, at, heroAt))
}

/** Whether there is a way to the hero at all. */
const canCome = (run: Run, { room }: Hunter) =>
  isOpenTo(run, run.at) && (doorsFrom(run, run.at).get(room) ?? 9) <= 2

export const stepHunter = (run: Run) => {
  const hunter = hunterOf(run)
  if (!hunter || run.ending) return
  hunter.steps += 1
  // It doesn't visit lords, and nobody on the way in to one.
  const isOutOfIt = isGoingIn(run)
  if (isOutOfIt && hunter.mood === "hunts") loseTrail(run, hunter, "lord")
  if (hunter.mood === "prowls" && !isOutOfIt && !isAfterLucky(run)) {
    hunter.appetite = Math.min(1, hunter.appetite + 1 / patienceFor(run.gold))
    if (hunter.appetite === 1 && canCome(run, hunter)) {
      setMood(hunter, "hunts")
      hunter.hunts += 1
      tell(run, "calls")
    }
  }
  if (hunter.room !== run.at) {
    stepAway(run, hunter)
    return
  }
  if (!run.rooms[run.at].foes.includes(hunter.foe)) meet(run, hunter)
  hunter.here += 1
  const hunt = huntHere(run, hunter)
  if (hunt) hunter.foe.hunt = hunt
}
