import { type Hero, swingPhase } from "@/src/sim/hero"
import { FLIT_WINDUP } from "@/src/sim/heroes/knacks/magpie"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import {
  along,
  alongLines,
  between,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeOut, overshoot } from "../pose"
import type { HeroGlass } from "./figure"
import {
  aim,
  type Change,
  type Clock,
  cutOf,
  fallenWith,
  hold,
  type Moves,
} from "./moves"

const BLUE = "#1f55a8"
const BLUE_LIGHT = "#5ad0f0"
const BLUE_DEEP = "#160c4e"
const WHITE = "#dfe8f4"
const WHITE_DEEP = "#5a68a8"
const TEAL = "#1c8a8a"
const GOLD = "#f0b83c"
const STEEL = "#b4cfe4"
const LEATHER = "#6a3a34"
const EYE = "#52e0ff"

/** The far hand and the knife in it. */
const holdFar = (x: number, y: number, turn: number): Change => ({
  farHandX: x,
  farHandY: y,
  farWeaponTurn: turn,
})

const crouching: Change = {
  nearLegX: 28,
  nearLegTurn: -0.2,
  farLegX: -30,
  farLegTurn: 0.12,
}

/**
 * It hops along as magpies do: its head stays behind for a moment and then darts
 * ahead, and its arms beat like wings.
 */
const running = (stride: number): Change => {
  const swing = Math.sin(stride)
  const lift = Math.cos(stride)
  const hop = Math.abs(lift)
  const dart = Math.sin(stride * 2 + 0.6)
  const beat = Math.sin(stride * 2 - 0.5)
  return {
    lean: 0.27,
    y: -hop * 11,
    bodyY: 9 - hop * 7,
    helmX: dart * 8,
    helmY: -dart * 2,
    helmTurn: -0.1 + dart * 0.07,
    ...hold(-26, -78 - beat * 13, -3 + beat * 0.2),
    ...holdFar(-60, -92 - beat * 13, 3.45 - beat * 0.2),
    nearLegX: 8 + swing * 20,
    nearLegY: -Math.max(0, lift) * 17,
    nearLegTurn: -swing * 1.1,
    farLegX: -8 - swing * 20,
    farLegY: -Math.max(0, -lift) * 17,
    farLegTurn: swing * 1.1,
  }
}

/** It holds its head at one tilt, and then all at once at another. */
const TILTS = [0, 0.2, 0.2, -0.13, 0, 0.13]
const TILT_STEPS = 52
const tiltAt = (time: number) => {
  const at = Math.floor(time / TILT_STEPS)
  const part = Math.min(1, (time % TILT_STEPS) / 5)
  return mix(TILTS[at % TILTS.length], TILTS[(at + 1) % TILTS.length], part)
}

const flick = (part: number) => 1 - (1 - part) ** 4.4

/** Down on its toes with both knives behind it: here it goes. */
const setting: Change = {
  lean: -0.16,
  tall: 0.76,
  bodyY: 12,
  bodyX: -14,
  helmTurn: 0.16,
  ...hold(-34, -70, -3.3),
  ...holdFar(-58, -88, 3.5),
  nearLegX: 34,
  nearLegTurn: -0.5,
  farLegX: -36,
  farLegTurn: 0.5,
}

/** All of it is one line, with an open hand ahead. `down` is which way it goes. */
const darting = (down: number): Change => ({
  lean: 0.78 + down * 0.7,
  tall: 1.16,
  y: -16,
  bodyX: 8,
  helmX: 8,
  helmTurn: -0.5 - down * 0.4,
  ...hold(-30, -92, -2.9),
  farHandX: 52,
  farHandY: -112,
  farWeaponTurn: 3.6,
  nearLegX: -4,
  nearLegY: -4,
  nearLegTurn: 0.95,
  farLegX: -20,
  farLegY: -8,
  farLegTurn: 1.25,
})

/** It snaps at the air, as a bird does at a fly, and looks into its hand. */
const grabbing = (steps: number): Change => {
  const isBack = steps > 7
  return {
    lean: isBack ? -0.04 : 0.26,
    bodyX: isBack ? 0 : 14,
    bodyY: 7,
    helmTurn: isBack ? 0.24 : -0.1,
    ...crouching,
    ...hold(-28, -72, -3.1),
    farHandX: isBack ? 40 : 74,
    farHandY: isBack ? -66 : -94,
    farWeaponTurn: isBack ? 2.4 : 3.6,
  }
}

