import type { Foe } from "@/src/sim/foes/foe"
import { type Ringer, statsOf } from "@/src/sim/ringers"
import { createHero } from "@/src/sim/hero"
import type { HeroName } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { createKnack } from "@/src/sim/knack"
import { createRoom } from "@/src/sim/room"
import { readPicture } from "@/src/sim/rooms/template"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import type { Scene } from "./scene"

/** A scene is so many cells wide, and so many more lie on each side of it. */
export const SCENE_WIDE = 9
export const BESIDE = 16
export const HIGH = 9
/** They are here to be hit, so they take a lot. */
const FOE_HEALTH = 400

const pictureOf = (row: string) => {
  const wide = SCENE_WIDE + BESIDE * 2
  const side = ".".repeat(BESIDE)
  const air = `${".".repeat(wide)}\n`.repeat(HIGH - 2)
  return `${air}${side}${row}${side}\n${"#".repeat(wide)}`
}

const ringerOf = (hero: HeroName): Ringer => ({
  name: "",
  hero,
  quirk: "storyteller",
})

/** A hero who plays its scene over and over, by the same rules as those of the game. */
export const createPlay = (name: HeroName, { row, beats, isFight }: Scene) => {
  const ringer = ringerOf(name)
  const inputs = beats.flatMap(([steps, ...keys]) => {
    const pressed = Object.fromEntries(keys.map((key) => [key, true]))
    const held: Input = { ...NO_INPUT, ...pressed }
    return Array.from({ length: steps }, () => held)
  })
  let at = 0

  /** A run of its own each time, so that all that is drawn begins anew as well. */
  const begin = (): Run => {
    at = 0
    const stats = statsOf(ringer, {})
    const run = startRun({ random: 1, ringer, stats, color: 1, gone: 1 })
    const plan = readPicture(pictureOf(row))
    const room = createRoom(plan, [], 1)
    const start = plan.marks.find(({ mark }) => mark === "@")
    if (!start) throw new Error(`Nobody stands in the scene of ${name}`)
    run.rooms = [room]
    // It leads nowhere, as there is no other room.
    const here = { ...run.castle.rooms[run.at], exits: [] }
    run.castle = { ...run.castle, rooms: [here] }
    run.secrets.laid = []
    run.hunter = null
    run.hidden.ways = []
    run.at = 0
    run.hero = createHero(
      start.x,
      start.y,
      run.stats,
      createKnack(name, run.stats),
    )
    run.hero.isGrounded = true
    run.events = []
    for (const foe of room.foes) {
      foe.health = FOE_HEALTH
      foe.facing = foe.x > start.x ? -1 : 1
    }
    return run
  }
  let run = begin()

  /** It rests, before it can begin anything, and after each step again. */
  const calm = (foe: Foe) => Object.assign(foe, { mood: "rest", moodSteps: 0 })

  return {
    run: () => run,
    /** What is pressed at the moment. */
    held: () => inputs[at] ?? NO_INPUT,
    /** How far it is from its beginning and from its end, in steps. */
    since: () => at,
    left: () => inputs.length - at,
    /** Tells whether it has begun anew. */
    step(): boolean {
      const isOver = at >= inputs.length
      if (isOver) run = begin()
      const { health } = run.stats
      run.hero.health = health
      if (!isFight) run.rooms[0].foes.forEach(calm)
      stepRun(run, inputs[at])
      if (!isFight) run.rooms[0].foes.forEach(calm)
      if (run.freeze === 0) at += 1
      return isOver
    },
  }
}
