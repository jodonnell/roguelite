import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import type { FurnitureKind } from "@/src/sim/furniture/piece"
import { allFurniture } from "@/src/sim/furniture"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { type Ringer, statsOf } from "@/src/sim/ringers"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { arrive } from "@/src/sim/hidden/goIn"
import { createLore } from "@/src/sim/hidden/lore"
import { BED_PART, UNDER_BED, WORN } from "@/src/sim/hidden/nobody"
import { HIDDEN_NAMES } from "@/src/sim/hidden/names"
import { NO_INPUT } from "@/src/sim/input"
import { hasRoom, parts } from "@/src/sim/parts"
import { type QuirkName, quirks } from "@/src/sim/quirks"
import { draw, pick, seedRandom } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"
import type { RoomTemplate } from "@/src/sim/rooms/template"
import { stepRun } from "@/src/sim/run"
import { openWay } from "@/src/sim/secrets/open"
import type { Run } from "@/src/sim/state"
import { newRun } from "../sim/play"
import { HANDS } from "./hands"
import { watch } from "./watch"

/*
 * Plays with the furniture of each room that has some, again and again, and looks
 * for what must never be. For more of it:
 *
 *   SOAK=20 FROM=1000 npx vitest run test/tester/furnished
 */
const RUNS = Number(process.env.SOAK ?? 1)
const FROM = Number(process.env.FROM ?? 1)
const STEPS = 60 * 60 * (process.env.SOAK ? 3 : 1)
/** For so long it stays with a piece before it goes to the next. */
const STAYS = 150
const STURDY = 1e5
const MOST_CASTLES = 4000
const MOST_MORE = 6

const furnished = Object.entries(rooms).flatMap(([name, room]) => {
  const { furniture: pieces }: RoomTemplate = room
  return pieces ? [name as RoomName] : []
})

/** A run in a castle that has this room, and which of its rooms that is. */
const castleWith = (name: RoomName, seed: number, ringer: Ringer) => {
  // Those that teach are only in the castle of the first ringer.
  const isFirst = rooms[name].kind === "first"
  const part =
    name === UNDER_BED ? BED_PART : parts.findIndex((_, i) => hasRoom(i, name))
  const lore = {
    ...createLore(),
    // What a family hasn't seen yet is hidden first.
    seen: HIDDEN_NAMES.filter((one) => one !== name),
    // What one of them needs is only given to whoever has all of this.
    ...(name === UNDER_BED && { worn: [...WORN] }),
  }
  for (let i = 0; i < MOST_CASTLES; i += 1) {
    const run = newRun({
      seed: seed * MOST_CASTLES + i,
      ringer,
      stats: statsOf(ringer, {}),
      gone: isFirst ? 0 : undefined,
      part,
      lord: rooms[name].kind === "boss" ? name : undefined,
      lore: rooms[name].kind === "hidden" ? lore : undefined,
    })
    const at = run.castle.rooms.findIndex(({ template }) => template === name)
    if (at >= 0) return { run, at }
  }
  throw new Error(`No castle has ${name}`)
}

/** Brings the hero to a piece, beside it or on it, as long as there is air. */
const bringTo = (run: Run, keeper: { random: number }) => {
  const { pieces, grid } = run.rooms[run.at]
  const { hero } = run
  if (hero.thrown || hero.move !== "free") return
  const piece = pick(keeper, pieces)
  const kind: FurnitureKind = allFurniture()[piece.kind]
  const boxes = [...(kind.boxes?.(piece, run) ?? [])]
  const ledges = [...(kind.ledges?.(piece, run) ?? [])]
  const way = draw(keeper, 2) === 0 ? 1 : -1
  const onto = ledges.length > 0 && draw(keeper, 3) === 0
  const { left, right, bottom } = onto
    ? pick(
        keeper,
        ledges.map((ledge) => ({ ...ledge, bottom: ledge.y - 4 })),
      )
    : boxes.length > 0
      ? pick(keeper, boxes)
      : { left: piece.x, right: piece.x, bottom: piece.y }
  const x = onto
    ? left + draw(keeper, Math.max(1, Math.round(right - left)))
    : way > 0
      ? left - CELL * 0.9
      : right + CELL * 0.9
  const to = { ...hero, x, y: bottom - (onto ? 0 : 1) }
  const box = boxOf(to)
  const isFree = [box.left, x, box.right].every((column) =>
    [box.top, (box.top + box.bottom) / 2, box.bottom - 1].every(
      (row) => row > 0 && !isStoneAt(grid, column, row),
    ),
  )
  if (!isFree) return
  Object.assign(hero, { x, y: to.y, wasX: x, wasY: to.y, vx: 0, vy: 0 })
  hero.isGrounded = false
  hero.facing = way
}

