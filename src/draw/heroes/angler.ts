import {
  type AnglerKnack,
  BITE_STEPS,
  CARRY_STEPS,
  isRocking,
  KICK_STEPS,
  rockAt,
} from "@/src/sim/heroes/knacks/angler"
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
import type { Glass } from "../glass/paintPart"
import type { HeroGlass } from "./figure"
import { easeOut, overshoot, swingOver } from "../pose"
import { anglerFaces, anglerLife, looseOnAngler } from "./anglerLife"
import {
  aim,
  type Change,
  fallenWith,
  hold,
  holdBoth,
  UPRIGHT,
  uppercut,
  type Moves,
} from "./moves"

const HULL = "#1a8a9a"
const HULL_DEEP = "#123a7a"
const HULL_LIGHT = "#8af0d8"
const OILSKIN = "#e8b024"
const OIL_DEEP = "#7a2a3c"
const OIL_LIGHT = "#fff07a"
const WOOD = "#a8683a"
const WOOD_LIGHT = "#ffd890"
const WEED = "#3a9a5a"
const WEED_LIGHT = "#d0f07a"
const DARK = "#1a1648"
const ROPE = "#e8cf9a"
const FLOAT = "#ff8a6a"
const LAMP = "#ff9e1a"

/** Boots that are too large, and a boat that has to catch up. */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const bob = Math.abs(lift)
  return {
    lean: 0.16,
    y: -bob * 5,
    bodyTurn: swing * 0.09,
    helmY: -bob * 4,
    helmTurn: Math.sin(stride - 0.8) * 0.1,
    ...hold(38, -86 - bob * 5, -2.3 + swing * 0.07),
    farHandX: -52 + swing * 14,
    farHandY: -74 - bob * 14,
    nearLegX: 10 + swing * 20,
    nearLegY: -Math.max(0, lift) * 15,
    nearLegTurn: -swing * 1.05,
    farLegX: -8 - swing * 20,
    farLegY: -Math.max(0, -lift) * 15,
    farLegTurn: swing * 1.05,
  }
}

