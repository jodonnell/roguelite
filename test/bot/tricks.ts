import { setMood } from "@/src/sim/foes/foe"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Hero } from "@/src/sim/hero"
import { isWaiting } from "@/src/sim/heroes/styles/miller"
import type { Input } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Room, Run } from "@/src/sim/state"
import type { Forecast } from "./forecast"
import { backfiresIn } from "./miller"
import { promiseOf } from "./knacks"
import { clone } from "./clone"

/*
 * How a bot finds out what a knack or a spell is good for: it tries it in its
 * thoughts, by the rules of the game themselves. There it only has what it has seen,
 * and what comes by chance is another chance. So it can use whatever is new, too.
 */

/** The run as the player takes it to be: with the foes where they are thought to be. */
export const imagine = (
  run: Run,
  ahead: Forecast,
  overlooked: ReadonlySet<number>,
  random: number,
): Run => {
  const { foes, shots } = ahead[0]
  const rooms = [...run.rooms]
  const room: Room = {
    ...run.rooms[run.at],
    foes: foes.map((foe) => clone(foe)),
  }
  for (const foe of room.foes) {
    if (overlooked.has(foe.id)) setMood(foe, "idle")
  }
  rooms[run.at] = room
  const friendly = run.shots.filter(({ isFriendly }) => isFriendly)
  return {
    ...run,
    random,
    rooms,
    shots: clone([...friendly, ...shots]),
  }
}

/**
 * The book of the Stenotaph is large, and what is in it is never changed in place: see
 * `record.ts`. To copy it took a third of each fight against him.
 */
const copyPiece = ({ book, ...piece }: Piece): Piece =>
  book ? { ...clone(piece), book } : clone(piece)

const copyOf = (run: Run): Run => {
  const room = run.rooms[run.at]
  // Whoever beats the boss brings the color back everywhere.
  const rooms = run.rooms.map((one) => ({ ...one }))
  // Whoever leaves by a door wakes what is behind it.
  const nextTo = new Set(run.castle.rooms[run.at].exits.map(({ to }) => to))
  // And whoever breaks a wall opens a way, which is one more exit on both of its sides.
  const places = [...run.castle.rooms]
  const walledUp = run.secrets.laid.flatMap(({ room: from, way }) =>
    way && from === run.at ? [way.to] : way?.to === run.at ? [from] : [],
  )
  for (const to of walledUp) nextTo.add(to)
  for (const at of [run.at, ...walledUp])
    places[at] = { ...places[at], exits: [...places[at].exits] }
  for (const to of nextTo) {
    const next = rooms[to]
    next.grid = next.grid.map((row) => [...row])
    next.leaves = clone(next.leaves)
  }
  for (const to of walledUp) rooms[to].pieces = clone(rooms[to].pieces)
  const { leaves, grid, traps } = room
  rooms[run.at] = {
    ...room,
    grid: grid.map((row) => [...row]),
    traps: clone(traps),
    leaves: clone(leaves),
    lecterns: clone(room.lecterns),
    foes: room.foes.map((foe) => clone(foe)),
    props: room.props.map((prop) => ({ ...prop })),
    pieces: room.pieces.map(copyPiece),
    fallen: [...room.fallen],
    loot: [],
    // Nothing arrives, and no gate opens, in a thought.
    siege: null,
  }
  const { stats, finds, gear, folk, hero, spell, shots, conjured, odd } = run
  const { candles, deeds, hidden, pocket, secrets } = run
  const { tricks, lordDoors, homeward, way } = run
  return {
    ...run,
    castle: { ...run.castle, rooms: places },
    rooms,
    // It goes on by what it was after, and nobody's thoughts call it.
    hunter: null,
    lucky: null,
    // Several remember which stats they have changed. Copied at once, those are still
    // the same ones.
    ...clone({
      stats,
      finds,
      gear,
      folk,
      hero,
      spell,
      pocket,
      shots,
      conjured,
      odd,
      candles,
      deeds,
      hidden,
      secrets,
      tricks,
      lordDoors,
      homeward,
      way,
    }),
    events: [],
  }
}

/** What a found spell is worth while it is kept, so that it isn't cast for nothing. */
const SPELL_WORTH = 6
/** With each cast the two spells change places, so both count. */
const effortIn = ({ spell, pocket }: Run) =>
  (spell?.effort ?? 0) + (pocket?.effort ?? 0)

const STUN_WORTH = 0.04
const FELL_WORTH = 4
const LEFT_WORTH = -60
const LONGEST = 64

type Options = Readonly<{
  care: number
  lookahead: number
  inputAt: (step: number, hero: Hero) => Input
  /** What it is worth to be where the hero is in the end, after so many steps. */
  placeWorth: (hero: Hero, steps: number) => number
}>

/** What comes of it, in health. */
export const tryOut = (
  imagined: Run,
  { care, lookahead, inputAt, placeWorth }: Options,
): number => {
  const run = copyOf(imagined)
  const { at } = run
  const room = run.rooms[at]
  const healthOf = () => new Map(room.foes.map((foe) => [foe.id, foe.health]))
  const stunOf = () =>
    room.foes.reduce((sum, foe) => sum + Math.min(90, foe.stunSteps), 0)
  let worth = -promiseOf(run) - stunOf() * STUN_WORTH
  let before = healthOf()
  let { health } = run.hero
  const effort = effortIn(run)
  let t = 0
  for (; t < LONGEST; t += 1) {
    stepRun(run, inputAt(t, run.hero))
    run.freeze = 0
    if (run.at !== at) return worth + LEFT_WORTH
    const lost = health - run.hero.health
    if (lost > 0) worth -= lost * care * (run.ending === "fallen" ? 3 : 1)
    health = run.hero.health
    const soon = 1 - t / 130
    worth += backfiresIn(run) * soon
    const after = healthOf()
    for (const [id, was] of before) {
      const is = after.get(id)
      if (is === undefined) worth += (Math.max(0, was) + FELL_WORTH) * soon
      else worth += (was - is) * soon
    }
    before = after
    if (run.ending) break
    // What the miller holds back is only worth something once it comes down.
    if (t >= lookahead && run.hero.isGrounded && !isWaiting(run)) break
  }
  if (effortIn(run) < effort) worth -= SPELL_WORTH
  worth += promiseOf(run) + stunOf() * STUN_WORTH
  return worth + placeWorth(run.hero, t)
}
