import { clamp } from "@/src/sim/between"
import { mix } from "../between"
import { createPoser, type Ease, easeOut, type Numbers } from "../pose"
import { along, reach } from "./butlerflyRig"
import type { FoeGlass } from "./figure"

/*
 * The hunter as a puppet: what it does is told by where its hips, its hands and its feet
 * are, and how far its wings are out. This finds out how all of its parts lie then.
 */

type Pose = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** Each part of it follows at its own time: the eyes lead, and the cloak is last. */
const GROUPS = {
  eyes: { lookX: 0, lookY: 0, glint: 0 },
  head: {
    head: 0,
    headX: 0,
    headY: 0,
    /** Ears that stand up, for 1, or lie flat, for -1. */
    ears: 0,
  },
  body: {
    /** All of it is moved, and turned about its middle. */
    x: 0,
    y: 0,
    spin: 0,
    wide: 0,
    tall: 0,
    /** From on its feet to free in the air, where its middle is in that of its box. */
    free: 0,
    /** Its hips, off where they are as it stands. Down is more. */
    hipX: 0,
    hipY: 0,
    lean: 0,
    /** How round the purse is. */
    swell: 0,
    nearX: -13,
    nearY: 0,
    nearToe: 0,
    farX: 11,
    farY: 0,
    farToe: 0,
  },
  arms: {
    /** Which way a hand is from its shoulder: 0 is down, a quarter turn ahead, half up. */
    near: 0.5,
    nearFar: 0.66,
    nearHand: 0,
    far: -0.5,
    farFar: 0.66,
    farHand: 0,
    /** On which side its elbows are. */
    nearBend: 1,
    farBend: -1,
  },
  wings: {
    /** How far each wing is raised, folded at its wrist, and how large it is. */
    nearUp: -1.2,
    nearFold: 2.3,
    farUp: -1.2,
    farFold: 2.3,
    size: 0.66,
  },
  cloak: {
    /** How far each side of the cloak is lifted away from it. */
    nearLift: 0,
    farLift: 0,
    /** How much of the cloth of gold is seen, and how much longer the cloak is. */
    lining: 0,
    long: 0,
    /** From something alive to a purse that is shut. */
    shut: 0,
    peeps: 0,
  },
  /** What is seen of it while it is too fast to be seen. */
  smears: { streak: 0, clap: 0, arc: 0 },
} as const
type Group = keyof typeof GROUPS
type Names = { [One in Group]: keyof (typeof GROUPS)[One] }[Group]
export type Stance = Record<Names, number>
const STANDS = Object.assign({}, ...Object.values(GROUPS)) as Stance

/** So many steps each of them comes after its eyes, while it isn't in a hurry. */
const LATE: Readonly<Record<Group, number>> = {
  eyes: 0,
  head: 1,
  body: 2,
  arms: 4,
  wings: 5,
  cloak: 7,
  smears: 0,
}

/** What its face and its hands show. */
export type Face = Readonly<{
  eyes: string
  mouth: string
  nearHand: string
  farHand: string
}>
export const CALM: Face = {
  eyes: "calm",
  mouth: "smirk",
  nearHand: "grip",
  farHand: "coin",
}

/** One thing after the other. What a key doesn't name stays as it was in the last one. */
export type Key = Readonly<{
  /** From this step of the mood on, or so many before its end if it is less than 0. */
  at: number
  to: Partial<Stance>
  steps: number
  ease?: Ease
  /** All of it goes at once, as it lets go. */
  isAtOnce?: boolean
  /** It is a bat from here on. */
  isBat?: boolean
  face?: Partial<Face>
}>
export type Act = readonly Key[]