/** Its whole arm goes after what it has thrown, whichever way that is. */
const tossing = (ahead: number, down: number): Change => {
  const way = Math.atan2(down, Math.abs(ahead))
  return {
    lean: 0.12 + down * 0.1,
    bodyX: 10 * Math.abs(ahead),
    bodyY: 5 + down * 5,
    bodyTurn: 0.12 + down * 0.1,
    helmTurn: down * 0.3,
    ...hold(18 + Math.cos(way) * 60, -84 + Math.sin(way) * 50, way),
    ...holdFar(-62, -96, 3.6),
  }
}

/** All of it goes after a stolen attack: off its back foot, and over its front knee. */
const hurling = (ahead: number, down: number): Change => {
  const way = Math.atan2(down, Math.abs(ahead))
  return {
    lean: 0.42 + down * 0.16,
    tall: 1.08,
    bodyX: 26,
    bodyY: 8 + down * 6,
    bodyTurn: 0.26 + down * 0.12,
    helmX: 6,
    helmTurn: -0.16 + down * 0.3,
    ...hold(-44, -58, -3.3),
    // The hand that held it is stretched right after it, and open.
    farHandX: 30 + Math.cos(way) * 62,
    farHandY: -92 + Math.sin(way) * 58,
    farWeaponTurn: 3.5,
    nearLegX: 46,
    nearLegTurn: -0.55,
    farLegX: -48,
    farLegY: -12,
    farLegTurn: 1.15,
  }
}

/** With a blow on its string it is all arm, drawn back to throw, and can hardly wait. */
const loaded = (time: number): Change => {
  const shiver = Math.sin(time * 0.9) * 1.6
  return {
    lean: -0.16,
    bodyX: -7,
    bodyTurn: -0.16,
    helmTurn: 0.14,
    ...hold(62, -62 + shiver, -0.34),
    // What it holds there is drawn by its knack: see `HOT_HAND`.
    ...holdFar(-66, -132 + shiver * 2, 4.2),
  }
}

/** It squats on the wall as if that was the floor, on one knife and both feet. */
const clinging = (time: number): Change => ({
  lean: 0.2,
  tall: 0.94,
  bodyX: 2,
  bodyY: 5 + Math.sin(time * 0.3) * 1.5,
  bodyTurn: -0.04,
  helmTurn: tiltAt(time) - 0.3,
  ...hold(48, -60 + Math.sin(time * 0.3) * 2, -0.75),
  farHandX: -46,
  farHandY: -104,
  farWeaponTurn: 3.5,
  nearLegX: -14,
  nearLegY: 4,
  nearLegTurn: 0.95,
  farLegX: -24,
  farLegY: -10,
  farLegTurn: 1.2,
})

/** Straight up the wall as if that was the floor, on its toes. */
const runningUp = (time: number): Change => {
  const swing = Math.sin(time * 0.75)
  const lift = Math.cos(time * 0.75)
  return {
    // It looks away from the wall, and leans back from it as it goes.
    lean: 0.34,
    tall: 1.08,
    bodyX: 4,
    bodyY: -4 + Math.abs(swing) * 4,
    helmTurn: -0.5,
    ...hold(40, -112 + swing * 10, -1.2),
    ...holdFar(-34, -128 - swing * 10, 3.9),
    nearLegX: -24 + lift * 6,
    nearLegY: -14 + swing * 16,
    nearLegTurn: 1.25,
    farLegX: -26 - lift * 6,
    farLegY: -14 - swing * 16,
    farLegTurn: 1.25,
  }
}

/** Head down over a foe, one knife and then the other. */
const peckingDown = (isNear: boolean): Change => ({
  lean: 0.62,
  y: -10,
  bodyY: 4,
  helmTurn: 0.1,
  ...(isNear ? hold(60, -34, 1.15) : hold(6, -100, 1)),
  ...(isNear ? holdFar(-20, -106, 1) : holdFar(52, -40, 1.2)),
  nearLegX: -16,
  nearLegY: -22,
  nearLegTurn: 1.1,
  farLegX: -30,
  farLegY: -30,
  farLegTurn: 1.45,
})

