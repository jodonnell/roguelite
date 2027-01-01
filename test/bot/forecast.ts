import type { Box } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { houseIn } from "@/src/sim/foes/tollcrabAttacks"
import { echoIn, thrownIn } from "@/src/sim/foes/tollcrabIdeas"
import { scalesIn } from "@/src/sim/foes/hundredwightHeft"
import { echoBell } from "@/src/sim/furniture/echoBell"
import { lampIn } from "@/src/sim/foes/nobodyMind"
import { ownHouse } from "@/src/sim/furniture/ownHouse"
import { harmOfThrown } from "@/src/sim/furniture/thrownBell"
import { recordIn } from "@/src/sim/record"
import type { Hero } from "@/src/sim/hero"
import type { Shot } from "@/src/sim/shots"
import type { Room, Run } from "@/src/sim/state"
import { stepFoes } from "@/src/sim/stepFoes"
import { stepFurniture } from "@/src/sim/stepFurniture"
import { stepShots } from "@/src/sim/stepShots"
import { stepTraps, trapKind } from "@/src/sim/stepTraps"
import { clone } from "./clone"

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

const echoBoxIn = (run: Run): Box | undefined => {
  const echo = echoIn(run)
  return echo && echoBell.asks?.(echo, run)[0]
}

/** So much health is left in thought to those whom their own doing may fell. */
const KEPT: Partial<Record<Foe["kind"], number>> = {
  hundredwight: 150,
  stenotaph: 600,
  notarantula: 200,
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
  // The one on the ribbon only hurts by what it does.
  foes: run.rooms[run.at].foes
    .filter(({ isTied, mood }) => !isTied || mood !== "idle")
    .map(copyFoe),
  shots: run.shots.filter((s) => !s.isFriendly).map(copyShot),
})

/** Where a trap hurts, and how much. */
type Danger = Box & Readonly<{ damage: number }>

/** Where all foes and shots are thought to be, for each step from now on. */
export type Forecast = readonly Readonly<{
  foes: readonly Foe[]
  shots: readonly Shot[]
  dangers?: readonly Danger[]
  /** The bell that a Tollcrab has lost, if it hangs there. */
  house?: Box | null
  /** The little bell that answers it, as long as a blow does something to that. */
  echo?: Box
}>[]

const dangersIn = ({ traps }: Room): Danger[] =>
  traps
    .filter(({ mood }) => mood === "strike")
    .flatMap((trap) => {
      const { harms, damage } = trapKind(trap.kind)
      return harms(trap)
        .filter(({ spares }) => spares !== "hero")
        .map((box) => ({ ...box, damage }))
    })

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
  const knack = clone(run.hero.knack)
  const craft = clone(run.hero.craft)
  const hero: Hero = { ...run.hero, knack, craft, safeSteps: 1e9 }
  const here = run.rooms[run.at]
  const hasTraps = here.traps.length > 0
  const isChanged = hasTraps || sight.foes.some(({ kind }) => kind === "rubric")
  const room: Room = {
    ...here,
    // Traps and a Rubric change it, and they are seen as they are now.
    grid: isChanged ? here.grid.map((row) => [...row]) : here.grid,
    traps: clone(here.traps),
    props: here.props.map((prop) => ({ ...prop })),
    // Foes hit each other too. One that would fall leaves nothing in the real room.
    loot: [],
    fallen: [],
    // His own words or weight may fell him: that isn't for a thought to do.
    foes: sight.foes
      .map(copyFoe)
      .map((foe) =>
        KEPT[foe.kind]
          ? { ...foe, health: Math.max(foe.health, KEPT[foe.kind] ?? 0) }
          : foe,
      ),
    pieces: here.pieces.map((piece) => ({ ...piece })),
  }
  const isWithHouse = [
    houseIn,
    scalesIn,
    recordIn,
    thrownIn,
    echoIn,
    lampIn,
  ].some((find) => !!find(run))
  const rooms: Room[] = []
  rooms[run.at] = room
  const world: Run = {
    ...run,
    finds: clone(run.finds),
    odd: clone(run.odd),
    secrets: clone(run.secrets),
    hidden: clone(run.hidden),
    random: (sight.step * 7919) >>> 0,
    rooms,
    hero,
    shots: sight.shots.map(copyShot),
    events: [],
    levels: {},
    wild: undefined,
  }
  const still = room.foes.filter(({ id }) => overlooked.has(id))
  const others = room.foes.filter(({ id }) => !overlooked.has(id))
  const seen: Forecast[number][] = []
  for (let step = sight.step + 1; step <= run.step + steps; step += 1) {
    const at = path.get(step)
    if (at) Object.assign(hero, at)
    room.foes = others
    world.events = []
    // It is seen as it is now, since it swings as anybody can tell.
    if (isWithHouse && step > run.step) stepFurniture(world)
    stepFoes(world)
    stepShots(world)
    if (hasTraps && step > run.step) stepTraps(world)
    for (const foe of still) {
      foe.x += foe.vx * 0.5
    }
    if (step <= run.step) continue
    seen.push({
      foes: [...others, ...still].map(copyFoe),
      shots: world.shots.map(copyShot),
      dangers: [
        ...(hasTraps ? dangersIn(room) : []),
        ...harmOfThrown(thrownIn(world)),
      ],
      house: houseBoxIn(world),
      echo: echoBoxIn(world),
    })
  }
  return seen
}
