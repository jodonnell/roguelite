import { clamp } from "@/src/sim/between"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { createSpring } from "../spring"
import type { Aim } from "../pose"
import { type Change, type HeroNumber, type HeroPose, once } from "./moves"

/*
 * What makes a pose alive: what comes late, what goes too far, and the small things that
 * only this hero does. It is laid over the poses of `moves.ts` and changes none of them,
 * and while a blow cuts, neither body nor weapon is touched, as they are where it hits.
 */

/** What a hero is in the middle of. All is counted in steps. */
export type Moment = Readonly<{
  run: Run
  /** What `aimOf` calls it, and for how long that has gone on. */
  key: string
  at: number
  time: number
  stride: number
  still: number
  /** How fast it goes ahead, and down. */
  ahead: number
  down: number
  /** From 0 to 1: on its way up, at the top of a jump, and on its way down. */
  rise: number
  top: number
  fall: number
  /** For how long it has been in the air. */
  aired: number
  /** How far it came down the last time, from 0 to 1. */
  hard: number
  sinceLand: number
  sinceHurt: number
  sinceTurn: number
  sinceStop: number
  sinceWon: number
}>

/** What is on the head by itself, and how broad a blow smears the weapon. */
export type Extra = Readonly<{ hatY: number; hatTurn: number; smear: number }>
export const NO_EXTRA: Extra = { hatY: 0, hatTurn: 0, smear: 0 }
type More = Change & Partial<Extra>

export type Life = Readonly<{
  /** All that is added to its pose just now. */
  acts: (moment: Moment) => readonly More[]
  /** Which of its `faces` it makes, if not the one of its mood. */
  face: (moment: Moment) => string | null
}>

/** Whole at first, and then it fades. */
export const fade = (at: number, over: number) =>
  Math.max(0, 1 - Math.max(0, at) / over) ** 2
/** The same, but it swings past its place and back. */
export const ring = (at: number, over: number, pace = 0.5) =>
  fade(at, over) * Math.cos(at * pace)
/** There and back again, between two steps. */
export const hump = (at: number, from: number, to: number) =>
  once((at - from) / (to - from))
/** All numbers of a change, so many times as large. */
export const times = (much: number, change: More): More =>
  Object.fromEntries(
    Object.entries(change).map(([name, by]) => [name, by * much]),
  )
/** Moves the hand and what it holds. */
export const arm = (x: number, y: number, turn = 0): Change => ({
  weaponX: x,
  weaponY: y,
  weaponTurn: turn,
  nearHandX: x,
  nearHandY: y,
})

const LANDED_STEPS = 24
/** The knees take it, then the head comes down, and the free hand is still up. */
export const landing = (
  { sinceLand, hard, key }: Moment,
  size: number,
): More => {
  if (sinceLand >= LANDED_STEPS || !ON_GROUND.has(key)) return {}
  const much = size * (0.3 + 0.7 * hard) * (key === "run" ? 0.5 : 1)
  const stays = 2 + hard * 4
  const knees = ring(sinceLand - stays, 16, 0.32)
  const head = sinceLand < 2 ? 0 : ring(sinceLand - stays - 2, 16, 0.34)
  return times(much, {
    bodyY: 16 * knees,
    lean: 0.05 * knees,
    helmY: 9 * head,
    helmTurn: 0.2 * head,
    farHandY: -30 * head,
    farHandX: -10 * head,
    nearLegX: 12 * knees,
    nearLegTurn: -0.22 * knees,
    farLegX: -12 * knees,
    farLegTurn: 0.22 * knees,
  })
}
const ON_GROUND = new Set(["idle", "land", "run", "trot", "tired", "load"])

