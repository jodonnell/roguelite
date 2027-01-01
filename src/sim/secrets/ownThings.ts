import { atan2Of } from "@/src/sim/angles"
import { allFurniture } from "@/src/sim/furniture"
import { type FurnitureKind, isOn, type Piece } from "@/src/sim/furniture/piece"
import { CELL, cellAt } from "@/src/sim/grid"
import { kneelsBy } from "@/src/sim/hidden/gestures"
import { spillGold } from "@/src/sim/loot"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { heartOf } from "@/src/sim/traps/mirror"
import { isPeaceful } from "./secret"

/*
 * What the great thing of a room keeps to itself: the name of the room, or its story,
 * says what it is waiting for. Each room has only its own, and that is always there,
 * once all foes have fallen. It answers each step of the way in a word.
 */

/** How far somebody has come with it. */
export type OwnThing = {
  /** What was done so far, in a number for each step of it. */
  done: number[]
  steps: number
  isFound: boolean
}

type At = Readonly<{ x: number; y: number }>
/** What it says to what was done just now, and whether that was all. */
type Answer = At & Readonly<{ words: string; isAll: boolean }>
type Watch = (run: Run, own: OwnThing) => Answer | null

const over = ({ hero }: Run): At => ({
  x: hero.x,
  y: hero.y - hero.height - CELL / 2,
})
const inOrder = (run: Run, kind: Piece["kind"]) =>
  run.rooms[run.at].pieces
    .filter((piece) => piece.kind === kind)
    .toSorted((a, b) => a.homeX - b.homeX)

const isStoodOn = (run: Run, piece: Piece) => {
  const { ledges }: FurnitureKind = allFurniture()[piece.kind]
  return (ledges?.(piece, run) ?? []).some((ledge) => isOn(run, ledge))
}

/** What the keys say, from the left, and the word that they look for. */
const KEYS = "DEARME"
const WORD = "DREAM"
const findWord: Watch = (run, own) => {
  const keys = inOrder(run, "typeKey")
  for (const event of run.events) {
    if (event.type !== "furniture" || event.what !== "sinks") continue
    const key = keys.findIndex(({ id }) => id === event.id)
    if (key < 0) continue
    const isNext = (at: number) => KEYS[key] === WORD[at]
    if (!isNext(own.done.length)) own.done = []
    if (!isNext(own.done.length)) return null
    own.done.push(key)
    const words = WORD.slice(0, own.done.length)
    const isAll = words === WORD
    return { ...over(run), words: isAll ? `${words}!` : words, isAll }
  }
  return null
}

/** There was one left over, and that is whoever counts. */
const makeSum: Watch = (run, own) => {
  for (const beads of inOrder(run, "countingBeads")) {
    const isRidden = isStoodOn(run, beads)
    if (beads.state !== "slides" || beads.steps < 20 || !isRidden) continue
    if (own.done.includes(beads.id)) continue
    own.done.push(beads.id)
    const isAll = own.done.length === 2
    const words = isAll ? "and you make one!" : "three, and one more..."
    return { ...over(run), words, isAll }
  }
  return null
}

const DAYS = ["Thursday", "Friday", "Saturday", "Sunday!"]
const tearDays: Watch = (run, own) => {
  const { hero } = run
  const { leaves, grid } = run.rooms[run.at]
  if (!hero.isGrounded) return null
  const rows = [...new Set(leaves.map(({ row }) => row))]
  const row = Math.round(hero.y / CELL)
  const half = hero.width / 2
  const isOnLeaf = [hero.x - half, hero.x, hero.x + half - 1].some(
    (x) => cellAt(grid, Math.floor(x / CELL), row) === "leaf",
  )
  const day = isOnLeaf ? rows.indexOf(row) : -1
  if (day >= 0 && day === own.done.at(-1)) return null
  if (day !== own.done.length) own.done = []
  if (day !== own.done.length) return null
  own.done.push(day)
  return { ...over(run), words: DAYS[day], isAll: day === rows.length - 1 }
}

/** It is read by who stands still on it, a line at a time. */
const LINE_STEPS = 80
const LINES = ["Dear diary,", "nobody reads me.", "Today somebody did!"]
const readPage: Watch = (run, own) => {
  const [page] = inOrder(run, "diary")
  const isStill = !!page && Math.abs(run.hero.vx) < 0.5 && isStoodOn(run, page)
  own.steps = isStill ? own.steps + 1 : 0
  if (own.steps === 0) own.done = []
  const line = own.steps / LINE_STEPS - 1
  if (line < 0 || !LINES[line]) return null
  own.done.push(line)
  const isAll = line === LINES.length - 1
  return { ...over(run), words: LINES[line], isAll }
}

/** So far up with a weight of the clock, from where it hung. */
const LIFT = 6 * CELL
const goUp: Watch = (run, own) => {
  const [clock] = inOrder(run, "towerClock")
  if (!clock) return null
  const isRiding = clock.state === "strikes" && isStoodOn(run, clock)
  if (!isRiding) {
    own.done = []
    return null
  }
  if (own.done.length === 0) own.done.push(run.hero.y)
  if (own.done[0] - run.hero.y < LIFT) return null
  return { ...over(run), words: "Midnight, and all is well!", isAll: true }
}