/** The oar goes to the far hand, behind the back, so that the near one is free. */
const stowed: Change = {
  weaponX: -44,
  weaponY: -58,
  weaponTurn: -3.75,
  farHandX: -44,
  farHandY: -58,
}
/** The boat goes out like a net, and back again with whatever is in it. */
const scooping: Change = {
  ...stowed,
  lean: 0.36,
  tall: 0.9,
  bodyX: 12,
  helmX: 26,
  helmY: 16,
  helmTurn: 0.95,
  nearHandX: 74,
  nearHandY: -112,
  nearLegX: 36,
  nearLegTurn: -0.35,
  farLegX: -30,
  farLegTurn: 0.6,
}
/** The line is out, and the whole boat after it. */
const cast: Change = {
  ...stowed,
  lean: 0.3,
  bodyX: 14,
  helmX: 6,
  helmTurn: 0.12,
  nearHandX: 62,
  nearHandY: -92,
  nearLegX: 38,
  nearLegTurn: -0.35,
  farLegX: -30,
  farLegTurn: 0.7,
}
/** Down on the heels, with the line in the hand and no hurry at all. */
const fishing = (time: number, near: number): Change => ({
  ...stowed,
  lean: 0.1 + near * 0.08,
  tall: 0.92,
  bodyY: 8,
  helmY: 6,
  helmTurn: 0.08 + Math.sin(time * 0.1) * 0.03,
  nearHandX: 62,
  nearHandY: -92 + Math.sin(time * 0.7) * 3 * near,
  nearLegX: 28,
  nearLegTurn: -0.4,
  farLegX: -22,
})
/** On its heels, behind somebody who had not planned to pull a boat. */
const skiing = (time: number): Change => ({
  ...stowed,
  lean: -0.3,
  tall: 0.92,
  bodyY: 8,
  helmTurn: -0.16 + Math.sin(time * 0.7) * 0.04,
  nearHandX: 62,
  nearHandY: -92,
  nearLegX: 40,
  nearLegY: -3,
  nearLegTurn: -0.7,
  farLegX: 8,
  farLegTurn: -0.5,
})
/** Down it goes, boat first. */
const plunging: Change = {
  ...stowed,
  lean: 1.25,
  tall: 0.86,
  y: -10,
  nearHandX: 60,
  nearHandY: -130,
  nearLegX: 14,
  nearLegTurn: 0.5,
  farLegX: -16,
  farLegY: -6,
  farLegTurn: 0.8,
}
/** And up, with arms thrown wide. */
const surfacing: Change = {
  ...stowed,
  tall: 1.24,
  y: -12,
  helmY: -6,
  helmTurn: -0.14,
  nearHandX: 60,
  nearHandY: -132,
  nearLegX: 16,
  nearLegTurn: -0.3,
  farLegX: -14,
  farLegTurn: 0.4,
}
const SURFACED_STEPS = 9
/** What somebody looks like who has a foe on the boat, and it kicks. */
const loaded = (time: number, unrest = 0): Change => ({
  ...stowed,
  tall: 0.94 - unrest * 0.05,
  bodyY: 5,
  helmY: 7 + Math.sin(time * 0.55) * 1.5 + unrest * 4,
  helmTurn: Math.sin(time * 0.38) * 0.07 + Math.sin(time * 0.9) * unrest * 0.24,
  nearHandX: 40,
  nearHandY: -128 + Math.sin(time * 0.55) * 2,
})
/** With nobody to hurry it, it rocks whoever is up there, from one foot to the other. */
const rocking = (way: number): Change => ({
  ...loaded(0),
  lean: way * 0.05,
  bodyX: way * 5,
  helmX: way * 5,
  helmTurn: way * 0.15,
  nearLegY: -Math.max(0, -way) * 7,
  farLegY: -Math.max(0, way) * 7,
})
/** How near one of them is to hopping off, from 0 to 1. */
const unrestOn = ({ boat }: AnglerKnack) =>
  Math.max(
    0,
    ...boat
      .filter(({ look }) => look === "foe")
      .map(({ steps }) => 1 - (CARRY_STEPS - steps) / KICK_STEPS),
  )
