import { enterRoom } from "@/src/sim/doors"
import { type FoeName, foes } from "@/src/sim/foes"
import { ledgesOf } from "@/src/sim/stepFurniture"
import { NO_INPUT } from "@/src/sim/input"
import type { Luck } from "@/src/sim/lucky/luck"
import type { Lucky } from "@/src/sim/lucky/lucky"
import { isFit } from "@/src/sim/lucky/rooms"
import { CELL } from "@/src/sim/grid"
import { goAlong } from "@/src/sim/lucky/follow"
import {
  type Net,
  netOf,
  pathTo,
  type Spot,
  WALK_STEPS,
  waysFrom,
} from "@/src/sim/lucky/ways"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { newRun } from "../play"

/** All that can fell a ringer, but for the lords, the hunter and what candles bring. */
export const ordinary = (Object.keys(foes) as FoeName[]).filter((name) => {
  const { isBoss, byCandle } = foes[name]
  return !isBoss && !byCandle && name !== "vespergilt"
})

export const luckWith = (kind: FoeName, more: Partial<Luck> = {}): Luck => ({
  kind,
  hats: [{ hero: "grandmother", name: "Ada" }],
  gold: 200,
  isClaim: false,
  ...more,
})

export const luckyOf = ({ lucky }: Run): Lucky => {
  if (!lucky) throw new Error("There is no lucky one")
  return lucky
}

/** A castle in which nobody else is, with a hero whom nothing harms. */
export const castleWith = (
  luck: Luck,
  options: Parameters<typeof newRun>[0] = {},
): Run => {
  const run = newRun({ ...options, luck })
  for (const room of run.rooms) room.foes = []
  run.hero.safeSteps = 1e9
  return run
}

/** Takes the hero into the first room in which the lucky one is met. */
export const meetIt = (run: Run) => {
  for (const [room, { exits }] of run.castle.rooms.entries()) {
    if (!isFit(run, room)) continue
    for (const { door } of exits) {
      enterRoom(run, room, door)
      stepRun(run, NO_INPUT)
      if (luckyOf(run).mood === "struts") return
      run.at = run.castle.start
    }
  }
  throw new Error("It is met nowhere")
}

const nets = new WeakMap<Run["rooms"][number], Net>()
/** All ways in the room of the hero, which are worked out only once. */
const netIn = (run: Run): Net => {
  const room = run.rooms[run.at]
  const net = nets.get(room) ?? netOf(room.grid, ledgesOf(run))
  nets.set(room, net)
  return net
}

/** How a hero gets along that does as the one that it is after. */
type Runner = Pick<Lucky, "path" | "from" | "done">
const runners = new WeakMap<Run, Runner & { room: number }>()

const wayTo = (run: Run, { x, y }: Spot) => {
  const ways = waysFrom(netIn(run), run.hero)
  const { places } = ways.net
  const far = (at: number) => Math.hypot(places[at].x - x, places[at].y - y)
  const [near] = [...ways.steps.keys()].toSorted((a, b) => far(a) - far(b))
  return {
    path: pathTo(ways, near).slice(0, 2),
    from: places[ways.from],
    done: 0,
  }
}

/** One step in which the hero is after it, by the ways on feet. */
export const chaseIt = (run: Run, pace = 0.8) => {
  const lucky = luckyOf(run)
  const { hero } = run
  if (lucky.room === run.at) {
    let runner = runners.get(run)
    if (!runner || runner.room !== run.at || runner.path.length === 0) {
      runner = { ...wayTo(run, lucky.foe), room: run.at }
      runners.set(run, runner)
    }
    const { grid } = run.rooms[run.at]
    const walk = (run.stats.speed * WALK_STEPS) / CELL
    Object.assign(hero, goAlong(runner, grid, walk * pace), { vx: 0, vy: 0 })
  } else if (lucky.mood === "flees") {
    const door = run.castle.rooms[run.at].exits.find(
      ({ to }) => to === lucky.room,
    )
    if (!door) throw new Error("It is too far away")
    enterRoom(run, door.to, door.by)
  }
  stepRun(run, NO_INPUT)
}
