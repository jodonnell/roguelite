import { mix } from "./between"

/** A pose is nothing but numbers, so that any two can be mixed. */
export type Numbers<Name extends string> = Readonly<Record<Name, number>>

export const mixPose = <Name extends string>(
  from: Numbers<Name>,
  to: Numbers<Name>,
  part: number,
): Record<Name, number> => {
  const mixed = { ...from } as Record<Name, number>
  for (const name in mixed) mixed[name] = mix(from[name], to[name], part)
  return mixed
}

/** How a change goes by: from 0 at the start to 1 at the end. */
export type Ease = (part: number) => number

/** Slow at first: it lingers, and then it goes. */
export const easeIn: Ease = (part) => part ** 2.4
/** Fast at first. */
export const easeOut: Ease = (part) => 1 - (1 - part) ** 3
/** Fast at first, and then it goes on slowly, so that it never freezes. */
export const creep: Ease = (part) => 0.86 * easeOut(part) + 0.14 * part
/** A little further on the way it was going, and only then where it should. */
export const followThrough: Ease = (part) => part * part * (2.1 * part - 1.1)
/** Down, up again a little, and then it lies. It never goes too far. */
export const thump: Ease = (part) =>
  part < 0.5 ? (part / 0.5) ** 2 : 1 - 0.09 * (1 - ((part - 0.75) / 0.25) ** 2)
/** Fast, a little too far, and back again. */
export const overshoot: Ease = (part) =>
  1 + 2.9 * (part - 1) ** 3 + 1.9 * (part - 1) ** 2

/** The same, but it has to get going first, so that the way there is seen. */
export const swingOver: Ease = (part) => overshoot(part) * Math.min(1, part * 3)

/** What a body is up to now. A new `key` begins a new change. */
export type Aim<Name extends string> = Readonly<{
  key: string
  /** Where it goes. It may move while it is on its way there. */
  pose: Numbers<Name>
  /** How many steps it takes to get there. */
  steps: number
  ease: Ease
  /** For how many steps it has gone on. Otherwise it is counted from the key. */
  at?: number
  /** It may take the long way round. Otherwise a turn goes the short way. */
  isLong?: boolean
}>

const TURN = Math.PI * 2

/** The same turn, but at most half a turn away from another one. */
const unwind = (turn: number, to: number): number =>
  turn - Math.round((turn - to) / TURN) * TURN

/** The same pose, from where each of these turns the short way to another. */
export const unwindPose = <Name extends string, Pose extends Numbers<Name>>(
  pose: Pose,
  to: Numbers<Name>,
  turning: readonly Name[],
): Pose => ({
  ...pose,
  ...Object.fromEntries(
    turning.map((name) => [name, unwind(pose[name], to[name])]),
  ),
})

/**
 * Leads from any pose into the next one, wherever it is just then. `turning` is
 * all that can go the whole way round.
 */
export const createPoser = <Name extends string>(
  start: Numbers<Name>,
  turning: readonly Name[] = [],
) => {
  let key = ""
  let from = start
  let now = start
  let passed = 0
  return (aim: Aim<Name>): Numbers<Name> => {
    if (aim.key !== key) {
      key = aim.key
      from = now
      if (!aim.isLong) from = unwindPose(now, aim.pose, turning)
      passed = 0
    }
    passed += 1
    const part = Math.min(1, (aim.at ?? passed) / Math.max(1, aim.steps))
    now = mixPose(from, aim.pose, aim.ease(part))
    return now
  }
}