/** So long one kneels before anything answers. */
const KNEELS = 30
/** For how long the hero has knelt here. */
const kneels = (run: Run, own: OwnThing, at: At, within: number) => {
  own.steps = kneelsBy(run, at, within) ? own.steps + 1 : 0
  return own.steps
}

/** It says "see below", and there it says "see above": so one looks there in turn. */
const seeAbove: Watch = (run, own) => {
  const { hero, rooms, at } = run
  if (kneels(run, own, hero, CELL) !== KNEELS) return null
  const row = Math.round(hero.y / CELL)
  const { grid } = rooms[at]
  const isLowest = row === grid.length - 2
  // The first line of the page has no other over it.
  const isFirst = grid
    .slice(1, row)
    .every((cells) => !cells.includes("platform"))
  if (isLowest) {
    own.done = [row]
    return { ...over(run), words: "see above", isAll: false }
  }
  if (!isFirst || own.done.length === 0) return null
  return { ...over(run), words: "see here!", isAll: true }
}

/** The mirror does what one does to it. It waits a moment, to be polite. */
const BOWS_WITHIN = 2.5 * CELL
const bow: Watch = (run, own) => {
  const mirror = run.rooms[run.at].traps.find(({ kind }) => kind === "mirror")
  if (!mirror) return null
  const { x, y } = heartOf(mirror)
  const isBefore = Math.abs(run.hero.y - y) < BOWS_WITHIN
  const steps = isBefore
    ? kneels(run, own, { x, y: run.hero.y }, BOWS_WITHIN)
    : 0
  if (steps !== 2 * KNEELS) return null
  return { x, y: y - 2 * CELL, words: "It bows, too.", isAll: true }
}

/** The lamp is lit for somebody who keeps a lookout from the highest mast. */
const keepLookout: Watch = (run, own) => {
  const [lamp] = inOrder(run, "lighthouse")
  if (!lamp) return null
  if (own.done.length === 0) {
    if (lamp.state !== "shines") return null
    own.done.push(lamp.id)
    return { ...over(run), words: "Anybody aloft?", isAll: false }
  }
  const { hero, rooms, at } = run
  const mast = rooms[at].grid.findIndex((cells) => cells.includes("platform"))
  const isAloft = hero.isGrounded && Math.round(hero.y / CELL) === mast
  if (!isAloft) return null
  return { ...over(run), words: "A light! Set sail!", isAll: true }
}

/** Whoever kneels is small and round: the full stop that it never got to. */
const END = 7 * CELL
const stop: Watch = (run, own) => {
  const { hero, rooms, at } = run
  const isAtEnd = rooms[at].grid[0].length * CELL - hero.x < END
  const steps = isAtEnd ? kneels(run, own, hero, CELL) : 0
  if (steps !== KNEELS) return null
  return { ...over(run), words: "Full stop. At last.", isAll: true }
}

/** Once round with the hand, from twelve to twelve. */
const HOURS = [
  "Twelve...",
  "quarter past...",
  "half past...",
  "quarter to...",
  "Never is over!",
]
const QUARTER = Math.PI / 2
/** What is nearer to the middle than this is no hour. */
const FACE = 8 * CELL
const goRound: Watch = (run, own) => {
  const { hero, rooms, at } = run
  const clock = rooms[at].traps.find(({ kind }) => kind === "quarterhand")
  if (!clock) return null
  const { left, right, top, bottom } = clock.box
  const x = hero.x - (left + right) / 2
  const y = hero.y - hero.height / 2 - (top + bottom) / 2
  if (Math.hypot(x, y) < FACE) return null
  // In quarters from the top, with the clock.
  const turn = atan2Of(x, -y) / QUARTER
  const hour = Math.round(turn)
  if (Math.abs(turn - hour) > 0.3) return null
  const quarter = (hour + 4) % 4
  if (quarter === own.done.at(-1)) return null
  if (quarter !== own.done.length % 4) own.done = []
  if (quarter !== own.done.length % 4) return null
  own.done.push(quarter)
  const isAll = own.done.length === HOURS.length
  return { ...over(run), words: HOURS[own.done.length - 1], isAll }
}

const watches: Partial<Record<RoomName, Watch>> = {
  writingMachine: findWord,
  countingRoom: makeSum,
  tornDays: tearDays,
  pageWell: readPage,
  pendulumLoft: goUp,
  margin: seeAbove,
  contraryRoom: bow,
  paperBridge: keepLookout,
  runOn: stop,
  quarterPast: goRound,
}

const GOLD = 45

export const stepOwnThing = (run: Run) => {
  const room = run.rooms[run.at]
  const watch = watches[run.castle.rooms[run.at].template]
  if (!watch || room.own?.isFound || !isPeaceful(run)) return
  room.own ??= { done: [], steps: 0, isFound: false }
  const answer = watch(run, room.own)
  if (!answer) return
  const { x, y, words, isAll } = answer
  const what = isAll ? "found" : "goesOn"
  run.events.push({ type: "ownThing", what, words, x, y })
  if (!isAll) return
  room.own.isFound = true
  spillGold(run, GOLD, x, y)
}
