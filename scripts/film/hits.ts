import { type Box, boxOf } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import type { GameEvent } from "@/src/sim/events"
import { nearIn } from "@/src/session/near"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { lordsOf, parts } from "@/src/sim/parts"
import { isWon } from "@/src/sim/room"
import { stepRun } from "@/src/sim/run"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { harmsOf } from "@/src/sim/stepFoes"
import { trapKind } from "@/src/sim/stepTraps"
import { createBot, type Level, LEVELS } from "../../test/bot/bot"
import { enterBoss } from "../../test/sim/play"
import { FIGHTERS, fullest, PARTS, runIn } from "./fights"

/*
 * Real fights of a middling player, and all that hits it in them. A fight is played once
 * by the rules alone, which finds the hits, and then again with the same keys to look at it.
 */

const ROOM_STEPS = 1500
const LORD_STEPS = 2400
/**
 * Somebody on a sofa. The bots of the other measures are hit once in half a minute, and
 * this one about as often as a person who is new to a part.
 */
const ON_SOFA: Level = {
  ...LEVELS.beginner,
  reaction: 26,
  slips: 0.25,
  overlooks: 0.75,
  misjudges: 60,
}
/** So many steps of a fight are played before anything counts. */
export const FIRST_STEP = 60

type Hurt = Extract<GameEvent, { type: "heroHurt" }>

/** How near the picture is: as the game has it, or as `npm run far -- --near=2` asks. */
export const NEAR = nearIn(
  new URLSearchParams(`debug&near=${process.env.NEAR ?? ""}`),
)

/** What hit, by what one can find it by when the fight is played again. */
export type Culprit =
  | Readonly<{ type: "shot"; born: number }>
  | Readonly<{ type: "foe" | "trap" | "piece"; id: number }>
  | Readonly<{ type: "spikes" }>

export type Hit = Readonly<{
  /** After so many steps of the fight. */
  step: number
  culprit: Culprit
  /** What it is called in the list: "foe biter" or "shot blot". */
  kind: string
  /** For how many steps it was there, or had wound up, when it hit. */
  known: number
  /** How fast what flew was, in pixels for each step. */
  speed: number
}>

export type Played = Readonly<{ keys: readonly Input[]; hits: readonly Hit[] }>

/** A piece has no size that holds for all of them. */
const boxOfPiece = ({ x, y }: Piece): Box => ({
  left: x - 40,
  right: x + 40,
  top: y - 80,
  bottom: y,
})

/** Numbers all that flies, in the order in which it comes. */
export const countShots = () => {
  const born = new Map<Shot, { number: number; step: number }>()
  return {
    born,
    see: (run: Run, step: number) => {
      for (const shot of run.shots)
        if (!born.has(shot)) born.set(shot, { number: born.size, step })
    },
  }
}

const farFrom = (run: Run, { left, right, top, bottom }: Box) => {
  const me = boxOf(run.hero)
  return Math.hypot(
    Math.max(0, left - me.right, me.left - right),
    Math.max(0, top - me.bottom, me.top - bottom),
  )
}

const nearest = <One>(
  run: Run,
  all: readonly One[],
  boxes: (one: One) => readonly Box[],
) => {
  const far = (one: One) =>
    Math.min(Infinity, ...boxes(one).map((box) => farFrom(run, box)))
  return all.toSorted((a, b) => far(a) - far(b))[0]
}

/** Where a culprit hurts, now. */
export const harmsIn = (
  run: Run,
  culprit: Culprit,
  shots: ReturnType<typeof countShots>["born"],
): readonly Box[] => {
  const room = run.rooms[run.at]
  const isThere = ({ left, right }: Box) => right > left && left > -1e5
  if (culprit.type === "spikes") {
    const { left, right, bottom } = boxOf(run.hero)
    return [{ left, right, top: bottom - 30, bottom: bottom + 10 }]
  }
  if (culprit.type === "shot") {
    const shot = [...shots].find(([, { number }]) => number === culprit.born)
    return shot ? [boxOf(shot[0])] : []
  }
  if (culprit.type === "foe") {
    const foe = room.foes.find(({ id }) => id === culprit.id)
    if (!foe) return []
    const harms = harmsOf(foe).filter(isThere)
    return harms.length > 0 ? harms : [boxOf(foe)]
  }
  if (culprit.type === "trap") {
    const trap = room.traps.find(({ id }) => id === culprit.id)
    const harms = trap ? trapKind(trap.kind).harms(trap).filter(isThere) : []
    return harms.length > 0 ? harms : trap ? [trap.box] : []
  }
  const piece = room.pieces.find(({ id }) => id === culprit.id)
  return piece ? [boxOfPiece(piece)] : []
}

