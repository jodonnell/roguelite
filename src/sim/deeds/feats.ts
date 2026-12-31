import { boxOf } from "@/src/sim/body"
import type { FoeName } from "@/src/sim/foes"
import { hasSpikes } from "@/src/sim/grid"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/** What has been counted in a run so far, for the deeds. */
export type Feats = {
  /** In the room that the hero is in: whether it was hurt, and won. */
  room: { at: number; isHurt: boolean; wasWon: boolean }
  /** Rooms won one after the other without being hurt in them. */
  unhurtRooms: number
  /** The lords that have fallen, and how each went. */
  lords: { kind: FoeName; isUnhurt: boolean }[]
  /** Foes that the swing that goes on has hit, by number, and the most of all. */
  struck: number[]
  mostStruck: number
  /** Plunges that sprang off something since the hero stood on a floor. */
  bounces: number
  mostBounces: number
  sentBack: number
  /** How often it was thrown up by the great scales. */
  flung: number
  /** For how long it has stood still. */
  stillSteps: number
  /** The last rooms, and how often it went back to where it had just come from. */
  before: number | null
  toAndFro: number
  /** Of the hungry room. */
  bites: number
  /** As the hero was last hurt: what the lord had left, as a part of all. */
  lordLeft: number
  isOnSpikes: boolean
}

export const createFeats = (at: number): Feats => ({
  room: { at, isHurt: false, wasWon: false },
  unhurtRooms: 0,
  lords: [],
  struck: [],
  mostStruck: 0,
  bounces: 0,
  mostBounces: 0,
  sentBack: 0,
  flung: 0,
  stillSteps: 0,
  before: null,
  toAndFro: 0,
  bites: 0,
  lordLeft: 1,
  isOnSpikes: false,
})

const isLord = ({ kind }: { kind: FoeName }) => !!kindOf(kind).isBoss

const countEvents = (run: Run, feats: Feats) => {
  const { events } = run
  if (events.length === 0) return
  const bit = events.some(
    (event) => event.type === "candle" && event.what === "snaps",
  )
  for (const event of events) {
    switch (event.type) {
      case "swing":
        feats.struck = []
        break
      case "foeHit":
        if (!feats.struck.includes(event.foe)) feats.struck.push(event.foe)
        feats.mostStruck = Math.max(feats.mostStruck, feats.struck.length)
        break
      case "bounce":
        feats.bounces += 1
        feats.mostBounces = Math.max(feats.mostBounces, feats.bounces)
        break
      case "heroHurt":
        feats.room.isHurt = true
        seeHurt(run, feats)
        feats.unhurtRooms = 0
        if (bit) feats.bites += 1
        break
      case "sentBack":
        feats.sentBack += 1
        break
      case "antic":
        if (event.what === "flings") feats.flung += 1
        break
    }
  }
}

/** How it stood with the hero as it was hurt, which may have been its end. */
const seeHurt = ({ at, hero, rooms }: Run, feats: Feats) => {
  const { foes, grid } = rooms[at]
  const lords = foes.filter(isLord)
  feats.lordLeft =
    lords.length === 0
      ? 1
      : lords.reduce((sum, lord) => sum + lord.health, 0) /
        lords.reduce((sum, { kind }) => sum + kindOf(kind).health, 0)
  const { left, right } = boxOf(hero)
  feats.isOnSpikes = hasSpikes(grid, left, right, hero.y - 1)
}

/** Counts what a step has brought. */
export const countFeats = (run: Run, feats: Feats) => {
  const { at, hero, events, rooms } = run
  const { foes, lostFoes } = rooms[at]
  if (feats.room.at !== at) {
    feats.toAndFro = feats.before === at ? feats.toAndFro + 1 : 0
    feats.before = feats.room.at
    // It may be won already, and then nothing is won here any more.
    const wasWon = isWon(rooms[at])
    feats.room = { at, isHurt: false, wasWon }
  }
  if (hero.isGrounded) feats.bounces = 0
  const isStill = hero.x === hero.wasX && hero.y === hero.wasY
  feats.stillSteps = isStill && hero.move === "free" ? feats.stillSteps + 1 : 0
  countEvents(run, feats)

  for (const event of events) {
    if (event.type !== "foeFell" || !kindOf(event.kind).isBoss) continue
    if (foes.some(isLord)) continue
    feats.lords.push({ kind: event.kind, isUnhurt: !feats.room.isHurt })
  }
  if (!feats.room.wasWon && isWon(rooms[at])) {
    feats.room.wasWon = true
    if (lostFoes > 0 && !feats.room.isHurt) feats.unhurtRooms += 1
  }
}
