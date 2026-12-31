import { placesIn } from "@/src/sim/finds/seller"
import { CELL } from "@/src/sim/grid"
import { scatterGold, spillCake } from "@/src/sim/loot"
import { pick } from "@/src/sim/random"
import { isWon } from "@/src/sim/room"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import type { Folk, Guest, Spot } from "./folk"
import { addDeed } from "./memory"
import { say } from "./say"

/** What it has behind it, when it is opened in its own wall. */
const GOLD = 45
/** It walks so far behind the hero. */
const GAP = 92
/** It goes so much faster than the hero went, until it is there. */
const HASTE = 3
/** So near, whoever left it sitting is seen, and so is its wall. */
const FETCHED_WITHIN = 80
const HOME_WITHIN = 170
/** The seller needs so much room. */
const FROM_SELLER = 5 * CELL
/** It is cross for a moment first. */
const SULKS = 45

/** The place in a wall where it belongs. */
export const homeOf = ({ counts }: Guest): Spot & { room: number } => ({
  room: counts.homeRoom,
  x: counts.homeX,
  y: counts.homeY,
})

/** How many doors each room is away from this one. */
const doorsFrom = ({ castle }: Run, from: number): Map<number, number> => {
  const far = new Map([[from, 0]])
  for (const [room, doors] of far) {
    for (const { to } of castle.rooms[room].exits) {
      if (!far.has(to)) far.set(to, doors + 1)
    }
  }
  return far
}

/** Where it would go from the room that the hero is in: to a door, or to its wall. */
export const wayHome = (run: Run, guest: Guest): Spot => {
  const home = homeOf(guest)
  if (run.at === home.room) return home
  const far = doorsFrom(run, home.room)
  const { exits } = run.castle.rooms[run.at]
  const awayOf = (to: number) => far.get(to) ?? Infinity
  const least = Math.min(...exits.map(({ to }) => awayOf(to)))
  const next = exits.findIndex(({ to }) => awayOf(to) === least)
  const { left, right, top, bottom } = run.rooms[run.at].doors[next].box
  return { x: (left + right) / 2, y: (top + bottom) / 2 }
}

/** How far the way goes on after each place on it. */
const restsOf = (trail: Guest["trail"]): number[] => {
  const rests = trail.map(() => 0)
  for (let i = trail.length - 2; i >= 0; i -= 1) {
    const [from, to] = [trail[i], trail[i + 1]]
    rests[i] = rests[i + 1] + Math.hypot(to.x - from.x, to.y - from.y)
  }
  return rests
}

/** Goes where the hero went, up to the last firm ground that is far enough behind it. */
const follow = ({ at, hero }: Run, guest: Guest) => {
  const { x, y, isGrounded } = hero
  if (guest.room !== at) {
    guest.room = at
    guest.trail = []
    Object.assign(guest, { x, y, wasX: x, wasY: y })
  }
  const { trail } = guest
  const end = trail.at(-1)
  // Only what leads on is kept, so that it doesn't grow while the hero stands.
  if (end?.x !== x || end.y !== y || end.isGrounded !== isGrounded) {
    trail.push({ x, y, isGrounded })
  }
  const rests = restsOf(trail)
  const goal = trail.findLastIndex(
    (place, i) => place.isGrounded && rests[i] >= GAP,
  )
  trail.splice(0, Math.min(HASTE, Math.max(0, goal)))
  const [now] = trail
  guest.x = now.x
  guest.y = now.y
  if (!now.isGrounded) return
  guest.counts.groundX = now.x
  guest.counts.groundY = now.y
}

/** Shuts itself and sits down, where it last had firm ground. */
const sitDown = (run: Run, guest: Guest) => {
  const { groundX, groundY } = guest.counts
  guest.x = groundX ?? guest.x
  guest.y = groundY ?? guest.y
  guest.trail = []
  guest.state = "sits"
  guest.steps = 0
  say(run, guest, "slams")
}

const setOut = (run: Run, guest: Guest) => {
  const { x, y } = guest
  guest.state = "follows"
  guest.steps = 0
  guest.did = "lost"
  guest.trail = [{ x, y, isGrounded: true }]
  guest.counts.groundX = x
  guest.counts.groundY = y
  say(run, guest, "follows")
}

const comeHome = (run: Run, guest: Guest) => {
  const { x, y } = homeOf(guest)
  guest.x = x
  guest.y = y
  guest.trail = []
  guest.state = "home"
  guest.steps = 0
  guest.did = "home"
  addDeed(run, "ajar")
  say(run, guest, "home", { gold: GOLD })
  scatterGold(run, GOLD, x, y - 60)
  spillCake(run, x, y - 60)
}

