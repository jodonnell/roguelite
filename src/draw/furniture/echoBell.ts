import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { mix } from "../between"
import { alongLines, line, ring, spot, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { INK } from "../look"
import type { FurnitureLook } from "./figure"

/** Its brim is so far over the floor, and its crown over that. */
const OVER_FLOOR = 48
const CROWN = 92
const RINGS = 34

/** The color of rain on old bronze, so that nobody takes it for the great bell. */
const body: Glass = [
  {
    points: [
      -44, 0, -37, -14, -32, -44, -24, -66, -9, -80, 9, -80, 24, -66, 32, -44,
      37, -14, 44, 0, 0, 5,
    ],
    colors: ["#2fb3a2"],
    light: 1.12,
    cut: alongLines([-8, -84, -14, -40, -18, 8]),
    inner: 3,
    outer: 6,
    painted: {
      deep: "#12305c",
      high: "#b0ffd8",
      round: 34,
      hatch: 0.12,
      strokes: [
        wash([-34, -10, -28, -42, -18, -64], 10, 0.35),
        line([-29, -50, 0, -46, 29, -50], 2.6, { strength: 0.7 }),
        line([20, -64, 27, -46, 30, -26], 4, {
          paint: "#f2fff0",
          strength: 0.8,
          soft: 1.5,
        }),
      ],
    },
  },
  {
    points: [-49, -7, 0, -2, 49, -7, 51, 6, 0, 11, -51, 6],
    colors: ["#f2b63a"],
    outer: 5,
    painted: {
      deep: "#8a3a2c",
      high: "#fff0a0",
      round: 7,
      strokes: [-34, -17, 0, 17, 34].map((x) =>
        spot(ring(x, 3, 2.6).slice(0, 24), "#7a3a24", { strength: 0.8 }),
      ),
    },
  },
  {
    points: [-10, -76, -11, -90, 0, -97, 11, -90, 10, -76],
    colors: ["#f2b63a"],
    outer: 5,
    painted: { deep: "#8a3a2c", high: "#fff0a0" },
  },
]
const tongue: Glass = [
  {
    points: ring(0, 0, 10, 10).slice(0, 24),
    colors: ["#ee9a34"],
    outer: 4,
    painted: { deep: "#6a1448", high: "#fff0a0" },
  },
]
/** Somebody small lives in there too: it only looks out when it has something to say. */
const eyesWith = (color: string, high: string, look: "calm" | "wide"): Glass =>
  [-12, 13].flatMap((x, i) =>
    lampEye(
      { x, y: -26, size: 9, color, high, inward: i === 0 ? 1 : -1 },
      look,
    ),
  )
const LOOKS = {
  hangs: eyesWith("#ffb04a", "#fff0a0", "calm"),
  hums: eyesWith("#ffe27a", "#fffbe0", "wide"),
  warns: eyesWith("#ff3a24", "#ffc0a0", "wide"),
} as const

/** The little bell that answers the great one. */
export const echoBell: FurnitureLook = {
  glasses: [body, tongue, ...Object.values(LOOKS)],
  create(piece) {
    const rope = new Graphics()
    const glow = new Graphics()
    const bell = createPart(body).view
    const clapper = createPart(tongue).view
    const eyes = Object.entries(LOOKS).map(([state, glass]) => ({
      state,
      view: createPart(glass).view,
    }))
    const hung = new Container({
      children: [glow, clapper, bell, ...eyes.map(({ view }) => view)],
    })
    let rung = 0
    const stateOf = () =>
      piece.state === "hums" || piece.state === "warns" ? piece.state : "hangs"
    return {
      view: new Container({ children: [rope, hung] }),
      step() {
        rung = Math.max(0, rung - 1)
      },
      told({ what }) {
        if (what !== "warns") rung = RINGS
      },
      draw(_, alpha) {
        const state = stateOf()
        const time = piece.steps + alpha
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        const y = mix(piece.wasY, piece.y, alpha)
        /** It hums along, and shivers more and more before it answers. */
        const shiver =
          state === "warns"
            ? Math.sin(time * 1.7) * (0.04 + time * 0.005)
            : state === "hums"
              ? Math.sin(time * 0.9) * 0.025
              : 0
        // It hangs in the room from its crown, and turns about that.
        const top = y - OVER_FLOOR - CROWN
        const sway = turn + shiver + Math.sin(rung * 0.8) * 0.004 * rung
        hung.pivot.set(0, -CROWN)
        hung.position.set(piece.x + Math.sin(-turn) * 60, top)
        hung.rotation = sway
        clapper.position.set(-Math.sin(sway * 3) * 16, 9)
        for (const eye of eyes) eye.view.visible = eye.state === state
        glow.clear()
        if (state !== "hangs") {
          const color = state === "warns" ? "#ff4a2c" : "#ffd02a"
          for (const [reach, part] of [
            [96, 0.18],
            [74, 0.3],
          ]) {
            glow.circle(0, -38, reach).fill({ color, alpha: part })
          }
        }
        rope.clear()
        for (const [width, paint] of [
          [9, INK],
          [4, "#e8c890"],
        ] as const) {
          rope
            .moveTo(piece.x, CELL)
            .lineTo(hung.x, Math.max(CELL, top + 4))
            .stroke({ color: paint, width, cap: "round" })
        }
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - 90,
          reach: 200,
          color: piece.state === "warns" ? [1, 0.25, 0.15] : [0.45, 0.95, 0.8],
          strength: stateOf() === "hangs" ? 0.35 : 0.8,
        },
      ],
    }
  },
}