/** For so long its arm is seen to throw, or to take something out of the air. */
const TOSS_STEPS = 9
const HURL_STEPS = 17
const HOP_LEAN: Change = { lean: 0.5, tall: 1.12 }

const legsOn = (hero: Hero, { stride, time }: Clock): Change => {
  const from = !hero.isGrounded
    ? falling(time)
    : Math.abs(hero.vx) > 1
      ? running(stride)
      : crouching
  const { nearLegX, nearLegY, nearLegTurn, farLegX, farLegY, farLegTurn } = {
    nearLegY: 0,
    farLegY: 0,
    ...from,
  }
  return { nearLegX, nearLegY, nearLegTurn, farLegX, farLegY, farLegTurn }
}

const byKnack = (run: Run, clock: Clock) => {
  const { hero, stats } = run
  const { knack } = hero
  if (knack?.of !== "magpie") return null
  const { act, lastThrow, lastPluck } = knack
  if (hero.move === "knack" && act) {
    const { steps } = act
    if (act.what === "grab") {
      const change = grabbing(steps)
      return aim(steps > 7 ? "look" : "grab", 4, overshoot, change)
    }
    if (act.what === "pulled") {
      const down = (knack.pull?.y ?? hero.y) < hero.y - 200 ? -1 : -0.3
      return aim("pulled", 3, easeOut, darting(down))
    }
    return steps <= FLIT_WINDUP
      ? aim("flit windup", 3, creep, setting)
      : aim("flit", 2, easeOut, darting(act.wayY))
  }
  if (hero.move === "swing" && !hero.isGrounded) {
    const cut = cutOf(run)
    if (!cut) return null
    const isNear = (hero.swings + cut.cut) % 2 === 0
    const key = `peck ${hero.swings} ${cut.cut}`
    return aim(key, 2, flick, peckingDown(isNear))
  }
  if (hero.move !== "free" || swingPhase(hero, stats)) return null
  if (lastThrow.isHot && lastThrow.steps < HURL_STEPS) {
    const pose = hurling(lastThrow.x, lastThrow.y)
    const legs =
      hero.isGrounded && Math.abs(hero.vx) < 1 ? {} : legsOn(hero, clock)
    return aim(`hurl ${knack.collar.length}`, 3, overshoot, pose, legs)
  }
  if (lastThrow.steps < TOSS_STEPS) {
    const pose = tossing(lastThrow.x, lastThrow.y)
    const name = `toss ${knack.collar.length}`
    return aim(name, 3, overshoot, pose, legsOn(hero, clock))
  }
  if (lastPluck.steps < TOSS_STEPS) {
    const { x, y } = lastPluck
    const long = Math.max(1, Math.hypot(x, y))
    const pose = tossing(x / long, y / long)
    const name = `pluck ${knack.collar.length}`
    return aim(name, 3, overshoot, pose, legsOn(hero, clock))
  }
  if (hero.cling !== 0) {
    return hero.vy < 0
      ? aim("run up", 3, easeOut, runningUp(clock.time))
      : aim("cling", 5, overshoot, clinging(clock.time))
  }
  if (hero.hopSteps > 0) {
    return aim("hop off", 4, easeOut, falling(clock.time), HOP_LEAN)
  }
  return knack.collar.at(-1)?.isHot && hero.isGrounded
    ? aim("loaded", 6, overshoot, loaded(clock.time), legsOn(hero, clock))
    : null
}

// Its arms are spread as if it could fly.
const falling = (time: number): Change => ({
  lean: 0.12,
  ...hold(
    66,
    -108 + Math.sin(time * 0.45) * 13,
    -0.7 + Math.sin(time * 0.45 - 0.7) * 0.3,
  ),
  ...holdFar(
    -68,
    -112 + Math.sin(time * 0.45) * 13,
    3.9 - Math.sin(time * 0.45 - 0.7) * 0.3,
  ),
  nearLegX: 20,
  nearLegY: -16,
  nearLegTurn: -0.7,
  farLegX: -18,
  farLegY: -16,
  farLegTurn: 0.7,
})