const thrown: Change = {
  ...stowed,
  lean: 0.34,
  tall: 0.92,
  bodyX: 12,
  helmTurn: 0.24,
  helmX: 6,
  nearHandX: 78,
  nearHandY: -96,
  nearLegX: 40,
  nearLegTurn: -0.35,
  farLegX: -32,
  farLegY: -6,
  farLegTurn: 0.8,
}
/** The more it was, the longer it takes to stand up straight again. */
const THROWN_STEPS = [11, 15, 21]
/** All of its back goes into it, and the boat with what is on it goes back first. */
const heaving: Change = {
  ...stowed,
  lean: -0.42,
  tall: 0.86,
  bodyX: -10,
  bodyY: 10,
  helmX: -14,
  helmY: 6,
  helmTurn: -0.34,
  nearHandX: 10,
  nearHandY: -136,
  nearLegX: 42,
  nearLegY: -8,
  nearLegTurn: -0.6,
  farLegX: -30,
  farLegTurn: 0.35,
}
/** Up from the knees, with both feet nearly off the floor. */
const lobbed: Change = {
  ...stowed,
  lean: -0.06,
  tall: 1.1,
  y: -6,
  helmX: 2,
  helmY: -2,
  helmTurn: -0.2,
  nearHandX: 46,
  nearHandY: -150,
  nearLegX: 22,
  nearLegTurn: -0.25,
  farLegX: -20,
  farLegTurn: 0.5,
}
/** It takes a bow, and the boat is empty. */
const tipped: Change = {
  ...stowed,
  lean: 0.62,
  tall: 0.88,
  bodyX: 10,
  helmX: 20,
  helmY: 14,
  helmTurn: 0.85,
  nearHandX: 62,
  nearHandY: -84,
  nearLegX: 42,
  nearLegTurn: -0.3,
  farLegX: -38,
  farLegY: -10,
  farLegTurn: 1,
}
/** A pike goes off like a spear, with the far arm out to aim. */
const speared: Change = {
  ...thrown,
  lean: 0.42,
  tall: 0.98,
  helmTurn: 0.1,
  nearHandX: 96,
  nearHandY: -112,
  nearLegX: 48,
  farLegX: -44,
  farLegTurn: 1,
}
/** A boot is kicked. What else would one do with it? */
const kicked: Change = {
  ...thrown,
  lean: -0.26,
  tall: 1.04,
  bodyX: 2,
  helmTurn: -0.1,
  nearHandX: -6,
  nearHandY: -126,
  nearLegX: 58,
  nearLegY: -46,
  nearLegTurn: -1.15,
  farLegX: -8,
  farLegY: 0,
  farLegTurn: 0.1,
}
/** A helmet full of mud needs all of the back. */
const heaved: Change = {
  ...thrown,
  lean: 0.34,
  tall: 0.84,
  bodyX: 16,
  bodyY: 6,
  helmX: 12,
  helmTurn: 0.12,
  nearHandX: 72,
  nearHandY: -66,
  nearLegX: 46,
  farLegX: -38,
}
const THROWS = {
  foe: thrown,
  pike: speared,
  boot: kicked,
  helmet: heaved,
} as const
/** Something on the boat has taken that, and the boat is down over the eyes. */
const bonked: Change = {
  ...stowed,
  lean: -0.2,
  tall: 0.84,
  bodyY: 10,
  helmY: 16,
  helmTurn: -0.22,
  nearHandX: 34,
  nearHandY: -118,
  nearLegX: 30,
  nearLegTurn: -0.4,
  farLegX: -30,
  farLegTurn: 0.3,
}
const BONKED_STEPS = 10
/** It whips: at once, and then the tip goes on. */
const whip = (part: number) => 1 - (1 - part) ** 5

