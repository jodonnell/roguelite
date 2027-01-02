import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { mix } from "../between"
import { createPoser, type Ease, easeOut, type Numbers } from "../pose"
import type { FoeGlass } from "./figure"

/*
 * The Butlerfly as a puppet: what he does is told by where his hands, his feet and his
 * hips are, and this finds out how his limbs lie then. So his feet stay where they stand.
 */

type Pose = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** Each part of him follows at its own time: his eyes lead, and his wings are last. */
const GROUPS = {
  eyes: { lookX: 0, lookY: 0, brow: 0, frown: 0, mouth: 0 },
  head: { head: 0, headX: 0, headY: 0, whisker: 0, feeler: 0, lamp: 0 },
  body: {
    /** His hips, off where they are as he stands. Down is more. */
    hipX: 0,
    hipY: 0,
    lean: 0,
    wide: 0,
    tall: 0,
    chest: 0,
    /** Where his feet are, and how they are turned. */
    nearX: -9,
    nearY: 0,
    nearToe: 0,
    farX: 13,
    farY: 0,
    farToe: 0,
  },
  arms: {
    /** Which way a hand is from its shoulder: 0 is down, a quarter turn ahead, half up. */
    near: 0.95,
    nearFar: 0.62,
    far: 3.02,
    farFar: 0.97,
    /** On which side its elbow is. */
    nearBend: -1,
    farBend: 1,
    /** How firmly his near hand holds the dome. */
    holds: 0,
    hold: 0,
    domeX: 60,
    domeY: 0,
    domeTurn: 0,
    domeSize: 0,
    domeTall: 0,
    /** How much there is of what he has in his near hand, and how it is turned. */
    prop: 0,
    propTurn: 0,
    fans: 0,
    lash: 0,
    lashTurn: 0,
  },
  wings: {
    /** From folded to wide open. */
    open: 0.06,
    lift: 0,
    /** Both are swept back by so much. */
    swept: 0,
    cloak: 0,
  },
} as const
type Group = keyof typeof GROUPS
type Names = { [One in Group]: keyof (typeof GROUPS)[One] }[Group]
export type Stance = Record<Names, number>
const STANDS = Object.assign({}, ...Object.values(GROUPS)) as Stance

/** So many steps each of them comes after his eyes, while he isn't in a hurry. */
const LATE: Readonly<Record<Group, number>> = {
  eyes: 0,
  head: 1,
  body: 2,
  arms: 4,
  wings: 6,
}
const ARMS = ["near", "far", "lashTurn"] as const

/** One thing after the other. What a key doesn't name stays as it was in the last one. */
export type Key = Readonly<{
  /** From this step of the mood on, or so many before its end if it is less than 0. */
  at: number
  to: Partial<Stance>
  steps: number
  ease?: Ease
  /** All of him goes at once, as he lets go. */
  isAtOnce?: boolean
}>
export type Act = readonly Key[]

type Poser = ReturnType<typeof createPoser<string>>

const groups = Object.entries(GROUPS) as [Group, Partial<Stance>][]
/** Puts the keys of an act together, so that each says where all of a group is. */
const known = new WeakMap<Act, readonly Record<Group, Numbers<string>>[]>()
const stancesOf = (act: Act) => {
  const found = known.get(act)
  if (found) return found
  let last = STANDS
  const all = act.map(({ to }) => {
    const now = { ...last, ...to }
    last = now
    return Object.fromEntries(
      groups.map(([group, names]) => [
        group,
        Object.fromEntries(
          Object.keys(names).map((one) => [one, now[one as Names]]),
        ),
      ]),
    ) as Record<Group, Numbers<string>>
  })
  known.set(act, all)
  return all
}
/** Which key of an act goes on now, for what comes so much later than his eyes. */
const keyAt = (act: Act, step: number, length: number, late: number) =>
  act.findLastIndex(({ at, isAtOnce }, i) => {
    const from = at < 0 ? length + at : at
    return i === 0 || step >= from + (isAtOnce ? 0 : late)
  })

export const createActor = () => {
  const posers = Object.fromEntries(
    groups.map(([group, start]) => [
      group,
      createPoser<string>(
        start as Numbers<string>,
        group === "arms" ? ARMS : [],
      ),
    ]),
  ) as Record<Group, Poser>
  /** Written anew in each step, as all of this goes on all the time. */
  const now = { ...STANDS }
  return (name: string, act: Act, step: number, length: number): Stance => {
    const stances = stancesOf(act)
    for (const [group] of groups) {
      const i = keyAt(act, step, length, LATE[group])
      const { steps, ease = easeOut, isAtOnce = false } = act[i]
      const aim = { key: `${name} ${i}`, pose: stances[i][group], steps, ease }
      Object.assign(now, posers[group]({ ...aim, isLong: isAtOnce }))
    }
    return now
  }
}

