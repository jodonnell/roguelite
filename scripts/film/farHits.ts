import { parentPort, workerData } from "node:worker_threads"
import { createCamera } from "@/src/draw/camera"
import {
  comingFrom,
  fallingIn,
  flyingIn,
  throwerAt,
} from "@/src/draw/danger/edges"
import { type Box, middleOf } from "@/src/sim/body"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { Foe } from "@/src/sim/foes/foe"
import { stepRun } from "@/src/sim/run"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { enterRoom } from "@/src/sim/doors"
import { rooms } from "@/src/sim/rooms"
import { FIGHTERS, PARTS, runIn } from "./fights"
import {
  countShots,
  FIRST_STEP,
  fights,
  harmsIn,
  type Hit,
  playFight,
  playThrough,
} from "./hits"

/*
 * Plays fights for `scripts/far.mjs`, and finds out for how long all that hit was in the
 * picture before it did. Nothing is drawn: the camera is the one of the game.
 */

/** Runs to and fro through a room, jumps and swings by chance, and looks at nothing. */
const inHaste = (seed: number) => () => {
  let random = seed * 7919 + 1
  const chance = () => {
    random = (random * 16807) % 2147483647
    return random / 2147483647
  }
  let way = chance() < 0.5 ? 1 : -1
  let left = 0
  let jumps = 0
  return {
    input: () => {
      left -= 1
      jumps -= 1
      if (left < 0) {
        way = chance() < 0.75 ? -way : 0
        left = way ? 50 + chance() * 200 : 20
      }
      if (jumps < -10 && chance() < 0.03) jumps = 24
      return {
        right: way > 0,
        left: way < 0,
        jump: jumps > 0,
        attack: chance() < 0.02,
      }
    },
  }
}

type Haste = Readonly<{ begin: () => Run; most: number; seed: number }>
/** So often each room is run through. */
const TIMES = 6

/** All rooms with foes, but for the halls of lords. */
const inAllRooms = Array.from({ length: PARTS * FIGHTERS.length }, (_, i) => {
  const [part, turn] = [Math.floor(i / FIGHTERS.length), i % FIGHTERS.length]
  const { castle, rooms: inside } = runIn(part, turn)
  return inside.flatMap(({ foes }, room) => {
    const { template, exits } = castle.rooms[room]
    const isHall = [castle.boss, castle.lodger].includes(room)
    if (!foes.length || isHall || rooms[template].kind === "boss") return []
    return Array.from({ length: TIMES }, (_, time) => {
      const begin = () => {
        const run = runIn(part, turn)
        enterRoom(run, room, exits[time % exits.length].door)
        return run
      }
      const name = `${part + 1}-haste-${template}-${turn}-${room}-${time}`
      return [name, { begin, most: 1500, seed: i * 1000 + room * 10 + time }]
    }) as [string, Haste][]
  })
}).flat()
const hasty = new Map(inAllRooms)

/** Longer than this nobody asks. */
const LONG = 60

type Place = Readonly<{ x: number; y: number }>
const middleOfBox = ({ left, right, top, bottom }: Box): Place => ({
  x: (left + right) / 2,
  y: (top + bottom) / 2,
})

/** The foe that has thrown this, as it does. */
const throwerOf = (run: Run, { thrower, x, y }: Shot): Foe | undefined => {
  if (thrower?.type !== "foe") return undefined
  const away = (foe: Foe) => Math.hypot(foe.x - x, foe.y - y)
  return run.rooms[run.at].foes
    .filter(({ kind }) => kind === thrower.kind)
    .toSorted((a, b) => away(a) - away(b))[0]
}

