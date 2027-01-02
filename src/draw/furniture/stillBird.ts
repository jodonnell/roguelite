import { Container } from "pixi.js"
import { BIRDS, birdAt } from "@/src/sim/furniture/stillBird"
import { clamp01 } from "../between"
import { line, spot, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { GILT } from "../secrets/paint"
import { opalLight, secretLook } from "../secrets/opal"

/** A jackdaw that looks to the right, from its feet at 0 upwards. */
const birdOf = (isTin: boolean): Glass => {
  const colors = isTin
    ? ["#8c92b8", "#a0a6c8", "#7c82aa"]
    : ["#4c4878", "#5c588c", "#423e6c"]
  const painted = isTin
    ? { deep: "#34345c", high: "#f4f4ff", round: 11 }
    : { deep: "#181440", high: "#a8a4e0", round: 11 }
  return [
    ...[-6, 8].map((x) => ({
      points: limb([x, -12, x + 1, -2, x + 7, -1], [2.2, 2, 1.8]),
      colors: [isTin ? "#c8a050" : "#c87858"],
      light: 0.9,
      outer: 3,
    })),
    {
      points: [
        -48, -12, -30, -24, -20, -40, -4, -50, 14, -48, 24, -34, 20, -18, 6,
        -10, -12, -10, -28, -14, -44, -6,
      ],
      colors,
      light: 0.95,
      outer: 4.6,
      inner: 2,
      cut: (x, y) => (x < -18 ? 0 : y < -28 ? 1 : 2),
      painted: {
        ...painted,
        strokes: isTin
          ? // Rivets, and a seam all along it.
            [
              line([-36, -14, -8, -24, 20, -24], 2.2, { strength: 0.7 }),
              ...[-24, -10, 4, 16].map((x) =>
                spot(ellipse(x, -30, 2.2, 2.2, 8), "ink"),
              ),
            ]
          : [
              line([-30, -18, -8, -32, 10, -34], 2.4, { strength: 0.6 }),
              line([-24, -14, -4, -24, 10, -26], 2.4, { strength: 0.6 }),
              wash([-10, -14, 14, -18], 8, 0.3),
            ],
      },
    },
    {
      points: ellipse(18, -56, 15, 14, 20),
      colors: [colors[1]],
      light: 1,
      outer: 4.4,
      painted,
    },
    {
      points: [30, -62, 48, -54, 30, -50],
      colors: [isTin ? "#c8a050" : "#e8a860"],
      isSharp: true,
      light: 1,
      outer: 3.4,
      painted: GILT,
    },
    ...(isTin
      ? [
          {
            points: ellipse(22, -58, 4.4, 4.4, 12),
            colors: ["#2c2850"],
            light: 0.6,
            outer: 2,
          },
          // It is wound up with this, or was, a long time ago.
          {
            points: [
              -24, -44, -34, -54, -44, -52, -42, -42, -32, -40, -20, -36,
            ],
            colors: ["#ffd564"],
            light: 1,
            outer: 3.4,
            painted: GILT,
          },
        ]
      : lampEye(
          {
            x: 22,
            y: -58,
            size: 5,
            color: "#ffcf5c",
            high: "#fff6c4",
            inward: 1,
            dark: "#1c1640",
          },
          "wide",
        )),
  ]
}
/** Spread out, for those that fly off. */
const wing: Glass = [
  {
    points: [0, 0, -12, -26, -34, -46, -26, -22, -36, -18, -18, -4],
    colors: ["#5c588c", "#4c4878"],
    isSharp: true,
    light: 0.95,
    outer: 4,
    cut: (x) => (x < -16 ? 0 : 1),
    painted: { deep: "#181440", high: "#a8a4e0", round: 7 },
  },
]
const real = birdOf(false)
const tin = birdOf(true)
const FLIES = 90

export const stillBird = secretLook({
  glasses: [real, tin, wing],
  create(piece) {
    const birds = Array.from({ length: BIRDS }, (_, i) => {
      const isTin = i === piece.length
      const wings = createPart(wing).view
      wings.position.set(0, -38)
      const figure = new Container({
        children: [createPart(isTin ? tin : real).view],
      })
      if (!isTin) figure.addChild(wings)
      figure.x = birdAt(piece, i) - piece.x
      figure.scale.x = i === 1 ? -1 : 1
      return { figure, wings, isTin, home: figure.x }
    })
    const view = new Container({ children: birds.map(({ figure }) => figure) })
    view.position.set(piece.x, piece.y)
    let gone = piece.state === "" ? 0 : FLIES
    return {
      view,
      trembling: birds.filter(({ isTin }) => isTin).map(({ figure }) => figure),
      step() {
        if (piece.state !== "") gone = Math.min(FLIES, gone + 1)
      },
      draw({ step }, alpha) {
        const time = step + alpha
        birds.forEach(({ figure, wings, isTin, home }, i) => {
          if (isTin) {
            // It lies on its back once what was in it is out.
            figure.rotation = piece.state === "open" ? 1.35 : 0
            return
          }
          const far = clamp01(
            (gone + (gone > 0 ? alpha : 0) - i * 5) / (FLIES - 14),
          )
          const way = birds.length - 1 === i ? -1 : 1
          figure.visible = far < 1
          wings.visible = far > 0
          wings.rotation = Math.sin(time * 0.8) * 0.9
          figure.position.set(home + way * far * 420, -(far ** 0.8) * 520)
          if (far > 0) figure.scale.x = way
          // They look about them, and peck. That is how one knows them from tin.
          const pecks = Math.max(0, Math.sin(time / 23 + i * 2.4)) ** 10
          figure.rotation = far > 0 ? 0 : pecks * 0.22 * figure.scale.x
        })
      },
      lights: () => [
        opalLight(
          birdAt(piece, piece.length),
          piece.y - 30,
          piece.state === "" ? 0.1 : 0.24,
          piece.steps,
          220,
        ),
      ],
    }
  },
})