const isNear = (
  { hero, at }: Run,
  room: number,
  { x, y }: Spot,
  within: number,
) => at === room && Math.abs(hero.x - x) < within && Math.abs(hero.y - y) < CELL

/** A small door that has lost its wall, and wants to be led there. */
export const ajar: Folk = {
  name: "Ajar",
  trade: "wants to be led home",
  home: "tooManyDoors",
  tale: [
    {
      needs: 0,
      lines: [
        "Oh! Somebody. I am Ajar. I am a door.",
        {
          text: "The castle moved in the night, and my wall went without me.",
          mood: "sad",
        },
      ],
    },
    {
      needs: 0,
      lines: [
        "My wall is somewhere else each time. I think that it is shy.",
        "There was something warm behind me. A door only ever sees the one side.",
      ],
    },
    {
      needs: 2,
      lines: [
        "I remember a spoon! Somebody knocked on me with a spoon, each day at six.",
        {
          text: "I always opened. That is the whole job, and I was good at it.",
          mood: "pleased",
        },
      ],
    },
    {
      needs: 3,
      lines: [
        "It is the kitchen! I was your kitchen door. Six was when supper was.",
        {
          text: "Somebody tall shut me one evening, and said: just until we are back.",
          mood: "sad",
        },
        "Well. You are back. You took your time. Come in, it is still warm.",
      ],
    },
  ],
  keepsake: {
    name: "Supper, Kept Warm",
    does: "Each room gives you 4 health when you first step into it, from now on.",
    warmth: 4,
  },
  remembers: {
    left: "#last walked on. People do. Mostly through me, so it was a change.",
    home: "#last took me home. I was in a wall for a whole evening!",
    lost: "#last left me sitting in a strange room. There was a draft. It was me.",
  },
  fell: "#last did not come back. I stayed a little open, in case.",
  cameHome: "#last went home in a basket! It has no door. I try not to mind.",
  won: "#last won! I clapped. It is how I shut.",
  small: [
    "This is my wall! Listen to how well I shut.",
    "Do knock, if you are ever in this wall again.",
    "Mind the draft. That is only me, being happy.",
  ],
  poked: "Knock first!",
  supper: "Six on the dot! I let everybody in. It is what I do.",
  isBusy: ({ state }) => state === "follows" || state === "sits",
  arrive(run, guest) {
    const far = doorsFrom(run, guest.room)
    const { seller } = run.finds
    const isTaken = (room: number, { x }: Spot) =>
      seller?.room === room && Math.abs(seller.x - x) <= FROM_SELLER
    const walls = run.castle.rooms.flatMap(({ template }, room) =>
      rooms[template].kind === "hall" && room !== guest.room
        ? [
            {
              room,
              places: placesIn(run.rooms[room]).filter(
                (at) => !isTaken(room, at),
              ),
            },
          ]
        : [],
    )
    const free = walls.filter(({ places }) => places.length > 0)
    // Not right next door, if there is any other.
    const away = free.filter(({ room }) => (far.get(room) ?? 0) > 1)
    const { room, places } = pick(run, away.length > 0 ? away : free)
    const { x, y } = pick(run, places)
    Object.assign(guest.counts, { homeRoom: room, homeX: x, homeY: y })
  },
  offers(_, guest) {
    if (guest.state !== "") return null
    return {
      lines: [
        "Would you take me to it? I can smell the way. It smells of wall.",
      ],
      choices: [
        {
          id: "come",
          word: "Come along",
          does: "It follows you and points the way. When you are hurt, it sits down until you fetch it.",
        },
      ],
    }
  },
  answers(run, guest) {
    setOut(run, guest)
    return {
      lines: [
        { text: "Really? Go slowly. My legs are hinges.", mood: "pleased" },
      ],
    }
  },
  step(run, guest) {
    const { state, steps } = guest
    const { hero, rooms: all, at, events } = run
    if (run.ending === "fallen") return
    if (state === "sits") {
      const isFetched = isNear(run, guest.room, guest, FETCHED_WITHIN)
      if (isFetched && hero.isGrounded && steps > SULKS) setOut(run, guest)
      return
    }
    if (state !== "follows") return
    const isHurt = events.some(({ type }) => type === "heroHurt")
    if (isHurt && guest.room === at) {
      sitDown(run, guest)
      return
    }
    follow(run, guest)
    const home = homeOf(guest)
    const isThere = isNear(run, home.room, home, HOME_WITHIN)
    if (isThere && hero.isGrounded && isWon(all[at])) {
      comeHome(run, guest)
    }
  },
}
