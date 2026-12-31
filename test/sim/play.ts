import { type Input, NO_INPUT } from "@/src/sim/input"
import { seedRandom } from "@/src/sim/random"
import { createRoom } from "@/src/sim/room"
import { enterRoom } from "@/src/sim/doors"
import { type RoomName, rooms as templates } from "@/src/sim/rooms"
import { readPicture, type Side, SIDES } from "@/src/sim/rooms/template"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import type { Heir } from "@/src/sim/heirs"
import { bellguard } from "@/src/sim/heroes/bellguard"
import type { GameEvent } from "@/src/sim/events"

type Options = Readonly<{
  heir?: Heir
  stats?: Partial<Stats>
  seed?: number
  color?: number
}>

const PLAIN: Heir = { name: "Wren", hero: "bellguard", quirk: "storyteller" }

export const newRun = ({
  heir = PLAIN,
  stats,
  seed = 1,
  color = 0,
}: Options = {}): Run =>
  startRun({
    random: seedRandom(seed),
    heir,
    color,
    stats: { ...bellguard.stats, ...stats },
  })

/** A run in a room of its own, drawn as a picture. The hero stands at `@`. */
export const runIn = (picture: string, options?: Options): Run => {
  const run = newRun(options)
  const plan = readPicture(picture)
  run.rooms[run.at] = createRoom(plan, SIDES, 0)
  const start = plan.marks.find(({ mark }) => mark === "@")
  if (start) Object.assign(run.hero, { x: start.x, y: start.y })
  run.hero.isGrounded = true
  return run
}

/** Has the hero walk in on the boss of this room, whichever the seed chose. */
export const enterBoss = (run: Run, template: RoomName) => {
  const { castle, rooms } = run
  const { exits, ...place } = castle.rooms[castle.boss]
  const [side, before] = Object.entries(exits)[0]
  Object.assign(castle.rooms[castle.boss], { ...place, template })
  const plan = readPicture(templates[template].picture)
  rooms[castle.boss] = createRoom(plan, [side as Side], 0)
  run.at = before
  enterRoom(run, castle.boss, side as Side)
}

/** A run in which the hero has just walked in on the boss of this room. */
export const atBoss = (template: RoomName, options?: Options): Run => {
  const run = newRun(options)
  enterBoss(run, template)
  return run
}

const hold = (keys: Partial<Input>): Input => ({ ...NO_INPUT, ...keys })

type Until = (run: Run) => boolean

/** Plays on with these buttons held, and tells all that happened. */
export const play = (
  run: Run,
  keys: Partial<Input>,
  steps: number,
  until: Until = () => false,
): GameEvent[] => {
  const events: GameEvent[] = []
  for (let i = 0; i < steps && !until(run); i += 1) {
    stepRun(run, hold(keys))
    events.push(...run.events)
  }
  return events
}

/** Plays on until something is so, and fails if it never is. */
export const playUntil = (
  run: Run,
  until: Until,
  keys: Partial<Input> = {},
  steps = 1200,
): GameEvent[] => {
  const events = play(run, keys, steps, until)
  if (!until(run)) throw new Error("It never happened")
  return events
}