const moves: Partial<Moves> = {
  // The boat rocks, as it would on the water.
  idle: (time) => ({
    bodyY: 2 + Math.sin(time * 0.06) * 1.5,
    helmTurn: Math.sin(time * 0.06 - 0.5) * 0.06,
    nearLegX: 18,
    farLegX: -16,
    ...hold(58, -58, -1.08 + Math.sin(time * 0.06 - 1) * 0.03),
    farHandX: -40,
    farHandY: -44,
  }),
  running,
  stride: 165,
  rising: {
    lean: 0.08,
    tall: 1.05,
    ...hold(22, -72, -2.9),
    farHandX: -58,
    farHandY: -54,
    nearLegX: 16,
    nearLegY: -14,
    nearLegTurn: -0.8,
    farLegX: -12,
    farLegTurn: 0.6,
  },
  // One hand on the boat, or it would fly off.
  falling: (time) => ({
    lean: -0.04,
    ...hold(62, -92, -1.35),
    farHandX: -40,
    farHandY: -132,
    nearLegX: 20,
    nearLegY: -8,
    nearLegTurn: -0.35 + Math.sin(time * 0.6) * 0.45,
    farLegX: -18,
    farLegY: -8,
    farLegTurn: 0.35 + Math.sin(time * 0.6) * 0.45,
  }),
  // It pulls its head in, and the boat comes down over it.
  hurt: {
    lean: -0.28,
    tall: 0.9,
    bodyY: 6,
    helmX: -4,
    helmY: 15,
    helmTurn: 0.2,
    ...hold(68, -70, -0.7),
    farHandX: -56,
    farHandY: -86,
    nearLegX: 32,
    nearLegY: -10,
    nearLegTurn: -0.9,
    farLegX: -4,
    farLegTurn: -0.3,
  },
  // Head first, like a boat that slides into the water.
  dashing: {
    lean: 0.95,
    tall: 0.86,
    y: -26,
    helmTurn: -0.12,
    ...hold(-30, -62, -3.3),
    farHandX: -40,
    farHandY: -40,
    nearLegX: 6,
    nearLegTurn: 0.35,
    farLegX: -14,
    farLegY: -4,
    farLegTurn: 0.6,
  },
  swings: [
    {
      windup: {
        lean: -0.14,
        tall: 1.05,
        bodyTurn: -0.12,
        helmTurn: -0.06,
        ...holdBoth(-8, -108, -2.7),
        nearLegX: 26,
        nearLegY: -10,
        nearLegTurn: -0.5,
      },
      cuts: [
        {
          lean: 0.18,
          tall: 0.9,
          bodyX: 14,
          bodyTurn: 0.1,
          helmTurn: 0.08,
          ...hold(70, -72, -0.14),
          farHandX: -60,
          farHandY: -96,
          nearLegX: 38,
          nearLegTurn: -0.35,
          farLegX: -28,
          farLegTurn: 0.6,
        },
      ],
      ease: whip,
    },
    {
      windup: {
        lean: -0.06,
        tall: 0.92,
        bodyTurn: -0.14,
        ...holdBoth(-30, -58, -3.3),
      },
      cuts: [
        {
          lean: 0.02,
          tall: 1.08,
          bodyX: 14,
          helmTurn: -0.1,
          ...hold(70, -92, -0.5 - Math.PI * 2),
          farHandX: -50,
          farHandY: -52,
          nearLegX: 28,
          farLegX: -26,
          farLegTurn: 0.4,
        },
      ],
      ease: whip,
    },
  ],
  // As one gets a fish over one's head and into the boat.
  highSwing: {
    windup: {
      lean: 0.12,
      tall: 0.84,
      bodyY: 12,
      helmTurn: 0.1,
      ...holdBoth(-46, -40, -3.5),
    },
    cuts: [
      {
        lean: -0.14,
        tall: 1.12,
        bodyX: 12,
        helmTurn: -0.24,
        ...holdBoth(18, -138, UPRIGHT + 0.08),
        nearLegX: 34,
        nearLegY: -10,
        nearLegTurn: -0.6,
        farLegX: -18,
        farLegTurn: 0.2,
      },
    ],
    ease: uppercut,
  },
  // It poles off with the oar, as in a punt that is stuck.
  plungeWindup: {
    lean: -0.1,
    tall: 0.86,
    helmTurn: -0.16,
    ...holdBoth(18, -132, 1.3),
    nearLegX: 20,
    nearLegY: -18,
    nearLegTurn: -0.9,
    farLegX: -14,
    farLegY: -14,
    farLegTurn: 0.7,
  },
  plunging: {
    lean: 0.1,
    tall: 1.14,
    helmTurn: 0.16,
    ...holdBoth(14, -78, Math.PI / 2),
    nearLegX: 24,
    nearLegY: -26,
    nearLegTurn: -0.9,
    farLegX: -20,
    farLegY: -22,
    farLegTurn: 1,
  },
  slammed: {
    bodyY: 13,
    helmY: 8,
    helmTurn: 0.1,
    ...hold(66, -96, Math.PI / 2 - 0.06),
    farHandX: -44,
    farHandY: -120,
    nearLegX: 30,
    nearLegTurn: -0.45,
    farLegX: -28,
    farLegTurn: 0.45,
  },
  // Out with the line, as far as it goes.
  casting: {
    lean: 0.14,
    bodyX: 10,
    ...hold(66, -88, -0.35),
    farHandX: -58,
    farHandY: -96,
  },
  fallen: fallenWith([54, -20, 0], undefined, 0.3),
  // It was this big.
  proud: (time) => {
    const wide = 1 + Math.sin(time * 0.2) * 0.14
    return {
      tall: 1.03,
      helmTurn: -0.1 + Math.sin(time * 0.2) * 0.04,
      ...hold(62 * wide, -92, -1.45),
      farHandX: -62 * wide,
      farHandY: -92,
      nearLegX: 24,
      farLegX: -24,
    }
  },
  // It rows a little, and gets nowhere.
  bored: (time) => {
    const stroke = time * 0.11
    return {
      lean: 0.03 + Math.sin(stroke) * 0.07,
      bodyY: 9,
      helmTurn: Math.sin(stroke - 0.7) * 0.07,
      ...holdBoth(
        30 + Math.cos(stroke) * 16,
        -66 + Math.sin(stroke) * 9,
        2.35 - Math.cos(stroke) * 0.3,
      ),
      nearLegX: 28,
      nearLegTurn: -0.5,
      farLegX: -22,
    }
  },
  boredSteps: 158,
  knack({ hero }, { time, stride }) {
    const { knack } = hero
    if (knack?.of !== "angler") return null
    const { phase, steps, sinceThrow, sinceSurfaced, boat, bite } = knack
    const { tosses, aim: throws } = knack
    if (hero.move === "knack" || hero.move === "dash") {
      if (phase === "drop" || phase === "dive") {
        return aim("plunge", 3, easeOut, plunging)
      }
      if (phase === "fish") {
        const near = Math.max(0, 1 - bite / BITE_STEPS)
        return aim("fish", 6, easeOut, fishing(time, near))
      }
      if (phase === "heave") return aim("heave", 4, easeOut, heaving)
      if (phase === "hook") return aim("hook", 3, overshoot, cast)
      if (phase === "reel") return aim("ski", 5, overshoot, skiing(time))
      return steps < 5
        ? aim("scoop", 3, easeOut, scooping)
        : aim("up with it", 5, overshoot, loaded(time))
    }
    if (hero.move !== "free") return null
    const isRunning = hero.isGrounded && Math.abs(hero.vx) > 1
    if (sinceSurfaced < SURFACED_STEPS) {
      return aim("surface", 3, overshoot, surfacing)
    }
    // One that came back or was bitten off is none that was just thrown.
    const last = tosses.findLast(({ heft }) => heft)
    if (sinceThrow < THROWN_STEPS[(last?.heft ?? 1) - 1]) {
      const look = last?.look ?? "foe"
      const pose = { ahead: THROWS[look], up: lobbed, down: tipped }[throws]
      return aim(`throw ${throws} ${look}`, 4, overshoot, pose)
    }
    if (tosses.some((one) => one.isAnswer && one.steps < BONKED_STEPS)) {
      return aim("bonked", 2, overshoot, bonked)
    }
    if (boat.length === 0) return null
    const unrest = unrestOn(knack)
    if (isRocking(knack, hero)) {
      return aim("rock", 16, swingOver, rocking(rockAt(knack)))
    }
    return isRunning
      ? aim("lug", 7, swingOver, running(stride), loaded(time, unrest))
      : aim("load", 7, swingOver, loaded(time, unrest))
  },
}

