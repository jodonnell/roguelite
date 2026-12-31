import { Container, Graphics } from "pixi.js"
import type { Piece } from "@/src/sim/furniture/piece"
import { WALL_HIGH } from "@/src/sim/furniture/thinWall"
import { CELL } from "@/src/sim/grid"
import { line, type Painted } from "../glass/brush"
import { fan, shards } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, limb } from "../glass/shapes"
import { easeOut } from "../pose"
import { GILT, MILK } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const HIGH = WALL_HIGH * CELL

/*
 * All of these are drawn for a wall to the right of 0, whose foot is at 0. What lies
 * behind it goes from there to the right.
 */

/** A crack, and the light that is behind it. */
const crack = (points: readonly number[], wide: number): Shape => ({
  points: limb(points, [wide * 0.6, wide * 1.3, wide, wide * 0.5]),
  colors: OPAL,
  isSharp: true,
  light: 1.5,
  outer: 2,
  inner: 0.8,
  cut: (_, y) => Math.floor(y / 26) + 40,
})

/** The longest of them is there from the start. Each blow adds some. */
const CRACKS: readonly Glass[] = [
  [
    crack([6, -168, 17, -141, 9, -122, 24, -96, 13, -71, 26, -44, 12, -18], 4),
    crack([24, -96, 41, -104, 54, -95], 2.8),
    crack([26, -44, 40, -34, 46, -18], 2.6),
  ],
  [
    crack([9, -122, 30, -134, 44, -156, 60, -160], 2.8),
    crack([13, -71, 36, -66, 58, -74, 72, -64], 2.6),
  ],
  [
    crack([4, -150, 26, -164, 38, -178], 3),
    crack([24, -96, 44, -86, 62, -98, 84, -92], 3.4),
    crack([12, -18, 34, -14, 56, -28, 74, -26], 3.2),
  ],
]

/** How the stones lie that a way was walled up with: from the top, how wide each is. */
const ROWS = [[24, 26], [51], [31, 19], [20, 30], [51]] as const
const JOINT = 4

/** The outline of a stone that somebody has knocked round in a hurry. */
const stoneAt = (
  x: number,
  y: number,
  wide: number,
  high: number,
  i: number,
) => {
  const by = (n: number) => 4 + ((i * 7 + n * 5) % 5)
  return [
    x + by(0),
    y,
    x + wide / 2,
    y - 1 + (i % 3),
    x + wide - by(1),
    y,
    x + wide,
    y + by(2),
    x + wide - (i % 2),
    y + high / 2,
    x + wide,
    y + high - by(3),
    x + wide - by(4),
    y + high,
    x + wide / 2,
    y + high - (i % 2) * 2,
    x + by(5),
    y + high,
    x,
    y + high - by(6),
    x + (i % 3),
    y + high / 2,
    x,
    y + by(7),
  ]
}

/** A way that was walled up with odd stones, and the light behind them in all joints. */
const patch = (
  stones: readonly string[],
  painted: Painted,
  light: string,
  shine: number,
): Glass => {
  const each = (HIGH - 6) / ROWS.length
  let count = 0
  return [
    {
      points: box(1, -HIGH + 2, CELL - 3, HIGH - 3),
      colors: [light],
      isSharp: true,
      light: shine,
      outer: 5,
      painted: { ...MILK, relief: 0.2 },
    },
    ...ROWS.flatMap((row, at) => {
      let x = 4
      return row.map((wide): Shape => {
        const i = count++
        const left = x
        x += wide + JOINT
        const y = -HIGH + 5 + at * each
        return {
          points: stoneAt(left, y, wide, each - JOINT, i),
          colors: [stones[i % stones.length]],
          light: 0.72,
          outer: 2.4,
          painted: {
            ...painted,
            strokes: [
              line(
                [left + 6, y + 12 + (i % 3) * 5, left + wide * 0.4, y + 15],
                2.2,
                { strength: 0.55 },
              ),
              line(
                [
                  left + wide * 0.5,
                  y + each - 13,
                  left + wide - 7,
                  y + each - 15 - (i % 2) * 6,
                ],
                2,
                { strength: 0.45 },
              ),
            ],
          },
        }
      })
    }),
  ]
}
const BOARDED = patch(
  ["#5a5aa0", "#6a5cac", "#4e5698", "#6660a6"],
  { deep: "#1e1650", high: "#b4b0f0", round: 10, hatch: 0.16 },
  OPAL[0],
  1.35,
)
const LIT = patch(
  ["#8a5aa0", "#7a5298", "#9660a4", "#6e4c94"],
  { deep: "#2e1250", high: "#ffc890", round: 10, hatch: 0.16 },
  "#ffc23e",
  1.9,
)
/** What the light in its joints throws around it. */
const JOINTS: Glass = [
  { points: box(1, -HIGH + 2, CELL - 3, HIGH - 3), colors: ["#ffffff"] },
]

