import { smooth } from "../../between"
import type { Change, HeroNumber } from "../moves"

const TURN = Math.PI * 2

type Trail = Readonly<{
  /** One step after it, late, and past it. */
  follow: (to: number) => number
  /** It is there at once, and keeps the swing that it had on the way. */
  snap: (to: number) => number
  set: (to: number) => void
  kick: (by: number) => void
  now: () => number
}>

/** Something heavy that a hand drags along. */
export const createTrail = (
  stiffness: number,
  damping: number,
  start = 0,
): Trail => {
  let value = start
  let speed = 0
  return {
    follow(to) {
      speed = (speed + (to - value) * stiffness) * damping
      value += speed
      return value
    },
    snap(to) {
      speed = Math.max(-0.5, Math.min(0.5, to - value)) * 0.5
      value = to
      return value
    },
    set(to) {
      value = to
    },
    kick(by) {
      speed += by
    },
    now: () => value,
  }
}

/** The same turn, as near to another one as it gets. */
export const nearTo = (turn: number, to: number) =>
  turn - Math.round((turn - to) / TURN) * TURN

/** All of it nearly at once, and then it goes away: 1 to 0 within so many steps. */
export const pulse = (since: number, steps: number) => {
  if (since < 0 || since >= steps) return 0
  return Math.min(1, 0.55 + since * 0.3) * (1 - since / steps) ** 1.4
}

/** Up and down again between two steps, as a hop. */
export const hop = (at: number, from: number, to: number) =>
  at <= from || at >= to ? 0 : Math.sin(((at - from) / (to - from)) * Math.PI)

/** It rings out: from side to side, and less each time. */
export const ringing = (since: number, steps: number, pace: number) =>
  since < 0 || since >= steps
    ? 0
    : Math.sin(since * pace) * (1 - since / steps) ** 1.6

type Key = readonly [at: number, pose: Change]

/** Acts out poses, one after the other, and rests a little in each. */
export const acting =
  (rest: Change, keys: readonly Key[]) =>
  (time: number): Change => {
    let before: Key = [0, {}]
    let after: Key | undefined
    for (const key of keys) {
      if (key[0] > time) {
        after = key
        break
      }
      before = key
    }
    if (!after) return { ...rest, ...before[1] }
    const long = after[0] - before[0]
    // It stays for the first part of the way, and then it goes.
    const going = Math.min(long, 14)
    const part = smooth((time - after[0] + going) / going)
    const from: Change = { ...rest, ...before[1] }
    const to: Change = { ...rest, ...after[1] }
    const names = Object.keys({ ...from, ...to }) as HeroNumber[]
    const mixed: Partial<Record<HeroNumber, number>> = {}
    for (const name of names) {
      const [a, b] = [from[name] ?? to[name] ?? 0, to[name] ?? from[name] ?? 0]
      mixed[name] = a + (b - a) * part
    }
    return mixed
  }