const moves: Partial<Moves> = {
  knack: byKnack,
  // It is never quite still.
  idle: (time) => {
    const breath = Math.sin(time * 0.1)
    return {
      bodyY: 7 + breath * 2,
      helmTurn: tiltAt(time),
      ...crouching,
      ...hold(58, -58 + breath * 2, -0.62 + Math.sin(time * 0.1 - 0.8) * 0.06),
      ...holdFar(-58, -48 + breath * 2, 2.72 + breath * 0.05),
    }
  },
  running,
  stride: 200,
  rising: {
    lean: 0.3,
    ...hold(-20, -74, -3.05),
    ...holdFar(-60, -88, 3.35),
    nearLegX: 22,
    nearLegY: -20,
    nearLegTurn: -0.9,
    farLegX: -16,
    farLegY: -4,
    farLegTurn: 1,
  },
  falling,
  // It flutters back with both wings out, and its beak tucked in.
  hurt: {
    lean: -0.34,
    tall: 0.92,
    y: -12,
    bodyY: 6,
    helmTurn: 0.34,
    ...hold(66, -104, -0.95),
    ...holdFar(-70, -112, 3.9),
    nearLegX: 30,
    nearLegY: -14,
    nearLegTurn: -1,
    farLegX: -8,
    farLegY: -8,
    farLegTurn: -0.5,
  },
  dashing: {
    lean: 0.58,
    tall: 0.8,
    y: -9,
    helmTurn: -0.35,
    ...hold(-34, -74, -3),
    ...holdFar(-60, -92, 3.3),
    nearLegX: 4,
    nearLegY: -8,
    nearLegTurn: 0.9,
    farLegX: -20,
    farLegY: -12,
    farLegTurn: 1.3,
  },
  // One knife and then the other, straight out and back again, like two beaks. They
  // point ahead as they cut, so that they stab and don't sweep.
  swings: [
    {
      windup: {
        lean: -0.04,
        bodyX: -6,
        bodyY: 8,
        bodyTurn: -0.1,
        ...crouching,
        ...hold(-16, -84, 0.06),
        ...holdFar(-58, -64, 2.8),
      },
      cuts: [
        {
          lean: 0.2,
          bodyX: 16,
          bodyY: 6,
          bodyTurn: 0.12,
          ...crouching,
          nearLegX: 42,
          nearLegTurn: -0.35,
          ...hold(78, -76, -0.04),
          ...holdFar(-48, -84, 0.12),
        },
        {
          lean: 0.24,
          bodyX: 32,
          bodyY: 9,
          bodyTurn: -0.06,
          ...crouching,
          nearLegX: 48,
          nearLegTurn: -0.4,
          ...hold(-26, -92, 0.1),
          ...holdFar(48, -66, -0.02),
        },
      ],
      ease: flick,
    },
    {
      windup: {
        lean: 0.06,
        tall: 0.9,
        bodyX: -4,
        bodyY: 10,
        bodyTurn: -0.08,
        ...crouching,
        ...hold(-20, -56, -0.34),
        ...holdFar(-54, -108, 3.5),
      },
      cuts: [
        {
          lean: 0.06,
          tall: 1.06,
          bodyX: 18,
          ...crouching,
          nearLegX: 42,
          // Up under the chin.
          ...hold(74, -96, -0.42),
          ...holdFar(-44, -106, 0.3),
        },
        {
          lean: 0.3,
          tall: 0.9,
          bodyX: 32,
          bodyY: 9,
          ...crouching,
          nearLegX: 48,
          nearLegTurn: -0.4,
          ...hold(-28, -84, -0.1),
          // And down from above.
          ...holdFar(46, -84, 0.26),
        },
      ],
      ease: flick,
    },
  ],
  // Up on its toes and up on them again, one beak after the other.
  highSwing: {
    windup: {
      tall: 0.82,
      bodyY: 12,
      helmTurn: -0.24,
      ...crouching,
      ...hold(26, -62, -1.5),
      ...holdFar(-26, -62, -1.66),
    },
    cuts: [
      {
        y: -12,
        tall: 1.14,
        bodyTurn: -0.04,
        helmTurn: -0.34,
        ...hold(20, -148, -1.53),
        ...holdFar(-38, -84, -1.7),
        nearLegX: 14,
        nearLegTurn: 0.2,
        farLegX: -14,
        farLegY: -6,
        farLegTurn: 0.5,
      },
      {
        y: -16,
        tall: 1.16,
        bodyTurn: 0.04,
        helmTurn: -0.38,
        ...hold(40, -86, -1.44),
        ...holdFar(-10, -146, -1.6),
        nearLegX: 12,
        nearLegY: -8,
        nearLegTurn: 0.5,
        farLegX: -12,
        farLegTurn: 0.2,
      },
    ],
    ease: flick,
  },
  plungeWindup: {
    tall: 0.86,
    ...hold(26, -122, 1.1),
    ...holdFar(-22, -122, 2),
    nearLegX: 20,
    nearLegY: -20,
    nearLegTurn: -0.9,
    farLegX: -12,
    farLegY: -16,
    farLegTurn: 0.8,
  },
  plunging: {
    tall: 1.12,
    ...hold(24, -66, Math.PI / 2 - 0.06),
    ...holdFar(-20, -66, Math.PI / 2 + 0.06),
    nearLegX: 14,
    nearLegY: -26,
    nearLegTurn: -0.8,
    farLegX: -8,
    farLegY: -22,
    farLegTurn: 0.8,
  },
  // On both knives and both feet.
  slammed: {
    tall: 0.92,
    bodyY: 14,
    ...hold(62, -78, Math.PI / 2 - 0.1),
    ...holdFar(-58, -78, Math.PI / 2 + 0.1),
    nearLegX: 34,
    nearLegTurn: -0.6,
    farLegX: -32,
    farLegTurn: 0.6,
  },
  // One knife before it, and one behind.
  fallen: fallenWith([60, -18, 0.02], [-215, -18, Math.PI], 0.12),
  // It struts, and spreads its wings.
  proud: (time) => {
    const beat = Math.sin(time * 0.3)
    return {
      y: -Math.abs(Math.sin(time * 0.15)) * 20,
      bodyTurn: -0.1,
      helmTurn: -0.12,
      ...hold(66, -100 - beat * 14, -0.6 + beat * 0.25),
      ...holdFar(-66, -104 - beat * 14, 3.8 - beat * 0.25),
    }
  },
  // Two hops, and then it looks at itself in its knife.
  bored: (time) => {
    const hops = time < 44 ? Math.abs(Math.sin((time / 22) * Math.PI)) : 0
    const looks = Math.min(1, Math.max(0, (time - 48) / 8))
    return {
      y: -hops * 24,
      tall: 1 + hops * 0.05,
      bodyY: 7,
      nearLegTurn: -0.2 - hops * 0.4,
      farLegTurn: 0.12 + hops * 0.4,
      helmTurn: looks * (time % 40 < 20 ? 0.16 : -0.1),
      ...hold(58 + looks * 8, -58 - looks * 28, -0.62 - looks * 0.75),
      ...holdFar(-58, -48 - hops * 24, 2.72 + hops * 0.5),
    }
  },
  boredSteps: 130,
}

