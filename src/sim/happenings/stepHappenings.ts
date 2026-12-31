import { holdStill } from "@/src/sim/body"
import { canOpen } from "@/src/sim/finds/offers"
import { isWon } from "@/src/sim/room"
import { rooms as templates } from "@/src/sim/rooms"
import type { Kind } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { floorFor } from "./floor"
import { stepGifts } from "./gifts/give"
import type { Floor, Planned, Scene } from "./happening"
import { type HappeningName, happeningOf } from "./index"
import { close, GOING_STEPS } from "./scene"

/** After the last blow: first all that has come out of it is picked up. */
const PEACE_STEPS = 80
/** A floor is looked for only so often. */
const LOOKS_EVERY = 20
/** Whoever stands as still as this really does. */
const STILL = 0.5
/** Nothing goes on for longer than this. */
const LONGEST = 55 * 60

/** Rooms with a story of their own are left alone. */
const WHERE: readonly Kind[] = ["start", "hall", "treasure", "first"]

const isQuiet = (run: Run) => {
  const { rooms, at, ending, finds, folk, castle } = run
  return (
    !ending &&
    !finds.offer &&
    !folk.talk &&
    isWon(rooms[at]) &&
    at !== castle.boss
  )
}

const roomsWon = ({ rooms }: Run) =>
  rooms.filter((room) => room.isVisited && room.lostFoes > 0 && isWon(room))
    .length

const placeFor = (run: Run, name: HappeningName): Floor | null => {
  const { finds, needs } = happeningOf(name)
  if (finds) return finds(run)
  const { peace } = run.happenings
  if (peace < PEACE_STEPS || peace % LOOKS_EVERY > 0) return null
  // Whatever can be taken here comes first.
  return run.hero.isGrounded && !canOpen(run) ? floorFor(run, needs) : null
}

const begin = (run: Run, name: HappeningName, floor: Floor) => {
  const { happenings: now, at } = run
  const scene: Scene = {
    ...floor,
    name,
    room: at,
    part: "",
    steps: 0,
    isOpen: true,
    actors: [],
    counts: { still: 0, all: 0 },
    says: null,
  }
  now.scene = scene
  now.past.push(name)
  now.lore.seen[name] = (now.lore.seen[name] ?? 0) + 1
  happeningOf(name).open(run, scene)
  run.events.push({
    type: "happening",
    happening: name,
    what: "comes",
    gold: 0,
    health: 0,
    x: floor.x,
    y: floor.y,
  })
}

/** Has something happen here and now, if there is a place for it. */
export const openScene = (run: Run, name: HappeningName): boolean => {
  const { finds, needs } = happeningOf(name)
  const floor = finds ? finds(run) : floorFor(run, needs)
  if (floor) begin(run, name, floor)
  return floor !== null
}

const lookForOne = (run: Run) => {
  const { happenings: now, castle, at, ending } = run
  const { kind } = templates[castle.rooms[at].template]
  if (now.planned.length === 0 || ending || !WHERE.includes(kind)) return
  const won = roomsWon(run)
  const isDue = ({ name, after }: Planned) => {
    const { isFor, finds } = happeningOf(name)
    // What ends a fight comes while its room isn't won yet.
    return won + (finds ? 1 : 0) >= after && (isFor?.(run) ?? true)
  }
  for (const one of now.planned.filter(isDue)) {
    const floor = placeFor(run, one.name)
    if (!floor) continue
    now.planned = now.planned.filter((other) => other !== one)
    begin(run, one.name, floor)
    return
  }
}

const stepScene = (run: Run, scene: Scene) => {
  const { hero, happenings: now } = run
  if (scene.room !== run.at) {
    if (scene.isOpen) close(run, scene, "left")
    now.scene = null
    return
  }
  scene.steps += 1
  scene.counts.all += 1
  const isStill =
    hero.isGrounded && hero.move === "free" && Math.abs(hero.vx) < STILL
  scene.counts.still = isStill ? scene.counts.still + 1 : 0
  for (const one of scene.actors) {
    holdStill(one)
    one.steps += 1
  }
  if (scene.says) scene.says.steps += 1
  if (scene.isOpen) happeningOf(scene.name).step(run, scene)
  // It is no time for that any more.
  const isTooLate =
    scene.isOpen && (!isWon(run.rooms[run.at]) || scene.counts.all > LONGEST)
  if (isTooLate) {
    close(run, scene, "left")
    for (const one of scene.actors)
      Object.assign(one, { does: "goes", steps: 0 })
  }
  const isGone = ({ does, steps }: Scene["actors"][number]) =>
    does === "goes" && steps > GOING_STEPS
  // The others keep their numbers, as somebody may still be talking.
  if (!scene.isOpen && scene.actors.every(isGone)) now.scene = null
}

/** Has odd things happen in rooms that are won, and what came of them goes on. */
export const stepHappenings = (run: Run) => {
  const { happenings: now } = run
  const hasCome = run.events.some(({ type }) => type === "room")
  now.peace = isQuiet(run) && !hasCome ? now.peace + 1 : 0
  if (now.scene) stepScene(run, now.scene)
  else lookForOne(run)
  stepGifts(run)
}
