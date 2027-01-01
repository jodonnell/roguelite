import { CELL } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import { setMood } from "@/src/sim/foes/foe"
import type { HeroName } from "@/src/sim/heroes"
import { farthestFrom, isWayFree, wayThrough } from "@/src/sim/hunter/flight"
import { isBeforeLord, isOpenTo } from "@/src/sim/hunter/roads"
import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { NO_WAY_BACK } from "@/src/sim/doors"
import { createFoe, fitsAt, kindOf } from "@/src/sim/stepFoes"
import { rooms as templates } from "@/src/sim/rooms"
import type { Door } from "@/src/sim/rooms/template"
import { type Fun, say, tell } from "./fun"

/*
 * The Lucky One. Whoever felled the last heir was no better than the others of its kind,
 * and knows it. It has the hat of that heir on, and a part of the gold, and struts about
 * in the next castle, until it meets the face of the family again. Then it runs.
 */

export type Lucky = {
  /** Where it is, and by what number. */
  room: number
  id: number
  /** Whose hat it has on. */
  hat: HeroName
  name: string
  mood: "struts" | "gasps" | "flees" | "cornered"
  steps: number
  /** How much is left of it, as it gets well again when nobody looks. */
  health: number
  /** Through so many doors it can still run. */
  breath: number
  /** The door that it runs to, and the last room that it was in. */
  door: number | null
  from: number
}

const ID = 8888
const TOUGHER = 4
/** Such a part of what was lost it has on it. */
const HAS = 0.5
const LEAST_GOLD = 40
const DOORS = 3
const SEES_WITHIN = 11 * CELL
const GASPS = 46
/** How fast it runs beside the hero: faster when that is close, slower when it isn't. */
const SPEED = { near: 1.02, far: 0.72 }
const NEAR = 150
const FAR = 760
/** In its fear it loses a coin every now and then, and some at each blow. */
const DROPS_EVERY = 42
const DROPS = 0.03
const SPILLS = 0.12
/** The hero has lost it. */
const FORGETS = 60 * 9
const PANTS = 120
const AT_DOOR = 40
/** So many cells ahead of the hero it is, as that comes in after it. */
const LEAD = 8
/** Its feet are so far under the middle of the cell that it goes through. */
const FEET = CELL / 2

const SAYS = [
  "YOU?! But I...",
  "Oh no. The whole FAMILY?",
  "I can explain the hat!",
]

/** Halls that one can run through, with no gates and no lord. */
const isFit = (run: Run, room: number) =>
  isOpenTo(run, room) &&
  !isBeforeLord(run, room) &&
  !run.rooms[room].siege?.gates.length &&
  templates[run.castle.rooms[room].template].kind !== "trap"

export const placeLucky = (run: Run, fun: Fun) => {
  const last = run.left?.last
  const { castle, rooms } = run
  if (!last || last.felledBy?.type !== "foe" || !last.lost || !last.hero) return
  const { kind } = last.felledBy
  if (kindOf(kind).isBoss || kind === "vespergilt") return
  const halls = rooms
    .map((_, room) => room)
    .filter((room) => isFit(run, room) && rooms[room].foes.length > 0)
    .toSorted((a, b) => castle.rooms[a].away - castle.rooms[b].away)
  for (const room of halls) {
    const there = rooms[room]
    const old =
      there.foes.find((foe) => foe.kind === kind && !foe.reign) ??
      there.foes.find(
        ({ reign, homeX, homeY }) =>
          !reign && fitsAt(kind, there.grid, homeX, homeY),
      )
    if (!old) continue
    const foe = createFoe(kind, ID, old.homeX, old.homeY)
    foe.health *= TOUGHER
    foe.purse = Math.max(LEAST_GOLD, Math.round(last.lost * HAS))
    there.foes = there.foes.map((one) => (one === old ? foe : one))
    fun.lucky = {
      room,
      id: ID,
      hat: last.hero,
      name: last.name.split(" ")[0],
      mood: "struts",
      steps: 0,
      health: foe.health,
      breath: DOORS,
      door: null,
      from: room,
    }
    return
  }
}

const foeOf = ({ rooms }: Run, { room, id }: Lucky) =>
  rooms[room].foes.find((foe) => foe.id === id)

const setLucky = (lucky: Lucky, mood: Lucky["mood"]) =>
  Object.assign(lucky, { mood, steps: 0 })

const middleOf = ({ x, y }: Foe) => ({ x, y: y - FEET })

const middleOfDoor = ({ box }: Door) => ({
  x: (box.left + box.right) / 2,
  y: (box.top + box.bottom) / 2,
})

const farOf = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y)

const drop = (run: Run, foe: Foe, part: number) => {
  const gold = Math.min(foe.purse, Math.ceil(foe.purse * part))
  foe.purse -= gold
  scatterGold(run, gold, foe.x, foe.y - foe.height / 2, { most: 4 })
}

/** The door that it has the best chance to get to before the hero. */
const chooseDoor = (run: Run, lucky: Lucky, foe: Foe): number | null => {
  const { grid, doors } = run.rooms[lucky.room]
  const { exits } = run.castle.rooms[lucky.room]
  const good = exits.flatMap(({ to, by }, door) => {
    if (by === NO_WAY_BACK || !doors[door] || !isFit(run, to)) return []
    const goal = middleOfDoor(doors[door])
    const own = wayThrough(grid, middleOf(foe), goal).far
    const hero = wayThrough(
      grid,
      { x: run.hero.x, y: run.hero.y - run.hero.height / 2 },
      goal,
    ).far
    if (own === Infinity) return []
    const isBack = to === lucky.from ? CELL * 8 : 0
    return [{ door, worth: hero - own - isBack }]
  })
  return good.toSorted((a, b) => b.worth - a.worth)[0]?.door ?? null
}

