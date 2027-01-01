import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe, Mood } from "@/src/sim/foes/foe"
import { hurtHero } from "@/src/sim/hurt"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import { inRoom, type Scene } from "./scenes"

/*
 * Whom it hurts to touch: each kind at rest, winding up, as its strike begins, as it
 * ends, and out of breath. Only the three in the middle may be red.
 */

/** From left to right, with the hero in between. */
const PLACES = [-480, -320, -160, 160, 320] as const
/** How long each kind is seen. */
const SHOWN_FOR = 30

/** Until the glow of all of them is there, in ms. */
const PAINTS_FOR = 25_000

const common = (Object.keys(foes) as FoeName[]).filter(
  (name) => !kindOf(name).isBoss,
)

/** What one is like in each of its moods, found out by letting it fight. */
const looksOf = (kind: FoeName, from: Run): Foe[] => {
  const run = structuredClone(from)
  const room = run.rooms[run.at]
  const foe = createFoe(kind, 1, run.hero.x + 170, run.hero.y)
  room.foes = [foe]
  const seen = new Map<Mood, Foe[]>()
  for (let step = 0; step < 900; step += 1) {
    Object.assign(run.hero, { safeSteps: 9, health: 50 })
    stepRun(run, NO_INPUT)
    if (!room.foes.includes(foe)) break
    if (seen.has("rest") && foe.mood === "idle") break
    seen.set(foe.mood, [...(seen.get(foe.mood) ?? []), structuredClone(foe)])
  }
  const middle = (mood: Mood) => {
    const all = seen.get(mood) ?? []
    return all[Math.floor(all.length / 2)]
  }
  const strike = seen.get("strike") ?? []
  return [
    middle("idle"),
    middle("windup"),
    strike[3],
    strike.at(-2),
    middle("rest"),
  ].map((look) => look ?? foe)
}

/** Which of its looks are shown, and where: all, or the three that matter. */
const IN_ROW = { looks: [0, 1, 2, 3, 4], places: PLACES } as const
const IN_SHORT = { looks: [0, 1, 3], places: [150, 290, 430] } as const

const inMoods = (
  kinds: readonly FoeName[],
  { looks, places }: typeof IN_ROW | typeof IN_SHORT = IN_ROW,
): Scene => {
  let all: Foe[][] = []
  let [homeX, homeY] = [0, 0]
  const scene = inRoom({
    steps: kinds.length * SHOWN_FOR + 1,
    stage(run) {
      const room = run.rooms[run.at]
      Object.assign(room, { foes: [], props: [], pieces: [] })
      all = kinds.map((kind) => {
        const found = looksOf(kind, run)
        return looks.map((look) => found[look])
      })
      // All of them are there as the room is entered, so that their glow is painted.
      room.foes = structuredClone(all.map(([look]) => look))
      homeX = run.hero.x
      homeY = run.hero.y
    },
    after(at, run) {
      // Nothing but the foes changes, and nobody is hurt.
      const { hero } = run
      const spot = { x: homeX, wasX: homeX, y: homeY, wasY: homeY }
      Object.assign(hero, spot, { safeSteps: 0, stillSteps: 0, health: 50 })
      run.events = []
      run.shots = []
      // The last step of each kind is the one to film, with `--every=30`.
      const since = Math.max(0, at - 5)
      const which = Math.min(kinds.length - 1, Math.floor(since / SHOWN_FOR))
      const room = run.rooms[run.at]
      room.foes = all[which].map((look, i) => {
        const id = 100 + which * places.length + i
        const x = homeX + places[i]
        const place = { x, wasX: x, y: homeY, wasY: homeY, vx: 0, vy: 0 }
        const foe =
          room.foes.find((one) => one.id === id) ?? structuredClone(look)
        return Object.assign(foe, structuredClone(look), place, { id })
      })
    },
  })
  return { ...scene, paints: PAINTS_FOR }
}

const afterHit = (foes: number): Scene =>
  inRoom({
    steps: 100,
    stage(run) {
      const { x, y } = run.hero
      const room = run.rooms[run.at]
      Object.assign(room, { foes: [], props: [], pieces: [] })
      for (let i = 0; i < foes; i += 1) {
        const side = i % 2 ? -1 : 1
        room.foes.push(createFoe("biter", 50 + i, x + side * (150 + i * 20), y))
      }
    },
    after(at, run) {
      if (at === 10) hurtHero(run, 6, run.hero.x + 60)
    },
  })

const EACH = Math.ceil(common.length / 2)

export const touchFilms: Readonly<Record<string, () => Scene>> = {
  "touch-first": () => inMoods(common.slice(0, EACH)),
  "touch-last": () => inMoods(common.slice(EACH)),
  /** One that sloshes, one that rams and one that bites. */
  "touch-three": () => inMoods(["biter", "buttress", "overdue"], IN_SHORT),
  /** How long nothing can hurt somebody who has just been hit, alone and in a heap. */
  "touch-safe": () => afterHit(1),
  "touch-safe-heap": () => afterHit(5),
}