/** Fine lines along the wood. */
const grain = (from: number, to: number, half: number): Stroke[] =>
  between([from, -half, to, -half], [from, half, to, half], 2, (points) =>
    line(points, 1.4, { strength: 0.55 }),
  )

/** The oar of the boat, which is all that was left with it. */
const oar: Glass = [
  {
    points: [-46, -5.5, 118, -5.5, 118, 5.5, -46, 5.5],
    colors: [WOOD],
    isSharp: true,
    outer: 4.5,
    painted: {
      high: WOOD_LIGHT,
      strokes: [
        ...grain(-42, 112, 1.6),
        // Bound with rope, where it is held.
        ...[-20, -12, -4, 4, 12].map((x) =>
          line([x, -5.5, x + 4, 5.5], 3.4, { paint: ROPE, strength: 0.95 }),
        ),
      ],
    },
  },
  {
    points: [
      104, -6, 122, -20, 150, -26, 176, -24, 187, -9, 187, 9, 176, 24, 150, 26,
      122, 20, 104, 6,
    ],
    colors: ["#f0d8a8", HULL],
    light: 1.15,
    outer: 5,
    inner: 2.6,
    cut: alongLines([158, -30, 154, 0, 158, 30]),
    painted: {
      deep: "#5a3a78",
      high: "#fffbd0",
      round: 16,
      grain: 0,
      strokes: [
        line([110, 0, 140, -1, 182, 0], 3, { strength: 0.7 }),
        ...between(
          [124, -14, 150, -18, 180, -14],
          [124, 14, 150, 18, 180, 14],
          4,
          (points) => line(points, 1.3, { strength: 0.45 }),
        ),
      ],
    },
  },
]