/** A knife like the beak of a bird. */
const knife: Glass = [
  {
    points: [-14, -6, 14, -6, 14, 6, -14, 6],
    colors: [LEATHER],
    isSharp: true,
    outer: 4,
    painted: {
      strokes: [-9, -2, 5].map((x) =>
        line([x, -6, x + 5, 6], 2, { strength: 0.8 }),
      ),
    },
  },
  {
    points: [
      18, -9, 44, -7, 72, -13, 96, -26, 114, -30, 104, -8, 84, 8, 54, 15, 18,
      10,
    ],
    colors: [STEEL],
    light: 1.12,
    outer: 4.5,
    inner: 2,
    cut: alongLines([10, 3, 50, 5, 80, -3, 116, -32]),
    painted: {
      deep: "#3a4a8c",
      high: "#f4fdff",
      relief: 0.7,
      grain: 0,
      strokes: [
        line([24, 9, 54, 11, 82, 3, 104, -17], 2.4, {
          paint: "light",
          strength: 0.9,
        }),
        line([26, -4, 40, -3, 46, 1, 40, 3], 2, { strength: 0.6 }),
      ],
    },
  },
  {
    points: [10, -18, 21, -17, 21, 18, 10, 18],
    colors: [GOLD],
    isSharp: true,
    outer: 4,
    painted: {
      strokes: [-9, 9].map((y) => line([10, y, 21, y], 2, { strength: 0.7 })),
    },
  },
]

