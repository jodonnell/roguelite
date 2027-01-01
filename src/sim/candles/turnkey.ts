import { boxOf, middleOf, overlaps } from "@/src/sim/body"
import type { Castle } from "@/src/sim/castle"
import type { Foe } from "@/src/sim/foes/foe"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { rooms as templates } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { Candle } from "./candle"
import { tellOf } from "./candles"
import { type DoorKey, keysOf, newKey } from "./keys"

/** So many locks are on the door of the boss. */
const KEYS = 2
/** It is in the air for so long, and so high over the straight way. */
const FLIES_FOR = 88
const ARC = 3 * CELL
/** Nobody throws it further than one can see. */
const THROWN_WITHIN = 22 * CELL
/** Whoever has caught it doesn't let go of it at once. */
const HELD_FOR = 80
/** It is caught by whoever is so near. */
const CAUGHT_WITHIN = 38

/** What hangs in a place of its own, or comes and goes, has no use for a key. */
const NO_HANDS: readonly FoeName[] = [
  "treasurer",
  "glimmer",
  "moonbob",
  "tureen",
]
const hasHands = ({ kind, isCopy }: Foe) =>
  !kindOf(kind).isBoss && !isCopy && !NO_HANDS.includes(kind)

/** The rooms on the shortest way to the boss. */
const wayToBoss = ({ rooms, start, boss }: Castle): ReadonlySet<number> => {
  const from = new Map<number, number | null>([[start, null]])
  for (const [room] of from) {
    for (const { to } of rooms[room].exits)
      if (!from.has(to)) from.set(to, room)
  }
  const way = new Set<number>()
  for (let at: number | null = boss; at !== null; at = from.get(at) ?? null) {
    way.add(at)
  }
  return way
}

/** They are where one wouldn't have gone, and as far away as can be. */
const hideKeys = ({ castle, rooms }: Run): DoorKey[] => {
  const way = wayToBoss(castle)
  const detour = (room: number) =>
    (way.has(room) ? 0 : 1000) + castle.rooms[room].away
  return castle.rooms
    .flatMap(({ template }, room) => {
      const { foes } = rooms[room]
      const isHall = templates[template].kind === "hall"
      const [first, ...others] = isHall ? foes.filter(hasHands) : []
      return first
        ? [{ room, by: others.find(({ reign }) => !reign)?.id ?? first.id }]
        : []
    })
    .sort((a, b) => detour(b.room) - detour(a.room))
    .slice(0, KEYS)
    .map(({ room, by }) => newKey(room, by))
}

const find = (
  run: Run,
  key: DoorKey,
  at: Readonly<{ x: number; y: number }>,
) => {
  Object.assign(key, { by: null, flight: null, isFound: true })
  const isLast = keysOf(run).every(({ isFound }) => isFound)
  tellOf(run, "turnkey", isLast ? "unlocks" : "found", at)
}

/** Whoever is nearest, but not so near that it would only change hands. */
const catcherFor = (foes: readonly Foe[], thrower: Foe): Foe | undefined => {
  const far = ({ x, y }: Foe) => Math.hypot(x - thrower.x, y - thrower.y)
  return foes
    .filter((foe) => foe !== thrower && hasHands(foe))
    .filter((foe) => far(foe) < THROWN_WITHIN)
    .sort(
      (a, b) => Math.abs(far(a) - 8 * CELL) - Math.abs(far(b) - 8 * CELL),
    )[0]
}

const fly = (run: Run, key: DoorKey, foes: readonly Foe[]) => {
  const { flight } = key
  if (!flight) return
  flight.steps += 1
  const catcher = foes.find(({ id }) => id === flight.to)
  // Nobody is there any more: it comes to the hero.
  const goal = middleOf(catcher ?? run.hero)
  const part = flight.steps / FLIES_FOR
  Object.assign(flight, {
    wasX: flight.x,
    wasY: flight.y,
    x: flight.fromX + (goal.x - flight.fromX) * part,
    y:
      flight.fromY +
      (goal.y - flight.fromY) * part -
      ARC * 4 * part * (1 - part),
  })
  const { x, y } = flight
  const near = {
    left: x - CAUGHT_WITHIN,
    right: x + CAUGHT_WITHIN,
    top: y - CAUGHT_WITHIN,
    bottom: y + CAUGHT_WITHIN,
  }
  // Whoever has knocked it loose sees it go, before it can be caught.
  if (flight.steps > 8 && overlaps(near, boxOf(run.hero))) {
    find(run, key, flight)
    return
  }
  if (flight.steps < FLIES_FOR) return
  if (!catcher) {
    find(run, key, flight)
    return
  }
  Object.assign(key, { by: catcher.id, flight: null, rest: HELD_FOR })
  tellOf(run, "turnkey", "caught", { x, y })
}

const stepKey = (run: Run, key: DoorKey) => {
  const { foes } = run.rooms[run.at]
  if (key.flight) {
    fly(run, key, foes)
    return
  }
  const wearer = foes.find(({ id }) => id === key.by)
  // It has fallen, or is gone as nobody could foresee.
  if (!wearer || wearer.kind === "glimmer") {
    find(run, key, wearer ? middleOf(wearer) : middleOf(run.hero))
    return
  }
  key.rest = Math.max(0, key.rest - 1)
  const isHit = run.events.some(
    (event) => event.type === "foeHit" && event.foe === wearer.id,
  )
  if (!isHit || key.rest > 0) return
  const catcher = catcherFor(foes, wearer)
  if (!catcher) return
  const x = wearer.x
  const y = wearer.y - wearer.height
  Object.assign(key, {
    by: null,
    flight: {
      fromX: x,
      fromY: y,
      x,
      y,
      wasX: x,
      wasY: y,
      to: catcher.id,
      steps: 0,
    },
  })
  tellOf(run, "turnkey", "thrown", { x, y })
}

export const turnkey: Candle = {
  name: "The Turnkey",
  rule: "The boss’s door has two locks. Enemies throw the keys around: catch them!",
  riches: 0.05,
  flame: "#4fe6dc",
  step(run) {
    run.candles.keys ??= hideKeys(run)
    if (run.ending) return
    for (const key of run.candles.keys) {
      if (key.room === run.at && !key.isFound) stepKey(run, key)
    }
  },
}
