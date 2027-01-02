import { overshoot } from "../../pose"
import { blend, type Change, type HeroNumber, once } from "../moves"

/* How things go by: what fades, what swings, and poses that are acted out one by one. */

/** A pose that is still being worked on. */
export type Body = Record<HeroNumber, number>

/** Lays a change over a pose, or only so much of it. */
export const add = (pose: Body, change: Change, much = 1) => {
  for (const name in change) {
    pose[name as HeroNumber] += (change[name as HeroNumber] ?? 0) * much
  }
}

/** Moves the near hand and what it holds. */
export const arm = (x: number, y: number, turn = 0): Change => ({
  weaponX: x,
  weaponY: y,
  weaponTurn: turn,
  nearHandX: x,
  nearHandY: y,
})

/** Whole at first, and then it fades. */
export const fade = (at: number, over: number) =>
  Math.max(0, 1 - Math.max(0, at) / over) ** 2
/** It was pulled aside, and is let go: past its place and back, and less each time. */
export const ring = (at: number, over: number, pace = 0.5) =>
  fade(at, over) * Math.cos(at * pace)
/** It was struck where it hung, and rings out. */
export const ringing = (since: number, steps: number, pace: number) =>
  since < 0 ? 0 : Math.sin(since * pace) * fade(since, steps)
/** There and back again, between two steps. */
export const hop = (at: number, from: number, to: number) =>
  once((at - from) / (to - from))

/** The same turn, as near to another one as it gets. */
export const nearTo = (turn: number, to: number) =>
  turn - Math.round((turn - to) / (Math.PI * 2)) * Math.PI * 2

/** In which step it is there, how it stands then, and how long it is on the way. */
type Key = readonly [at: number, pose: Change, steps?: number]

/** Acts out poses, one after the other: each a little too far, and then it rests in it. */
export const acting =
  (rest: Change, keys: readonly Key[], usually = 14) =>
  (time: number): Change => {
    let pose: Change = { ...rest, ...keys[0][1] }
    let last = 0
    for (const [at, next, steps = Math.min(usually, at - last)] of keys) {
      last = at
      const part = Math.min(1, (time - at + steps) / steps)
      if (at === 0) continue
      if (part <= 0) break
      pose = blend(pose, { ...rest, ...next }, overshoot(part))
    }
    return pose
  }

/** Body and weapon are where they hit, and nothing else may move them. */
export const isCutting = (key: string) =>
  key.startsWith("cut") || key === "plunge"