const blame = (
  run: Run,
  { shot: look, foe: id, by }: Hurt,
  flying: readonly Shot[],
  shots: ReturnType<typeof countShots>,
  since: ReadonlyMap<number, number>,
  step: number,
): Omit<Hit, "step"> | null => {
  const room = run.rooms[run.at]
  if (look) {
    const shot = nearest(
      run,
      [...new Set([...flying, ...run.shots])].filter(
        (one) => one.look === look && !one.isFriendly,
      ),
      (one) => [boxOf(one)],
    )
    const born = shots.born.get(shot)
    if (!born) return null
    return {
      culprit: { type: "shot", born: born.number },
      kind: `shot ${look}`,
      known: step - born.step,
      speed: Math.hypot(shot.vx, shot.vy),
    }
  }
  if (by?.type === "foe" && id !== undefined)
    return {
      culprit: { type: "foe", id },
      kind: `foe ${by.kind}`,
      known: step - (since.get(id) ?? step),
      speed: 0,
    }
  if (by?.type === "trap") {
    const trap = nearest(
      run,
      room.traps.filter(({ kind }) => kind === by.kind),
      (one) => trapKind(one.kind).harms(one),
    )
    if (!trap) return null
    return {
      culprit: { type: "trap", id: trap.id },
      kind: `trap ${by.kind}`,
      known: 60,
      speed: 0,
    }
  }
  if (by?.type === "piece") {
    const piece = nearest(
      run,
      room.pieces.filter(({ kind }) => kind === by.kind),
      (one) => [boxOfPiece(one)],
    )
    if (!piece) return null
    return {
      culprit: { type: "piece", id: piece.id },
      kind: `piece ${by.kind}`,
      known: 60,
      speed: 0,
    }
  }
  if (by?.type === "spikes")
    return {
      culprit: { type: "spikes" },
      kind: "spikes",
      known: 999,
      speed: 0,
    }
  return null
}

type Begins = Readonly<{ begin: () => Run; most: number }>
type Player = Readonly<{ input: () => Partial<Input> }>

const onSofa = (run: Run): Player => createBot(run, ON_SOFA, { random: 5 })

/** How a fight goes, by the rules alone. */
export const playThrough = (
  { begin, most }: Begins,
  playerIn: (run: Run) => Player,
): Played => {
  const run = begin()
  run.near = NEAR
  const { at } = run
  run.step = FIRST_STEP
  const bot = playerIn(run)
  const shots = countShots()
  const keys: Input[] = []
  const hits: Hit[] = []
  /** Since which step each foe has been winding up, or striking after that. */
  const since = new Map<number, number>()
  const isOver = () => run.at !== at || isWon(run.rooms[at]) || !!run.ending
  while (keys.length < most && !isOver()) {
    run.hero.health = run.stats.health
    const input = { ...NO_INPUT, ...bot.input() }
    keys.push(input)
    const flying = [...run.shots]
    stepRun(run, input)
    const step = keys.length
    shots.see(run, step)
    for (const event of run.events) {
      if (event.type !== "heroHurt") continue
      const found = blame(run, event, flying, shots, since, step)
      if (found) hits.push({ step, ...found })
    }
    for (const { id, mood } of run.rooms[run.at].foes) {
      const isAtIt = mood === "windup" || mood === "strike"
      if (!isAtIt) since.delete(id)
      else if (!since.has(id)) since.set(id, step)
    }
  }
  return { keys, hits }
}

/** It takes a while, as bots think long. */
export const playFight = (name: string): Played =>
  playThrough(fights[name], onSofa)

const inRooms = Array.from({ length: PARTS * FIGHTERS.length }, (_, i) => {
  const [part, turn] = [Math.floor(i / FIGHTERS.length), i % FIGHTERS.length]
  const first = runIn(part, turn)
  return fullest(first).map(({ room }): [string, Begins] => {
    const { template } = first.castle.rooms[room]
    const begin = () => {
      const run = runIn(part, turn)
      enterRoom(run, room, run.castle.rooms[room].exits[0].door)
      return run
    }
    const name = `${part + 1}-${template}-${first.heir.hero}`
    return [name, { begin, most: ROOM_STEPS }]
  })
}).flat()

const inHalls = parts.flatMap((_, part) =>
  lordsOf(part).map((hall, i): [string, Begins] => {
    const begin = () => {
      const run = runIn(part, i + part)
      enterBoss(run, hall)
      return run
    }
    return [`lord-${part + 1}-${hall}`, { begin, most: LORD_STEPS }]
  }),
)

export const fights: Readonly<Record<string, Begins>> = Object.fromEntries([
  ...inRooms,
  ...inHalls,
])
