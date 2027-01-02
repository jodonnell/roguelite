import { CREAK_STEPS } from "@/src/sim/heroes/knacks/door/slam"
import { kindOfDoor } from "@/src/sim/heroes/knacks/door/kind"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import {
  along,
  alongLines,
  between,
  line,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { gladEye, NIGHT } from "./faces"
import type { HeroGlass } from "./figure"
import { type Hung, type Life, through } from "./life"
import { overshoot } from "../pose"
import {
  aim,
  blend,
  type Change,
  fallenWith,
  hold,
  holdBoth,
  UPRIGHT,
  uppercut,
  type Moves,
  once,
} from "./moves"

const COAT = { color: "#d8682c", deep: "#5a143e", high: "#ffc06a" } as const
const DARK_COAT = "#8a3428"
const BRASS = "#e8b84a"
const BRASS_DEEP = "#7a3a30"
const BRASS_HIGH = "#fff2a8"
const WOOD = { color: "#2c9c8c", deep: "#1c2468", high: "#a8f4c0" }
const FRAME = "#6a4a9c"
const WHISKER = { color: "#e4dcd0", deep: "#5a5a9c", high: "#fffbe4" }

/** The door goes on so far to each side of the hand that holds it. */
const UNDER = 60
const OVER = 128
const HALF = 54
export const DOOR_UNDER = UNDER

/** Straight up from its foot to here, and round above. */
const SPRING = OVER - HALF

/** An outline of the door, this much smaller all round but at its foot. */
const arch = (less: number, foot: number): number[] => {
  const round = HALF - less
  const corners = [foot, -round, SPRING, -round]
  for (let i = 1; i < 8; i += 1) {
    const turn = -Math.PI / 2 + (i / 8) * Math.PI
    corners.push(SPRING + Math.cos(turn) * round, Math.sin(turn) * round)
  }
  return [...corners, SPRING, round, foot, round]
}

const plate = { deep: BRASS_DEEP, high: BRASS_HIGH, round: 5 }

/** It lies along the x axis, with its foot on the left. */
export const door: Glass = [
  {
    points: arch(0, -UNDER),
    colors: [FRAME],
    isSharp: true,
    outer: 6,
    painted: {
      deep: "#241050",
      high: "#c8a8ff",
      round: 10,
      strokes: along(arch(5, -UNDER), 24, (x, y) => {
        // The stones of the arch that it once stood in.
        const [far, across] = x > SPRING ? [x - SPRING, y] : [0, y]
        const long = Math.max(1, Math.hypot(far, across))
        const [a, b] = [(far / long) * 7, (across / long) * 7]
        return line([x - a, y - b, x + a, y + b], 2, { strength: 0.6 })
      }),
    },
  },
  {
    points: arch(13, -UNDER + 5),
    colors: [WOOD.color],
    isSharp: true,
    light: 1.12,
    outer: 4,
    inner: 2.6,
    // Three planks.
    cut: (_, y) => Math.floor((y + 14) / 28),
    painted: {
      ...WOOD,
      round: 20,
      hatch: 0.08,
      grain: 0,
      strokes: [
        ...[-28, 0, 28].flatMap((y, i) =>
          [-7, 1, 8].map((aside, k) =>
            line(
              [
                -50,
                y + aside,
                -10 + i * 9,
                y + aside + (k - 1) * 2.4,
                40 - k * 14,
                y + aside,
                112 - Math.abs(y) * 0.6 - k * 8,
                y + aside - 1,
              ],
              1.6,
              { paint: "#143a58", strength: 0.6 },
            ),
          ),
        ),
        // Where it was kicked, year after year.
        wash([-50, -30, -48, 0, -50, 30], 16, 0.45),
        wash([60, 33, 96, 20, 110, 2], 7, 0.45, "light"),
      ],
    },
  },
  // Two bands of brass, from the hinges on.
  ...[-32, 40].map((x) => ({
    points: [x - 7, -46, x + 7, -46, x + 5, 16, x, 28, x - 5, 16],
    colors: [BRASS],
    isSharp: true,
    outer: 3.6,
    painted: {
      ...plate,
      strokes: [-36, -16, 4].map((y) =>
        spot(round(x, y, 2.4), "ink", { strength: 0.8 }),
      ),
    },
  })),
  {
    // There is light behind it, wherever it stands.
    points: round(80, 0, 15),
    colors: ["#ffe08a"],
    light: 1.7,
    outer: 4.5,
    painted: {
      deep: "#ff9a3a",
      high: "#fffbd8",
      strokes: [
        line([65, 0, 95, 0], 2.4, { width: [2.4] }),
        line([80, -15, 80, 15], 2.4, { width: [2.4] }),
      ],
    },
  },
  {
    points: round(2, 29, 10),
    colors: [BRASS],
    light: 1.2,
    outer: 3.4,
    painted: {
      ...plate,
      strokes: [spot(round(3, 29, 3.4), "ink"), line([2, 29, -6, 29], 3)],
    },
  },
]

/** Bent under it, with the door on his back. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const bob = Math.abs(lift)
  // It comes down a little after he does, and rocks from one shoulder to the other.
  const late = Math.abs(Math.cos(stride - 0.9))
  return {
    lean: 0.17 + (1 - bob) * 0.05,
    tall: 0.93 + bob * 0.08,
    bodyY: 11 - bob * 15,
    bodyTurn: 0.08 + swing * 0.06,
    helmY: (1 - late) * 4,
    helmTurn: -0.14 - swing * 0.07,
    ...hold(-25, -74 - late * 13, -2.02 + Math.sin(stride - 0.9) * 0.09),
    nearHandX: 10 + swing * 5,
    nearHandY: -96,
    farHandX: -44 + swing * 16,
    farHandY: -60 - bob * 8,
    nearLegX: 12 + swing * 21,
    nearLegY: -Math.max(0, lift) * 19,
    nearLegTurn: -swing * 0.95,
    farLegX: -10 - swing * 21,
    farLegY: -Math.max(0, -lift) * 19,
    farLegTurn: swing * 0.95,
  }
}

/** It is wide, and the air holds it, until it doesn't. */
const slam = (part: number) => 1 - (1 - part) ** 6

/** He sits on it as on a sledge, and points with the key: that way! */
const sledging = (time: number, isAir: boolean): Change => {
  const jolt = isAir ? 0 : Math.sin(time * 1.3) * 2.4
  const sway = Math.sin(time * 0.31)
  return {
    lean: (isAir ? -0.3 : -0.16) + sway * 0.05,
    y: -6 + jolt,
    bodyY: 14 - jolt,
    bodyTurn: -sway * 0.07,
    helmTurn: 0.08 + sway * 0.06,
    ...hold(68, -88 - jolt, -0.2 + Math.sin(time * 0.5) * 0.1),
    farHandX: -42 + sway * 12,
    farHandY: -138 + jolt * 3,
    nearLegX: 26,
    nearLegY: -8,
    nearLegTurn: -1.1 + Math.sin(time * 0.6) * 0.1,
    farLegX: 12,
    farLegY: -10,
    farLegTurn: -1.25 - Math.sin(time * 0.6) * 0.1,
  }
}

/** As he stands, with the door at his back. */
const AT_DOOR: Change = {
  ...hold(-36, -60, -Math.PI / 2 - 0.02),
  nearLegX: 14,
  farLegX: -14,
  nearHandX: 32,
  nearHandY: -44,
  farHandX: -44,
  farHandY: -60,
}

/** Off he goes, arms first: it is his door that doesn't want to. */
const RISING: Change = {
  lean: 0.1,
  tall: 1.07,
  bodyTurn: -0.08,
  helmTurn: -0.16,
  ...hold(-28, -76, -2.02),
  nearHandX: 54,
  nearHandY: -124,
  farHandX: -34,
  farHandY: -70,
  nearLegX: 24,
  nearLegY: -16,
  nearLegTurn: -0.75,
  farLegX: -20,
  farLegY: 2,
  farLegTurn: 0.85,
}
/** He holds it over his head, and it carries him, or so he believes. */
const falling = (time: number): Change => ({
  lean: Math.sin(time * 0.19) * 0.12,
  tall: 1.04,
  helmTurn: -0.2,
  bodyTurn: -Math.sin(time * 0.19) * 0.06,
  ...holdBoth(-6, -196, -0.12 + Math.sin(time * 0.19 - 0.6) * 0.14),
  farHandX: -26,
  farHandY: -128,
  nearHandX: 40,
  nearHandY: -128,
  nearLegX: 16,
  nearLegY: -4,
  nearLegTurn: -0.2 + Math.sin(time * 0.42) * 0.45,
  farLegX: -16,
  farLegY: -6,
  farLegTurn: 0.2 + Math.sin(time * 0.42) * 0.45,
})

/** With so much of his rest left after he burst out he takes the door back onto his back. */
const PUTS_AWAY = 34

const byKnack: Moves["knack"] = ({ hero }, { time, stride }) => {
  if (hero.knack?.of !== "doorward") return null
  if (hero.move === "knack" && hero.knack.ride)
    return aim("sledging", 5, overshoot, sledging(time, !hero.isGrounded))
  const { move, spellRest, isGrounded, vx, vy } = hero
  const isOut = move === "free" && !hero.knack.door && spellRest > 0
  if (!isOut || spellRest > PUTS_AWAY) return null
  if (!isGrounded)
    return aim("air", 9, overshoot, vy < 0 ? RISING : falling(time))
  return Math.abs(vx) > 1
    ? aim("run", 9, overshoot, running(stride))
    : aim("put away", 11, overshoot, AT_DOOR)
}

const moves: Partial<Moves> = {
  knack: byKnack,
  // He stands before his door, as he has for forty years.
  idle: (time) => {
    const breath = Math.sin(time * 0.05)
    return {
      // His chest fills, his shoulders rise, and his chin comes after.
      bodyY: 1 + breath * 2.4,
      tall: 1 + breath * 0.012,
      helmY: Math.sin(time * 0.05 - 0.9) * 1.8,
      helmTurn: -0.04 + Math.sin(time * 0.05 - 0.9) * 0.025,
      nearLegX: 14,
      farLegX: -14,
      ...hold(-36, -60, -Math.PI / 2 - 0.02),
      nearHandX: 32,
      nearHandY: -44 + breath * 2,
      farHandX: -44,
      farHandY: -60 + breath,
    }
  },
  running,
  stride: 136,
  // His heels skid, the door goes on without him, and he holds on to it.
  stopping: {
    lean: -0.16,
    tall: 0.93,
    bodyY: 8,
    bodyTurn: 0.1,
    helmTurn: 0.16,
    nearHandX: 46,
    nearHandY: -74,
    nearLegX: 38,
    nearLegTurn: -0.5,
    farLegX: -8,
    farLegTurn: -0.2,
  },
  turning: {
    lean: 0.2,
    tall: 0.9,
    bodyY: 9,
    bodyTurn: 0.04,
    helmTurn: 0.02,
    nearLegX: 26,
    nearLegTurn: -0.55,
    nearLegY: 0,
    farLegX: -36,
    farLegTurn: 0.6,
    farLegY: 0,
  },
  // Down on his hams under it, whiskers on his knees.
  landedHard: {
    tall: 0.86,
    lean: 0.02,
    bodyY: 22,
    bodyTurn: 0.08,
    helmY: 7,
    helmTurn: 0.14,
    ...hold(-34, -58, -1.84),
    nearHandX: 52,
    nearHandY: -34,
    farHandX: -62,
    farHandY: -74,
    nearLegX: 36,
    nearLegTurn: -0.45,
    farLegX: -36,
    farLegTurn: 0.45,
  },
  rising: RISING,
  // For a moment neither he nor the door weighs anything.
  top: {
    lean: -0.02,
    tall: 1.02,
    bodyY: -4,
    helmTurn: 0.1,
    ...holdBoth(-22, -138, -1.3),
    nearHandX: 46,
    nearHandY: -112,
    nearLegX: 22,
    nearLegY: -18,
    nearLegTurn: -0.95,
    farLegX: -18,
    farLegY: -14,
    farLegTurn: 0.5,
  },
  falling,
  // At his back there is always the door. He sits down against it, and his whiskers fly up.
  hurt: {
    lean: -0.26,
    tall: 0.9,
    bodyX: -10,
    bodyY: 10,
    bodyTurn: 0.16,
    helmX: -5,
    helmTurn: -0.42,
    ...hold(-38, -66, -1.9),
    nearHandX: 72,
    nearHandY: -118,
    farHandX: -72,
    farHandY: -104,
    nearLegX: 38,
    nearLegY: -14,
    nearLegTurn: -1,
    farLegX: 2,
    farLegTurn: -0.35,
  },
  // First his head flies back, then his chin comes down, and he feels for the floor.
  reeling: (steps) =>
    steps < 8
      ? {}
      : {
          lean: -0.12,
          bodyTurn: 0.14,
          helmX: 2,
          helmTurn: 0.14,
          nearHandX: 54,
          nearHandY: -66,
          nearLegY: -3,
          nearLegTurn: -0.5,
        },
  // He bounces once, and his boots come down after him.
  settling: (steps) => {
    const hop = once((steps - 11) / 11)
    return {
      y: -52 - hop * 16,
      nearLegTurn: 0.5 - hop * 0.9 - once((steps - 2) / 14) * 0.9,
      farLegTurn: 0.35 - hop * 0.6 - once((steps - 5) / 14) * 0.7,
    }
  },
  // Shoulder to it, and through.
  dashing: {
    lean: 0.24,
    tall: 0.92,
    ...hold(54, -58, -1.5),
    farHandX: 30,
    farHandY: -78,
    nearLegX: -4,
    nearLegY: -4,
    nearLegTurn: 0.8,
    farLegX: -34,
    farLegY: -8,
    farLegTurn: 1.1,
  },
  swings: [
    {
      windup: {
        lean: -0.2,
        tall: 1.06,
        bodyTurn: -0.14,
        helmTurn: 0.14,
        ...holdBoth(-14, -130, -2.72),
        nearLegX: 36,
        nearLegY: -16,
        nearLegTurn: -0.75,
      },
      // Flat down on them, like a swatter.
      cuts: [
        {
          lean: 0.18,
          tall: 0.88,
          bodyX: 8,
          bodyY: 5,
          bodyTurn: 0.12,
          ...holdBoth(72, -78, -0.18),
          nearLegX: 42,
          nearLegTurn: -0.4,
          farLegX: -36,
          farLegTurn: 0.5,
          helmTurn: -0.1,
        },
      ],
      ease: slam,
      // It jumps up from the floor once, and his heels with it.
      rest: {
        lean: 0.24,
        tall: 0.94,
        bodyX: 12,
        bodyY: 2,
        bodyTurn: 0.14,
        helmTurn: 0.1,
        ...holdBoth(66, -84, -0.3),
        nearLegX: 42,
        nearLegTurn: -0.35,
        farLegX: -34,
        farLegY: -12,
        farLegTurn: 0.85,
      },
    },
    {
      windup: {
        lean: -0.08,
        tall: 0.94,
        bodyX: -10,
        bodyTurn: -0.2,
        ...holdBoth(-30, -78, -3),
        nearLegX: 30,
        nearLegTurn: -0.3,
        farLegX: -34,
      },
      // Then round, as if somebody had slammed it in their faces.
      cuts: [
        {
          lean: 0.06,
          tall: 1.04,
          bodyX: 10,
          ...holdBoth(72, -88, -0.42 - Math.PI * 2),
          nearLegX: 38,
          nearLegTurn: -0.3,
          farLegX: -38,
          farLegY: -4,
          farLegTurn: 0.6,
          helmTurn: -0.08,
        },
      ],
      ease: slam,
      // It wants to go on round, and pulls him up on his toes.
      rest: {
        lean: -0.04,
        tall: 1.08,
        bodyX: 12,
        bodyTurn: -0.14,
        helmTurn: 0.12,
        ...holdBoth(56, -110, -0.86 - Math.PI * 2),
        nearLegX: 36,
        nearLegTurn: -0.2,
        farLegX: -32,
        farLegY: -10,
        farLegTurn: 0.8,
      },
    },
  ],
  // As a hatch that somebody has sat down on: from his knees, and up with it.
  highSwing: {
    windup: {
      lean: -0.05,
      tall: 0.86,
      bodyY: 12,
      bodyTurn: -0.12,
      ...holdBoth(-30, -62, -4.1),
      nearLegX: 34,
      nearLegTurn: -0.5,
      farLegX: -34,
      farLegTurn: 0.4,
    },
    cuts: [
      {
        lean: -0.04,
        tall: 1.14,
        helmTurn: -0.2,
        ...holdBoth(8, -156, UPRIGHT),
        nearHandX: 22,
        nearHandY: -146,
        nearLegX: 30,
        nearLegTurn: -0.2,
        farLegX: -30,
        farLegTurn: 0.2,
      },
    ],
    ease: uppercut,
    // He holds it up there for a moment, and looks out from under it.
    rest: {
      lean: -0.1,
      tall: 1.04,
      bodyY: 4,
      helmTurn: -0.3,
      ...holdBoth(2, -148, UPRIGHT - 0.14),
      nearLegX: 30,
      nearLegTurn: -0.25,
      farLegX: -32,
      farLegTurn: 0.3,
    },
  },
  plunging: {
    tall: 1.06,
    nearLegX: 24,
    nearLegY: -26,
    nearLegTurn: -0.9,
    farLegX: -16,
    farLegY: -22,
    farLegTurn: 0.7,
    ...holdBoth(4, -88, Math.PI / 2),
  },
  slammed: {
    bodyY: 17,
    tall: 0.94,
    bodyTurn: 0.1,
    helmY: 5,
    helmTurn: 0.1,
    nearLegX: 34,
    nearLegTurn: -0.45,
    farLegX: -32,
    farLegTurn: 0.4,
    ...holdBoth(56, -104, 1.3),
  },
  // Out he comes, with the door flung open before him.
  casting: {
    tall: 1.1,
    lean: -0.06,
    ...hold(58, -84, -1.25),
    farHandX: -62,
    farHandY: -122,
    nearLegX: 28,
    nearLegY: -10,
    nearLegTurn: -0.7,
    farLegX: -24,
    farLegY: -4,
    farLegTurn: 0.6,
  },
  fallen: fallenWith([64, -55, 0], undefined, 0.1),
  // He draws himself up, and bows as to a guest: this way, please.
  proud: (time) =>
    through(time, blend, [
      [0, AT_DOOR],
      [
        12,
        {
          ...AT_DOOR,
          tall: 1.08,
          bodyTurn: -0.08,
          helmTurn: -0.18,
          nearHandX: 46,
          nearHandY: -128,
        },
      ],
      [
        34,
        {
          ...AT_DOOR,
          bodyX: -8,
          bodyTurn: 0.42,
          helmTurn: 0.2,
          ...hold(-20, -74, -1.98),
          nearHandX: 66,
          nearHandY: -56,
          farHandX: -48,
        },
        12,
      ],
      [72, { ...AT_DOOR, helmTurn: -0.1 }, 16],
    ]),
  // He knocks at his own door, puts his ear to it, and nobody lets him in.
  bored: (time) => {
    const isKnocking = time > 20 && time < 52
    const knock = isKnocking ? Math.abs(Math.sin((time - 20) * 0.295)) : 0
    const turned: Change = {
      ...AT_DOOR,
      lean: -0.07,
      bodyTurn: -0.08,
      helmTurn: -0.2,
      nearHandX: 22,
      farHandX: -62,
      farHandY: -104,
    }
    const pose = through(time, blend, [
      [0, AT_DOOR],
      [14, turned],
      [52, turned],
      // His ear is at it, and the rest of him is as quiet as that.
      [68, { ...turned, lean: -0.15, helmX: -14, helmTurn: -0.34 }, 14],
      [112, { ...turned, lean: -0.15, helmX: -14, helmTurn: -0.34 }],
      // Then he shrugs.
      [
        124,
        {
          ...AT_DOOR,
          tall: 1.05,
          bodyY: -5,
          helmY: 8,
          helmTurn: 0.12,
          nearHandX: 62,
          nearHandY: -74,
          farHandX: -66,
          farHandY: -76,
        },
      ],
      [146, { ...AT_DOOR, bodyY: 4, helmTurn: 0.1 }, 12],
    ])
    return {
      ...pose,
      bodyTurn: (pose.bodyTurn ?? 0) + knock * 0.06,
      farHandX: (pose.farHandX ?? 0) + knock * 20,
      farHandY: (pose.farHandY ?? 0) - knock * 10,
    }
  },
  boredSteps: 158,
}

/** As near as this he can lean on it, but not while he stands before it. */
const LEANS = { from: 34, to: 92 }

/** All is quiet, and his door stands beside him: he leans on it, one foot crossed. */
const leaning = (run: Run, time: number): Change | null => {
  const { hero, rooms, at } = run
  const door = hero.knack?.of === "doorward" ? hero.knack.door : null
  const isStill = hero.isGrounded && Math.abs(hero.vx) < 0.5
  if (!door || !isStill || !isWon(rooms[at]) || door.y !== hero.y) return null
  if (kindOfDoor(run) === "hatch") return null
  const ahead = (door.x - hero.x) * hero.facing
  const far = Math.abs(ahead)
  if (far < LEANS.from || far > LEANS.to) return null
  const side = Math.sign(ahead)
  const breath = Math.sin(time * 0.05)
  const elbow = { x: side * 52, y: -92 + breath }
  // The hand that is nearer to it lies on it, and the key hangs from the other.
  const hands =
    side < 0
      ? { ...hold(30, -44 + breath, 1.2), farHandX: elbow.x, farHandY: elbow.y }
      : { ...hold(elbow.x, elbow.y, 1.35), farHandX: -28, farHandY: -46 }
  return {
    ...hands,
    lean: side * 0.17,
    bodyY: 3 + breath * 1.6,
    helmTurn: -side * 0.1 + Math.sin(time * 0.021) * 0.06,
    nearLegX: side * -16,
    nearLegTurn: side * -0.1,
    farLegX: side * -34,
    farLegY: -3,
    farLegTurn: side * -0.45,
  }
}

/** He has called it to him, and hauls it in by his key as if on a rope. */
const hauling = (time: number): Change => ({
  lean: -0.14,
  bodyTurn: -0.1,
  ...holdBoth(-22 + Math.sin(time * 0.62) * 9, -112, -2.3),
  helmTurn: -0.16,
})

/** He holds his key up high, turns it as in a lock, and runs on meanwhile. */
const calling: Moves["knack"] = (run, { time, stride }) => {
  const { hero } = run
  const door = hero.knack?.of === "doorward" ? hero.knack.door : null
  const steps = door?.slam?.steps ?? CALLS_FOR
  if (hero.move !== "free") return null
  const rests = steps < CALLS_FOR ? null : leaning(run, time)
  if (rests) return aim("leaning", 16, overshoot, rests)
  const isHauling = !!door?.comes
  if (steps >= CALLS_FOR && !isHauling) return null
  const isTurned = steps >= CREAK_STEPS
  const { idle, running: runs, rising } = keyMoves
  const isRunning = hero.isGrounded && Math.abs(hero.vx) > 1
  const legs = isRunning ? runs(stride) : hero.isGrounded ? idle(time) : rising
  if (isHauling) {
    return aim("hauling", 6, overshoot, legs, hauling(time))
  }
  // The key goes round with all his weight, and that is when it bangs.
  if (isTurned) {
    return aim("called", 3, overshoot, legs, {
      ...hold(74, -62, 0.55),
      lean: 0.2,
      tall: 0.92,
      bodyTurn: 0.1,
      helmTurn: 0.06,
      farHandX: -62,
      farHandY: -96,
    })
  }
  return aim("calling", 6, overshoot, legs, {
    ...hold(14, -158, -2 + Math.sin(time * 1.6) * 0.06),
    lean: -0.14,
    tall: 1.07,
    bodyTurn: -0.08,
    helmTurn: -0.16,
    farHandX: -54,
    farHandY: -58,
  })
}
/** From the first creak until a little after the bang. */
const CALLS_FOR = CREAK_STEPS + 9

/** Without the door he is quick, and stands up straight. */
const keyMoves = {
  ...moves,
  knack: calling,
  idle: (time: number) => {
    const breath = Math.sin(time * 0.09)
    return {
      // Ready to be off: he rocks on the balls of his feet.
      bodyY: 4 + breath * 3.2,
      lean: 0.04 + Math.sin(time * 0.045) * 0.025,
      helmY: Math.sin(time * 0.09 - 0.9) * 2,
      nearLegX: 22,
      farLegX: -20,
      ...hold(62, -66 + breath * 2, -0.75 + breath * 0.04),
      farHandX: -48,
      farHandY: -84 + breath * 2,
    }
  },
  running: (stride: number) => {
    const swing = Math.sin(stride)
    const lift = Math.cos(stride)
    const bob = Math.abs(lift)
    return {
      lean: 0.24,
      tall: 0.94 + bob * 0.1,
      bodyY: 7 - bob * 18,
      bodyTurn: swing * 0.09,
      helmTurn: -0.16 - swing * 0.08,
      ...hold(46 - swing * 20, -72 - bob * 8, -2.3 - swing * 0.24),
      farHandX: -34 + swing * 34,
      farHandY: -70 - Math.max(0, swing) * 16,
      nearLegX: 8 + swing * 24,
      nearLegY: -Math.max(0, lift) * 22,
      nearLegTurn: -swing * 1.1,
      farLegX: -6 - swing * 24,
      farLegY: -Math.max(0, -lift) * 22,
      farLegTurn: swing * 1.1,
    }
  },
  stride: 160,
  hurt: {
    ...moves.hurt,
    ...hold(70, -108, -0.9),
  },
  reeling: (steps: number) =>
    steps < 8 ? {} : { lean: -0.12, helmX: 2, helmTurn: 0.14, nearLegY: -3 },
  rising: {
    lean: 0.16,
    tall: 1.08,
    helmTurn: -0.16,
    ...hold(56, -118, -1.7),
    farHandX: -56,
    farHandY: -52,
    nearLegX: 24,
    nearLegY: -20,
    nearLegTurn: -0.9,
    farLegX: -18,
    farLegY: 2,
    farLegTurn: 1,
  },
  top: {
    lean: 0.04,
    bodyY: -5,
    helmTurn: 0.1,
    ...hold(66, -98, -1),
    farHandX: -62,
    farHandY: -96,
    nearLegX: 24,
    nearLegY: -20,
    nearLegTurn: -1,
    farLegX: -20,
    farLegY: -16,
    farLegTurn: 0.6,
  },
  landedHard: {
    ...moves.landedHard,
    ...hold(68, -46, 0.3),
  },
  falling: (time: number) => ({
    lean: -0.05 + Math.sin(time * 0.2) * 0.05,
    helmTurn: 0.14,
    ...hold(62, -108, -1.4 + Math.sin(time * 0.4) * 0.12),
    farHandX: -60,
    farHandY: -120 + Math.sin(time * 0.4) * 14,
    nearLegX: 18,
    nearLegY: -6,
    nearLegTurn: -0.3 + Math.sin(time * 0.42) * 0.4,
    farLegX: -18,
    farLegY: -8,
    farLegTurn: 0.3 + Math.sin(time * 0.42) * 0.4,
  }),
  dashing: {
    lean: 0.36,
    tall: 0.9,
    ...hold(70, -72, -0.3),
    farHandX: -58,
    farHandY: -70,
    nearLegX: 4,
    nearLegY: -8,
    nearLegTurn: 0.9,
    farLegX: -26,
    farLegY: -12,
    farLegTurn: 1.2,
  },
  fallen: fallenWith([50, -33, 0], undefined, 0.1),
  // Turned in the lock, and away.
  casting: { lean: 0.1, ...hold(66, -84, -0.2) },
  // He spins it round a finger.
  proud: (time: number) => ({
    tall: 1.03 + Math.sin(time * 0.31) * 0.02,
    bodyTurn: -0.05,
    helmTurn: -0.12 + Math.sin(time * 0.31) * 0.05,
    ...hold(60, -98 + Math.sin(time * 0.31) * 5, -1.2 + time * 0.31),
    farHandX: -50,
    farHandY: -50,
  }),
  bored: (time: number) => {
    // Where did he leave it? He looks ahead, and up, and scratches his head.
    const looks = through<Change>(time, blend, [
      [0, { helmTurn: 0 }],
      [14, { lean: 0.1, helmX: 6, helmTurn: 0.22, bodyTurn: 0.06 }],
      [48, { lean: -0.06, helmX: -4, helmTurn: -0.26, bodyTurn: -0.05 }],
      [88, { lean: 0.02, bodyY: 5, helmTurn: 0.12 }],
      [134, { helmTurn: 0 }],
    ])
    const scratches = time > 84 && time < 124 ? Math.sin(time * 0.9) * 5 : 0
    return {
      ...looks,
      ...hold(58, -58, -0.9),
      farHandX: time > 72 ? -2 + scratches : -52,
      farHandY: time > 72 ? -146 - scratches : -62,
      nearLegX: 20,
      farLegX: -18,
    }
  },
} satisfies Partial<Moves>

const helm: Glass = [
  {
    // As bald and as long as an egg.
    points: [
      -26, -4, -34, -32, -29, -62, -8, -84, 18, -83, 37, -64, 42, -34, 34, -4,
      4, 6,
    ],
    colors: ["#dc8a58"],
    light: 1.08,
    outer: 5,
    painted: {
      deep: "#6a2a58",
      high: "#ffd0a0",
      round: 26,
      strokes: [
        // Under his brows it is as dark as in a hall.
        wash([2, -50, 22, -52, 42, -50], 15, 0.6, "#4a1c50"),
        wash([-30, -68, -10, -80, 16, -80], 10, 0.4),
        line([-22, -56, -18, -48, -21, -40], 1.8, { strength: 0.5 }),
      ],
    },
  },
  {
    // His brows throw a shadow as deep as a hall, and he looks out of that.
    points: [
      0, -46, 3, -56, 14, -60, 28, -60, 40, -56, 44, -47, 42, -39, 30, -36, 12,
      -36, 2, -39,
    ],
    colors: ["#4a1c42"],
    light: 0.62,
    outer: 0,
    painted: { deep: NIGHT, high: "#8a4450", round: 9, depth: 0.6 },
  },
  {
    points: [-14, -46, -22, -44, -24, -32, -17, -25, -10, -30, -8, -40],
    colors: ["#d88858"],
    outer: 3.4,
    painted: {
      deep: "#4a1c50",
      high: "#ffd0a0",
      strokes: [line([-12, -40, -18, -36, -14, -30], 1.8)],
    },
  },
]

/** One wing of whiskers that could sweep a floor. */
const whiskers = (
  points: readonly number[],
  strokes: readonly Stroke[],
): Shape => ({
  points,
  colors: [WHISKER.color],
  light: 1.12,
  outer: 5,
  painted: { ...WHISKER, round: 15, strokes },
})
const hair = (points: number[]): Stroke =>
  line(points, 2, { paint: "#5a5a9c", strength: 0.75 })

/** They go up when he is glad, droop when he is tired, and are blown about. */
const hung: readonly Hung[] = [
  {
    glass: [
      whiskers(
        [
          40, -26, 42, -10, 33, -6, 20, 5, 0, 14, -24, 14, -44, 6, -56, -10,
          -54, -30, -40, -18, -22, -14, 0, -20, 18, -28,
        ],
        [
          ...between(
            [30, -24, 4, -16, -22, -9, -51, -24],
            [30, -10, 8, 6, -22, 10, -48, -6],
            6,
            hair,
          ),
          wash([26, -23, 4, -17, -16, -12], 5, 0.6, "light"),
        ],
      ),
    ],
    x: 30,
    y: -16,
    way: Math.PI,
    gives: 0.62,
    faces: { glad: 0.24, tired: -0.16, hurt: 0.3, wide: 0.16, fierce: 0.05 },
  },
  {
    glass: [
      whiskers(
        [30, -27, 52, -30, 66, -24, 82, -34, 78, -14, 62, 2, 46, 4, 31, -5],
        between(
          [40, -25, 54, -25, 66, -20, 78, -29],
          [40, -8, 50, -1, 62, -3, 76, -20],
          4,
          hair,
        ),
      ),
    ],
    x: 36,
    y: -15,
    way: 0,
    gives: 0.9,
    faces: {
      glad: -0.3,
      tired: 0.3,
      hurt: -0.5,
      wide: -0.24,
      fierce: -0.06,
    },
  },
  {
    // His nose sits on all of that.
    glass: [
      {
        points: [26, -36, 34, -43, 44, -40, 49, -31, 44, -23, 32, -22, 25, -28],
        colors: ["#d87850"],
        light: 1.1,
        outer: 4,
        painted: { deep: "#7a2450", high: "#ffc8a0", round: 9 },
      },
    ],
    x: 30,
    y: -34,
    way: 0,
    gives: 0.16,
  },
]
const life: Life = { hung, head: 1, hand: 1, weapon: 0.8 }

/** They hang over his eyes, and go up when he wonders. */
const browsAt = (up: number, frown: number): Glass =>
  ([-1, 1] as const).map((side): Shape => {
    const x = side * 13
    const inner = -13 - up + frown
    const outer = -11 - up - frown * 0.6
    const [left, right] = side < 0 ? [outer, inner] : [inner, outer]
    return {
      points: [
        x - 13,
        left + 5,
        x - 9,
        left - 5,
        x,
        (left + right) / 2 - 8,
        x + 9,
        right - 5,
        x + 13,
        right + 5,
        x,
        (left + right) / 2 + 3,
      ],
      colors: [WHISKER.color],
      light: 1.15,
      outer: 3.2,
      painted: {
        ...WHISKER,
        strokes: [
          line(
            [x - 8, left + 1, x, (left + right) / 2 - 3, x + 8, right + 1],
            1.6,
            {
              paint: "#5a5a9c",
              strength: 0.7,
            },
          ),
        ],
      },
    }
  })

const eyesIn = (look: Look, up: number, frown: number): Glass => [
  ...[-11, 11].flatMap((x) =>
    lampEye(
      {
        x,
        y: 0,
        size: 8.4,
        color: "#ffd45a",
        high: "#fffbd8",
        inward: x < 0 ? 1 : -1,
      },
      look,
    ),
  ),
  ...browsAt(up, frown),
]

const brassButton = (x: number, y: number): Stroke[] => [
  spot(round(x, y, 4.4), BRASS_DEEP),
  spot(round(x + 0.6, y - 0.6, 3), BRASS_HIGH),
]

const sleeve = (color: string, glove: string): Glass => [
  {
    points: [33, -10, 46, -14, 58, -9, 63, 1, 57, 12, 43, 13, 33, 9],
    colors: [glove],
    outer: 4.5,
    painted: {
      ...WHISKER,
      strokes: [
        line([50, -6, 59, -4], 1.7, { strength: 0.6 }),
        line([50, 2, 60, 3], 1.7, { strength: 0.6 }),
      ],
    },
  },
  {
    points: [
      -12, -12, 8, -15, 26, -13, 40, -13, 42, 0, 40, 13, 24, 14, 6, 13, -12, 12,
    ],
    colors: [color],
    outer: 4.5,
    painted: {
      deep: COAT.deep,
      high: COAT.high,
      strokes: [
        line([33, -13, 35, 0, 33, 13], 4, { paint: BRASS, strength: 1 }),
        line([4, -7, 14, -2, 24, -4], 1.8, { strength: 0.5 }),
      ],
    },
  },
]

const bootOf = (color: string): Glass => [
  {
    points: [-10, -8, 11, -8, 11, 16, -12, 16],
    colors: ["#34386a"],
    outer: 4,
    painted: {},
  },
  {
    points: [-15, 10, 11, 10, 14, 20, 30, 23, 38, 32, 36, 40, -14, 40, -17, 26],
    colors: [color],
    outer: 4.5,
    painted: {
      deep: "#180c40",
      high: "#c8a8ff",
      strokes: [
        line([-14, 34, 10, 35, 34, 34], 2, { strength: 0.7 }),
        wash([12, 24, 24, 26], 4, 0.6, "light"),
      ],
    },
  },
]

/** What he is with the door and without it. */
const man = {
  anatomy: {
    neck: { x: 6, y: -86, turn: 0 },
    hat: { x: 2, y: -74 },
    eyes: { x: 22, y: -46 },
    nearShoulder: { x: 20, y: -80 },
    farShoulder: { x: -20, y: -82 },
    cape: { x: -14, y: -44 },
    hanging: [0.5, 0.35, 0.3].map((by) => Math.PI / 2 + by),
  },
  helm,
  // A small round cap, on one side.
  hat: [
    {
      points: [
        -25, 2, -26, -14, -20, -26, 0, -30, 18, -28, 25, -16, 24, -4, 0, -2,
      ],
      colors: [WOOD.color],
      light: 1.1,
      outer: 4.5,
      painted: {
        ...WOOD,
        round: 10,
        strokes: [
          line([-14, -26, -16, -4], 1.8, { strength: 0.6 }),
          line([8, -28, 10, -4], 1.8, { strength: 0.6 }),
        ],
      },
    },
    {
      points: [-30, 5, -29, -5, 0, -8, 28, -12, 30, -3, 0, 3],
      colors: [BRASS],
      outer: 3.6,
      painted: plate,
    },
    {
      points: round(-4, -33, 6.5),
      colors: [BRASS],
      light: 1.2,
      outer: 3.4,
      painted: plate,
    },
  ],
  eyes: {
    calm: eyesIn("calm", 0, 0),
    tired: eyesIn("tired", -3, -3),
    fierce: eyesIn("angry", -2, 4),
    hurt: eyesIn("shut", 3, -3),
    wide: eyesIn("wide", 9, -4),
    glad: [
      ...[-11, 11].map((x) => gladEye(x, 1, 8, "#ffd45a", "#fffbd8")),
      ...browsAt(6, -3),
    ],
  },
  life,
  body: [
    {
      // One long coat, buttoned up to where the whiskers begin.
      points: [
        -26, -64, 0, -68, 28, -64, 36, -34, 46, 10, 24, 9, 6, 15, -16, 10, -42,
        14, -40, -4, -32, -34,
      ],
      colors: [COAT.color],
      outer: 5,
      inner: 2.6,
      cut: alongLines([10, -70, 8, -30, 6, 20]),
      painted: {
        ...COAT,
        round: 22,
        hatch: 0.12,
        grain: 1.5,
        strokes: [
          ...between(
            [-20, -24, -28, -4, -34, 8],
            [2, -24, 0, -4, 0, 10],
            4,
            (points) => line(points, 2.2, { paint: COAT.deep, strength: 0.7 }),
          ),
          line([22, -24, 28, -6, 32, 6], 2.2, {
            paint: COAT.deep,
            strength: 0.7,
          }),
          // The shadow of all that beard.
          wash([-26, -60, 4, -56, 30, -60], 18, 0.6),
          ...[-36, -21, -6].flatMap((y) => [
            ...brassButton(1 - (y + 36) * 0.04, y),
            ...brassButton(18 + (y + 36) * 0.06, y),
          ]),
          wash([-40, 8, -16, 5, 6, 10, 24, 4, 42, 5], 5, 0.4, "light"),
        ],
      },
    },
  ],
  nearArm: sleeve(COAT.color, "#ece4d4"),
  farArm: sleeve(DARK_COAT, "#a8a0b0"),
  nearLeg: bootOf("#6a4aa8"),
  farLeg: bootOf("#483078"),
  // The tails of his coat.
  cape: [
    {
      points: [0, -13, 24, -16, 50, -14, 40, 0, 50, 13, 24, 15, 0, 12],
      colors: [DARK_COAT],
      isSharp: true,
      outer: 4.5,
      inner: 2.2,
      cut: (_: number, y: number) => (y < 0 ? 0 : 1),
      painted: {
        deep: COAT.deep,
        high: COAT.high,
        strokes: [
          line([4, -6, 40, -8], 1.8, { strength: 0.6 }),
          line([4, 6, 40, 8], 1.8, { strength: 0.6 }),
        ],
      },
    },
  ],
  glow: { color: "#c86a34", floor: "#ffb06a" },
  ownColors: [COAT.color, WHISKER.color, WOOD.color, BRASS],
} satisfies Partial<HeroGlass>

const withKey: HeroGlass = {
  ...man,
  moves: keyMoves,
  weapon: [
    // It is as long as his arm, and he has never lost it.
    {
      points: [6, -6, 89, -6, 89, 6, 6, 6],
      colors: [BRASS],
      isSharp: true,
      light: 1.25,
      outer: 4.5,
      painted: {
        ...plate,
        strokes: [22, 28, 56].map((x) =>
          line([x, -6, x + 1, 6], 2.4, { strength: 0.7 }),
        ),
      },
    },
    {
      points: [
        62, 4, 72, 4, 72, 26, 78, 26, 78, 14, 84, 14, 84, 32, 91, 32, 91, 4,
      ],
      colors: [BRASS],
      isSharp: true,
      light: 1.25,
      outer: 4,
      painted: plate,
    },
    {
      points: round(-8, 0, 22),
      colors: [BRASS],
      light: 1.2,
      outer: 5,
      painted: { ...plate, round: 9 },
    },
    {
      points: round(-8, 0, 9),
      colors: ["#6affd0"],
      light: 1.6,
      outer: 3.6,
      painted: { deep: WOOD.color, high: "#e8fff0" },
    },
  ],
  weaponLength: 90,
  glow: {
    ...man.glow,
    lamp: { x: -8, y: 0, reach: 54, color: "#4ae8b8" },
  },
  bladeLight: ["#fff2b8", "#ffd45a", "#ffffff"],
}

/** The door on his back, for when he has something else in his hands. */
const BACK = { x: -34, y: -46, size: 0.8 }
const onBack = (points: readonly number[]) =>
  points.map((_, i) =>
    i % 2
      ? BACK.y - points[i - 1] * BACK.size
      : BACK.x + points[i + 1] * BACK.size,
  )
const doorOnBack: Glass = door.map(({ points, cut, painted, ...pane }) => ({
  ...pane,
  points: onBack(points),
  painted: painted && {
    ...painted,
    round: (painted.round ?? 12) * BACK.size,
    grain: 1.57,
    strokes: painted.strokes?.map((stroke) => ({
      ...stroke,
      points: onBack(stroke.points),
      width: stroke.width.map((wide) => wide * BACK.size),
    })),
  },
  cut:
    cut &&
    ((x: number, y: number) =>
      cut((BACK.y - y) / BACK.size, (x - BACK.x) / BACK.size)),
}))

const isWithoutDoor = ({ hero }: Run) =>
  hero.knack?.of === "doorward" && !!(hero.knack.door ?? hero.knack.ride)

const armed: HeroGlass = {
  ...withKey,
  body: [...doorOnBack, ...man.body],
  other: { glass: withKey, isNow: isWithoutDoor },
}

/** The keeper of the castle's front door, which is all that he saved of it. */
export const doorward: HeroGlass = {
  ...man,
  moves,
  armed,
  other: { glass: withKey, isNow: isWithoutDoor },
  isWeaponAtBack: true,
  weapon: door,
  weaponLength: OVER,
  glow: {
    ...man.glow,
    lamp: { x: 80, y: 0, reach: 62, color: "#ffc45a" },
  },
  bladeLight: ["#b8ffe8", "#5fe0ba", "#ffffff"],
}