/** It stands already, and its head and its hands don't know that yet. */
export const stopping = ({ sinceStop, key }: Moment, size: number): More =>
  key === "idle" || key === "tired"
    ? times(size, {
        bodyTurn: 0.1 * ring(sinceStop, 18, 0.36),
        helmTurn: 0.18 * ring(sinceStop - 2, 18, 0.36),
        helmX: 7 * ring(sinceStop - 2, 18, 0.36),
        farHandX: 24 * ring(sinceStop - 3, 20, 0.33),
        nearLegX: 9 * fade(sinceStop, 10),
        nearLegTurn: -0.28 * fade(sinceStop, 10),
      })
    : {}

/** It digs in its heels, and its head is first to look the other way. */
export const turning = ({ sinceTurn, key }: Moment, size: number): More =>
  key === "run" || key === "idle" || key === "trot"
    ? times(size * fade(sinceTurn, 11), {
        lean: -0.2,
        bodyY: 5,
        helmX: 8,
        helmTurn: 0.1,
        farHandX: -20,
        farHandY: -16,
        nearLegX: 12,
        nearLegTurn: -0.35,
      })
    : {}

/** It is thrown in an arc, hits the floor, and its head and its legs hit it later. */
export const tumbling = ({ run }: Moment): More => {
  if (run.ending !== "fallen") return {}
  const at = run.endingSteps
  const flies = hump(at, 2, 27)
  return {
    y: -40 * flies - 11 * hump(at, 27, 39) - 3 * hump(at, 39, 46),
    lean: -0.16 * hump(at, 4, 24),
    helmTurn: -0.3 * hump(at, 4, 27) + 0.26 * hump(at, 28, 42),
    nearLegTurn: -0.9 * flies - 0.5 * hump(at, 28, 44),
    farLegTurn: -0.5 * flies - 0.7 * hump(at, 31, 49),
    farHandY: -18 * hump(at, 27, 44),
  }
}

/** What comes late, and how it swings. Nothing else of a pose does. */
const LATE: readonly (readonly [HeroNumber, number, number])[] = [
  ["helmX", 0.34, 0.7],
  ["helmY", 0.36, 0.68],
  ["helmTurn", 0.32, 0.71],
  ["farHandX", 0.3, 0.7],
  ["farHandY", 0.27, 0.72],
  ["weaponTurn", 0.34, 0.68],
]
/** What of a pose is free while a blow cuts. */
const FREE = new Set<string>(
  ["helmX", "helmY", "helmTurn", "nearLegX", "nearLegY", "nearLegTurn"].concat([
    "farLegX",
    "farLegY",
    "farLegTurn",
    "hatY",
    "hatTurn",
    "smear",
  ]),
)
/** Here the weapon comes after the hand. Elsewhere it is led. */
const DRAGS =
  /^(idle|bored|run|trot|air|land|proud|tired|hurt|shy|skid|recovery)/
/** Here the far hand is a foreleg, which the horse stands on. */
const ON_ALL_FOUR = /^(gallop|leap|drop|wheel|rear|digIn|stamp)/
const FULL_TURN = Math.PI * 2
/** The far hand also holds the weapon if it is as near to it as this. */
const BOTH_WITHIN = 22

export const isCutting = (key: string) => key.startsWith("cut")

