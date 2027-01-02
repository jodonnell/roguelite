import { clamp } from "@/src/sim/between"
import { HAIL_STEPS } from "@/src/sim/champions/champion"
import { pipsIn, SOWS_EVERY, THROW } from "@/src/sim/champions/dandelord"
import type { Foe } from "@/src/sim/foes/foe"
import { mix } from "../between"
import { line, round, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { easeIn, easeOut, overshoot } from "../pose"
import { tuft } from "../foes/dandelordGlass"
import type { FoeGlass } from "../foes/figure"
import { foeGlasses } from "../foes/index"
import { NO_LEAD } from "../foes/pieces"
import { coronet, dress, GOLD } from "./dress"

const PLUM = "#7a3ac8"
const SILK = "#fff4d8"
const WICKER = "#d8964a"

/** A basket for the pips that he is about to sow. */
const basket: Glass = [
  {
    points: limb([-20, -2, -14, -24, 10, -24, 17, -2], [3, 3, 3, 3]),
    colors: [WICKER],
    outer: 4,
    painted: { deep: "#6a2444", high: "#ffdc90" },
  },
  {
    points: [-25, -4, 23, -4, 18, 19, -19, 19],
    colors: [WICKER],
    isSharp: true,
    light: 1.2,
    outer: 5,
    painted: {
      deep: "#6a2444",
      high: "#ffdc90",
      round: 8,
      strokes: [
        line([-22, 4, 20, 4], 2.6),
        line([-20, 12, 18, 12], 2.6),
        line([-10, -3, -8, 18], 2.6),
        line([6, -3, 5, 18], 2.6),
      ],
    },
  },
  ...[-13, 0, 12].map((x) => ({
    points: round(x, -7, 7, 6),
    colors: ["#b05a3a"],
    light: 1.4,
    outer: 3,
    painted: { high: "#ffdc90" },
  })),
]

/** A ribbon across his chest, for the best lawn of the year. Every year. */
const order: Glass = [
  {
    points: [
      0, -9, 6, -4, 13, -5, 10, 2, 14, 8, 6, 8, 0, 15, -6, 8, -14, 8, -10, 2,
      -13, -5, -6, -4,
    ],
    colors: [GOLD],
    isSharp: true,
    light: 1.4,
    outer: 3.6,
    painted: {
      deep: "#8a3a3c",
      high: "#fff2a8",
      strokes: [spot(round(0, 2, 4), PLUM)],
    },
  },
]

const kind = foeGlasses.dandelord

/** A glass of his kind, turned about its root. */
const turned = (glass: Glass, way: number): Glass => {
  const [cos, sin] = [Math.cos(way), Math.sin(way)]
  const turn = (points: readonly number[]) =>
    points.map((value, i) =>
      i % 2
        ? points[i - 1] * sin + value * cos
        : value * cos - points[i + 1] * sin,
    )
  return glass.map(({ points, painted, ...shape }) => ({
    ...shape,
    points: turn(points),
    painted: painted && {
      ...painted,
      strokes: painted.strokes?.map((stroke) => ({
        ...stroke,
        points: turn(stroke.points),
      })),
    },
  }))
}
/** As much of his own hair as one hand holds. */
const sheaf: Glass = [...turned(tuft, -0.62), ...turned(tuft, 0.62), ...tuft]
/** One strand of a smear around 0, 0: from behind him, under him, to before him. */
const strand = (r: number, from: number, to: number, thick: number) => {
  const edge = (inner: number) =>
    Array.from({ length: 9 }, (_, i) => {
      const part = i / 8
      const way = from + (to - from) * part
      // It is thickest near its front end, and fades out behind.
      const wide = thick * Math.sin(Math.PI * part ** 0.6) * inner
      return [Math.cos(way) * (r + wide), Math.sin(way) * (r + wide)] as const
    })
  return [...edge(1), ...edge(-0.4).toReversed()].flat()
}
/** His hair is smeared along the way of his hand. */
const swath: Glass = (
  [
    [150, 2.9, 0.1, 9, SILK],
    [126, 3.1, 0.35, 7, "#ffffff"],
    [104, 2.8, 0.2, 8, SILK],
    [80, 2.6, 0.5, 5, "#b05ad8"],
  ] as const
).map(([r, from, to, thick, color]) => ({
  points: strand(r, from, to, thick),
  colors: [color],
  light: 1.3,
  outer: NO_LEAD,
  painted: { high: "#ffffff", relief: 0.3 },
}))

/** With each row that he sows two more tufts are gone, those at the sides first. */
const TUFTS_LEFT = [7, 5, 3, 0]
const LOST_FIRST = [0, 6, 1, 5, 2, 4, 3]
const APART = (Math.PI * 2) / LOST_FIRST.length
/** It pops up again tuft by tuft, before he takes off. */
const GROWS = 46

type Pose = FoeGlass["poses"][string]["pose"]
const HIDDEN = { wide: -1, tall: -1 }
const partOf = (at: number, from: number, to: number) =>
  clamp((at - from) / (to - from), 0, 1)
const top = (x: number, y: number, turn: number): Pose => ({
  head: { x, y, turn },
  hair: { x, y },
})
/** His empty hand, which he sows with, and then the one with the basket. */
const arms = (
  near: number,
  bent: number,
  far: number,
  hangs: number,
): Pose => ({
  nearArm: { turn: near },
  nearHand: { turn: bent },
  farArm: { turn: far },
  farHand: { turn: hangs },
})
const legs = (near: number, far: number, tall = 0, toes = 0): Pose => ({
  nearLeg: { turn: near, tall },
  farLeg: { turn: far, tall },
  nearShoe: { turn: toes },
  farShoe: { turn: toes },
})
const face = (y: number, frown: number, waxed: number): Pose => ({
  browNear: { y, turn: frown },
  browFar: { y, turn: -frown },
  moustacheNear: { turn: waxed },
  moustacheFar: { turn: -waxed },
})
const shut: Pose = { mouth: HIDDEN, lastHair: HIDDEN }
const unheld: Pose = { sheaf: HIDDEN, swath: HIDDEN }

/** Down he goes, and all that is loose on him goes up. */
const falls: Pose = {
  ...unheld,
  ...top(0, 4, 0.16),
  ...arms(3.9, 0.5, -0.9, -0.6),
  ...legs(0.9, -0.9, -0.05, -0.4),
  ...face(-11, -0.4, 0.7),
  mouth: { wide: 0.25, tall: 0.5 },
  nearTail: { turn: 3.4 },
  farTail: { turn: -0.3 },
  crown: { y: -26, turn: 0.35 },
}
/** He sits on his own lawn, and his crown is too large without any hair. */
const sits: Pose = {
  ...unheld,
  ...top(-6, 66, -0.12),
  ...arms(1.9, -0.3, 1.1, 0.1),
  ...legs(-1.4, -1.65, 0, -0.1),
  ...face(3, -0.5, -0.7),
  cheekNear: { wide: -0.6, tall: -0.6 },
  cheekFar: { wide: -0.6, tall: -0.6 },
  mouth: { wide: 0, tall: 0 },
  nearTail: { turn: 2.5 },
  farTail: { turn: 2.3 },
  crown: { x: 6, y: 45, turn: 0.16 },
}

const wears = ({ mood, moodSteps, attack, dazedSteps, reign }: Foe): string => {
  if (attack === "dazed") return dazedSteps < GROWS ? "sly" : "tired"
  if (attack === "bald") return "wide"
  if (attack === "hail") return (reign?.hails ?? 0) > 28 ? "shut" : "sly"
  if (mood === "windup") {
    if (moodSteps < THROW.reaches) return "wide"
    // It hurts to tear it out.
    if (Math.abs(moodSteps - THROW.tears) < 4) return "shut"
    return moodSteps < THROW.shuts ? "angry" : "shut"
  }
  if (mood === "strike") return "angry"
  return mood === "rest" ? "tired" : "calm"
}

/** What he throws is his own hair, and how he throws it is his own too. */
const sower: FoeGlass = {
  ...kind,
  parts: {
    ...kind.parts,
    nearEye: { ...kind.parts.nearEye, wears },
    farEye: { ...kind.parts.farEye, wears },
    sheaf: {
      on: "nearHand",
      at: [18, 0],
      late: 0.35,
      points: 0,
      isSeldom: true,
      glass: sheaf,
    },
    swath: {
      on: "head",
      at: [-10, 40],
      light: SILK,
      shine: 0.3,
      isSeldom: true,
      glass: swath,
    },
  },
  poses: {
    idle: {
      ...kind.poses.idle,
      pose: { ...kind.poses.idle.pose, ...unheld },
    },
    // His hair does all of it: see what he stirs.
    "idle hail": {
      pose: { ...kind.poses.idle.pose, ...unheld },
      steps: 10,
    },
    windup: {
      // Somebody is on his lawn: he starts, with his basket up.
      pose: {
        ...shut,
        ...unheld,
        ...top(-4, -8, -0.12),
        ...arms(2.2, -1, -0.5, 0.4),
        ...legs(0.3, -0.4, 0, -0.4),
        ...face(-9, -0.2, 0.5),
      },
      steps: 5,
      ease: overshoot,
      next: [
        {
          // He ducks over his basket, and gets hold of his own hair.
          after: THROW.reaches,
          steps: 15,
          ease: easeOut,
          pose: {
            ...shut,
            ...unheld,
            ...top(10, 26, 0.42),
            ...arms(4.1, 0.5, 0.95, -0.5),
            ...legs(-0.85, -1.05, -0.2, 0.5),
            ...face(3, 0.4, -0.5),
            nearTail: { turn: 2.2 },
            farTail: { turn: 2 },
            crown: { y: 3, x: 6, turn: 0.2 },
          },
        },
        {
          // Out it comes.
          after: THROW.tears,
          steps: THROW.swings - THROW.tears,
          ease: overshoot,
          pose: {
            lastHair: HIDDEN,
            swath: HIDDEN,
            sheaf: { wide: -0.1, tall: -0.3 },
            mouth: { wide: 0.1, tall: 0.2 },
            ...top(2, -10, -0.08),
            ...arms(4.3, 0.3, 0.1, 0.2),
            ...legs(0.1, 0.2, 0.05, 0.9),
            ...face(-4, 0.1, 0.4),
            crown: { y: -16, turn: -0.3 },
          },
        },
        {
          // He leans as far back as he can, with one leg up and the basket held out.
          after: THROW.swings,
          steps: 16,
          ease: overshoot,
          pose: {
            ...shut,
            swath: HIDDEN,
            sheaf: { wide: 0.5, tall: 0.5 },
            all: { turn: -0.3 },
            ...top(-22, 4, -0.24),
            ...arms(3.66, 0.12, -0.02, 0.2),
            ...legs(-0.95, 0.5, 0.08, -0.5),
            ...face(-1, 0.45, 0.25),
            cheekNear: { wide: 0.5, tall: 0.5 },
            cheekFar: { wide: 0.5, tall: 0.5 },
            nearTail: { turn: 2.5 },
            farTail: { turn: 2.2 },
          },
        },
        {
          // His eyes go shut, and his hand goes all the way down behind him.
          after: THROW.shuts,
          steps: 8,
          ease: easeOut,
          pose: {
            ...shut,
            swath: HIDDEN,
            sheaf: { wide: 0.72, tall: 0.36 },
            all: { turn: -0.46 },
            ...top(-30, 16, -0.36),
            ...arms(3.1, -0.1, -0.55, 0.5),
            ...legs(-1.45, 0.66, 0.1, -0.7),
            ...face(5, 0.55, 0.5),
            cheekNear: { wide: 1, tall: 1 },
            cheekFar: { wide: 1, tall: 1 },
            nearTail: { turn: 2.9 },
            farTail: { turn: 2.5 },
          },
        },
      ],
    },
    strike: {
      // All of him goes with it. His hand is moved by what he stirs.
      pose: {
        lastHair: HIDDEN,
        mouth: { wide: 0.15, tall: 0.2 },
        all: { turn: 0.16 },
        ...top(16, 8, 0.2),
        ...arms(1.6, 0, 1.9, -0.5),
        ...legs(0.7, -0.5, 0.05, 0.6),
        ...face(1, 0.4, 0.45),
        nearTail: { turn: 2.9 },
        farTail: { turn: 2.6 },
      },
      steps: 3,
      ease: easeOut,
    },
    rest: {
      // He hangs there, and looks for what he had in his hand.
      pose: {
        ...unheld,
        lastHair: HIDDEN,
        ...top(10, 20, 0.34),
        ...arms(1.5, 0.3, 1.5, 0),
        ...legs(-0.2, -0.45, -0.08, 0.4),
        ...face(3, -0.45, -0.5),
        mouth: { wide: 0, tall: 0.1 },
        nearTail: { turn: 1.6 },
        farTail: { turn: 1.4 },
      },
      steps: 12,
      ease: overshoot,
    },
    "rest bald": { pose: falls, steps: 7, ease: overshoot },
    "rest dazed": {
      pose: {
        ...sits,
        all: { tall: -0.12, wide: 0.1 },
        ...legs(-1.8, -2.05, 0.05, -0.2),
      },
      steps: 4,
      next: [
        { after: 5, steps: 12, ease: overshoot, pose: sits },
        {
          // He pushes his crown up, and feels about under it.
          after: 44,
          steps: 12,
          ease: overshoot,
          pose: {
            ...sits,
            ...top(-4, 62, 0.04),
            ...arms(3.75, 1.1, 0.5, 0.6),
            ...face(-6, -0.5, -0.5),
            crown: { x: -4, y: 20, turn: -0.3 },
          },
        },
      ],
    },
  },
}

/** What he is while he does nothing: the same one each time, as his kind remembers it. */
const calms = new WeakMap<Foe, Foe>()
const calmOf = (foe: Foe): Foe => {
  const calm = calms.get(foe) ?? { ...foe }
  calms.set(foe, calm)
  return Object.assign(calm, foe, { mood: "idle", attack: "" })
}

/** How his hair stands: how wide open, and how large. */
const hairOf = ({ attack, reign, mood, moodSteps }: Foe) => {
  if (attack === "hail") {
    // He folds it, and throws it open: look at that.
    const at = HAIL_STEPS - (reign?.hails ?? 0)
    const folds = easeOut(partOf(at, 2, 12))
    const opens = overshoot(partOf(at, 16, 26))
    const calms = easeOut(partOf(at, 34, 46))
    const is = (folded: number, full: number) =>
      at < 16 ? mix(1, folded, folds) : mix(mix(folded, full, opens), 1, calms)
    return { open: is(0.13, 1), long: is(1.22, 1.42), wide: is(0.62, 1.38) }
  }
  if (mood === "windup" && moodSteps >= THROW.swings) {
    // What is left of it bristles as he holds his breath.
    const held = easeOut(partOf(moodSteps, THROW.swings, THROW.swings + 12))
    return { open: 1, long: 1 + held * 0.16, wide: 1 + held * 0.1 }
  }
  return { open: 1, long: 1, wide: 1 }
}

/** His crown goes up as his hair bursts open, and comes down on it again. */
const tossed = ({ attack, reign }: Foe): Pose => {
  if (attack !== "hail") return {}
  const at = HAIL_STEPS - (reign?.hails ?? 0)
  const pressed = Math.sin(partOf(at, 2, 17) * Math.PI)
  const air = partOf(at, 17, 39)
  const high = 4 * air * (1 - air)
  return {
    crown: { y: -high * 78 - pressed * 12, turn: air * Math.PI * 2 },
    head: { y: pressed * 12 - high * 8, turn: pressed * 0.16 - high * 0.16 },
    hair: { y: pressed * 12 - high * 8 },
    nearArm: { turn: high * 1.3 },
    farArm: { turn: -high * 0.9 },
    nearLeg: { turn: high * 0.4 },
    farLeg: { turn: -high * 0.4 },
  }
}

/** His hand comes from behind him with each pip, and goes back for the next. */
const sowing = ({ mood, moodSteps, reign }: Foe): Pose => {
  if (mood !== "strike") return {}
  const count = pipsIn(reign?.beat ?? 0)
  const at = Math.max(0, moodSteps - 1) % SOWS_EVERY
  const thrown = (moodSteps - 1) / (count * SOWS_EVERY)
  const left = 1 - easeIn(clamp(thrown, 0, 1))
  const back = 1.7
  const ahead = -1.9
  const turn =
    at < 2 ? mix(back, ahead, (at + 1) / 2) : mix(ahead, back, (at - 1) / 5)
  return {
    nearArm: { turn },
    nearHand: { turn: turn * 0.2 },
    sheaf: { wide: left * 1.3 - 1, tall: left * 1.3 - 1 },
    swath: at < 3 ? { wide: 0, tall: -0.3 * at } : HIDDEN,
    head: { turn: at < 3 ? 0.1 : -0.06, x: at < 3 ? 6 : -4 },
    hair: { x: at < 3 ? 6 : -4 },
    all: { turn: at < 3 ? 0.08 : -0.06 },
    farArm: { turn: at < 3 ? 0.3 : 0 },
  }
}

const merge = (...poses: readonly Pose[]): Pose => {
  const sum: Record<string, Record<string, number>> = {}
  for (const pose of poses) {
    for (const [part, place] of Object.entries(pose)) {
      const own = (sum[part] ??= {})
      for (const [name, value] of Object.entries(place))
        own[name] = (own[name] ?? 0) + value
    }
  }
  return sum
}

/** What he does by himself in the rest of it: he strains, pants, struggles and sobs. */
const acting = ({ mood, moodSteps, attack, dazedSteps }: Foe): Pose => {
  if (attack === "bald") {
    const [a, b] = [Math.sin(moodSteps * 0.7), Math.cos(moodSteps * 0.7)]
    return {
      all: { turn: Math.sin(moodSteps * 0.16) * 0.14 },
      nearArm: { turn: a * 0.7 },
      farArm: { turn: b * 0.6 },
      nearLeg: { turn: b * 0.6 },
      farLeg: { turn: a * 0.6 },
      crown: { turn: a * 0.1, y: b * 4 },
    }
  }
  if (attack === "dazed") {
    const sobs =
      moodSteps > 44 && dazedSteps > GROWS
        ? Math.abs(Math.sin(moodSteps * 0.17)) *
          partOf(Math.sin(moodSteps * 0.045), -0.2, 0.5)
        : 0
    const pats = moodSteps > 48 ? Math.sin(moodSteps * 0.42) : 0
    return {
      all: { turn: Math.sin(moodSteps * 0.07) * 0.05 },
      head: { y: -sobs * 7, turn: Math.sin(moodSteps * 0.07) * 0.07 },
      nearHand: { turn: pats * 0.35 },
      nearLeg: { turn: pats * 0.06 },
      farLeg: { turn: -pats * 0.06 },
      mouth: { wide: sobs * 0.3, tall: sobs * 0.5 },
      chest: { wide: sobs * 0.14 },
    }
  }
  if (mood === "windup") {
    const { reaches, tears, swings, shuts } = THROW
    // He tugs at it twice before it gives.
    const pulls =
      moodSteps > reaches + 4 && moodSteps < tears
        ? Math.sin((moodSteps - reaches) * 0.85)
        : 0
    const held = partOf(moodSteps, swings + 8, shuts)
    const shiver = Math.sin(moodSteps * 2.2) * held
    return {
      head: { x: shiver * 1.4, y: pulls * 5 - held * 5, turn: pulls * 0.05 },
      hair: { x: shiver * 1.4, y: pulls * 2 - held * 5 },
      nearArm: { turn: shiver * 0.03 - pulls * 0.1 - held * 0.14 },
      sheaf: { turn: shiver * 0.06, wide: held * 0.14 },
      farLeg: { turn: shiver * 0.05 },
      nearLeg: { turn: -shiver * 0.06 },
      farHand: { turn: shiver * 0.08 },
    }
  }
  if (mood === "rest") {
    const pants = Math.sin(moodSteps * 0.3)
    return {
      head: { y: pants * 3 },
      hair: { y: pants * 3 },
      chest: { wide: pants * 0.12 },
      nearHand: { turn: pants * 0.16 },
      mouth: { tall: pants * 0.25 },
    }
  }
  return {}
}

/** His hair has gone gold with age, and stands up all the higher for it. */
export const dandelord = dress("dandelord", {
  from: sower,
  crown: "crown",
  colors: {
    "#dfe8ff": SILK,
    "#fffdec": "#ffffff",
    "#7070d8": "#d87a4a",
    "#5a58c0": "#b05a5a",
    "#5ab83e": PLUM,
    "#e8ff8a": "#e8b8ff",
    "#0e4a52": "#2a1070",
    "#b05ad8": "#2ab8a0",
    "#4a1a8a": "#0e4a6a",
    "#f0b8ff": "#c0ffe0",
  },
  parts: {
    crown: {
      on: "head",
      at: [2, -50],
      late: 0.14,
      hops: 0.4,
      glass: coronet(50, 23, 4, "#7ae0ff"),
    },
    order: { on: "chest", at: [-6, 12], late: 0.2, glass: order },
    basket: { on: "farHand", at: [30, 16], late: 0.3, glass: basket },
  },
  poses: { "idle hail": { pose: { crown: {} } } },
  stirs(scene) {
    const { foe } = scene
    const { reign, dazedSteps, mood, moodSteps, attack } = foe
    const plain = kind.stirs?.({ ...scene, foe: calmOf(foe) }) ?? {}
    const beat = reign?.beat ?? 0
    const isTorn =
      mood === "strike" || (mood === "windup" && moodSteps >= THROW.tears)
    const left = TUFTS_LEFT[Math.min(3, beat + (isTorn ? 1 : 0))]
    const hair = hairOf(foe)
    const isBald = attack === "dazed" || attack === "bald"
    const tufts = LOST_FIRST.map((i, order) => {
      // The last that he lost is the first that he has again.
      const grows = GROWS - (LOST_FIRST.length - 1 - order) * 5
      const has = isBald
        ? dazedSteps > 0
          ? overshoot(partOf(grows - dazedSteps, 0, 9))
          : 0
        : order >= LOST_FIRST.length - left
          ? 1
          : 0
      const name = `tuft${i}`
      const { turn = 0, wide = 0, tall = 0 } = plain[name] ?? {}
      const folded = (i - 3) * APART * (1 - hair.open)
      return [
        name,
        {
          turn: turn - folded,
          wide: (1 + wide) * hair.long * has - 1,
          tall: (1 + tall) * hair.wide * has - 1,
        },
      ] as const
    })
    const calm: Record<string, Pose[string]> =
      mood === "idle"
        ? {
            ...plain,
            // He needs his other hand for the basket.
            farArm: { turn: 0 },
            farHand: { turn: 0 },
          }
        : { face: plain.face ?? {}, bow: plain.bow ?? {}, all: {} }
    for (const [name] of tufts) delete calm[name]
    return {
      ...merge(calm, tossed(foe), sowing(foe), acting(foe)),
      ...Object.fromEntries(tufts),
    }
  },
  fits: 0.94,
  glow: { color: "#c8904a", floor: "#ffe0a0" },
  splinters: [SILK, PLUM, GOLD, "#ffffff", WICKER],
})
