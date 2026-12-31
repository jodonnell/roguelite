import { boxOf } from "@/src/sim/body"
import { isLit } from "@/src/sim/candles/candles"
import type { FoeName } from "@/src/sim/foes"
import { hasSpikes } from "@/src/sim/grid"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/** What has been counted in a run so far, for the deeds. */
export type Feats = {
  /** In the room that the hero is in: for how long, whether it was hurt, and won. */
  room: { at: number; steps: number; isHurt: boolean; wasWon: boolean }
  /** Rooms won one after the other without being hurt in them. */
  unhurtRooms: number
  /** The lords that have fallen, and how each went. */
  lords: { kind: FoeName; steps: number; isUnhurt: boolean }[]
  champions: number
  /** Foes that the swing that goes on has hit, by number, and the most of all. */
  struck: number[]
  mostStruck: number
  /** Swings one after the other that hit nothing at all. */
  misses: number
  /** Plunges that sprang off something since the hero stood on a floor. */
  bounces: number
  mostBounces: number
  sentBack: number
  clangs: number
  /** How often the Stenotaph was struck by what he does himself. */
  ownWords: number
  jars: number
  tooDear: number
  fines: number
  /** How often it was thrown up by the great scales. */
  flung: number
  /** Cakes eaten by somebody who wasn't hungry, and cakes that had to be caught. */
  nibbles: number
  caught: number
  /** For how long it has stood still. */
  stillSteps: number
  /** The last rooms, and how often it went back to where it had just come from. */
  before: number | null
  toAndFro: number
  /** Of the candles: foes that got up, bites, and what the cousin had on him. */
  risen: number
  bites: number
  purse: number
  mostTakenBack: number
  /** As the hero was last hurt: what the lord had left, as a part of all. */
  lordLeft: number
  isOnSpikes: boolean
}

export const createFeats = (at: number): Feats => ({
  room: { at, steps: 0, isHurt: false, wasWon: false },
  unhurtRooms: 0,
  lords: [],
  champions: 0,
  struck: [],
  mostStruck: 0,
  misses: 0,
  bounces: 0,
  mostBounces: 0,
  sentBack: 0,
  clangs: 0,
  ownWords: 0,
  jars: 0,
  tooDear: 0,
  fines: 0,
  flung: 0,
  nibbles: 0,
  caught: 0,
  stillSteps: 0,
  before: null,
  toAndFro: 0,
  risen: 0,
  bites: 0,
  purse: 0,
  mostTakenBack: 0,
  lordLeft: 1,
  isOnSpikes: false,
})

const isLord = ({ kind }: { kind: FoeName }) => !!kindOf(kind).isBoss

const countEvents = (run: Run, feats: Feats, health: number) => {
  const { events, stats } = run
  if (events.length === 0) return
  const bit = events.some(
    (event) => event.type === "candle" && event.what === "snaps",
  )
  for (const event of events) {
    switch (event.type) {
      case "swing":
        feats.misses += 1
        feats.struck = []
        break
      case "foeHit":
        feats.misses = 0
        if (!feats.struck.includes(event.foe)) feats.struck.push(event.foe)
        feats.mostStruck = Math.max(feats.mostStruck, feats.struck.length)
        break
      case "propHit":
        feats.misses = 0
        if (event.prop === "jar" && event.isBroken) feats.jars += 1
        break
      case "clang":
        feats.misses = 0
        feats.clangs += 1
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
      case "tooDear":
        feats.tooDear += 1
        break
      case "fine":
        feats.fines += 1
        break
      case "antic":
        if (event.what === "flings") feats.flung += 1
        if (event.foe === "stenotaph" && event.what === "own word")
          feats.ownWords += 1
        break
      case "crownFell":
        feats.champions += 1
        break
      case "cake":
        if (health >= stats.health) feats.nibbles += 1
        if (isLit(run, "timidTaper")) feats.caught += 1
        break
      case "candle":
        if (event.what === "rises" && event.candle === "stubbornStub")
          feats.risen += 1
        break
      case "foeFell":
        if (event.kind === "cousin") {
          feats.mostTakenBack = Math.max(feats.mostTakenBack, feats.purse)
        }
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

/** Counts what a step has brought. `health` is what the hero had before it. */
export const countFeats = (run: Run, feats: Feats, health: number) => {
  const { at, hero, events, rooms } = run
  const { foes, lostFoes } = rooms[at]
  if (feats.room.at !== at) {
    feats.toAndFro = feats.before === at ? feats.toAndFro + 1 : 0
    feats.before = feats.room.at
    // It may be won already, and then nothing is won here any more.
    const wasWon = isWon(rooms[at])
    feats.room = { at, steps: 0, isHurt: false, wasWon }
  }
  feats.room.steps += 1
  if (hero.isGrounded) feats.bounces = 0
  const isStill = hero.x === hero.wasX && hero.y === hero.wasY
  feats.stillSteps = isStill && hero.move === "free" ? feats.stillSteps + 1 : 0
  countEvents(run, feats, health)

  for (const event of events) {
    if (event.type !== "foeFell" || !kindOf(event.kind).isBoss) continue
    if (foes.some(isLord)) continue
    const { steps, isHurt } = feats.room
    feats.lords.push({ kind: event.kind, steps, isUnhurt: !isHurt })
  }
  if (!feats.room.wasWon && isWon(rooms[at])) {
    feats.room.wasWon = true
    if (lostFoes > 0 && !feats.room.isHurt) feats.unhurtRooms += 1
  }
  if (isLit(run, "cousinsCandle")) {
    feats.purse = foes.find(({ kind }) => kind === "cousin")?.purse ?? 0
  }
}