/** What makes a fish curious: a lantern, on a rope from the bow. It swings there. */
const BOW = { x: 92, y: 6 }
const lantern: Glass = [
  {
    points: [89, 4, 95, 4, 94, 27, 90, 27],
    colors: [ROPE],
    isSharp: true,
    outer: 3,
    painted: {},
  },
  {
    points: [80, 27, 104, 27, 109, 40, 105, 58, 79, 58, 75, 40],
    colors: [LAMP],
    light: 1.8,
    outer: 4.5,
    painted: {
      deep: "#ff9a2a",
      high: "#ffd84a",
      relief: 0.5,
      strokes: [
        wash([92, 37, 92, 50], 8, 0.9, "#fff6b0"),
        line([85, 28, 84, 57], 2, { strength: 0.8 }),
        line([99, 28, 100, 57], 2, { strength: 0.8 }),
      ],
    },
  },
]

/** Its keel is up, and its bow is a peak that keeps the rain off. */
export const boat: Glass = [
  {
    // Three great planks, one over the other.
    points: [
      -80, 9, -86, -16, -84, -46, -60, -58, -34, -68, 6, -73, 44, -65, 74, -44,
      93, -16, 103, 8, 60, 6, 10, 12, -40, 11,
    ],
    colors: [HULL],
    light: 1.12,
    outer: 5.5,
    inner: 2.8,
    cut: alongLines(
      [-92, -18, -40, -28, 6, -31, 50, -24, 106, 2],
      [-92, -36, -46, -47, 6, -52, 48, -44, 100, -14],
    ),
    painted: {
      deep: HULL_DEEP,
      high: HULL_LIGHT,
      round: 46,
      hatch: 0.05,
      grain: 0.05,
      strokes: [
        // Each throws a shadow on the next one.
        wash([-82, -13, -38, -22, 8, -25, 50, -18, 92, 0], 6, 0.35),
        wash([-82, -31, -42, -41, 6, -46, 48, -38, 88, -14], 6, 0.35),
        ...[2, -21, -43].flatMap((y) =>
          between(
            [-70, y - 3, -34, y - 10, 10, y - 13, 60, y - 6],
            [-72, y + 5, -34, y - 2, 10, y - 5, 66, y + 2],
            2,
            (points) => line(points, 1.4, { strength: 0.4 }),
          ),
        ),
        wash([14, -64, 42, -54, 66, -34], 8, 0.42, "light"),
        // The moat has left its mark on it, all around.
        wash([-74, 4, -36, 5, 10, 7, 58, 1, 92, 3], 7, 0.5, WEED),
      ],
    },
  },
  {
    // The keel.
    points: [
      -92, -44, -92, -58, -64, -68, -36, -78, 6, -84, 50, -76, 84, -52, 104,
      -20, 112, 8, 101, 10, 93, -14, 74, -42, 44, -63, 6, -72, -34, -67, -62,
      -57,
    ],
    colors: [WOOD],
    outer: 4.5,
    painted: {
      deep: "#5a2050",
      high: WOOD_LIGHT,
      round: 7,
      strokes: [
        line([-84, -53, -36, -73, 6, -78, 48, -70, 80, -46, 102, -8], 1.8, {
          strength: 0.6,
        }),
      ],
    },
  },
  {
    // Somebody sat here, and it still has the rail.
    points: [
      -84, 3, -40, 7, 10, 10, 60, 4, 108, 4, 112, 14, 60, 18, 10, 24, -42, 21,
      -86, 16,
    ],
    colors: [WOOD],
    light: 1.1,
    outer: 4.5,
    painted: {
      deep: "#5a2050",
      high: WOOD_LIGHT,
      round: 8,
      strokes: along(
        [-78, 10, -40, 14, 10, 17, 60, 11, 96, 8],
        8,
        (x, y): Stroke => spot(round(x, y, 2.6), "#5a2a48", { strength: 0.8 }),
      ),
    },
  },
  {
    // It leaked here once. That is what the rest of the coat was for.
    points: [-52, -36, -26, -42, -21, -20, -48, -14],
    colors: [OILSKIN],
    isSharp: true,
    outer: 3,
    painted: {
      deep: OIL_DEEP,
      high: OIL_LIGHT,
      strokes: (
        [
          [-46, -37, -44, -31],
          [-34, -40, -32, -34],
          [-44, -20, -43, -14],
          [-31, -23, -30, -17],
        ] as const
      ).map((points) => line([...points], 2, { strength: 0.9 })),
    },
  },
]

