import { parentPort, workerData } from "node:worker_threads"
import { createCamera } from "@/src/draw/camera"
import { comingFrom } from "@/src/draw/danger/edges"
import { type Box, middleOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { Foe } from "@/src/sim/foes/foe"
import { stepRun } from "@/src/sim/run"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { hasty, inHaste } from "./haste"
import {
  countShots,
  FIRST_STEP,
  fights,
  harmsIn,
  type Hit,
  NEAR,
  playFight,
  playThrough,
} from "./hits"

/*
 * Plays fights for `scripts/far.mjs`, and finds out for how long all that hit was in the
 * picture before it did. Nothing is drawn: the camera is the one of the game.
 */

/** A fall of less than this is a jump. */
const FALL = 200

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
  run.near = NEAR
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
    const { grid } = run.rooms[run.at]
    const { hero } = run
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
  /** How near the picture was in each step, and how high the foes were in it. */
  const scales: number[] = []
  const heights: number[] = []
  /** For how many steps before the hero landed there was ground in the picture. */
  const landed: number[] = []
  /** For each step in which a lord attacks, whether all of it was in the picture. */
  const lords: boolean[] = []
  let knowsGround = 0
  let fell = 0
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
    const { scale } = camera.at(1)
    scales.push(scale)
    const { hero } = run
    const row = Math.ceil(hero.y / CELL)
    const column = Math.floor(hero.x / CELL)
    const { grid } = run.rooms[run.at]
    const down = grid.slice(row).findIndex((cells) => cells[column] !== "empty")
    if (hero.isGrounded) {
      if (knowsGround >= 0 && fell > FALL) landed.push(knowsGround)
      knowsGround = 0
      fell = 0
    } else if (hero.vy > 0) {
      fell += hero.vy
      const isIn = isSeen({ x: hero.x, y: (row + Math.max(0, down)) * CELL })
      knowsGround = isIn ? knowsGround + 1 : 0
    }
    shots.see(run, step)
    for (const foe of run.rooms[run.at].foes) {
      const list = foesSeen.get(foe.id) ?? []
      foesSeen.set(foe.id, list)
      list[step] = isSeen(middleOf(foe))
      const { x, y, width } = foe
      if (kindOf(foe.kind).isBoss && ["windup", "strike"].includes(foe.mood))
        lords.push(
          isSeen({ x: x - width / 2, y: y - foe.height }) &&
            isSeen({ x: x + width / 2, y }),
        )
      if (list[step]) heights.push(foe.height * scale)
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
    scales,
    heights,
    landed,
    lords,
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
