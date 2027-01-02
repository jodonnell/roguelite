import { type Attraction, ATTRACTIONS } from "@/src/sim/attractions"
import type { CandleName } from "@/src/sim/candles"
import { type Input, NO_INPUT, UP_HEARS_STEPS } from "@/src/sim/input"
import { seedRandom } from "@/src/sim/random"
import { createRoom } from "@/src/sim/room"
import { enterRoom } from "@/src/sim/doors"
import { type RoomName, rooms as templates } from "@/src/sim/rooms"
import { readPicture, type RoomTemplate } from "@/src/sim/rooms/template"
import { startRun, stepRun } from "@/src/sim/run"
import { clone } from "@/test/bot/clone"
import type { Foe } from "@/src/sim/foes/foe"
import type { Left } from "@/src/sim/leftBehind"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import type { Heir } from "@/src/sim/heirs"
import { bellguard } from "@/src/sim/heroes/bellguard"
import type { GameEvent } from "@/src/sim/events"
import type { Recipe } from "@/src/sim/secrets/recipe"
import type { Panes } from "@/src/sim/secrets/window"
import type { Known } from "@/src/sim/folk/folk"
import type { Lore } from "@/src/sim/hidden/lore"
import type { Beaten, IdeaName } from "@/src/sim/ideas"
import type { Hoard } from "@/src/sim/hunter/hoard"
import type { Luck } from "@/src/sim/lucky/luck"
import type { TrapPlan } from "@/src/sim/traps/trap"

type Options = Readonly<{
  heir?: Heir
  stats?: Partial<Stats>
  seed?: number
  color?: number
  candles?: readonly CandleName[]
  /** What there is of the great window. */
  panes?: Panes
  recipe?: Recipe
  /** What the folk know of the family. Without it, nobody is there. */
  known?: Known
  /** What they know of hidden rooms. Without it, there are none. */
  lore?: Lore
  isBySmallDoor?: boolean
  /** What the heir before has left. */
  left?: Left
  /** The halls of lords that the family knows. */
  met?: readonly RoomName[]
  /** How often it has beaten them. */
  beaten?: Beaten
  /** How many heirs have gone before. */
  gone?: number
  /** Whether nobody has sent this hero before. */
  isNew?: boolean
  /** The part of the castle. Its lord ends the run, unless another is the last. */
  part?: number
  last?: number
  /** The hall of its lord, where the seed isn't to choose between two. */
  lord?: RoomName
  /** What there is to the castle: all, unless it is said how many have gone before. */
  holds?: readonly Attraction[]
  /** Whether the hunter is about, who would come into anything else. */
  isHunted?: boolean
  /** What that holds of the family's gold. */
  hoard?: Hoard
  /** Who has the hat and the gold of the heir before. */
  luck?: Luck
  /** What the numbers in the picture stand for. */
  furniture?: RoomTemplate["furniture"]
  traps?: readonly TrapPlan[]
  /** Whether one falls off it where it has spikes. */
  isHigh?: boolean
}>

const PLAIN: Heir = { name: "Wren", hero: "bellguard", quirk: "storyteller" }

/**
 * Begins a run, and draws its castle. Most tests want `newRun`, which is quicker: this is
 * for those that find out whether the same comes of the same.
 */
export const drawRun = ({
  heir = PLAIN,
  stats,
  seed = 1,
  color = 0,
  candles,
  panes,
  recipe,
  known,
  lore,
  isBySmallDoor,
  left,
  gone,
  isNew,
  met,
  beaten,
  part = 0,
  last = part,
  lord,
  // Or half of what is tested would be missing in most castles.
  holds = gone === undefined ? ATTRACTIONS : undefined,
  isHunted = false,
  hoard,
  luck,
}: Options = {}): Run => {
  const run = startRun({
    random: seedRandom(seed),
    heir,
    color,
    candles,
    panes,
    recipe,
    known,
    lore,
    isBySmallDoor,
    left,
    gone,
    isNew,
    met,
    beaten,
    part,
    last,
    lord,
    holds,
    hoard,
    luck,
    stats: { ...bellguard.stats, ...stats },
  })
  if (!isHunted) run.hunter = null
  return run
}

/** What was drawn already, by all that it was asked for with. */
const drawn = new Map<string, Run>()
/** Each takes some memory, and a file of tests mostly asks for the same few. */
const MOST_DRAWN = 100