/** Out by a door, and into the next room with all that it has. */
const goThrough = (run: Run, lucky: Lucky, foe: Foe, door: number) => {
  const { to, by } = run.castle.rooms[lucky.room].exits[door]
  const [here, there] = [run.rooms[lucky.room], run.rooms[to]]
  here.foes = here.foes.filter((one) => one !== foe)
  here.lostFoes = Math.max(here.fallen.length, here.lostFoes - 1)
  there.lostFoes += 1
  const back = run.castle.rooms[to].exits.findIndex((exit) => exit.door === by)
  const way = there.doors[back]
  // It was there before the hero, and has run on meanwhile.
  const spot = farthestFrom(there.grid, middleOfDoor(way), LEAD)
  const at = { x: spot.x, y: spot.y + FEET }
  Object.assign(foe, {
    ...at,
    wasX: at.x,
    wasY: at.y,
    homeX: at.x,
    homeY: at.y,
  })
  there.foes.push(foe)
  Object.assign(lucky, {
    from: lucky.room,
    room: to,
    door: null,
    steps: 0,
    breath: lucky.breath - 1,
  })
  tell(run, "slams")
}

/** One step of its way. It takes no notice of floors: fear has wings. */
const runOn = (run: Run, lucky: Lucky, foe: Foe) => {
  const { grid, doors } = run.rooms[lucky.room]
  lucky.door ??= chooseDoor(run, lucky, foe)
  if (lucky.door === null) {
    corner(run, lucky, foe)
    return
  }
  const here = middleOf(foe)
  const goal = middleOfDoor(doors[lucky.door])
  if (farOf(here, goal) < AT_DOOR + CELL) {
    goThrough(run, lucky, foe, lucky.door)
    return
  }
  const { next } = wayThrough(grid, here, goal)
  const far = farOf(here, next) || 1
  const away = farOf(foe, run.hero)
  const part = Math.max(0, Math.min(1, (away - NEAR) / (FAR - NEAR)))
  const speed = run.stats.speed * (SPEED.near + (SPEED.far - SPEED.near) * part)
  const by = Math.min(1, speed / far)
  foe.x += (next.x - here.x) * by
  foe.y += (next.y - here.y) * by
  if (Math.abs(next.x - here.x) > 2) foe.facing = next.x < here.x ? -1 : 1
  if (lucky.steps % DROPS_EVERY === 0) drop(run, foe, DROPS)
}

const corner = (run: Run, lucky: Lucky, foe: Foe) => {
  setLucky(lucky, "cornered")
  foe.dazedSteps = PANTS
  foe.homeX = foe.x
  foe.homeY = foe.y
  setMood(foe, "rest")
  if (run.fun) say(run.fun, "lucky", "*pant* ...fine. FINE!", 100)
}

/** Whether it is the one, and is running now: then nobody is hurt by its touch. */
export const isOnTheRun = ({ fun }: Run, foe: Foe): boolean =>
  fun?.lucky?.id === foe.id &&
  (fun.lucky.mood === "flees" || fun.lucky.mood === "gasps")

/** Leads it in place of what its kind does. Tells whether it did. */
export const runsOff = (run: Run, foe: Foe): boolean => {
  const { fun, hero } = run
  const lucky = fun?.lucky
  if (!fun || !lucky || lucky.id !== foe.id || run.ending) return false
  if (foe.health < lucky.health && lucky.mood === "flees")
    drop(run, foe, SPILLS)
  lucky.health = foe.health
  lucky.steps += 1
  if (lucky.mood === "cornered" || foe.heldSteps > 0) return false
  const to = { x: hero.x, y: hero.y - hero.height / 2 }
  const isSeen =
    farOf(foe, hero) < SEES_WITHIN &&
    isWayFree(run.rooms[run.at].grid, middleOf(foe), to, 8)
  if (lucky.mood === "struts") {
    if (!isSeen) return false
    setLucky(lucky, "gasps")
    foe.stunSteps = 0
    foe.facing = hero.x < foe.x ? -1 : 1
    const line = SAYS[(DOORS - lucky.breath) % SAYS.length]
    say(fun, "lucky", line, 90)
    tell(run, "gasps", foe)
  }
  // A blow throws it, as any other.
  if (foe.stunSteps > 0) return false
  Object.assign(foe, { wasX: foe.x, wasY: foe.y, vx: 0, vy: 0 })
  setMood(foe, "idle")
  if (lucky.mood === "gasps") {
    // Nobody is felled in the middle of a word.
    foe.safeSteps = Math.max(foe.safeSteps, 2)
    if (lucky.steps >= GASPS) setLucky(lucky, "flees")
    return true
  }
  if (lucky.breath <= 0) corner(run, lucky, foe)
  else runOn(run, lucky, foe)
  return true
}

export const stepLucky = (run: Run, fun: Fun) => {
  const { lucky } = fun
  if (!lucky) return
  const foe = foeOf(run, lucky)
  if (!foe) {
    fun.lucky = null
    tell(run, "avenged")
    say(fun, "hero", `${lucky.name} can have the hat back.`, 150)
    return
  }
  if (lucky.room === run.at) {
    // It was made anew as the hero left, and still has its wounds.
    if (foe.health > lucky.health) foe.health = lucky.health
    return
  }
  foe.health = lucky.health
  lucky.steps += 1
  if (lucky.mood === "struts" || lucky.steps < FORGETS) return
  setLucky(lucky, "struts")
}
