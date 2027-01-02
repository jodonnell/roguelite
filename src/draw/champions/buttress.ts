import { TRICK } from "@/src/sim/champions/champion"
import { LANDS } from "@/src/sim/foes/buttress"
import type { Foe } from "@/src/sim/foes/foe"
import { smoothFrom } from "../between"
import { buttress as goat, FREE, stand, whenOf } from "../foes/buttress"
import type { FoeGlass } from "../foes/figure"
import { along, between, line, spot, wash } from "../glass/brush"
import { easeIn, easeOut, overshoot } from "../pose"
import { dress, GOLD, hailedFor } from "./dress"

const GREEN = "#3a9c84"
const GREEN_DEEP = "#1c4a7c"
const GREEN_HIGH = "#c4ffc8"
const STONE = "#c8bce0"

const bright = { deep: "#a04a34", high: "#fff4b0" }

type Stirs = NonNullable<FoeGlass["stirs"]>
type Moved = ReturnType<Stirs>
/** What moves by itself, and what moves on top of that. */
const plus = (one: Moved, other: Moved): Moved => {
  const sum = { ...one }
  for (const part in other) {
    const all: Record<string, number> = { ...sum[part] }
    for (const [name, value] of Object.entries(other[part]))
      all[name] = (all[name] ?? 0) + value
    sum[part] = all
  }
  return sum
}
/** From 0 up to 1 and down again, within so many steps. */
const hump = (at: number, long: number) =>
  at <= 0 || at >= long ? 0 : Math.sin((at / long) * Math.PI)

const isOwn = ({ attack }: Foe) => attack === TRICK
/** All of it drops onto him again: he buckles, and heaves it up. */
const BUCKLES = 12
const HEAVES = 27
const carries = (at: number): Moved => {
  const strains = smoothFrom(BUCKLES, HEAVES, at) * (1 - smoothFrom(34, 42, at))
  const shakes = Math.sin(at * 1.8) * strains
  const hops = hump(at - 3, 11) + hump(at - HEAVES - 3, 13) * 1.2
  const sighs = smoothFrom(36, 42, at) * (1 - smoothFrom(44, 48, at))
  return {
    crown: { y: -hops * 26, turn: hops * 0.16 + shakes * 0.03 },
    trunk: { turn: shakes * 0.008 },
    head: { turn: shakes * 0.02 + sighs * 0.2 },
    jaw: { turn: sighs * 0.3 + strains * 0.2 },
  }
}

/** So far he looks up to the roof, which is to come down. */
const looksUp = (foe: Foe) => {
  const { isUp, signs } = whenOf(foe)
  const { moodSteps: at } = foe
  return (
    smoothFrom(isUp - 14, isUp, at) * (1 - smoothFrom(signs - 2, signs + 4, at))
  )
}
/** He bleats at the roof, and his tower clings to him. */
const calls = (foe: Foe): Moved => {
  const up = looksUp(foe)
  const bleats = Math.sin(foe.moodSteps * 1.1) * up
  return {
    neck: { turn: -up * 0.3 },
    head: { turn: -up * 0.85 + bleats * 0.03 },
    jaw: { turn: up * 0.5 + bleats * 0.09 },
    nearEar: { turn: -up * 0.5 },
    beard: { turn: bleats * 0.1 },
    crown: { turn: -up * 0.14 + bleats * 0.02, x: -up * 5 },
  }
}

/** With each bang his tower is thrown off his back, and lands a little more askew. */
const jolts = (foe: Foe): Moved => {
  const since = foe.moodSteps - LANDS
  const beat = foe.reign?.beat ?? 0
  const up = since > 0 ? hump(since, 16) : 0
  return { crown: { y: -up * (34 + beat * 8), turn: up * 0.3 + beat * 0.07 } }
}
/** Once he is free he shakes it straight again. */
const settles = (foe: Foe): Moved => {
  const at = foe.moodSteps
  const askew = 1 - smoothFrom(FREE, FREE + 12, at)
  const hops = hump(at, 15) + hump(at - FREE, 14) * 0.8
  return { crown: { y: -hops * 22, turn: askew * 0.22 + hops * 0.1 } }
}

const stirsOwn: Stirs = (moment) => {
  const { foe } = moment
  const plain = goat.stirs?.(moment) ?? {}
  const hailed = hailedFor(foe)
  if (hailed !== null) return plus(plain, carries(hailed))
  if (!isOwn(foe)) return plain
  switch (foe.mood) {
    case "windup":
      return plus(plain, calls(foe))
    case "strike":
      return plus(plain, jolts(foe))
    case "rest":
      return plus(plain, settles(foe))
    case "idle":
      return plain
  }
}