const eyesIn = (look: Look): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 15,
        y: -2,
        size: side < 0 ? 11 : 10.2,
        color: LAMP,
        high: "#fff8c0",
        inward: side < 0 ? 1 : -1,
      },
      look,
    ),
  )

const sleeve = (color: string): Glass => [
  {
    // Mittens, against the cold of the moat.
    points: [36, -10, 46, -14, 58, -9, 61, 3, 54, 12, 38, 11],
    colors: [HULL],
    outer: 4,
    painted: {
      deep: HULL_DEEP,
      high: HULL_LIGHT,
      strokes: [line([46, -13, 50, -4, 58, -3], 1.8, { strength: 0.7 })],
    },
  },
  {
    points: [
      -11, -12, 12, -14, 32, -13, 43, -15, 43, 15, 30, 13, 12, 14, -11, 12,
    ],
    colors: [color],
    outer: 4.5,
    painted: {
      deep: OIL_DEEP,
      high: OIL_LIGHT,
      strokes: [
        line([35, -13, 33, 0, 35, 13], 2.4, { strength: 0.7 }),
        line([10, -12, 14, -3, 11, 5], 2, { strength: 0.55 }),
      ],
    },
  },
]

/** Waders, with room for a second pair of feet. */
const waderOf = (color: string): Glass => [
  {
    points: [
      -15, -10, 14, -10, 15, 12, 22, 20, 36, 23, 42, 32, 39, 41, -16, 41, -18,
      20,
    ],
    colors: [color],
    outer: 5,
    painted: {
      deep: HULL_DEEP,
      high: HULL_LIGHT,
      round: 14,
      strokes: [
        line([-16, 34, 12, 35, 38, 33], 2.4, { strength: 0.75 }),
        line([-13, 8, 0, 12, 13, 9], 2, { strength: 0.55 }),
        wash([20, 25, 32, 27], 5, 0.5, "light"),
      ],
    },
  },
]

/** A beard, or something that grew there. */
const beard: Glass = [
  {
    points: [
      -46, -12, -30, 3, -10, 8, 12, 7, 34, 2, 50, -10, 50, 6, 43, 18, 36, 10,
      31, 28, 21, 17, 13, 36, 2, 20, -8, 33, -16, 17, -29, 24, -33, 9, -46, 10,
    ],
    colors: [WEED],
    light: 1.05,
    outer: 4.5,
    painted: {
      deep: "#1a2a68",
      high: WEED_LIGHT,
      round: 12,
      strokes: [
        ...between(
          [-40, -8, -38, 4, -40, 8],
          [44, -8, 46, 4, 43, 14],
          5,
          (points) => line(points, 2, { strength: 0.45 }),
        ),
        wash([-10, 4, 14, 4, 36, -1], 5, 0.45, "light"),
      ],
    },
  },
]