export const createLife = ({ acts, face }: Life) => {
  const springs = LATE.map(
    ([name, stiffness, damping]) =>
      [name, createSpring(0, { stiffness, damping })] as const,
  )
  let isNew = true
  let key = ""
  let at = 0
  let aired = 0
  let highest = 0
  let hard = 0
  let sinceLand = 1000
  let sinceHurt = 1000
  let sinceTurn = 1000
  let sinceStop = 1000
  let sinceWon = 1000
  let wasRunning = false
  let facing = 0
  return {
    feel(run: Run, { type }: GameEvent) {
      if (type === "land") sinceLand = 0
      if (type === "heroHurt") sinceHurt = 0
      if (type === "foeFell" && run.rooms[run.at].foes.length === 0) {
        sinceWon = 0
      }
    },
    step(
      run: Run,
      aim: Aim<HeroNumber>,
      pose: HeroPose,
      clock: Readonly<{ time: number; stride: number; still: number }>,
    ) {
      const { hero } = run
      at = key === aim.key ? at + 1 : 0
      ;({ key } = aim)
      if (sinceLand === 0) hard = clamp((hero.y - highest - 150) / 420, 0, 1)
      aired = hero.isGrounded ? 0 : aired + 1
      highest = hero.isGrounded ? hero.y : Math.min(highest, hero.y)
      if (isNew || facing !== hero.facing) sinceTurn = isNew ? 1000 : 0
      ;({ facing } = hero)
      const isRunning = hero.isGrounded && Math.abs(hero.vx) > 3
      if (wasRunning && hero.isGrounded && !isRunning) sinceStop = 0
      wasRunning = isRunning
      const inAir = hero.isGrounded ? 0 : 1
      const moment: Moment = {
        run,
        key,
        at,
        ...clock,
        ahead: hero.vx * hero.facing,
        down: inAir * hero.vy,
        rise: inAir * clamp(-hero.vy / 14, 0, 1),
        top: inAir * Math.max(0, 1 - Math.abs(hero.vy) / 7),
        fall: inAir * clamp(hero.vy / 14, 0, 1),
        aired,
        hard,
        sinceLand,
        sinceHurt,
        sinceTurn,
        sinceStop,
        sinceWon,
      }
      sinceLand += 1
      sinceHurt += 1
      sinceTurn += 1
      sinceStop += 1
      sinceWon += 1

      const isCut = isCutting(key)
      const out: Record<string, number> = { ...pose, ...NO_EXTRA }
      const { farHandX, farHandY, weaponX, weaponY } = pose
      const apart = Math.hypot(farHandX - weaponX, farHandY - weaponY)
      const isFree = !isCut && !ON_ALL_FOUR.test(key)
      const handFree = isFree ? clamp((apart - BOTH_WITHIN) / 20, 0, 1) : 0
      for (const [name, spring] of springs) {
        const to = pose[name]
        const isWeapon = name === "weaponTurn"
        if (isNew || (isWeapon && !DRAGS.test(key))) spring.set(to)
        if (isWeapon) {
          const rounds = Math.round((spring.now() - to) / FULL_TURN)
          if (rounds !== 0) spring.set(spring.now() - rounds * FULL_TURN)
        }
        const late = spring.step(to) - to
        const much = isWeapon
          ? Number(DRAGS.test(key))
          : name.startsWith("far")
            ? handFree
            : 1
        out[name] += much * clamp(late, ...(MOST_LATE[name] ?? [-0.5, 0.5]))
      }
      isNew = false
      for (const change of acts(moment)) {
        for (const [name, by] of Object.entries(change)) {
          if (!isCut || FREE.has(name)) out[name] += by
        }
      }
      return {
        pose: out as unknown as HeroPose & Extra,
        face: face(moment),
        moment,
      }
    },
  }
}
/** So late it may be: turns in radians, and all else in units of the glass. */
const MOST_LATE: Partial<Record<HeroNumber, readonly [number, number]>> = {
  helmX: [-16, 16],
  helmY: [-14, 14],
  farHandX: [-40, 40],
  farHandY: [-40, 40],
}

/** How far its upper body, or its head too, is turned: what hangs there stays upright. */
export const tiltOf = (
  { run }: Moment,
  { lean, bodyTurn, helmTurn }: HeroPose,
  withHead = true,
) =>
  // Whoever lies there lies on it.
  run.ending === "fallen"
    ? 0
    : clamp(lean + bodyTurn + (withHead ? helmTurn : 0), -0.7, 0.7)

/** After a while on the floor one hand goes up once more, and drops. */
export const lastWord = ({ run }: Moment) =>
  run.ending === "fallen" ? hump(run.endingSteps, 44, 72) : 0