const groups = Object.entries(GROUPS) as [Group, Partial<Stance>][]
type Whole = Readonly<{
  parts: Record<Group, Numbers<string>>
  face: Face
}>
const known = new WeakMap<Act, readonly Whole[]>()
/** Puts the keys of an act together, so that each says where all of it is. */
const wholeOf = (act: Act): readonly Whole[] => {
  const found = known.get(act)
  if (found) return found
  let last = STANDS
  let face = CALM
  const all = act.map((key) => {
    last = { ...last, ...key.to }
    face = { ...face, ...key.face }
    const parts = Object.fromEntries(
      groups.map(([group, names]) => [
        group,
        Object.fromEntries(
          Object.keys(names).map((one) => [one, last[one as Names]]),
        ),
      ]),
    ) as Record<Group, Numbers<string>>
    return { parts, face }
  })
  known.set(act, all)
  return all
}

export const createActor = () => {
  const posers = Object.fromEntries(
    groups.map(([group, start]) => [
      group,
      createPoser<string>(
        start as Numbers<string>,
        ["spin", "near", "far"].filter((one) => one in start),
      ),
    ]),
  ) as Record<Group, ReturnType<typeof createPoser<string>>>
  /** Written anew in each step, as all of this goes on all the time. */
  const now = { ...STANDS }
  return (name: string, act: Act, step: number, length: number) => {
    const whole = wholeOf(act)
    const keyAt = (late: number) =>
      act.findLastIndex(({ at, isAtOnce }, i) => {
        const from = at < 0 ? length + at : at
        return i === 0 || step >= from + (isAtOnce ? 0 : late)
      })
    for (const [group] of groups) {
      const i = keyAt(LATE[group])
      const { steps, ease = easeOut } = act[i]
      const pose = whole[i].parts[group]
      const aim = { key: `${name} ${i}`, pose, steps, ease }
      Object.assign(now, posers[group](aim))
    }
    const first = keyAt(0)
    return { stance: now, face: whole[first].face, isBat: !!act[first].isBat }
  }
}

/** How high its hips are, and where its shoulders are on them. */
const HIPS = 90
const SHOULDER = { x: 27, y: -62 }
const LEG = { thigh: 46, shin: 42, sole: 10 }
const ARM = { sleeve: 42, cuff: 42 }
/** So far under the middle of its box its hips are, if it is in the air. */
const CENTERED = 60
/** The bat is as large as this, and its hips are there. */
const BAT = { size: 0.64, hips: 34, head: 0.12 }
/** As long as its cloak is in the glass, and as it is worn. */
const CLOAK = { long: 172, worn: 0.8, x: 23, y: -73 }

const GONE = { wide: -1, tall: -1 }
const sized = (size: number, tall = size) =>
  size < 0.03 ? GONE : { wide: size - 1, tall: tall - 1 }