/** Files share a process, and one may have changed for itself what a run begins with. */
export const forgetRuns = () => {
  drawn.clear()
}

/** All of it as a text, with what JSON would leave out or mix up. */
const keyOf = (options: Options) =>
  JSON.stringify(options, (_, value: unknown) => {
    if (value instanceof Map || value instanceof Set) return [...value]
    if (value === undefined || typeof value === "number") return String(value)
    return value
  })

/**
 * A run that has just begun. To copy one takes a thirtieth of the time that it takes to
 * draw its castle, so each is only drawn once.
 */
export const newRun = (options: Options = {}): Run => {
  const key = keyOf(options)
  const known = drawn.get(key)
  if (known) return clone(known)
  const run = clone(drawRun(options))
  // It has come in, and stands.
  run.hero.vx = 0
  // Tests put foes as far away as is good for them, however near the picture is.
  run.near = 0
  drawn.set(key, run)
  const [oldest] = drawn.keys()
  if (drawn.size > MOST_DRAWN) drawn.delete(oldest)
  return clone(run)
}

/**
 * What happens from now on goes by numbers of its own. To draw a castle takes more or fewer
 * of them with each monster, room or find that is added anywhere, and no fight is to go
 * another way for that.
 */
const drawAnew = (run: Run, { seed = 1 }: Options = {}) => {
  run.random = seedRandom(seed)
}

/** A run in a room of its own, drawn as a picture. The hero stands at `@`. */
export const runIn = (picture: string, options?: Options): Run => {
  const run = newRun(options)
  drawAnew(run, options)
  const plan = readPicture(picture)
  const { furniture, traps, isHigh } = options ?? {}
  run.rooms[run.at] = createRoom(plan, plan.doors, 0, furniture, traps, isHigh)
  const start = plan.marks.find(({ mark }) => mark === "@")
  if (start) Object.assign(run.hero, { x: start.x, y: start.y })
  run.hero.isGrounded = true
  run.hero.facing = 1
  return run
}

/** Walks the hero into a room from one that is next to it. */
export const comeInto = (run: Run, room: number) => {
  const [{ door, to }] = run.castle.rooms[room].exits
  run.at = to
  enterRoom(run, room, door)
}

/** Has the hero walk in on the boss of this room, who is the last there is. */
export const enterBoss = (run: Run, template: RoomName) => {
  const { castle, rooms } = run
  const place = castle.rooms[castle.boss]
  const [exit] = place.exits
  const { side } = readPicture(templates[place.template]).doors[exit.door]
  const { furniture }: RoomTemplate = templates[template]
  const plan = readPicture(templates[template])
  const by = plan.doors.findIndex((door) => door.side === side)
  Object.assign(place, { template, exits: [{ ...exit, door: by }] })
  rooms[castle.boss] = createRoom(plan, [plan.doors[by]], 0, furniture)
  run.at = exit.to
  run.last = run.part
  enterRoom(run, castle.boss, by)
}

/** A run in which the hero has just walked in on the boss of this room. */
export const atBoss = (template: RoomName, options?: Options): Run => {
  const run = newRun(options)
  drawAnew(run, options)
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

/** Presses up to take or open something, which is done once that was clearly no blow. */
export const pressUp = (run: Run, keys: Partial<Input> = {}): GameEvent[] => [
  ...play(run, { ...keys, up: true }, 1),
  ...play(run, keys, UP_HEARS_STEPS),
]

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

/**
 * Has this foe strike the hero where it stands, as nobody does any harm by only being
 * there. Tells all that happened until it has hit, whatever becomes of that hit.
 */
export const struckBy = (
  run: Run,
  foe: Foe,
  keys: Partial<Input> = {},
): GameEvent[] => {
  const { hero } = run
  hero.safeSteps = 0
  const strike = () => {
    const { x, y } = hero
    // What it does in the first step of a strike, such as to throw, is over.
    Object.assign(foe, { x, y, mood: "strike", moodSteps: 1, attack: "" })
  }
  const events: GameEvent[] = []
  for (let i = 0; i < 40 && hero.safeSteps === 0 && !run.ending; i += 1) {
    strike()
    events.push(...play(run, keys, 1))
  }
  return events
}

/** The lord of this part has thought of this, or of nothing. It mustn't be awake yet. */
export const withIdea = (run: Run, idea: IdeaName | null): Run =>
  Object.assign(run, { idea })
