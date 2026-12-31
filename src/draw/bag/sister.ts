import { alongLines, line, type Stroke, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { mirrored } from "./mirrored"

/*
 * The older sister of the bellguard's bell. She stands on 0, 0, is a head taller than
 * his, and of copper that nobody has polished for long. She has a bow on, sleeps
 * standing, and is wide awake when somebody strikes her.
 */

const COPPER = "#c47a4c"
const DARK_COPPER = "#9c5a44"
const COPPER_DEEP = "#5a2a5c"
const COPPER_HIGH = "#ffd0a0"
const NIGHT = "#1c1038"
const RIBBON = "#2bb5a6"
const RIBBON_DEEP = "#144a78"
const RIBBON_HIGH = "#9af0dc"
const VERDIGRIS = "#4fc0a8"
const ENGRAVED = "#4a2038"

/** The left half of her outline, from the rim to the crown. */
const LEFT = [-41, -17, -35, -46, -31, -82, -25, -104, -13, -116]

const ribbon = (points: readonly number[], strokes: readonly Stroke[]) =>
  ({
    points,
    colors: [RIBBON],
    outer: 4,
    inner: 2,
    painted: {
      deep: RIBBON_DEEP,
      high: RIBBON_HIGH,
      round: 9,
      depth: 0.7,
      strokes,
    },
  }) satisfies Shape

const LOOP = [-3, -124, -16, -141, -37, -146, -42, -128, -34, -112, -15, -113]
const LOOP_FOLDS = [
  line([-7, -125, -20, -131, -34, -133], 1.8, { strength: 0.55 }),
  line([-8, -120, -20, -119, -33, -119], 1.6, { strength: 0.45 }),
]
const TAIL = [-4, -118, -18, -103, -29, -96, -22, -88, -9, -99, 0, -113]

const bodyOf = (look: Look): Glass => [
  ribbon(TAIL, []),
  ribbon(mirrored(TAIL), []),
  {
    points: [...LEFT, 0, -119, ...mirrored(LEFT)],
    colors: [COPPER],
    outer: 5.5,
    inner: 2.6,
    cut: alongLines([-60, -57, 0, -52, 60, -57]),
    painted: {
      deep: COPPER_DEEP,
      high: COPPER_HIGH,
      round: 30,
      depth: 0.8,
      hatch: 0.12,
      strokes: [
        wash([16, -108, 24, -84, 28, -52, 32, -26], 7, 0.42, "#ffe0b0"),
        // Rain has stood on her shoulders for longer than he has been there.
        wash([-24, -104, -12, -112, 6, -115], 7, 0.45, VERDIGRIS),
        wash([-34, -28, -31, -50, -28, -66], 6, 0.3, VERDIGRIS),
        line([-37, -34, -14, -29, 0, -28, 14, -29, 37, -34], 1.9, {
          width: [1.9],
          paint: ENGRAVED,
          strength: 0.75,
        }),
        line([-39, -27, -14, -22, 0, -21, 14, -22, 39, -27], 1.5, {
          width: [1.5],
          paint: ENGRAVED,
          strength: 0.6,
        }),
      ],
    },
  },
  {
    points: [-27, -90, 0, -95, 27, -90, 30, -66, 0, -62, -30, -66],
    colors: [NIGHT],
    light: 0.5,
    outer: 3,
    painted: { relief: 0.5, round: 8, deep: "#0e0620", high: "#2a1a58" },
  },
  ...([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 13,
        y: -78,
        size: look === "wide" ? 9 : 7.5,
        color: "#ffc84a",
        high: "#fff2b8",
        inward: side === 1 ? -1 : 1,
      },
      look,
    ),
  ),
  {
    points: [-53, 2, -44, -18, -20, -12, 0, -11, 20, -12, 44, -18, 53, 2, 0, 5],
    colors: [DARK_COPPER],
    outer: 5,
    inner: 2.4,
    cut: (x) => Math.floor((x + 53) / 27),
    painted: {
      deep: COPPER_DEEP,
      high: "#ffc090",
      round: 10,
      depth: 0.7,
      strokes: [wash([-42, -10, 0, -5, 44, -10], 4, 0.4, "light")],
    },
  },
  ribbon(LOOP, LOOP_FOLDS),
  ribbon(mirrored(LOOP), [
    line([7, -125, 20, -131, 34, -133], 1.8, { strength: 0.55 }),
    line([8, -120, 20, -119, 33, -119], 1.6, { strength: 0.45 }),
  ]),
  ribbon([-8, -127, 0, -130, 8, -127, 9, -114, 0, -111, -9, -114], []),
]

export const sister = {
  asleep: bodyOf("shut"),
  awake: bodyOf("wide"),
}