/** The rays of a feather, on both sides of its shaft. */
const rays = (
  place: (aside: number, along: number) => readonly [number, number],
  from: number,
  to: number,
  wide: number,
  count: number,
): Stroke[] =>
  Array.from({ length: count }, (_, i) => from + ((to - from) * i) / count)
    .flatMap((at) =>
      [-1, 1].map((side) => [
        ...place(0, at),
        ...place(side * wide * 0.6, at + wide * 0.45),
        ...place(side * wide, at + wide * 1.1),
      ]),
    )
    .map((points) => line(points, 1.7, { strength: 0.6 }))

/** One of seven in its collar, dark with a white tip. They hang like a fan. */
const feather = (at: number): Shape[] => {
  const turn = at * 0.31
  const place = (aside: number, along: number) =>
    [
      6 + Math.sin(turn) * along + Math.cos(turn) * aside,
      -44 + Math.cos(turn) * along - Math.sin(turn) * aside,
    ] as const
  const long = 97 - Math.abs(at) * 3
  return [
    {
      points: [
        ...place(-8, 24),
        ...place(8, 24),
        ...place(14, long - 26),
        ...place(11, long - 10),
        ...place(0, long),
        ...place(-11, long - 10),
        ...place(-14, long - 26),
      ],
      colors: [at % 2 ? TEAL : BLUE],
      outer: 4,
      painted: {
        deep: BLUE_DEEP,
        high: at % 2 ? "#6af0c8" : BLUE_LIGHT,
        strokes: [
          ...rays(place, 34, long - 30, 11, 4),
          // Its tip is white, as if it had been dipped.
          spot(
            [
              ...place(-20, long - 20),
              ...place(-9, long - 15),
              ...place(0, long - 24),
              ...place(9, long - 15),
              ...place(20, long - 20),
              ...place(12, long + 6),
              ...place(-12, long + 6),
            ],
            "#ffffff",
            { strength: 0.96 },
          ),
          line([...place(0, 26), ...place(0, long - 3)], 2.2, {
            strength: 0.75,
          }),
          ...(rays(place, long - 18, long - 6, 8, 2).map((stroke) => ({
            ...stroke,
            paint: WHITE_DEEP,
          })) as Stroke[]),
        ],
      },
    },
  ]
}

/** The edge of its hood, that lies around the dark. */
const RIM = [
  -14, -44, -6, -64, 24, -72, 54, -64, 62, -44, 52, -27, 26, -24, 2, -26,
]

const helm: Glass = [
  {
    // One great dark hood, that shines like a wing.
    points: [
      -30, 2, -52, -22, -54, -58, -34, -90, 4, -102, 40, -90, 58, -58, 56, -22,
      38, 2, 4, 8,
    ],
    colors: [BLUE],
    light: 1.05,
    outer: 5.5,
    inner: 2.4,
    cut: alongLines([-14, -104, -26, -74, -24, -40, -10, 12]),
    painted: {
      deep: BLUE_DEEP,
      high: BLUE_LIGHT,
      round: 40,
      hatch: 0.14,
      grain: 1.2,
      strokes: [
        wash([-6, -93, 18, -92, 38, -80], 10, 0.4, "light"),
        // Green runs over the blue, as it does on a magpie.
        wash([-44, -60, -36, -34, -26, -14], 14, 0.42, "#1ec8a0"),
        ...[0, 1, 2, 3].flatMap((row) =>
          along(
            [
              -50 + row * 7,
              -52 + row * 13,
              -34,
              -40 + row * 14,
              -14,
              -34 + row * 13,
            ],
            3,
            (x, y) =>
              line([x - 6, y - 4, x - 1, y + 5, x + 6, y + 3], 2, {
                strength: 0.65,
              }),
          ),
        ),
        line([-16, -98, 10, -86, 46, -80], 2, { strength: 0.5 }),
        // Two folds, where it is pulled up over the chin.
        line([-8, -14, 14, -8, 38, -14, 54, -26], 2.4, { strength: 0.6 }),
        line([2, -3, 20, 0, 40, -6], 2.2, { strength: 0.55 }),
        wash([-2, -20, 22, -16, 48, -22], 7, 0.34, "light"),
      ],
    },
  },
  {
    points: RIM,
    colors: [GOLD],
    outer: 3.6,
    painted: {
      high: "#fff0a0",
      strokes: along([...RIM, ...RIM.slice(0, 2)], 22, (x, y) =>
        spot(round(x + (24 - x) * 0.06, y + (-46 - y) * 0.08, 1.5), "ink"),
      ),
    },
  },
  {
    points: [
      -8, -45, -2, -59, 24, -66, 49, -59, 56, -44, 48, -32, 26, -29, 4, -31,
    ],
    colors: ["#160c3a"],
    light: 0.55,
    outer: 3,
    painted: { deep: "#05020f" },
  },
  {
    // A beak of dark horn on its mask. One corner of it smiles.
    points: [
      23, -39, 34, -44, 46, -40, 58, -28, 63, -12, 50, -21, 38, -24, 27, -29,
    ],
    colors: ["#e09a34"],
    outer: 3.4,
    painted: {
      deep: "#5a1c3c",
      high: "#ffe070",
      round: 9,
      strokes: [
        line([24, -34, 36, -30, 48, -27, 59, -17], 2),
        wash([48, -26, 58, -18], 6, 0.4),
        line([30, -40, 42, -38, 52, -30], 2, { paint: "light", strength: 0.6 }),
      ],
    },
  },
]