const watch = (name: string) => {
  const room = hasty.get(name)
  const { keys, hits } = room
    ? playThrough(room, inHaste(room.seed))
    : playFight(name)
  const run = (room ?? fights[name]).begin()
  run.step = FIRST_STEP
  const camera = createCamera()
  const shots = countShots()
  const isSeen = ({ x, y }: Place) => {
    const { x: atX, y: atY, scale } = camera.at(1)
    return (
      Math.abs(x - atX) < STAGE_WIDTH / 2 / scale &&
      Math.abs(y - atY) < STAGE_HEIGHT / 2 / scale
    )
  }
  /** Whether there is a mark at the edge of the picture for what will hit. */
  const isMarked = ({ culprit }: Hit): boolean => {
    const { x, y, scale } = camera.at(1)
    const corner = {
      x: x - STAGE_WIDTH / 2 / scale,
      y: y - STAGE_HEIGHT / 2 / scale,
      scale,
    }
    const { foes, pieces, grid } = run.rooms[run.at]
    const { hero } = run
    if (culprit.type === "foe") {
      const foe = foes.find(({ id }) => id === culprit.id)
      return (
        !!foe && !!(throwerAt(foe, corner, hero) ?? flyingIn(foe, corner, hero))
      )
    }
    if (culprit.type === "piece") {
      const piece = pieces.find(({ id }) => id === culprit.id)
      return !!piece && !!fallingIn(piece, corner, hero)
    }
    if (culprit.type !== "shot") return false
    const shot = [...shots.born].find(
      ([, { number }]) => number === culprit.born,
    )
    return !!shot && !!comingFrom(shot[0], corner, hero, grid)
  }
  const marked = new Set<Hit>()
  const throwers = new Map<Shot, number | undefined>()
  /** In which steps each foe was in the picture. */
  const foesSeen = new Map<number, boolean[]>()
  const moods = new Map<number, string>()
  /** Whether each foe was seen as it last wound up, and each shot as it was thrown. */
  const woundUp = new Map<number, boolean>()
  const thrown = new Map<Shot, boolean>()
  const begun: { kind: string; what: string; isSeen: boolean }[] = []
  const coming = hits.filter(({ culprit }) => culprit.type !== "spikes")
  /** In which steps what did each hit was in the picture. */
  const seen = coming.map((): (boolean | undefined)[] => [])

  const look = (hit: Hit, step: number): boolean | undefined => {
    const boxes = harmsIn(run, hit.culprit, shots.born)
    const isThere = hit.culprit.type !== "shot" || boxes.length > 0
    if (!isThere) return undefined
    const own = boxes.some((box) => isSeen(middleOfBox(box)))
    return (
      own ||
      (hit.culprit.type === "foe" && !!foesSeen.get(hit.culprit.id)?.[step])
    )
  }

  keys.forEach((input, i) => {
    const step = i + 1
    run.hero.health = run.stats.health
    stepRun(run, input)
    camera.step(run)
    shots.see(run, step)
    for (const foe of run.rooms[run.at].foes) {
      const list = foesSeen.get(foe.id) ?? []
      foesSeen.set(foe.id, list)
      list[step] = isSeen(middleOf(foe))
      const { kind, id, mood } = foe
      const isNew = moods.get(id) !== mood
      moods.set(id, mood)
      if (isNew && mood === "windup") woundUp.set(id, list[step])
      if (
        isNew &&
        (mood === "windup" || mood === "strike") &&
        !kindOf(kind).isBoss
      )
        begun.push({ kind, what: mood, isSeen: list[step] })
    }
    for (const shot of run.shots) {
      if (throwers.has(shot)) continue
      throwers.set(shot, throwerOf(run, shot)?.id)
      const thrower = throwers.get(shot)
      const sawThrower =
        thrower === undefined || !!foesSeen.get(thrower)?.[step]
      thrown.set(shot, sawThrower || isSeen(middleOf(shot)))
      if (shot.isFriendly) continue
      begun.push({
        kind: shot.look,
        what: "shot",
        isSeen: isSeen(middleOf(shot)),
      })
    }
    coming.forEach((hit, which) => {
      if (step > hit.step || step <= hit.step - LONG) return
      seen[which][hit.step - step] = look(hit, step)
      if (isMarked(hit)) marked.add(hit)
    })
  })
  return {
    steps: keys.length,
    begun,
    hits: coming.map((hit, which) => {
      const { culprit, step, kind } = hit
      const shot =
        culprit.type === "shot"
          ? [...shots.born].find(([, { number }]) => number === culprit.born)
          : undefined
      const thrower = shot && throwers.get(shot[0])
      const at = (before: number) => {
        // Before it flew, one saw who was about to throw it.
        const isIn = seen[which][before]
        if (isIn !== undefined) return isIn
        return shot && step - before >= shot[1].step
          ? true
          : thrower !== undefined && !!foesSeen.get(thrower)?.[step - before]
      }
      let known = 0
      while (known < LONG && at(known)) known += 1
      const by = shot?.[0].thrower
      const sawBegin = shot
        ? thrown.get(shot[0])
        : culprit.type !== "foe" || woundUp.get(culprit.id)
      return {
        kind,
        step,
        known,
        isMarked: marked.has(hit),
        sawBegin: sawBegin !== false,
        by: by && "kind" in by ? by.kind : "",
      }
    }),
  }
}

if (workerData === "names")
  parentPort?.postMessage([...Object.keys(fights), ...hasty.keys()])
else
  parentPort?.on("message", (name: string) => {
    parentPort?.postMessage({ name, ...watch(name) })
  })
