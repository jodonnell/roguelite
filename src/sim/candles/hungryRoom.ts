import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Castle } from "@/src/sim/castle"
import { floorUnder, nip } from "@/src/sim/finds/harm"
import { hurtHero } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import type { Candle } from "./candle"
import { tellOf } from "./candles"

/** So long it takes from one room to the next. */
const GOES_IN = 9 * STEPS_PER_SECOND
/** When it has caught up, it sniffs about for so long before it bites. */
const SNIFFS = 90
const RESTS = 120
/** The mouth is open for so long before it shuts. */
export const OPEN_STEPS = 58
/** And it is seen to be shut for so long. */
export const SHUT_STEPS = 16
const BITES = 5
const SLEEPS = 40 * STEPS_PER_SECOND
const DAMAGE = 14
const FOES_DAMAGE = 16
/** Half of its mouth, and how high the teeth come out of the floor. */
export const JAW_REACH = 100
export const JAW_HEIGHT = 96

/** How many doors there are from each room to this one, where that isn't known: none. */
const waysTo = ({ rooms }: Castle, to: number): number[] => {
  const far = rooms.map((_, room) => (room === to ? 0 : Infinity))
  const open = [to]
  for (const room of open) {
    for (const { to: next } of rooms[room].exits) {
      if (far[next] < Infinity) continue
      far[next] = far[room] + 1
      open.push(next)
    }
  }
  return far
}

/** The next room on the shortest way to another. */
const nextTo = (castle: Castle, from: number, to: number): number => {
  const far = waysTo(castle, to)
  const [next] = castle.rooms[from].exits
    .map((exit) => exit.to)
    .sort((a, b) => far[a] - far[b])
  return next ?? from
}

/** The room that is farthest from this one, of those that there is a way to. */
const farFrom = (castle: Castle, room: number) => {
  const far = waysTo(castle, room).map((ways) => (ways < Infinity ? ways : -1))
  return far.indexOf(Math.max(...far))
}

type Guest = NonNullable<Run["candles"]["guest"]>

/** Neither where the way begins nor where a lord is. */
const isLeftAlone = ({ castle, at }: Run) =>
  at === castle.start || at === castle.boss || at === castle.lodger

const snap = (run: Run, { x, y }: Readonly<{ x: number; y: number }>) => {
  const box: Box = {
    left: x - JAW_REACH,
    right: x + JAW_REACH,
    top: y - JAW_HEIGHT,
    bottom: y,
  }
  tellOf(run, "hungryRoom", "snaps", { x, y }, JAW_REACH)
  for (const foe of run.rooms[run.at].foes) {
    if (boxesOf(foe).some((one) => overlaps(box, one)))
      nip(run, foe, FOES_DAMAGE, x)
  }
  if (overlaps(box, boxOf(run.hero)))
    hurtHero(run, DAMAGE, x, { candle: "hungryRoom" })
}

/** What it does in the room that the hero is in. */
const eat = (run: Run, guest: Guest) => {
  const { hero, rooms, at } = run
  if (guest.jaw) {
    guest.jaw.age += 1
    if (guest.jaw.age === OPEN_STEPS) snap(run, guest.jaw)
    if (guest.jaw.age < OPEN_STEPS + SHUT_STEPS) return
    guest.jaw = null
    guest.bites += 1
    guest.steps = 0
    if (guest.bites < BITES) return
    tellOf(run, "hungryRoom", "full", hero)
    guest.room = farFrom(run.castle, at)
    guest.sleeps = SLEEPS
    guest.bites = 0
    return
  }
  guest.steps += 1
  if (guest.steps < (guest.bites === 0 ? SNIFFS : RESTS)) return
  const floor = floorUnder(rooms[at].grid, hero.x, hero.y - 1)
  if (floor === null) return
  guest.jaw = { x: hero.x, y: floor, age: 0 }
  tellOf(run, "hungryRoom", "opens", guest.jaw, JAW_REACH)
}

export const hungryRoom: Candle = {
  name: "The Hungry Room",
  rule: "A hungry room follows you, slowly. When it catches you, it bites: jump away from its teeth.",
  riches: 0.07,
  flame: "#b4f07a",
  step(run) {
    const { guest, at } = run.candles
    if (!guest || run.ending) return
    if (at !== run.at) guest.jaw = null
    if (guest.sleeps > 0) {
      guest.sleeps -= 1
      return
    }
    if (guest.room === run.at && !isLeftAlone(run)) {
      eat(run, guest)
      return
    }
    guest.steps += 1
    if (guest.steps < GOES_IN) return
    guest.steps = 0
    guest.bites = 0
    const next = nextTo(run.castle, guest.room, run.at)
    // It waits at the door of a room where it isn't welcome.
    if (next === run.at && isLeftAlone(run)) return
    guest.room = next
    if (next === run.at) tellOf(run, "hungryRoom", "comes", run.hero)
  },
}