/** The hollow, so many cells deep, and what is left of the wall around it. */
const hollow = (cells: number): Glass => {
  const deep = cells * CELL
  const teeth = Array.from({ length: 9 }, (_, i) => [
    i % 2 ? 26 : -2 + (i % 3) * 5,
    -HIGH + (i * HIGH) / 8,
  ])
  return [
    {
      points: box(-3, -HIGH, deep + 3, HIGH),
      colors: ["#2c2658", "#332c66", "#271f4c", "#3a3070"],
      isSharp: true,
      light: 0.62,
      outer: 6,
      inner: 3,
      cut: shards(62, cells),
      painted: { deep: "#140c38", high: "#5a4c9c", round: 40 },
    },
    // The light that has waited in there
    {
      points: [deep - 8, -HIGH + 14, deep - 8, -12, 12, -10, 12, -HIGH + 40],
      colors: ["#5a4a9c", "#6a58ae", "#50428e"],
      isSharp: true,
      light: 0.74,
      outer: 3,
      cut: fan(deep, -HIGH / 2, 15),
      painted: { deep: "#2c2066", high: "#a88ae8", round: 50, relief: 0.5 },
    },
    // Splinters that still stick in the lead
    {
      points: [-4, -HIGH, ...teeth.flat(), -4, 0, -10, 0, -10, -HIGH],
      colors: OPAL,
      isSharp: true,
      light: 0.98,
      outer: 4,
      cut: (_, y) => Math.floor((y + HIGH) / 23),
      painted: MILK,
    },
    {
      points: box(-6, 0, deep + 4, 13),
      colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
      isSharp: true,
      light: 1,
      outer: 5,
      cut: (x) => Math.floor(x / 44),
      painted: GILT,
    },
  ]
}
const DEPTHS = [1, 3].map(hollow)
const hollowOf = (cells: number) => DEPTHS[cells > 1 ? 1 : 0]

/** Dust, in the draft from under a door that isn't one. */
const MOTES = 12
const drawDraft = (g: Graphics, time: number, much: number) => {
  g.clear()
  for (let i = 0; i < MOTES; i += 1) {
    const age = (time / 66 + i / MOTES) % 1
    const far = age * (110 + ((i * 37) % 80))
    const y = -14 - ((i * 53) % 150) + Math.sin(age * 7 + i) * 9
    g.circle(-far, y, 3.2 + (i % 3) * 1.7).fill({
      color: i % 2 ? "#ffe9f4" : "#dffcf2",
      alpha: Math.sin(age * Math.PI) * 0.85 * much,
    })
  }
}

type Behind = Readonly<{
  /** What stands in the way, if it shows. */
  stone: Glass | null
  signs: readonly Glass[]
  hasDraft?: boolean
  /** How much light comes through it. */
  light: number
}>

const wallLook = ({ stone, signs, hasDraft, light }: Behind) =>
  secretLook({
    glasses: [...(stone ? [stone] : []), ...signs, ...CRACKS, ...DEPTHS],
    create(piece: Piece) {
      const wall = new Container()
      if (stone) wall.addChild(createPart(stone).view)
      const halo = createHalo(signs[0] ?? JOINTS, 24)
      halo.blendMode = "add"
      wall.addChild(halo)
      for (const sign of signs) wall.addChild(createPart(sign).view)
      const more = CRACKS.slice(1).map((one) => createPart(one).view)
      wall.addChild(...more)
      const behind = createPart(hollowOf(piece.length)).view
      const draft = new Graphics()
      const view = new Container({ children: [behind, wall, draft] })
      view.position.set(piece.x, piece.y)
      view.scale.x = piece.vx
      let isOpen = piece.state === "open"
      let opened = isOpen ? 1 : 0
      let shaking = 0
      return {
        view,
        step() {
          isOpen = piece.state === "open"
          opened = Math.min(1, opened + (isOpen ? 1 / 9 : 0))
          shaking = Math.max(0, shaking - 1)
        },
        told({ what }) {
          if (what === "cracks") shaking = 14
        },
        draw({ step }, alpha) {
          const time = step + alpha
          behind.visible = isOpen
          behind.alpha = easeOut(opened)
          wall.visible = !isOpen
          wall.x = Math.sin(shaking * 2.1) * shaking * 0.3
          more.forEach((one, i) => {
            one.visible = piece.hits > i
          })
          // It breathes, so that an eye that rests on it is caught.
          const breath = 0.5 + 0.5 * Math.sin(time / 26)
          halo.tint = light > 0.5 ? 0xffc878 : opalTint(time)
          halo.alpha =
            (stone ? 0.16 : 0.3) +
            light * 0.16 +
            ((stone ? 0.16 : 0.34) + light * 0.3) * breath +
            shaking / 40
          draft.visible = !!hasDraft && !isOpen
          if (draft.visible) drawDraft(draft, time, 1)
        },
        lights: () => {
          const y = piece.y - HIGH / 2
          if (isOpen) {
            const x = piece.x + piece.vx * piece.length * CELL * 0.5
            return [opalLight(x, y, 0.7, piece.steps)]
          }
          return [
            {
              x: piece.x - piece.vx * 20,
              y: piece.y - 40,
              reach: 260 + light * 160,
              color: light > 0.5 ? [1, 0.76, 0.42] : [0.8, 1, 0.94],
              strength: (stone ? 0.18 : 0.34) + light * 0.5,
            },
          ]
        },
      }
    },
  })

export const thinWall = wallLook({ stone: null, signs: [CRACKS[0]], light: 0 })
export const sealedDoor = wallLook({
  stone: BOARDED,
  signs: [],
  hasDraft: true,
  light: 0.1,
})
export const litDoor = wallLook({ stone: LIT, signs: [], light: 1 })

/** The other side of it is a wall as any other, until it gives way. */
export const farDoor = secretLook({
  glasses: DEPTHS,
  create(piece) {
    const view = createPart(hollowOf(1)).view
    view.position.set(piece.x, piece.y)
    view.scale.x = piece.vx
    return {
      view,
      draw() {
        view.visible = piece.state === "open"
      },
    }
  },
})