const eyesIn = (look: Look): Glass =>
  ([1, -1] as const).flatMap((inward) =>
    lampEye(
      {
        x: -15 * inward,
        y: 0,
        size: 7.6,
        color: EYE,
        high: "#8af6ff",
        inward,
        hasLash: true,
        pupil: "#0c0628",
      },
      look,
    ),
  )

const sleeve = (color: string): Glass => [
  {
    points: [35, -8, 46, -11, 57, -6, 59, 4, 50, 11, 37, 9],
    colors: ["#2c2a5c"],
    outer: 4,
    painted: {
      strokes: [-3, 2].map((y) =>
        line([50, y, 58, y + 1], 1.6, { strength: 0.8 }),
      ),
    },
  },
  {
    points: [-10, -9, 12, -11, 42, -9, 42, 9, 12, 11, -10, 9],
    colors: [color],
    outer: 4.5,
    painted: {
      deep: BLUE_DEEP,
      high: "#6af0c8",
      strokes: [
        // Bands are wound around it.
        ...[28, 34, 40].map((x) =>
          line([x - 2, -11, x + 2, 0, x - 1, 11], 1.8, { strength: 0.75 }),
        ),
        line([0, -4, 12, 2, 24, 0], 2, { strength: 0.6 }),
      ],
    },
  },
]

const boot = (color: string): Glass => [
  {
    points: [-11, -8, 11, -8, 12, 18, -13, 18],
    colors: ["#2c3a80"],
    outer: 4.5,
    painted: {
      strokes: [2, 9].map((y) =>
        line([-12, y, 0, y + 3, 12, y - 1], 1.8, { strength: 0.6 }),
      ),
    },
  },
  {
    points: [-13, 13, 12, 13, 27, 23, 30, 36, 27, 40, -12, 40],
    colors: [color],
    outer: 4.5,
    painted: {
      high: "#ffb870",
      strokes: [
        line([-12, 34, 10, 35, 29, 34], 2, { strength: 0.7 }),
        line([6, 17, 12, 22, 9, 28], 1.8, { strength: 0.6 }),
        line([12, 15, 18, 21, 16, 27], 1.8, { strength: 0.6 }),
      ],
    },
  },
]