const KNEELS = { x: -4, y: 26, turn: 0.07 }
const HEAVED = { x: 2, y: -7, turn: -0.07 }

/** So old that its copper is green. A tower has been built on its back. */
export const buttress = dress("buttress", {
  crown: "crown",
  fits: 0.96,
  colors: {
    "#8ea4dc": GREEN,
    "#3a2c82": GREEN_DEEP,
    "#e2f0ff": GREEN_HIGH,
    "#3c3484": "#143a5c",
    // Its horns have been gilded.
    "#c8cce8": GOLD,
    "#5a4a96": "#a04a34",
    "#ffffff": "#fff4b0",
    "#7cc05a": "#8a5ac0",
    "#1e5a62": "#34126c",
    "#e4f88a": "#f0c8ff",
  },
  parts: {
    beard: {
      on: "jaw",
      at: [24, 24],
      late: 0.55,
      hangs: true,
      isBehind: true,
      glass: [
        {
          points: [-15, -8, 17, -8, 14, 12, 7, 26, 0, 38, -8, 26, -14, 12],
          colors: ["#f4e6cc"],
          light: 1.1,
          outer: 6,
          painted: {
            deep: "#8a5a90",
            high: "#fffdec",
            strokes: between(
              [-10, -6, -9, 14, -2, 32],
              [12, -6, 9, 14, 1, 32],
              4,
              (points) => line(points, 2.8, { paint: "#8a5a90" }),
            ),
          },
        },
        {
          points: [-13, 12, 0, 15, 14, 12, 11, 21, 0, 24, -10, 21],
          colors: [GOLD],
          light: 1.3,
          outer: 4,
          painted: bright,
        },
      ],
    },
    crown: {
      on: "body",
      at: [14, -46],
      late: 0.06,
      hops: 0.15,
      glass: [
        {
          points: [
            -25, 4, -23, -20, -31, -25, -31, -42, -17, -42, -17, -33, -7, -33,
            -7, -42, 7, -42, 7, -33, 17, -33, 17, -42, 31, -42, 31, -25, 23,
            -20, 25, 4,
          ],
          colors: [STONE],
          isSharp: true,
          light: 1.16,
          outer: 6,
          painted: {
            deep: "#4a2a88",
            high: "#fff6f0",
            round: 14,
            strokes: [
              line([-26, -28, 0, -25, 26, -28], 3, { width: [3] }),
              // A few of its stones.
              ...along([-20, -8, 20, -8], 3, (x, y, _, i) =>
                line([x - 7, y - (i % 2) * 8, x + 6, y - (i % 2) * 8], 2.4, {
                  strength: 0.6,
                }),
              ),
            ],
          },
        },
        {
          // Somebody is still at home.
          points: [-7, -6, -7, -18, 0, -27, 7, -18, 7, -6],
          colors: ["#ffb42e"],
          isSharp: true,
          light: 1.8,
          outer: 3.4,
          painted: {
            deep: "#ff7a1e",
            high: "#fff6b0",
            strokes: [
              wash([0, -8, 0, -14], 7, 0.8, "#fff6b0"),
              spot([-1, -28, 1, -28, 1, -4, -1, -4], "ink"),
            ],
          },
        },
      ],
    },
  },
  poses: {
    rest: { pose: { crown: { turn: 0.16 } } },
  },
  own: {
    "idle hail": {
      // "I carry this castle." He looks up at it.
      pose: {
        ...stand({ x: -2, y: -4, turn: -0.04 }),
        neck: { turn: -0.24 },
        head: { turn: -0.3 },
        brow: { y: -8 },
        nearEar: { turn: 0.7 },
      },
      steps: 8,
      ease: easeOut,
      next: [
        {
          // "Alone."
          after: BUCKLES,
          pose: {
            ...stand(KNEELS, { nearHind: -84 }),
            neck: { turn: 0.38, x: -12 },
            head: { turn: 0.35 },
            brow: { y: 4, turn: 0.12 },
            nearEar: { turn: -0.4 },
          },
          steps: 8,
          ease: easeIn,
        },
        {
          // "Every day."
          after: HEAVES,
          pose: {
            ...stand(HEAVED),
            neck: { turn: -0.12 },
            head: { turn: 0.05 },
            brow: { y: -3 },
          },
          steps: 10,
          ease: overshoot,
        },
        { after: 41, pose: stand({}), steps: 7, ease: easeOut },
      ],
    },
  },
  stirs: stirsOwn,
  splinters: [GREEN, STONE, GREEN_HIGH, GOLD, "#8a5ac0"],
})