/** Where his hips are as he stands, and his shoulders and his neck on them. */
const HIPS = 104
const SHOULDER = { near: { x: -14, y: -60 }, far: { x: 13, y: -61 } }
const LEG = { thigh: 54, shin: 42, sole: 9 }
const ARM = { sleeve: 40, cuff: 44 }

/** The two angles of a limb that goes from its root so far, with its joint on one side. */
export const reach = (
  across: number,
  down: number,
  [one, two]: readonly [number, number],
  bend: number,
) => {
  const far = clamp(Math.hypot(across, down), Math.abs(one - two) + 1, one + two - 0.5) // prettier-ignore
  const way = Math.atan2(-across, down)
  const open = Math.acos(
    clamp((one ** 2 + far ** 2 - two ** 2) / (2 * one * far), -1, 1),
  )
  const first = way - open * bend
  const jointX = -Math.sin(first) * one
  const jointY = Math.cos(first) * one
  const endX = -Math.sin(way) * far
  const endY = Math.cos(way) * far
  return {
    first,
    second: Math.atan2(-(endX - jointX), endY - jointY),
  }
}
export const along = (way: number, far: number) => ({
  x: -Math.sin(way) * far,
  y: Math.cos(way) * far,
})

const GONE = { wide: -1, tall: -1 }
const sized = (size: number) =>
  size < 0.02 ? GONE : { wide: size - 1, tall: size - 1 }

/** What of each wing is the farthest from his shoulder: x and y, as it hangs down. */
const CORNERS = {
  hind: [9, 156, 38, 114, 58, 98, 67, 76],
  fore: [-42, 164, 10, 148, 56, 120, 70, 104],
} as const
/** His wings don't go through the floor: they lie on it, each on its side of him. */
const drape = (
  turn: number,
  pivot: number,
  size: number,
  corners: readonly number[],
  side: number,
) => {
  const isLow = (way: number) =>
    corners.some(
      (x, i) =>
        i % 2 === 0 &&
        pivot + size * (x * Math.sin(way) + corners[i + 1] * Math.cos(way)) >
          -5,
    )
  let way = Math.abs(turn)
  if (!isLow(way)) return turn
  while (way < 2.2 && isLow(way)) way += 0.05
  return way * side
}