/** Someone from the moat, of whom nobody has seen more than two eyes. */
export const angler: HeroGlass = {
  moves,
  anatomy: {
    neck: { x: 4, y: -80, turn: 0 },
    hat: { x: 0, y: -49 },
    eyes: { x: 17, y: -13 },
    nearShoulder: { x: 22, y: -72 },
    farShoulder: { x: -22, y: -72 },
    cape: { x: -48, y: -122 },
    hanging: [0.32, 0.16, 0.08, 0.04, 0].map((by) => Math.PI / 2 + by),
  },
  helm: [
    {
      // All that is seen under the boat.
      points: [
        -46, -44, 4, -48, 50, -42, 50, -18, 38, 4, 6, 12, -28, 4, -46, -18,
      ],
      colors: [DARK],
      light: 0.62,
      outer: 4.5,
      painted: { high: "#4a4aa8", round: 20 },
    },
  ],
  hat: boat,
  life: anglerLife,
  loose: looseOnAngler(beard),
  faces: anglerFaces,
  tip: { glass: lantern, ...BOW },
  eyes: {
    calm: eyesIn("calm"),
    tired: eyesIn("tired"),
    fierce: eyesIn("angry"),
    hurt: eyesIn("shut"),
  },
  body: [
    {
      // An oilskin that stands by itself.
      points: [
        -24, -62, 24, -62, 34, -28, 44, 6, 38, 14, 0, 18, -38, 14, -44, 6, -34,
        -28,
      ],
      colors: [OILSKIN],
      light: 1.05,
      outer: 5,
      inner: 2.6,
      cut: alongLines([8, -66, 10, -20, 6, 20]),
      painted: {
        deep: OIL_DEEP,
        high: OIL_LIGHT,
        round: 26,
        hatch: 0.12,
        grain: 1.5,
        strokes: [
          // The shadow of the boat.
          wash([-26, -54, 0, -50, 28, -54], 16, 0.45),
          line([-14, -32, -22, 8], 2.2, { strength: 0.5 }),
          line([26, -30, 32, 8], 2.4, { strength: 0.5 }),
          line([-40, 6, 0, 10, 40, 6], 2, { strength: 0.65 }),
          ...[-32, -12].flatMap((y) => [
            line([4, y, 20, y + 1], 5, { paint: WOOD, strength: 1 }),
            line([4, y + 3, 20, y + 4], 1.4, { strength: 0.7 }),
          ]),
        ],
      },
    },
  ],
  nearArm: sleeve(OILSKIN),
  farArm: sleeve("#b8781e"),
  nearLeg: waderOf("#1f7a8c"),
  farLeg: waderOf("#1a5a78"),
  // The rope that the boat was tied up with, and its float.
  cape: [
    {
      points: [0, -4, 62, -4, 62, 4, 0, 4],
      colors: [ROPE],
      isSharp: true,
      outer: 3.5,
      painted: {
        strokes: along([4, 0, 60, 0], 9, (x) =>
          line([x - 3, 4, x + 3, -4], 1.8, { strength: 0.6 }),
        ),
      },
    },
    {
      points: round(76, 0, 17, 14),
      colors: [FLOAT],
      light: 1.1,
      outer: 4.5,
      painted: {
        deep: "#8a2a5a",
        high: "#ffd8a0",
        strokes: [line([76, -14, 80, 0, 76, 14], 7, { paint: "#ffe8c0" })],
      },
    },
  ],
  weapon: oar,
  weaponLength: 187,
  glow: { color: "#1a7a90", floor: "#ffd070" },
  bladeLight: ["#c8fbff", "#7ae4ee", "#ffffff"],
  ownColors: [HULL, OILSKIN, WEED, FLOAT],
}
