import type { Box } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { houseIn } from "@/src/sim/foes/tollcrabAttacks"
import { scalesIn } from "@/src/sim/foes/hundredwightHeft"
import { ownHouse } from "@/src/sim/furniture/ownHouse"
import { recordIn } from "@/src/sim/record"
import type { Hero } from "@/src/sim/hero"
import type { Shot } from "@/src/sim/shots"
import type { Room, Run } from "@/src/sim/state"
import { stepFoes } from "@/src/sim/stepFoes"
import { stepFurniture } from "@/src/sim/stepFurniture"
import { stepShots } from "@/src/sim/stepShots"

/** What a player saw at some moment. */
export type Sight = Readonly<{
  step: number
  foes: readonly Foe[]
  shots: readonly Shot[]
}>

const houseBoxIn = (run: Run): Box | null => {
  const house = houseIn(run)
  if (house?.state !== "swings") return null
  return (house && ownHouse.boxes?.(house, run)[0]) ?? null
}

/** So much health is left in thought to those whom their own doing may fell. */
const KEPT: Partial<Record<Foe["kind"], number>> = {
  hundredwight: 150,
  stenotaph: 600,
}

/** What is thought of a foe must not change the foe itself. */
const copyFoe = (foe: Foe): Foe => ({
  ...foe,
  mind: foe.mind && { ...foe.mind },
  reign: foe.reign && {
    ...foe.reign,
    tapes: foe.reign.tapes.map((tape) => ({ ...tape })),
  },
  bond: foe.bond && { ...foe.bond },
})

const copyShot = (shot: Shot): Shot => ({ ...shot, struck: [...shot.struck] })

export const see = (run: Run): Sight => ({
  step: run.step,
  foes: run.rooms[run.at].foes.map(copyFoe),
  shots: run.shots.filter((s) => !s.isFriendly).map(copyShot),
})

/** Where all foes and shots are thought to be, for each step from now on. */
export type Forecast = readonly Readonly<{
  foes: readonly Foe[]
  shots: readonly Shot[]
  /** The bell that a Tollcrab has lost, if it hangs there. */
  house: Box | null
}>[]

type Options = Readonly<{
  sight: Sight
  steps: number
  /** Where the hero was in each step since then. */
  path: ReadonlyMap<number, Readonly<{ x: number; y: number }>>
  /** Foes whose attack the player hasn't seen coming. */
  overlooked: ReadonlySet<number>
}>

/**
 * Goes on from what was seen by the rules of the foes, as somebody does who knows
 * their habits. What they do by chance, it can only guess.
 */
export const forecast = (
  run: Run,
  { sight, steps, path, overlooked }: Options,
): Forecast => {
  // What it knows may change by what they do, like the flour that one breathes in.
  const knack = structuredClone(run.hero.knack)
  const craft = structuredClone(run.hero.craft)
  const hero: Hero = { ...run.hero, knack, craft, safeSteps: 1e9 }
  // Foes hit each other too. One that would fall leaves nothing in the real room.
  const { fallen, loot, ...here } = run.rooms[run.at]
  const room: Room = {
    ...here,
    // His own words or weight may fell him: that isn't for a thought to do.
    foes: sight.foes
      .map(copyFoe)
      .map((foe) =>
        KEPT[foe.kind]
          ? { ...foe, health: Math.max(foe.health, KEPT[foe.kind] ?? 0) }
          : foe,
      ),
    pieces: here.pieces.map((piece) => ({ ...piece })),
    fallen: [...fallen],
    loot: loot.map((one) => ({ ...one })),
  }
  const isWithHouse = !!houseIn(run) || !!scalesIn(run) || !!recordIn(run)
  const rooms: Room[] = []
  rooms[run.at] = room
  const world: Run = {
    ...run,
    finds: structuredClone(run.finds),
    odd: structuredClone(run.odd),
    secrets: structuredClone(run.secrets),
    hidden: structuredClone(run.hidden),
    random: (sight.step * 7919) >>> 0,
    rooms,
    hero,
    shots: sight.shots.map(copyShot),
    events: [],
    levels: {},
  }
  const still = room.foes.filter(({ id }) => overlooked.has(id))
  const others = room.foes.filter(({ id }) => !overlooked.has(id))
  const seen: { foes: Foe[]; shots: Shot[]; house: Box | null }[] = []
  for (let step = sight.step + 1; step <= run.step + steps; step += 1) {
    const at = path.get(step)
    if (at) Object.assign(hero, at)
    room.foes = others
    world.events = []
    // It is seen as it is now, since it swings as anybody can tell.
    if (isWithHouse && step > run.step) stepFurniture(world)
    stepFoes(world)
    stepShots(world)
    for (const foe of still) {
      foe.x += foe.vx * 0.5
    }
    if (step <= run.step) continue
    seen.push({
      foes: [...others, ...still].map(copyFoe),
      shots: world.shots.map(copyShot),
      house: houseBoxIn(world),
    })
  }
  return seen
}
