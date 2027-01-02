import type { Foe } from "@/src/sim/foes/foe"
import {
  ATTACKS,
  isFalling,
  LAST_SIGN,
} from "@/src/sim/foes/hundredwightAttacks"
import { speedUp } from "@/src/sim/foes/hundredwightFlights"
import { heftOf, OVER_STEPS, WAKE_STEPS } from "@/src/sim/foes/hundredwightHeft"
import { clamp01 } from "../between"
import type { Look } from "../glass/gaze"
import { ounce } from "../ounces"
import { creep, easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { LORDLY } from "./flinch"
import {
  ARM,
  arcs,
  arm,
  belly,
  brows,
  chain,
  CORE,
  core,
  crackOf,
  crescent,
  drum,
  eyes,
  fist,
  flare,
  handle,
  hinge,
  head,
  LEASH,
  leash,
  leg,
  MOON,
  type Mouth,
  mouths,
  NECK,
  open,
  puff,
  sole,
  SPLINTERS,
  splinters,
  streaks,
} from "./hundredwightGlass"

type Poses = FoeGlass["poses"]
type Pose = Poses[string]["pose"]
type Point = readonly [x: number, y: number]

const SHOULDER = { x: 86, y: -150 }
/** His ring while it is on his head, and how high his legs carry him. */
const RING = -215
const HIP = 36
/** How high his belly is: whatever makes it flatter takes his head down. */
const LIP = 118

/**
 * How he holds himself. All places are from the middle of his feet, up is less than 0,
 * and ahead is more than 0.
 */
type Act = Readonly<{
  /** How far his head has come up out of his belly, or has sunk into it. */
  lift?: number
  /** How far his knees give. */
  sinks?: number
  /** How flat and how wide his belly is pressed. */
  flat?: number
  /** His head goes ahead or back, and nods. */
  lean?: number
  nod?: number
  /** Where each hand is. An elbow points down and out, or the other way. */
  near?: Point
  far?: Point
  isNearUp?: boolean
  isFarUp?: boolean
  /** How high his brows are, and how grim: less than 0 is sad. */
  brow?: number
  /** His eyes look out over whatever is before them, as those of a frog. */
  peers?: number
  grim?: number
  /** His ring, if it isn't on his head, and how much larger it is. */
  ring?: readonly [x: number, y: number, grown: number]
  /** How far each leg is turned: ahead is less than 0. */
  legs?: Point
  all?: Pose[string]
}>

/** How an arm is turned at its shoulder and its elbow, for the hand to be there. */
const reach = (x: number, y: number, side: 1 | -1, bend: 1 | -1) => {
  const { upper, fore } = ARM
  const far = Math.max(16, Math.min(upper + fore - 1, Math.hypot(x, y)))
  let way = Math.atan2(-x, y)
  // Each arm goes up on its own side.
  if (way * side > Math.PI / 2) way -= side * Math.PI * 2
  const inner = Math.acos(
    Math.max(-1, Math.min(1, (upper ** 2 + far ** 2 - fore ** 2) / (2 * upper * far))), // prettier-ignore
  )
  const turn = way + inner * bend
  const elbow = [-Math.sin(turn) * upper, Math.cos(turn) * upper]
  const hand = [-Math.sin(way) * far, Math.cos(way) * far]
  const bent = Math.atan2(-(hand[0] - elbow[0]), hand[1] - elbow[1]) - turn
  return {
    turn,
    fore: bent - Math.round(bent / (Math.PI * 2)) * Math.PI * 2,
  }
}

/** Moves all of him so that this place on him stays where it is as he turns. */
const turnedAt = (turn: number, y: number) => ({
  turn,
  x: Math.sin(turn) * y,
  y: y - Math.cos(turn) * y,
})
/** The middle of him, about which he turns over in the air. */
const MIDDLE = -112
const act = ({
  lift = 0,
  sinks = 0,
  flat = 0,
  lean = 0,
  nod = 0,
  near = [128, -205],
  far = [-128, -205],
  isNearUp = false,
  isFarUp = false,
  brow = 0,
  peers = 0,
  grim = 0,
  ring,
  legs = [0, 0],
  all,
}: Act): Pose => {
  const drop = sinks + LIP * flat
  const [sin, cos] = [Math.sin(nod), Math.cos(nod)]
  /** Where something on his head has gone to. */
  const onHead = (x: number, y: number): Point => [
    x * cos - (y - NECK) * sin + lean,
    x * sin + (y - NECK) * cos + NECK + drop - lift,
  ]
  const arms = ([1, -1] as const).map((side) => {
    const [x, y] = onHead(side * SHOULDER.x, SHOULDER.y)
    const [hand, isUp] = side > 0 ? [near, isNearUp] : [far, isFarUp]
    const bend = (isUp ? -side : side) as 1 | -1
    return {
      x: x - side * SHOULDER.x,
      y: y - SHOULDER.y,
      ...reach(hand[0] - x, hand[1] - y, side, bend),
    }
  })
  const [nearArm, farArm] = arms
  const [ringX, ringY] = ring ?? onHead(0, RING)
  const shoulders = ([-1, 1] as const).map((side) => {
    const [x, y] = onHead(side * 60, -208)
    return { x: x - side * 60, y: y + 208, turn: nod }
  })
  const leg = { y: sinks, tall: -sinks / HIP }
  return {
    belly: { y: sinks, tall: -flat, wide: flat * 1.05 },
    head: { x: lean, y: drop - lift, turn: nod },
    drum: {
      x: lean / 2,
      y: drop - (lift > 0 ? lift / 2 : lift),
      turn: nod / 2,
    },
    core: {
      y: drop,
      tall: Math.max(-0.9, (lift > 0 ? lift : lift - 14) / CORE),
      turn: Math.atan2(lean, CORE + Math.max(0, lift)) * 0.9 + nod * 0.2,
    },
    handle: {
      x: ringX,
      y: ringY - RING,
      turn: ring ? 0 : nod,
      wide: ring?.[2] ?? 0,
      tall: ring?.[2] ?? 0,
    },
    nearArm: { x: nearArm.x, y: nearArm.y, turn: nearArm.turn },
    nearFore: { turn: nearArm.fore },
    farArm: { x: farArm.x, y: farArm.y, turn: farArm.turn },
    farFore: { turn: farArm.fore },
    leftBrow: { y: -brow - peers, turn: grim },
    rightBrow: { y: -brow - peers, turn: -grim },
    eyes: { y: -peers },
    firstOunce: shoulders[0],
    secondOunce: shoulders[1],
    nearLeg: { ...leg, turn: legs[0] },
    farLeg: { ...leg, turn: legs[1] },
    ...(all ? { all } : {}),
  }
}

/** What goes up and down with his head, for all that moves by itself. */
const raised = (by: number, hasRing: boolean): Pose => ({
  head: { y: -by },
  drum: { y: -by / 2 },
  core: { tall: by / CORE },
  handle: { y: hasRing ? -by : 0 },
  nearArm: { y: -by },
  farArm: { y: -by },
  firstOunce: { y: -by },
  secondOunce: { y: -by },
})

/** On his head he is a little lower, as his ring lies down beside it. */
const LIES = 13
/** So deep he goes into the floor. */
const SINKS = 25
/** How much larger his ring is in his hand, as large as when it rolls. */
const GROWN = 0.4
/** How high the hook is over his feet as he hangs there. */
const HOOKED = -270
/** Where the line is that Plumb hangs on: see `plumbLine.ts`. */
const LINE: Point = [106, -258]

/** His ring goes round him so far out, and so fast. */
const ORBIT = { aside: 222, y: -76, deep: 26, speed: 0.42 }

/** How far he has turned over: 0 on his feet, and 1 on his head. */
const overNow = (foe: Foe): number => {
  if (foe.attack === "over") return clamp01((OVER_STEPS - foe.moodSteps) / 9)
  if (foe.attack !== "thrown") return 0
  const { height } = heftOf(foe)
  const speed = speedUp(height)
  const part = clamp01((foe.vy + speed) / (2 * speed))
  return part * part * (3 - 2 * part)
}

const windupLeft = ({ mood, attack, moodSteps }: Foe) =>
  mood === "windup" && attack in ATTACKS
    ? ATTACKS[attack].windupSteps - moodSteps
    : Infinity

/** What his face does in a mood, each from so many steps of it on. */
type Times<Face> = readonly (readonly [from: number, face: Face])[]
const EYES: Readonly<Record<string, Times<Look>>> = {
  idle: [[0, "tired"]],
  "idle home": [[0, "calm"]],
  "idle shows bowls": [[0, "sly"]],
  "idle shows plumb": [[0, "calm"]],
  "idle wake": [
    [0, "shut"],
    [WAKE_STEPS - 64, "tired"],
    [WAKE_STEPS - 30, "wide"],
  ],
  "idle crack": [
    [0, "shut"],
    [9, "wide"],
    [44, "angry"],
  ],
  windup: [
    [0, "wide"],
    [10, "angry"],
  ],
  "windup heave": [
    [0, "wide"],
    [10, "angry"],
    [34, "shut"],
  ],
  "windup ounces": [
    [0, "wide"],
    [12, "sly"],
  ],
  "windup hang": [[0, "wide"]],
  strike: [[0, "angry"]],
  "strike ounces": [[0, "sly"]],
  "strike hang": [[0, "wide"]],
  "strike dangles": [
    [0, "shut"],
    [42, "wide"],
  ],
  "strike drops": [[0, "wide"]],
  rest: [[0, "tired"]],
  "rest heave": [
    [0, "shut"],
    [9, "tired"],
  ],
  "rest leap": [
    [0, "shut"],
    [9, "tired"],
  ],
  "rest whirl": [[0, "dazed"]],
  "rest thrown": [[0, "wide"]],
  "rest over": [[0, "dazed"]],
  "rest stuck": [[0, "wide"]],
  "rest hugs": [[0, "shut"]],
}
const MOUTHS: Readonly<Record<string, Times<Mouth>>> = {
  idle: [[0, "sad"]],
  "idle home": [[0, "glad"]],
  "idle shows bowls": [[0, "glad"]],
  "idle shows plumb": [[0, "glad"]],
  "idle crack": [
    [0, "grit"],
    [9, "shout"],
    [46, "grit"],
  ],
  windup: [
    [0, "round"],
    [9, "grit"],
  ],
  "windup hang": [[0, "round"]],
  "windup ounces": [
    [0, "round"],
    [14, "glad"],
  ],
  strike: [[0, "shout"]],
  "strike ounces": [[0, "glad"]],
  "strike dangles": [
    [0, "glad"],
    [42, "round"],
  ],
  rest: [[0, "sad"]],
  "rest heave": [
    [0, "grit"],
    [9, "sad"],
  ],
  "rest leap": [
    [0, "grit"],
    [9, "sad"],
  ],
  "rest thrown": [[0, "shout"]],
  "rest spent": [[0, "round"]],
  "rest stuck": [[0, "round"]],
  "rest hugs": [[0, "glad"]],
}
const faceNow = <Face extends string>(
  faces: Readonly<Record<string, Times<Face>>>,
  { mood, attack, moodSteps }: Foe,
): Face => {
  const times = faces[`${mood} ${attack}`] ?? faces[mood]
  const [, face] = times.findLast(([from]) => moodSteps >= from) ?? times[0]
  return face
}

/** When his hands are open, as he lets go of something or reaches for it. */
const OPEN_HANDS =
  /^(windup hang|strike hang|strike drops|strike plumb|strike bowl|strike heave|strike leap|strike ounces|rest thrown|rest over|rest stuck|idle crack)$/
const handOf = ({ mood, attack }: Foe) =>
  OPEN_HANDS.test(`${mood} ${attack}`) ? "open" : "idle"
/** The one that he aims with, while the other holds his ring. */
const nearHandOf = (foe: Foe) =>
  foe.mood === "windup" &&
  ["bowl", "whirl", "ounces"].includes(foe.attack) &&
  foe.moodSteps > 14
    ? "open"
    : handOf(foe)

/** All of his weight comes down, goes too far, and comes to rest. */
const LANDS: Poses[string] = {
  pose: act({
    lift: -54,
    peers: 24,
    sinks: 24,
    flat: 0.2,
    near: [168, -30],
    far: [-168, -30],
    isNearUp: true,
    isFarUp: true,
    brow: -4,
    grim: 0.25,
  }),
  steps: 3,
  next: [
    {
      after: 6,
      steps: 8,
      ease: overshoot,
      pose: act({
        lift: 30,
        sinks: -4,
        flat: -0.05,
        near: [140, -86],
        far: [-140, -86],
        brow: 6,
        grim: -0.15,
      }),
    },
    {
      after: 15,
      steps: 11,
      pose: act({
        lift: -12,
        sinks: 8,
        flat: 0.05,
        lean: 8,
        nod: 0.08,
        near: [112, -62],
        far: [-108, -62],
        brow: -3,
        grim: -0.2,
      }),
    },
  ],
}

const poses: Poses = {
  // His fists hang on him, as heavy as the rest. Whatever he is up to, they leave there.
  idle: {
    pose: act({
      near: [132, -60],
      far: [-132, -60],
      brow: -2,
      grim: -0.08,
    }),
    steps: 14,
  },
  // He has gone down into himself, with his hands in his lap, and only his lids look out.
  "idle wake": {
    pose: act({
      lift: -34,
      sinks: 20,
      flat: 0.06,
      peers: 14,
      near: [98, -4],
      far: [-98, -4],
      brow: -5,
      grim: -0.15,
    }),
    next: [
      {
        after: WAKE_STEPS - 64,
        steps: 30,
        ease: creep,
        pose: act({
          lift: -6,
          sinks: 10,
          near: [84, -44],
          far: [-84, -44],
          isNearUp: true,
          isFarUp: true,
          brow: 3,
          grim: -0.15,
        }),
      },
      {
        after: WAKE_STEPS - 30,
        steps: 18,
        ease: overshoot,
        pose: act({ lift: 24, sinks: -6, brow: 9 }),
      },
    ],
  },
  // He has forgotten how it is to hang, and remembers it.
  "idle home": {
    pose: act({
      lift: 8,
      near: [22, -262],
      far: [-22, -262],
      brow: 8,
      grim: -0.12,
    }),
    steps: 20,
  },
  // He turns his ring on one finger, and thinks that nobody has seen that before.
  "idle shows bowls": {
    pose: act({
      lift: 14,
      lean: -8,
      nod: -0.06,
      near: [140, -226],
      far: [-112, -78],
      ring: [146, -300, 0],
      brow: 6,
    }),
  },
  // One hand is on the line, and the other shows who is on the end of it.
  "idle shows plumb": {
    pose: act({
      lift: 10,
      near: LINE,
      far: [-180, -190],
      brow: 7,
      grim: -0.1,
    }),
  },
  // It tears him, and he bursts open, and can only just shut himself again.
  "idle crack": {
    pose: act({
      lift: -40,
      peers: 16,
      sinks: 20,
      flat: 0.1,
      near: [66, -130],
      far: [-66, -130],
      brow: -2,
      grim: -0.2,
    }),
    steps: 6,
    next: [
      {
        after: 9,
        steps: 8,
        ease: overshoot,
        pose: act({
          lift: 100,
          sinks: -14,
          flat: -0.06,
          near: [180, -330],
          far: [-180, -330],
          brow: 10,
          grim: -0.25,
        }),
      },
      {
        after: 38,
        steps: 12,
        ease: easeIn,
        pose: act({ lift: -18, sinks: 12, brow: -4, grim: 0.25 }),
      },
    ],
  },

  // He goes down into himself by his arms, until nothing of him is left but a stone.
  "windup heave": {
    pose: act({ lift: 20, sinks: -5, brow: 9, grim: -0.1 }),
    steps: 6,
    next: [
      {
        after: 9,
        steps: 24,
        ease: creep,
        pose: act({
          lift: -48,
          peers: 20,
          sinks: 20,
          flat: 0.12,
          near: [140, -226],
          far: [-140, -226],
          brow: -3,
          grim: 0.3,
          legs: [-0.16, 0.16],
        }),
      },
      {
        after: 36,
        steps: 28,
        pose: act({
          lift: -62,
          peers: 27,
          sinks: 25,
          flat: 0.28,
          near: [146, -232],
          far: [-146, -232],
          brow: -6,
          grim: 0.38,
          legs: [-0.4, 0.4],
        }),
      },
    ],
  },
  "strike heave": {
    pose: act({
      lift: 112,
      sinks: -16,
      flat: -0.1,
      near: [124, -176],
      far: [-124, -176],
      brow: 6,
      grim: 0.3,
      legs: [0.1, -0.1],
    }),
    steps: 5,
    next: [
      {
        after: 13,
        steps: 9,
        pose: act({
          lift: 34,
          near: [176, -262],
          far: [-176, -262],
          brow: 9,
          sinks: 8,
          legs: [-0.5, 0.5],
        }),
      },
      {
        after: 23,
        steps: 6,
        pose: act({
          lift: -34,
          flat: -0.05,
          near: [128, -232],
          far: [-128, -232],
          brow: -4,
          grim: 0.35,
          legs: [-0.75, 0.75],
        }),
      },
    ],
  },
  "rest heave": LANDS,

  // His head is a lid, and under it they can't wait.
  "windup ounces": {
    pose: act({
      lift: -14,
      sinks: 8,
      lean: -2,
      nod: -0.05,
      near: [92, -18],
      far: [-94, -12],
      isNearUp: true,
      isFarUp: true,
      brow: 6,
    }),
    steps: 7,
    next: [
      {
        after: 13,
        steps: 15,
        ease: overshoot,
        pose: act({
          lift: 74,
          lean: -34,
          nod: -0.4,
          sinks: 6,
          near: [150, -300],
          far: [-176, -84],
          brow: 4,
        }),
      },
      {
        after: 34,
        steps: 26,
        pose: act({
          lift: 104,
          lean: -56,
          nod: -0.62,
          sinks: 14,
          flat: 0.06,
          near: [136, -372],
          far: [-186, -96],
          brow: 6,
        }),
      },
    ],
  },
  "strike ounces": {
    pose: act({
      lift: 84,
      lean: -38,
      nod: -0.5,
      near: [150, -330],
      far: [-138, -70],
      brow: 8,
    }),
    steps: 4,
  },
  "rest ounces": {
    pose: act({
      lift: -24,
      sinks: 14,
      flat: 0.1,
      near: [70, -196],
      far: [-112, -70],
      brow: -3,
    }),
    steps: 4,
    next: [
      {
        after: 7,
        steps: 12,
        ease: overshoot,
        pose: act({ near: [100, -66], far: [-104, -66], brow: 4, grim: -0.1 }),
      },
    ],
  },

  // He takes the ring off his head, and leans out against it, low and wide.
  "windup whirl": {
    pose: act({
      lift: -8,
      sinks: 6,
      near: [30, -210],
      far: [-30, -210],
      brow: 6,
    }),
    steps: 7,
    next: [
      {
        after: 8,
        steps: 11,
        ease: overshoot,
        pose: act({
          lift: 36,
          sinks: -8,
          near: [36, -292],
          far: [-36, -292],
          ring: [0, -300, 0.05],
          brow: 5,
          grim: 0.1,
        }),
      },
      {
        after: 21,
        steps: 17,
        ease: creep,
        pose: act({
          lift: -14,
          sinks: 20,
          flat: 0.06,
          lean: 20,
          nod: 0.14,
          near: [182, -128],
          far: [-176, -106],
          ring: [-196, -98, 0.15],
          brow: -2,
          grim: 0.28,
          legs: [-0.45, 0.2],
          all: { x: 10 },
        }),
      },
      {
        after: 40,
        steps: 25,
        pose: act({
          lift: -22,
          sinks: 25,
          flat: 0.1,
          lean: 34,
          nod: 0.24,
          near: [194, -118],
          far: [-170, -98],
          ring: [-206, -86, 0.2],
          brow: -4,
          grim: 0.36,
          legs: [-0.6, 0.3],
          all: { x: 16 },
        }),
      },
    ],
  },
  "strike whirl": {
    pose: act({
      lift: 10,
      sinks: 12,
      near: [188, -124],
      far: [-188, -124],
      ring: [0, RING, 0.2],
      brow: -3,
      grim: 0.3,
    }),
    steps: 1,
  },
  "rest whirl": {
    pose: act({
      lift: 12,
      near: [120, -110],
      far: [-120, -110],
      brow: 6,
      grim: -0.2,
    }),
    steps: 8,
    next: [
      {
        after: 12,
        steps: 12,
        pose: act({
          lift: -8,
          sinks: 6,
          near: [108, -64],
          far: [-108, -64],
          grim: -0.15,
        }),
      },
    ],
  },

  // One leg up, his ring high behind him, and a hand that says where it will roll.
  "windup bowl": {
    pose: act({
      lift: 6,
      near: [100, -90],
      far: [-34, -214],
      brow: 6,
    }),
    steps: 8,
    next: [
      {
        after: 10,
        steps: 20,
        ease: creep,
        pose: act({
          lift: 20,
          lean: -16,
          nod: -0.1,
          near: [176, -172],
          far: [-150, -214],
          ring: [-166, -250, GROWN],
          brow: 2,
          grim: 0.15,
          legs: [-0.9, -0.05],
          all: { turn: -0.1 },
        }),
      },
      {
        after: 34,
        steps: 29,
        pose: act({
          lift: 30,
          lean: -26,
          nod: -0.16,
          near: [176, -196],
          far: [-152, -240],
          ring: [-172, -274, GROWN],
          brow: 3,
          grim: 0.25,
          legs: [-1.25, -0.05],
          all: { turn: -0.17 },
        }),
      },
    ],
  },
  "strike bowl": {
    pose: act({
      lift: -4,
      sinks: 14,
      lean: 30,
      nod: 0.2,
      near: [172, -34],
      far: [-178, -176],
      grim: 0.3,
      legs: [-0.6, 0.6],
      all: { turn: 0.12 },
    }),
    steps: 3,
    next: [
      // His arm goes on after the ring, and nearly takes him along.
      {
        after: 4,
        steps: 7,
        ease: overshoot,
        pose: act({
          lift: 14,
          sinks: 4,
          lean: 34,
          nod: 0.16,
          near: [178, -236],
          far: [-178, -104],
          brow: 6,
          legs: [-0.1, 1.1],
          all: { turn: 0.17 },
        }),
      },
    ],
  },

  // He hangs with all of him on the line, to pull Plumb along.
  "windup plumb": {
    pose: act({ lift: 14, near: [110, -250], far: [-104, -80], brow: 8 }),
    steps: 8,
    next: [
      {
        after: 10,
        steps: 20,
        ease: creep,
        pose: act({
          lift: 10,
          sinks: 14,
          lean: -40,
          nod: -0.24,
          near: LINE,
          far: [-150, -62],
          brow: 3,
          grim: 0.2,
          legs: [-0.7, -0.2],
          all: { x: -14, turn: -0.08 },
        }),
      },
      {
        after: 34,
        steps: 28,
        pose: act({
          lift: 20,
          sinks: 22,
          lean: -66,
          nod: -0.4,
          near: [112, -248],
          far: [-166, -54],
          brow: 4,
          grim: 0.3,
          legs: [-0.95, -0.3],
          all: { x: -22, turn: -0.2 },
        }),
      },
    ],
  },
  "strike plumb": {
    pose: act({
      lift: 40,
      sinks: -6,
      near: [120, -290],
      far: [-172, -190],
      brow: 9,
    }),
    steps: 5,
  },

  // He leans back from where he will go, as far as the chain lets him.
  "windup leap": {
    pose: act({ lift: 16, lean: 16, nod: 0.14, brow: 8 }),
    steps: 7,
    next: [
      {
        after: 10,
        steps: 22,
        ease: creep,
        pose: act({
          lift: -26,
          sinks: 20,
          lean: -26,
          nod: -0.16,
          near: [140, -150],
          far: [-146, -84],
          brow: -2,
          grim: 0.28,
          legs: [-0.75, 0.05],
          all: { x: -42, turn: -0.16 },
        }),
      },
      {
        after: 34,
        steps: 26,
        pose: act({
          lift: -34,
          sinks: 24,
          flat: 0.08,
          lean: -38,
          nod: -0.24,
          near: [144, -146],
          far: [-154, -66],
          brow: -4,
          grim: 0.36,
          legs: [-1.05, 0],
          all: { x: -58, turn: -0.27 },
        }),
      },
    ],
  },
  "strike leap": {
    pose: act({
      lift: 84,
      lean: 20,
      nod: 0.1,
      flat: -0.08,
      near: [150, -300],
      far: [-146, -150],
      brow: 2,
      grim: 0.3,
      legs: [0.7, 0.9],
      all: turnedAt(0.42, MIDDLE),
    }),
    steps: 5,
    next: [
      {
        after: 15,
        steps: 12,
        pose: act({
          lift: 20,
          near: [172, -240],
          far: [-172, -240],
          brow: 8,
          sinks: 10,
          legs: [-0.5, 0.5],
          all: { turn: 0.12 },
        }),
      },
      {
        after: 29,
        steps: 7,
        pose: act({
          lift: -34,
          flat: -0.05,
          near: [128, -232],
          far: [-128, -232],
          brow: -4,
          grim: 0.35,
          legs: [-0.75, 0.75],
        }),
      },
    ],
  },
  "rest leap": LANDS,

  // He sees the hook, and then he can't help it.
  "windup hang": {
    pose: act({ lift: 12, lean: -10, nod: -0.14, brow: 10, grim: -0.15 }),
    steps: 8,
    next: [
      {
        after: 11,
        steps: 16,
        ease: creep,
        pose: act({
          lift: 84,
          sinks: -16,
          flat: -0.08,
          near: [84, -430],
          far: [-84, -430],
          brow: 11,
          grim: -0.2,
        }),
      },
      {
        after: 28,
        steps: 22,
        pose: act({
          lift: 116,
          sinks: -20,
          flat: -0.14,
          near: [70, -480],
          far: [-70, -480],
          brow: 12,
          grim: -0.22,
        }),
      },
      {
        after: 53,
        steps: 9,
        ease: easeOut,
        pose: act({
          lift: -58,
          peers: 24,
          sinks: 25,
          flat: 0.26,
          near: [178, -126],
          far: [-178, -126],
          brow: 8,
          legs: [-0.2, 0.2],
        }),
      },
    ],
  },
  "strike hang": {
    pose: act({
      lift: 88,
      sinks: -14,
      flat: -0.1,
      near: [40, -460],
      far: [-40, -460],
      brow: 10,
      legs: [0.1, -0.1],
    }),
    steps: 5,
    next: [
      {
        after: 16,
        steps: 12,
        pose: act({
          lift: 16,
          near: [24, HOOKED],
          far: [-24, HOOKED],
          brow: 9,
          legs: [0.1, -0.1],
        }),
      },
    ],
  },
  // For a while nothing is heavy.
  "strike dangles": {
    pose: act({
      lift: 14,
      near: [18, HOOKED],
      far: [-18, HOOKED],
      brow: 9,
      grim: -0.15,
      sinks: -8,
    }),
    steps: 8,
    next: [
      {
        after: 40,
        steps: 8,
        pose: act({
          lift: 24,
          near: [14, HOOKED - 2],
          far: [-164, -170],
          brow: 12,
          grim: -0.25,
          sinks: -12,
          legs: [-0.5, 0.3],
        }),
      },
      {
        after: 56,
        steps: 12,
        pose: act({
          lift: 34,
          near: [12, HOOKED - 6],
          far: [-176, -226],
          brow: 13,
          grim: -0.3,
          sinks: -16,
          legs: [-0.2, 0.6],
        }),
      },
    ],
  },
  "strike drops": {
    pose: act({
      lift: -30,
      flat: -0.05,
      near: [110, -250],
      far: [-110, -250],
      brow: 10,
      grim: -0.25,
      legs: [-0.75, 0.75],
    }),
    steps: 8,
  },
  "rest hang": LANDS,

  rest: {
    pose: act({
      lift: -8,
      sinks: 6,
      near: [108, -64],
      far: [-108, -64],
      brow: -3,
      grim: -0.15,
    }),
    steps: 12,
  },
  "rest thrown": {
    pose: act({
      lift: 46,
      near: [176, -250],
      far: [-176, -250],
      brow: 11,
      grim: -0.25,
      legs: [-0.5, 0.5],
    }),
    steps: 6,
  },
  // Everything else can wait.
  "rest hugs": {
    pose: act({
      lift: -10,
      sinks: 8,
      nod: 0.08,
      near: [36, -54],
      far: [-36, -50],
      isNearUp: true,
      isFarUp: true,
      brow: 5,
      grim: -0.3,
    }),
    steps: 9,
  },
  // Bent over, with both hands on his knees, and his lid rattles with every breath.
  "rest spent": {
    pose: act({
      lift: -6,
      sinks: 12,
      flat: 0.04,
      lean: 20,
      nod: 0.16,
      near: [84, -40],
      far: [-70, -40],
      brow: 4,
      grim: -0.3,
      legs: [-0.2, 0.2],
    }),
    steps: 14,
  },
  // In the floor up to his belly, and his arms look for something to hold on to.
  "rest stuck": {
    pose: {
      ...act({
        lift: 26,
        near: [172, -190],
        far: [-172, -190],
        brow: 11,
        grim: -0.25,
      }),
      nearLeg: { wide: -1, tall: -1 },
      farLeg: { wide: -1, tall: -1 },
    },
    steps: 4,
  },
  // He has slid down into himself, as up is down now.
  "rest over": {
    pose: act({
      lift: -18,
      near: [176, -140],
      far: [-176, -140],
      brow: 3,
      legs: [-0.35, 0.35],
    }),
    steps: 8,
  },
}

/** When each of him last turned round, as he does that with his feet, and his head last. */
const turnings = new WeakMap<Foe, { facing: number; at: number }>()
const sinceTurn = (foe: Foe, time: number) => {
  const last = turnings.get(foe)
  if (last?.facing === foe.facing) return time - last.at
  turnings.set(foe, { facing: foe.facing, at: last ? time : -100 })
  return last ? 0 : 100
}
const TURNS_FOR = 16

const HIDDEN = { wide: -1, tall: -1 }
const SHOWN = {}
/** Three of the little ones can be seen in him, and a fourth as soon as there is room. */
const PEEPS = [0, 1, 2, 3] as const
const PEEP_AT = [-52, 46, -4, 22] as const
const peep = (i: number) => `peep${i}`

/** All of them in one. It is made anew in each step, so it copies as little as it can. */
const add = (...all: readonly Pose[]): Pose => {
  const sum: Record<string, Record<string, number>> = {}
  for (const pose of all) {
    for (const part in pose) {
      const own = (sum[part] ??= {})
      const place: Record<string, number | undefined> = pose[part]
      for (const name in place) own[name] = (own[name] ?? 0) + (place[name] ?? 0) // prettier-ignore
    }
  }
  return sum
}

/** How far his lid is lifted by his breath, or by what he has in him. */
const breathOf = (foe: Foe, time: number): number => {
  const { attack, mood, moodSteps } = foe
  if (attack === "spent") {
    // Up at once, so that the light in him is seen, and down with a clap.
    const part = (moodSteps % 26) / 26
    return part < 0.3 ? 62 * Math.sin((part / 0.6) * Math.PI) : 62 * (1 - easeIn((part - 0.3) / 0.7)) // prettier-ignore
  }
  if (attack === "wake") {
    const part = (time % 84) / 84
    const isAsleep = moodSteps < WAKE_STEPS - 64
    return isAsleep ? 13 * Math.sin(Math.min(1, part * 1.5) * Math.PI) ** 2 : 0
  }
  if (attack === "crack")
    return moodSteps > 9 && moodSteps < 42 ? Math.sin(time * 0.55) * 11 : 0
  if (attack === "stuck") return Math.sin(time / 5) * 9
  if (attack === "ounces" && mood === "strike") {
    const since = (moodSteps + 12) % 13
    return since < 5 ? 26 * (1 - since / 5) : 0
  }
  if (attack === "ounces" && mood === "windup") {
    return moodSteps > 13 ? Math.sin(time * 0.55) * 3 : Math.sin(time * 1.3) * 3
  }
  return 3 + Math.sin(time / 26) * 3
}

/** What his ring does as it goes round him, and his face, as he turns with it. */
const whirls = (steps: number): Pose => {
  const turn = steps * ORBIT.speed
  const way = turn + Math.PI
  const [aside, deep] = [Math.cos(way), Math.sin(way)]
  const isBefore = deep > 0
  const ring = {
    x: aside * ORBIT.aside,
    y: ORBIT.y - RING + deep * ORBIT.deep,
  }
  const isSeen = Math.abs(aside) > 0.16
  const held = { wide: (aside * ORBIT.aside) / LEASH - 1, turn: deep * aside * 0.1 } // prettier-ignore
  const face = Math.cos(turn)
  const round = { x: Math.sin(turn) * 50, wide: face > 0.2 ? face - 1 : -1 }
  const grows = Math.min(0, steps / 4 - 1)
  /** It is as large as when it rolls, and a little more so as it comes by. */
  const size = { wide: GROWN + deep * 0.12, tall: GROWN + deep * 0.12 }
  return {
    handle: isBefore ? { ...ring, ...HIDDEN } : { ...ring, ...size },
    ringAhead: isBefore ? { ...ring, ...size } : HIDDEN,
    hinge: {
      x: -Math.sin(turn) * 50,
      wide: face < -0.2 ? -face - 1 : -1,
    },
    leash: isBefore && isSeen ? held : HIDDEN,
    leashBehind: isBefore || !isSeen ? HIDDEN : held,
    arc: { wide: grows, tall: isBefore ? 0.2 : -0.35 },
    arcBehind: { wide: grows, tall: isBefore ? -0.35 : 0.2 },
    eyes: round,
    mouth: round,
    leftBrow: { ...round, x: round.x - face * 4 },
    rightBrow: { ...round, x: round.x + face * 4 },
    crescent: round,
    all: { x: -aside * 7, turn: -aside * 0.045 },
    nearLeg: { y: -Math.max(0, aside) * 7 },
    farLeg: { y: -Math.max(0, -aside) * 7 },
  }
}
const STILL: Pose = {
  hinge: HIDDEN,
  ringAhead: HIDDEN,
  leash: HIDDEN,
  leashBehind: HIDDEN,
  arc: HIDDEN,
  arcBehind: HIDDEN,
}
/** His ring jumps back onto his head, and he can't look straight yet. */
const RETURNS = 9
const dizzy = (steps: number): Pose => {
  const part = Math.max(0, 1 - steps / RETURNS)
  const fades = Math.exp(-steps / 12)
  return {
    ...STILL,
    handle: {
      x: ORBIT.aside * part,
      y: (ORBIT.y - RING) * part - Math.sin(part * Math.PI) * 120,
      turn: part * 6,
    },
    all: { turn: Math.sin(steps / 4) * 0.09 * fades },
    head: { turn: Math.sin(steps / 4 + 1) * 0.1 * fades },
  }
}

/** His heart, and all the other light that is in him. */
const lightOf = (foe: Foe, time: number): Pose => {
  const { mood, attack, moodSteps, cracks } = foe
  const beat = Math.sin(time / 34) * 0.03 * (cracks + 1)
  const left = windupLeft(foe)
  const isLast = left <= LAST_SIGN
  const sign = isLast ? Math.min(1, (LAST_SIGN + 1 - left) / 4) : 0
  const after =
    mood === "strike" && moodSteps < 8 && attack in ATTACKS
      ? 1 - moodSteps / 8
      : 0
  const shines = Math.max(sign, after)
  const swells = shines * 0.22 + (isLast ? Math.sin(time * 1.1) * 0.05 : 0)
  const falls = isFalling(foe) || (attack === "thrown" && foe.vy > 4)
  const isFast = Math.abs(foe.vy) > 12 && heftOf(foe).isUp
  const speed = clamp01((Math.abs(foe.vy) - 9) / 14)
  return {
    crescent: { wide: beat + swells, tall: beat + swells },
    flare:
      shines > 0
        ? { wide: beat + shines * 1.32 - 1, tall: beat + shines * 1.32 - 1 }
        : HIDDEN,
    streaks: isFast
      ? foe.vy > 0
        ? { y: -130, tall: speed - 1 }
        : { y: -40, tall: -speed - 1 }
      : HIDDEN,
    sole:
      falls && attack !== "thrown" ? { tall: Math.sin(time) * 0.12 } : HIDDEN,
  }
}

/** The little ones that are still in him, and look out. */
const peepsOf = (foe: Foe, time: number): Pose => {
  const { attack, mood, moodSteps } = foe
  const isOpen = attack === "ounces" && mood !== "rest"
  const { left } = heftOf(foe)
  return Object.fromEntries(
    PEEPS.map((i) => {
      if (!isOpen || i >= left) return [peep(i), HIDDEN]
      const up = mood === "strike" ? 1 : clamp01((moodSteps - 15 - i * 5) / 7)
      const hop = Math.abs(Math.sin(time * 0.16 + i * 1.3)) * 13 * up
      return [
        peep(i),
        {
          y: 46 - 46 * easeOut(up) - hop,
          turn: Math.sin(time * 0.2 + i) * 0.1,
        },
      ]
    }),
  )
}

/** What he does by the way, so that he is never only a picture. */
const habits = (foe: Foe, time: number): Pose => {
  const { attack, mood, moodSteps } = foe
  const turned = sinceTurn(foe, time)
  const turning =
    turned < TURNS_FOR && !heftOf(foe).isUp
      ? (() => {
          const part = turned / TURNS_FOR
          const late = Math.sin(part * Math.PI)
          return add(raised(late * 14, true), {
            all: { wide: -0.3 * (1 - part) ** 2, turn: -late * 0.07 },
            head: { x: -26 * (1 - part) ** 2 },
            nearLeg: { y: -Math.max(0, Math.sin(part * 9)) * 9 },
            farLeg: { y: -Math.max(0, -Math.sin(part * 9)) * 9 },
          })
        })()
      : SHOWN
  const reaches =
    attack === "hang" && mood === "windup" && moodSteps > 20 && moodSteps < 53
      ? Math.sin(time / 3.4)
      : 0
  /** He tugs at the line, and sits down on every tug. */
  const tugs =
    attack === "plumb" && mood === "windup" && moodSteps > 14
      ? Math.sin(moodSteps / 3.2) * 7
      : 0
  /** What is at the end of an arm comes after it. */
  const drag = Math.max(-0.4, Math.min(0.4, foe.vy * 0.016))
  const snores = attack === "spent" ? moodSteps % 26 : -1
  const isPuffing = snores >= 1 && snores < 22
  return add(turning, {
    // He grabs at the hook, with one hand and then the other, and treads on his toes.
    belly: { x: tugs * 0.4 },
    drum: { x: tugs * 0.7 },
    nearFore: { turn: heftOf(foe).isUp && attack !== "hang" ? drag : 0 },
    farFore: { turn: heftOf(foe).isUp && attack !== "hang" ? -drag : 0 },
    nearArm: { y: -reaches * 11 },
    farArm: { y: reaches * 11 },
    head: { x: tugs, turn: reaches * 0.05 },
    puff: isPuffing
      ? {
          x: snores * 4,
          y: -snores * 1.6,
          wide: snores * 0.06 - (snores > 15 ? (snores - 15) * 0.3 : 0),
          tall: snores * 0.05 - (snores > 15 ? (snores - 15) * 0.3 : 0),
        }
      : HIDDEN,
  })
}

/**
 * The counterweight of the moon. It fell from its line one night, and nobody has come
 * to look for it. It weighs a hundred of whatever there is.
 */
export const hundredwight: FoeGlass = {
  /** He is iron and gives no ground, but he rings like a bell, and his head sits loose. */
  takes: LORDLY,
  winces: ({ flung }) => ({
    head: { y: -Math.abs(flung(1)) * 17, turn: flung(1) * 0.13 },
    handle: { turn: flung(3) * 0.35 },
    belly: { x: flung() * 5, turn: flung() * 0.04 },
    drum: { x: flung(1) * 7 },
    nearArm: { turn: -flung(2) * 0.55 },
    farArm: { turn: -flung(3) * 0.55 },
    leftBrow: { y: -Math.abs(flung(1)) * 12 },
    rightBrow: { y: -Math.abs(flung(2)) * 12 },
  }),
  scale: 1,
  scatters: 2.4,
  gives: 0.7,
  glow: { color: MOON, floor: "#ffd890" },
  acts: (foe) => {
    const { attack, mood } = foe
    const { idea, isUp, left } = heftOf(foe)
    // He is awake already if he has something to show.
    if (attack === "wake" && idea) return `shows ${idea}`
    if (attack !== "hang" || mood !== "strike" || !isUp) return attack
    if (isFalling(foe)) return "drops"
    return left > 0 ? "hang" : "dangles"
  },
  parts: {
    streaks: { isLost: true, light: MOON, shine: 0.25, glass: streaks },
    arcBehind: {
      isLost: true,
      at: [0, ORBIT.y],
      light: "#ffb640",
      shine: 0.4,
      glass: arcs.back,
    },
    leashBehind: { isLost: true, at: [0, ORBIT.y], glass: leash },
    farLeg: {
      isLost: true,
      at: [-44, -36],
      late: 0.16,
      points: Math.PI / 2,
      glass: leg,
    },
    nearLeg: {
      isLost: true,
      at: [42, -36],
      late: 0.16,
      points: Math.PI / 2,
      glass: leg,
    },
    handle: { isLost: true, at: [0, RING], glass: handle },
    chain: {
      isLost: true,
      on: "handle",
      at: [24, 6],
      late: 0.55,
      hangs: true,
      glass: chain,
    },
    core: { isLost: true, at: [0, NECK], glass: core },
    drum: { isLost: true, at: [0, -121], glass: drum },
    head: { isLost: true, at: [0, NECK], glass: head },
    secondCrack: {
      isLost: true,
      on: "head",
      glass: crackOf([80, -58, 62, -46, 70, -28, 50, -14, 54, 2]),
    },
    mouth: {
      isLost: true,
      on: "head",
      at: [10, -22],
      wears: (foe) => faceNow(MOUTHS, foe),
      looks: { ...mouths, idle: mouths.sad },
    },
    eyes: {
      isLost: true,
      on: "head",
      at: [10, -47],
      blinks: true,
      wears: (foe) =>
        windupLeft(foe) <= LAST_SIGN ? "lit" : faceNow(EYES, foe),
      looks: {
        idle: eyes("tired"),
        lit: eyes("wide", true),
        hurt: eyes("shut"),
        ...Object.fromEntries(
          (["tired", "calm", "sly", "shut", "wide", "angry", "dazed"] as const).map((look) => [look, eyes(look)]), // prettier-ignore
        ),
      },
    },
    leftBrow: {
      isLost: true,
      on: "head",
      at: [-20, -65],
      late: 0.1,
      glass: brows.left,
    },
    rightBrow: {
      isLost: true,
      on: "head",
      at: [40, -65],
      late: 0.1,
      glass: brows.right,
    },
    ...Object.fromEntries(
      PEEPS.map((i) => [
        peep(i),
        {
          isLost: true,
          at: [PEEP_AT[i], -134] as const,
          glass: ounce(i % 2 ? "calm" : "wide"),
        },
      ]),
    ),
    belly: { isLost: true, glass: belly },
    sole: { isLost: true, on: "belly", light: MOON, shine: 0.8, glass: sole },
    hinge: { isLost: true, at: [0, -106], glass: hinge },
    firstCrack: {
      isLost: true,
      on: "belly",
      glass: crackOf([-92, -104, -70, -98, -74, -80, -50, -70, -54, -50]),
    },
    flare: {
      isLost: true,
      on: "belly",
      at: [0, -84],
      light: MOON,
      shine: 0.9,
      glass: flare,
    },
    crescent: {
      isLost: true,
      on: "belly",
      at: [0, -84],
      hops: 0.1,
      glass: crescent,
    },
    /** The little one that has come home. It is behind his hands, and before his heart. */
    hugged: {
      isLost: true,
      on: "belly",
      at: [0, -84],
      hops: 0.2,
      glass: ounce("calm"),
    },
    firstOunce: {
      isLost: true,
      at: [-60, -208],
      hops: 0.5,
      glass: ounce("wide"),
    },
    secondOunce: {
      isLost: true,
      at: [60, -208],
      hops: 0.7,
      glass: ounce("calm"),
    },
    puff: { isLost: true, at: [76, -150], glass: puff },
    farArm: {
      isLost: true,
      at: [-SHOULDER.x, SHOULDER.y],
      glass: arm,
    },
    farFore: {
      isLost: true,
      on: "farArm",
      at: [0, ARM.upper],
      wears: handOf,
      looks: { idle: fist, open },
    },
    nearArm: {
      isLost: true,
      at: [SHOULDER.x, SHOULDER.y],
      glass: arm,
    },
    nearFore: {
      isLost: true,
      on: "nearArm",
      at: [0, ARM.upper],
      wears: nearHandOf,
      looks: { idle: fist, open },
    },
    leash: { isLost: true, at: [0, ORBIT.y], glass: leash },
    arc: {
      isLost: true,
      at: [0, ORBIT.y],
      light: "#ffb640",
      shine: 0.4,
      glass: arcs.front,
    },
    ringAhead: { isLost: true, at: [0, RING], glass: handle },
    hole: { isLost: true, glass: splinters },
  },
  // Nothing of him flies about: `moonrise.ts` shows where he goes.
  poses,
  stirs({ foe, time }) {
    const { attack, mood, moodSteps, cracks } = foe
    const { isBare, idea } = heftOf(foe)
    const part = overNow(foe)
    const isOver = attack === "over" || attack === "thrown"
    const isWhirling = attack === "whirl" && mood === "strike"
    const isStuck = attack === "stuck"
    const isHugging = attack === "hugs"
    const isHanging = attack === "hang" && mood === "strike" && !isFalling(foe)
    const isDangling = isHanging && heftOf(foe).left === 0
    const isTwirling = attack === "wake" && idea === "bowls"
    const isLaden = cracks === 1
    const kick = Math.sin(time / 3.1) * 0.42 * part
    const flail = isStuck
      ? Math.sin(time / 4) * 0.35
      : isOver
        ? Math.sin(time / 3.6) * 0.3 * part
        : 0
    /** He strains against himself, a little more all the time. */
    const shiver =
      attack === "crack"
        ? Math.sin(time * 1.9) * 2.4
        : mood === "windup"
          ? Math.sin(time * 1.7) * Math.min(1.6, moodSteps * 0.025)
          : 0
    const sways = isHugging
      ? { turn: Math.sin(time / 9) * 0.06 }
      : isStuck
        ? { turn: Math.sin(time / 8) * 0.05, y: SINKS }
        : isDangling
          ? turnedAt(Math.sin(moodSteps / 8) * 0.09, HOOKED)
          : isHanging
            ? { y: 0 }
            : turnedAt(Math.PI * part, MIDDLE)
    /** It turns about its finger, and is never seen from its edge alone. */
    const twirl = 0.62 + 0.38 * Math.cos(time * 0.13)
    const ring: Pose = isWhirling
      ? whirls(moodSteps)
      : attack === "whirl" && mood === "rest"
        ? dizzy(moodSteps)
        : {
            ...STILL,
            handle: isBare
              ? HIDDEN
              : isTwirling
                ? { wide: (1 + GROWN) * twirl - 1, tall: GROWN }
                : { x: 24 * part, y: 30 * part, turn: 1.2 * part },
          }
    return add(
      raised(breathOf(foe, time), attack !== "whirl" && attack !== "bowl"),
      ring,
      lightOf(foe, time),
      peepsOf(foe, time),
      habits(foe, time),
      {
        all: { x: shiver },
        nearArm: { turn: -flail },
        farArm: { turn: -flail },
        nearLeg: { turn: kick + (isDangling ? Math.sin(time / 7) * 0.25 : 0) },
        farLeg: {
          turn:
            -Math.sin(time / 3.1 + 1.4) * 0.42 * part +
            (isDangling ? Math.sin(time / 7 + 1) * 0.25 : 0),
        },
        firstCrack: cracks > 0 ? SHOWN : HIDDEN,
        secondCrack: cracks > 1 ? SHOWN : HIDDEN,
        firstOunce: isLaden ? { turn: Math.sin(time / 9) * 0.1 } : HIDDEN,
        secondOunce: isLaden ? { turn: Math.sin(time / 7 + 2) * 0.12 } : HIDDEN,
        hugged: isHugging
          ? { wide: 0.5, tall: 0.5, y: Math.sin(time / 9) * 3 }
          : HIDDEN,
        hole: isStuck ? { y: -SINKS } : HIDDEN,
      },
      { all: { y: LIES * part, ...SHOWN } },
      { all: sways },
    )
  },
  splinters: SPLINTERS,
}