/** Where all of his parts are, if he stands like that. */
export const lay = (s: Stance, foe: Foe): Pose => {
  const hipX = s.hipX
  const hipY = s.hipY - HIPS
  const cos = Math.cos(s.lean)
  const sin = Math.sin(s.lean)
  /** A place on his body, in the room. */
  const onBody = ({ x, y }: Readonly<{ x: number; y: number }>) => ({
    x: hipX + x * cos - y * sin,
    y: hipY + x * sin + y * cos,
  })
  const leg = (rootX: number, x: number, y: number, toe: number) => {
    const ankle = { x, y: -LEG.sole - y }
    const { first, second } = reach(
      ankle.x - hipX - rootX,
      ankle.y - hipY,
      [LEG.thigh, LEG.shin],
      1,
    )
    return [first, second - first, toe - second] as const
  }
  const near = leg(-6, s.nearX, s.nearY, s.nearToe)
  const far = leg(7, s.farX, s.farY, s.farToe)

  const arm = (
    side: "near" | "far",
    turn: number,
    part: number,
    bend: number,
  ) => {
    const root = onBody(SHOULDER[side])
    const way = -turn
    let to = along(way, part * (ARM.sleeve + ARM.cuff))
    if (side === "near" && s.holds > 0) {
      // His hand is under the rim of the dome, or at its back.
      const grip = { x: -70 * s.domeSize, y: -14 * s.domeSize }
      const [c, n] = [Math.cos(s.domeTurn), Math.sin(s.domeTurn)]
      const at = {
        x: s.domeX + grip.x * c - grip.y * n - root.x,
        y: s.domeY + grip.x * n + grip.y * c - root.y,
      }
      to = { x: mix(to.x, at.x, s.holds), y: mix(to.y, at.y, s.holds) }
    }
    const { first, second } = reach(to.x, to.y, [ARM.sleeve, ARM.cuff], bend)
    const elbow = along(first, ARM.sleeve)
    const hand = along(second, ARM.cuff)
    return {
      first,
      second,
      hand: { x: root.x + elbow.x + hand.x, y: root.y + elbow.y + hand.y },
    }
  }
  const nearArm = arm("near", s.near, s.nearFar, s.nearBend)
  const farArm = arm("far", s.far, s.farFar, s.farBend)

  const pivot = onBody({ x: -12, y: -58 }).y
  const { open, lift, swept } = s
  const spread = clamp(open, 0, 1)
  const sweeps = spread * spread * (3 - 2 * spread)
  const size = 0.82 + 0.3 * Math.min(1.25, Math.max(0, open))
  const floor = pivot + foe.y - foe.homeY
  const wing = (
    turn: number,
    wide: number,
    corners: readonly number[] = CORNERS.hind,
    side = 1,
  ) => ({
    turn: drape(turn, floor, size, corners, side) - s.lean,
    tall: size - 1,
    wide: wide + size - 1,
  })
  const shut = 1 - sweeps
  /** The far ones are folded behind him, and open before him. */
  const farSide = open > 0.2 ? -1 : 1
  const hidden = s.cloak > 0.6 ? GONE : {}
  return {
    all: { wide: s.wide, tall: s.tall },
    back: { x: hipX, y: s.hipY, turn: s.lean },
    body: { x: hipX, y: s.hipY, turn: s.lean },
    chest: { wide: s.chest, tall: s.chest * 0.4 },
    nearHind: { ...wing(0.1 + 1.2 * open + lift * 0.7 + swept, -0.12 * shut), ...hidden }, // prettier-ignore
    nearFore: { ...wing(0.06 + 2.25 * open + lift + swept, -0.34 * shut, CORNERS.fore), ...hidden }, // prettier-ignore
    farHind: { ...wing(mix(0.3, -1.2 * open, sweeps) - lift * 0.7 - swept, -0.12 * shut, CORNERS.hind, farSide), ...hidden }, // prettier-ignore
    farFore: { ...wing(mix(0.22, -2.2 * open, sweeps) - lift - swept, -0.34 * shut, CORNERS.fore, farSide), ...hidden }, // prettier-ignore
    cloak: s.cloak < 0.03 ? GONE : { wide: s.cloak - 1, tall: 0.1 * (s.cloak - 1) }, // prettier-ignore
    nearThigh: { x: hipX, y: s.hipY, turn: near[0] },
    nearShin: { turn: near[1] },
    nearShoe: { turn: near[2] },
    farThigh: { x: hipX, y: s.hipY, turn: far[0] },
    farShin: { turn: far[1] },
    farShoe: { turn: far[2] },
    nearSleeve: { turn: nearArm.first - s.lean },
    nearCuff: { turn: nearArm.second - nearArm.first },
    farSleeve: { turn: farArm.first - s.lean },
    farCuff: { turn: farArm.second - farArm.first },
    head: { turn: s.head - s.lean, x: s.headX, y: s.headY },
    eyes: { x: s.lookX * 4, y: s.lookY * 3 },
    nearBrow: { y: -s.brow * 7, turn: s.frown * 0.55 },
    farBrow: { y: -s.brow * 7, turn: -s.frown * 0.4 },
    mouth: s.mouth < 0.05 ? GONE : { tall: s.mouth - 1, wide: s.mouth * 0.25 - 0.25 }, // prettier-ignore
    nearWhisker: { turn: s.whisker * 0.75 },
    farWhisker: { turn: -s.whisker * 0.75 },
    nearFeeler: { turn: s.feeler * 0.95 },
    farFeeler: { turn: s.feeler * 0.95 },
    nearBulb: { wide: s.lamp * 0.8, tall: s.lamp * 0.8 },
    farBulb: { wide: s.lamp * 0.8, tall: s.lamp * 0.8 },
    dome:
      s.domeSize < 0.45
        ? GONE
        : {
            x: s.domeX,
            y: s.domeY,
            turn: s.domeTurn,
            wide: s.domeSize - 1,
            tall: s.domeSize * (1 + s.domeTall) - 1,
          },
    lash:
      s.lash < 0.05
        ? GONE
        : { ...sized(s.lash), ...nearArm.hand, turn: s.lashTurn },
    flag: { ...nearArm.hand, turn: s.lashTurn - Math.PI * 2 },
  }
}

export { GONE, sized }
