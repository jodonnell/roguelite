import { Container, Graphics } from "pixi.js"
import type { ShotLook } from "@/src/sim/shots"
import { RAIL } from "../furniture/plumbLine"
import { line, ring, spot, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { INK } from "../look"
import { type ShotView, withHalo } from "./shotView"

/*
 * What the Hundredwight has thought of: his ring as it rolls through the hall, and
 * Plumb, who hangs under the roof.
 */

const NIGHT = "#1a0a2c"

/** His ring from the side, worn at one place by the hook. It is 92 wide. */
const RIVETS = [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * Math.PI * 2)
const hoop: Glass = [
  {
    points: ring(0, 0, 46, 46).slice(0, 24),
    colors: ["#e8a02e"],
    light: 1.25,
    outer: 6,
    painted: {
      deep: "#8a2f4c",
      high: "#fff0a0",
      round: 13,
      strokes: [
        line(ring(0, 0, 38, 38, -1.9, -0.3), 4, { paint: "light" }),
        ...RIVETS.map((way) =>
          spot(
            ring(Math.cos(way) * 37, Math.sin(way) * 37, 3.4).slice(0, 24),
            "ink",
          ),
        ),
      ],
    },
  },
  {
    points: ring(0, 0, 27, 27).slice(0, 24),
    colors: [NIGHT],
    light: 0.35,
    outer: 4.5,
    painted: {},
  },
]

const EYE = { size: 8.5, color: "#ffc23a", high: "#fff8c0", dark: NIGHT }
/** A plumb bob of lead, pale and round, that has slept through everything so far. */
const paintPlumb = (look: Look): Glass => [
  {
    points: [-7, 38, 7, 38, 3, 52, 0, 60, -3, 52],
    colors: ["#e8a02e"],
    light: 1.2,
    outer: 4.5,
    painted: { deep: "#8a2f4c", high: "#fff0a0", round: 6 },
  },
  {
    points: [
      -17, -40, 17, -40, 36, -27, 45, -8, 41, 12, 27, 29, 9, 42, -9, 42, -27,
      29, -41, 12, -45, -8, -36, -27,
    ],
    colors: ["#a89ce0"],
    light: 1.2,
    outer: 6.5,
    painted: {
      deep: "#4a2f8c",
      high: "#f0ecff",
      round: 26,
      hatch: 0.12,
      strokes: [
        line([-35, -21, 0, -15, 35, -21], 3, { strength: 0.7 }),
        wash([-30, 18, 0, 30, 30, 18], 8, 0.4),
        // Lids that have come down long ago.
        ...(look === "shut"
          ? [-16, 16].map((x) =>
              line([x - 10, -2, x - 5, 4, x + 5, 4, x + 10, -2], 4.4),
            )
          : []),
        // The mouth of somebody who is fast asleep, or was.
        ...(look === "wide"
          ? [spot(ring(0, 17, 5.5, 6.5).slice(0, 24), "ink")]
          : [line([-7, 15, 0, 18, 7, 15], 3.4)]),
      ],
    },
  },
  {
    points: [-15, -54, 15, -54, 19, -38, -19, -38],
    colors: ["#e8a02e"],
    light: 1.15,
    outer: 5,
    painted: { deep: "#8a2f4c", high: "#fff0a0", round: 7 },
  },
  ...(look === "shut"
    ? []
    : [
        ...lampEye({ ...EYE, x: -16, y: 0, inward: 1 }, look),
        ...lampEye({ ...EYE, x: 16, y: 0, inward: -1 }, look),
      ]),
]
const asleep = paintPlumb("shut")
const awake = paintPlumb("wide")
const dazed = paintPlumb("dazed")

export const againShotGlass = [hoop, asleep, awake, dazed]
/** Those that fly at somebody. */
export const againShotHalos = [hoop, awake]

export const againShots = {
  hoop(glow) {
    const inner = withHalo(hoop, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        inner.rotation = shot.x / (shot.width / 2)
        // It is a little out of round, and one hears it.
        inner.y = -Math.abs(Math.sin(age * 0.3)) * 3
      },
    }
  },
  plumb(glow) {
    const rope = new Graphics()
    const falling = withHalo(awake, glow)
    const [sleeps, lies] = [asleep, dazed].map((one) => createPart(one).view)
    const body = new Container({ children: [sleeps, lies, falling] })
    const view = new Container({ children: [rope, body] })
    return {
      view,
      draw(shot, age) {
        const isDown = !!shot.isDown
        const isLow = isDown && shot.wasY >= shot.y && shot.y > RAIL * 5
        falling.visible = !isDown
        lies.visible = isLow
        sleeps.visible = isDown && !isLow
        const speed = shot.x - shot.wasX
        const swings = isDown && !isLow ? Math.sin(age / 26) * 0.05 : 0
        body.rotation += (swings - speed * 0.014 - body.rotation) * 0.2
        const top = -shot.height / 2 + 8
        const long = shot.y - shot.height + 8 - RAIL
        body.pivot.y = top
        body.y = top
        rope.clear()
        // While it falls the line runs after it.
        const slack = isDown ? 0 : Math.sin(age * 1.3) * 14
        for (const [color, width] of [
          [INK, 9],
          ["#ffe9b8", 4],
        ] as const) {
          rope
            .moveTo(0, top)
            .quadraticCurveTo(slack, top - long / 2, 0, top - long)
            .stroke({ color, width })
        }
      },
    }
  },
} satisfies Partial<Record<ShotLook, (glow: string) => ShotView>>
