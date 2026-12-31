import { setMood } from "@/src/sim/foes/foe"
import type { Hero } from "@/src/sim/hero"
import type { KnackState } from "@/src/sim/heroes/knacks"
import type { Input } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Room, Run } from "@/src/sim/state"
import type { Forecast } from "./forecast"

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
    foes: foes.map((foe) => structuredClone(foe)),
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
    shots: structuredClone([...friendly, ...shots]),
  }
}

const copyOf = (run: Run): Run => {
  const room = run.rooms[run.at]
  // Whoever beats the boss brings the color back everywhere.
  const rooms = run.rooms.map((one) => ({ ...one }))
  const { leaves, grid, traps } = room
  rooms[run.at] = {
    ...room,
    // Only leaves and traps change it.
    grid: leaves.length + traps.length > 0 ? grid.map((row) => [...row]) : grid,
    traps: structuredClone(traps),
    leaves: structuredClone(leaves),
    stands: structuredClone(room.stands),
    lecterns: structuredClone(room.lecterns),
    foes: room.foes.map((foe) => structuredClone(foe)),
    props: room.props.map((prop) => ({ ...prop })),
    pieces: room.pieces.map((piece) => structuredClone(piece)),
    fallen: [...room.fallen],
    loot: [],
    // Nothing arrives, and no gate opens, in a thought.
    siege: null,
  }
  const { stats, finds, gear, folk, hero, spell, shots, conjured, odd } = run
  return {
    ...run,
    rooms,
    // Several remember which stats they have changed. Copied at once, those are still
    // the same ones.
    ...structuredClone({
      stats,
      finds,
      gear,
      folk,
      hero,
      spell,
      shots,
      conjured,
      odd,
    }),
    events: [],
  }
}

/** What it is worth in health to have got a knack so far, besides what it has done. */
const promiseOf = (knack: KnackState | null, { foes }: Room): number => {
  const isNear = (x: number, y: number, within: number) =>
    foes.some((foe) => Math.hypot(foe.x - x, foe.y - 40 - y) < within)
  switch (knack?.of) {
    case "bellguard":
      return knack.tolls * 6 - (knack.bell === "over" ? 8 : 0)
    case "foxglove":
      return knack.flowers.filter(({ x, y }) => isNear(x, y, 280)).length * 3
    case "grandmother":
      return knack.knots.filter(({ foe }) => foe !== null).length * 3
    case "magpie":
      return knack.collar.length * 4
    case "miller": {
      const { clouds, handfuls } = knack
      const near = clouds.filter(({ x, y }) => isNear(x, y, 130)).length
      return near * 3 + handfuls
    }
    case undefined:
      return 0
  }
}

/** What a found spell is worth while it is kept, so that it isn't cast for nothing. */
const SPELL_WORTH = 6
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
  let worth = -promiseOf(run.hero.knack, room) - stunOf() * STUN_WORTH
  let before = healthOf()
  let { health } = run.hero
  const effort = run.spell?.effort ?? 0
  let t = 0
  for (; t < LONGEST; t += 1) {
    stepRun(run, inputAt(t, run.hero))
    run.freeze = 0
    if (run.at !== at) return worth + LEFT_WORTH
    const lost = health - run.hero.health
    if (lost > 0) worth -= lost * care * (run.ending === "fallen" ? 3 : 1)
    health = run.hero.health
    const soon = 1 - t / 130
    const after = healthOf()
    for (const [id, was] of before) {
      const is = after.get(id)
      if (is === undefined) worth += (Math.max(0, was) + FELL_WORTH) * soon
      else worth += (was - is) * soon
    }
    before = after
    if (run.ending) break
    if (t >= lookahead && run.hero.isGrounded) break
  }
  if ((run.spell?.effort ?? 0) < effort) worth -= SPELL_WORTH
  worth += promiseOf(run.hero.knack, room) + stunOf() * STUN_WORTH
  return worth + placeWorth(run.hero, t)
}