const isAtPiece = (run: Run) => {
  const { left, right, top, bottom } = boxOf(run.hero)
  const reach = {
    left: left - run.stats.reach,
    right: right + run.stats.reach,
    top: top - CELL,
    bottom,
  }
  return run.rooms[run.at].pieces.some((piece) => {
    const kind: FurnitureKind = allFurniture()[piece.kind]
    return (kind.boxes?.(piece, run) ?? []).some((box) => overlaps(reach, box))
  })
}

const playIn = (name: RoomName, seed: number) => {
  const keeper = { random: seedRandom(seed) }
  const names = Object.keys(heroes) as HeroName[]
  const ringer: Ringer = {
    name: `Ringer ${seed}`,
    hero: names[seed % names.length],
    quirk: pick(keeper, Object.keys(quirks) as QuirkName[]),
  }
  const { run, at } = castleWith(name, seed, ringer)
  run.stats.health = run.hero.health = STURDY
  // A room behind a room has no door before its wall gives way.
  const hiding = run.secrets.laid.find(({ way }) => way?.to === at)
  if (hiding && run.castle.rooms[at].exits.length === 0) openWay(run, hiding)
  // So has one that is hidden, until somebody finds the way in.
  const hidden = run.hidden.ways.find(({ to }) => to === at)
  if (hidden) arrive(run, hidden)
  // It comes from the side of the start, as whoever plays does.
  const all = run.castle.rooms
  const { door } = all[at].exits.reduce((one, other) =>
    all[other.to].away < all[one.to].away ? other : one,
  )
  if (!hidden) enterRoom(run, at, door)
  // Some pieces take their place in the first step.
  stepRun(run, NO_INPUT)
  const watcher = watch(run)
  const hands = HANDS[seed % 3 === 0 ? "mashing" : "wandering"](keeper)
  const told = new Set<string>()
  for (let step = 0; step < STEPS && !run.ending; step += 1) {
    if (run.at !== at) {
      enterRoom(run, at, door)
      run.events = []
      watcher.look()
    }
    if (step % STAYS === 0 && run.at === at) bringTo(run, keeper)
    const input = hands(run)
    const isPlaying = step % STAYS < STAYS / 2 && isAtPiece(run)
    // There are some before which one has to kneel.
    const isKneeling = hidden !== undefined && step % (4 * STAYS) < STAYS
    const { health } = run.hero
    stepRun(
      run,
      isPlaying
        ? { ...input, left: false, right: false, attack: step % 12 < 2 }
        : isKneeling
          ? { ...NO_INPUT, down: true }
          : input,
    )
    // With a weapon that it takes, its stats are made anew.
    if (run.stats.health !== STURDY) {
      run.stats.health = STURDY
      run.hero.health = health
    }
    for (const event of run.events) {
      if (event.type === "furniture") told.add(`${event.piece} ${event.what}`)
    }
    watcher.look()
  }
  return { troubles: watcher.troubles(), told }
}

describe.each(furnished)("the furniture of %s", (name) => {
  it("does nothing that is wrong", { timeout: 600_000 }, () => {
    const found: string[] = []
    const all = new Set<string>()
    let more = 0
    for (let seed = FROM; seed < FROM + RUNS + more; seed += 1) {
      const { troubles, told } = playIn(name, seed)
      for (const what of told) all.add(what)
      // Some pieces are only for a plunge, which takes a few tries.
      if (all.size === 0 && more < MOST_MORE) more += 1
      for (const { what, step } of troubles) {
        found.push(`${what}: seed ${seed}, step ${step}`)
      }
    }
    if (process.env.SOAK) console.log(name, [...all].join(", "))
    expect(found).toEqual([])
    expect(all.size).toBeGreaterThan(0)
  })
})