/** A thief in a hood, with a collar and a tail of feathers, and two knives. */
export const magpie: HeroGlass = {
  moves,
  anatomy: {
    scale: 0.69,
    neck: { x: 8, y: -90, turn: 0 },
    hat: { x: 2, y: -92 },
    eyes: { x: 21, y: -47 },
    nearShoulder: { x: 20, y: -76 },
    farShoulder: { x: -20, y: -76 },
    cape: { x: -22, y: -90 },
    hanging: [1.5, 1.15, 1.3, 1.6, 1.35].map((by) => Math.PI / 2 + by),
  },
  collar: [-3, 3, -2, 2, -1, 1, 0].flatMap(feather),
  helm,
  // The tip of the hood.
  hat: [
    {
      points: [
        26, 6, 16, -16, -8, -28, -44, -24, -60, -12, -40, -12, -26, -2, -28, 8,
      ],
      colors: [BLUE],
      outer: 5,
      painted: {
        deep: BLUE_DEEP,
        high: BLUE_LIGHT,
        strokes: between(
          [18, -8, -8, -21, -40, -21, -56, -13],
          [8, 4, -12, -6, -34, -15, -50, -13],
          3,
          (points) => line(points, 2, { strength: 0.6 }),
        ),
      },
    },
  ],
  eyes: {
    calm: eyesIn("sly"),
    tired: eyesIn("tired"),
    fierce: eyesIn("angry"),
    hurt: eyesIn("shut"),
  },
  // Four thin points of light.
  gleam: [
    {
      points: [0, -19, 4, -4, 19, 0, 4, 4, 0, 19, -4, 4, -19, 0, -4, -4],
      colors: ["#fff6b0"],
      isSharp: true,
      light: 1.9,
      outer: 2.5,
    },
  ],
  body: [
    {
      points: [-26, -60, 26, -60, 30, -14, 27, 6, 0, 10, -27, 6, -30, -14],
      colors: ["#34409a"],
      outer: 5,
      painted: {
        deep: BLUE_DEEP,
        high: "#8ab4ff",
        // It is quilted, against the cold on roofs.
        strokes: [-44, -28, -12, 4, 20, 36].flatMap((x) => [
          line([x, -16, x + 24, 10], 1.6, { strength: 0.5 }),
          line([x + 14, -16, x - 10, 10], 1.6, { strength: 0.5 }),
        ]),
      },
    },
    {
      points: [-31, -27, 0, -23, 31, -27, 31, -15, 0, -11, -31, -15],
      colors: [LEATHER],
      outer: 3.6,
      painted: {
        high: "#ffb870",
        strokes: [-24, -17, 17, 24].map((x) =>
          spot(round(x, -20, 1.5), "#ffe08a"),
        ),
      },
    },
    {
      // A coin that was somebody else's.
      points: round(1, -18, 10, 10),
      colors: [GOLD],
      light: 1.2,
      outer: 3.6,
      painted: {
        high: "#fff3b0",
        strokes: [
          line(ring(1, -18, 6.4), 1.4, { width: [1.4], strength: 0.7 }),
          line([1, -22, 1, -14], 2, { strength: 0.8 }),
        ],
      },
    },
  ],
  nearArm: sleeve(TEAL),
  farArm: sleeve("#1a5a78"),
  nearLeg: boot("#9a5a34"),
  farLeg: boot("#6e3c30"),
  // The long feathers of its tail.
  cape: [
    {
      points: [
        0, -9, 30, -14, 64, -17, 96, -22, 108, -15, 96, -4, 109, 9, 98, 16, 64,
        15, 30, 13, 0, 9,
      ],
      colors: [TEAL, "#2a6ac0"],
      outer: 4.5,
      inner: 2.6,
      cut: alongLines([-5, 0, 40, -1, 80, -3, 120, -4]),
      painted: {
        deep: "#1c0c5a",
        high: "#6af0c8",
        round: 9,
        strokes: [
          wash([70, -14, 86, -14], 12, 0.5, "#7a3ad0"),
          wash([70, 8, 86, 8], 12, 0.5, "#1ec8a0"),
          ...[-8, 7].flatMap((y) => [
            line([4, y * 0.5, 40, y * 0.9, 74, y, 102, y * 1.4], 2.2, {
              strength: 0.75,
            }),
            ...[14, 26, 38, 50, 62, 74, 86].flatMap((x) =>
              [-1, 1].map((side) =>
                line(
                  [x, y * 0.9, x + 6, y + side * 4, x + 12, y + side * 8],
                  1.5,
                  {
                    strength: 0.55,
                  },
                ),
              ),
            ),
          ]),
        ],
      },
    },
  ],
  weapon: knife,
  farWeapon: knife,
  weaponLength: 112,
  isThrust: true,
  glow: { color: "#2a7ab8", floor: "#5ad8ff" },
  bladeLight: ["#e2f6ff", "#9fdcff", "#ffffff"],
  ownColors: [BLUE, WHITE, TEAL, BLUE_LIGHT],
}