/** Where all of its parts are, if it stands like that, so far over the floor. */
export const lay = (
  s: Stance,
  { floor, isBat }: Readonly<{ floor: number; isBat: boolean }>,
): Pose => {
  const size = isBat ? BAT.size : 1
  const ground = mix(floor, HIPS + CENTERED, s.free)
  const hipX = s.hipX
  const hipY = (isBat ? BAT.hips : ground - HIPS) + s.hipY
  const cos = Math.cos(s.lean)
  const sin = Math.sin(s.lean)
  /** A place on its body, in the room. */
  const onBody = (x: number, y: number) => ({
    x: hipX + (x * cos - y * sin) * size,
    y: hipY + (x * sin + y * cos) * size,
  })

  const isGone = s.shut > 0.5
  const leg = (rootX: number, x: number, y: number, toe: number) => {
    const root = onBody(rootX, 6)
    const foot = { x, y: (isBat ? hipY + 46 : ground - LEG.sole) - y }
    const { first, second } = reach(
      foot.x - root.x,
      foot.y - root.y,
      [LEG.thigh * size, LEG.shin * size],
      1,
    )
    return {
      thigh: { ...root, turn: first, ...sized(isGone ? 0 : size) },
      shin: { turn: second - first },
      shoe: { turn: toe - second },
    }
  }
  const near = leg(-10, s.nearX, s.nearY, s.nearToe)
  const far = leg(10, s.farX, s.farY, s.farToe)

  const arm = (turn: number, part: number, bend: number) => {
    const to = along(-turn, part * (ARM.sleeve + ARM.cuff))
    const lengths = [ARM.sleeve, ARM.cuff] as const
    const { first, second } = reach(to.x, to.y, lengths, bend)
    const shown = isBat ? GONE : {}
    return { sleeve: { turn: first, ...shown }, cuff: { turn: second - first } }
  }
  const nearArm = arm(s.near, s.nearFar, s.nearBend)
  const farArm = arm(s.far, s.farFar, s.farBend)

  const wing = (side: 1 | -1, up: number, fold: number) => {
    const root = onBody(side * 15, -52)
    const turn = -side * up
    return {
      arm: { ...root, turn, ...sized(isGone ? 0 : s.size) },
      hand: { turn: side * fold },
    }
  }
  const nearWing = wing(-1, s.nearUp, s.nearFold)
  const farWing = wing(1, s.farUp, s.farFold)

  // The cloak hangs down whatever it does below it, and lies on the floor if that is near.
  const cloak = (side: 1 | -1, lift: number) => {
    const turn =
      -side * lift - s.lean * 0.55 * (1 - Math.min(1, Math.abs(lift)))
    const top = onBody(side * CLOAK.x, CLOAK.y).y
    const down = Math.cos(turn + s.lean)
    const isStanding = s.free < 0.5 && down > 0.2
    const room = isStanding ? (ground - top) / down / CLOAK.long : 9
    const long = clamp(Math.min(CLOAK.worn + s.long, room), 0.3, 9)
    const gives = Math.max(0, CLOAK.worn + s.long - long)
    return {
      turn,
      tall: isBat ? -1 : long - 1,
      wide: isBat ? -1 : gives * 0.5 - 0.1,
    }
  }

  const body = isGone ? 0 : size
  return {
    all: { x: s.x, y: s.y, turn: s.spin, wide: s.wide, tall: s.tall },
    nearSail: nearWing.arm,
    nearTip: nearWing.hand,
    farSail: farWing.arm,
    farTip: farWing.hand,
    lining: {
      ...onBody(0, -40),
      turn: s.lean,
      ...sized(isGone ? 0 : s.lining, s.lining),
    },
    nearThigh: near.thigh,
    nearShin: near.shin,
    nearShoe: near.shoe,
    farThigh: far.thigh,
    farShin: far.shin,
    farShoe: far.shoe,
    body: { x: hipX, y: hipY, turn: s.lean, ...sized(body) },
    sack: { wide: s.swell, tall: -s.swell * 0.12 },
    nearWing: cloak(-1, s.nearLift),
    farWing: cloak(1, s.farLift),
    nearSleeve: nearArm.sleeve,
    nearCuff: nearArm.cuff,
    nearHand: { turn: s.nearHand },
    farSleeve: farArm.sleeve,
    farCuff: farArm.cuff,
    farHand: { turn: s.farHand },
    head: {
      turn: s.head - s.lean,
      x: s.headX,
      y: s.headY + (isBat ? 22 : 0),
      ...sized(1 + (isBat ? BAT.head : 0)),
    },
    nearEar: { turn: s.ears > 0 ? s.ears * 0.2 : s.ears * 1.25, tall: Math.max(0, s.ears) * 0.16 }, // prettier-ignore
    farEar: { turn: s.ears > 0 ? -s.ears * 0.2 : -s.ears * 1.25, tall: Math.max(0, s.ears) * 0.16 }, // prettier-ignore
    eyes: { x: s.lookX * 5, y: s.lookY * 4 },
    glints: { ...sized(s.glint), turn: s.glint * 0.5 },
    pouch: sized(s.shut > 0.1 ? s.shut : 0),
    peeps: sized(s.peeps > 0.1 ? 1 : 0, s.peeps),
    streak: { y: 46, ...sized(s.streak > 0.05 ? 1 : 0, s.streak) },
    clap: sized(s.clap),
    arc: { ...onBody(-SHOULDER.x, SHOULDER.y), ...sized(s.arc) },
  }
}
