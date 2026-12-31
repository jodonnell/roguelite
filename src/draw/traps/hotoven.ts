import { Container, Graphics } from "pixi.js"
import { mouthOf, shadesOf } from "@/src/sim/traps/hotoven"
import type { Trap } from "@/src/sim/traps/trap"
import type { Box } from "@/src/sim/body"
import { line, ring, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { INK } from "../look"
import { RED, redHalo, type TrapLook, WARM, warningOf } from "./figure"

const IRON = "#5a86a0"
const BRASS = "#e0a03c"
const HALF = 104
const HOT = "#ff4a22"
const EDGE = "#ffd0a0"
/** How far the door swings: it hangs down at the oven when it is open. */
const SWING = 2.75

/** The door from its side, up from its hinge. It was forged by somebody with a sweet tooth. */
const door: Glass = [
  {
    points: [
      -8, 8, 12, 8, 14, -40, 14, -170, 12, -212, -6, -214, -22, -196, -34, -150,
      -38, -104, -34, -56, -22, -10,
    ],
    colors: [IRON, "#527c96"],
    light: 0.9,
    outer: 6.5,
    cut: (_, y) => Math.floor((-y + 34) / 92),
    painted: {
      deep: "#1c2458",
      high: "#c8f0f4",
      round: 18,
      depth: 0.8,
      hatch: 0.12,
      strokes: [
        line([-18, -180, -28, -104, -18, -28], 5, { strength: 0.6 }),
        ...[-30, -178].map((y) => spot(ring(2, y, 6).slice(0, 24), BRASS)),
      ],
    },
  },
  {
    points: ring(-46, -104, 17, 22).slice(0, 24),
    colors: [BRASS],
    light: 1.1,
    outer: 5,
    painted: {
      deep: "#8a3a5a",
      high: "#fff0a0",
      round: 12,
      strokes: [line([-54, -92, -46, -88, -38, -92], 3)],
    },
  },
]

type Place = Readonly<{ x: number; y: number }>
/** How far a ray gets before a box stops it. */
const reachTo = (
  { x, y }: Place,
  right: number,
  down: number,
  box: Box,
): number => {
  const [nearX, farX] = [(box.left - x) / right, (box.right - x) / right].sort(
    (a, b) => a - b,
  )
  const [nearY, farY] = [(box.top - y) / down, (box.bottom - y) / down].sort(
    (a, b) => a - b,
  )
  const near = Math.max(nearX, nearY)
  return near > 0 && near < Math.min(farX, farY) ? near : Infinity
}

/** So wide is a pane of light at most, as an angle. */
const PANE = 0.075
const BESIDE = 0.0006
type Ray = Readonly<{ x: number; y: number; far: number }>

/** The rays between which its light falls, from one end to the other. */
const raysOf = (trap: Trap): Ray[] => {
  const { box, way } = trap
  const mouth = mouthOf(trap)
  const shades = shadesOf(trap)
  const corners = [box, ...shades].flatMap(({ left, right, top, bottom }) =>
    [left, right].flatMap((x) => [top, bottom].map((y) => ({ x, y }))),
  )
  // Turned so that 0 is straight ahead.
  const angles = corners
    .map(({ x, y }) => Math.atan2(y - mouth.y, (mouth.x - x) * way))
    .flatMap((angle) => [angle - BESIDE, angle + BESIDE])
  for (let angle = -Math.PI / 2; angle <= Math.PI / 2; angle += PANE) {
    angles.push(angle)
  }
  return angles
    .filter((angle) => Math.abs(angle) < Math.PI / 2 - 0.01)
    .sort((a, b) => a - b)
    .map((angle) => {
      const right = -Math.cos(angle) * way
      const down = Math.sin(angle) || 1e-9
      const wall = Math.min(
        ((right > 0 ? box.right : box.left) - mouth.x) / right,
        ((down > 0 ? box.bottom : box.top) - mouth.y) / down,
      )
      const far = Math.min(
        wall,
        ...shades.map((shade) => reachTo(mouth, right, down, shade)),
      )
      return { x: mouth.x + right * far, y: mouth.y + down * far, far }
    })
}

export const hotoven: TrapLook = {
  glasses: [door],
  splinters: [BRASS, "#ffcf6a", IRON],
  create(trap) {
    const { way } = trap
    const mouth = mouthOf(trap)
    const light = new Graphics()
    const glow = new Graphics()
    const halo = redHalo(door)
    const leaf = new Container({ children: [halo, createPart(door).view] })
    leaf.position.set(mouth.x + 4 * way, mouth.y + HALF)
    leaf.scale.x = way
    let known: readonly number[] | null = null
    let rays: Ray[] = []
    let heat = 0
    let warned = 0
    return {
      view: new Container({ children: [light, glow, leaf] }),
      draw(now, at, time) {
        warned = warningOf(now)
        if (now.order !== known) {
          known = now.order
          rays = raysOf(now)
        }
        const isHot = now.mood === "strike"
        heat = isHot ? Math.min(1, heat + 0.2) : heat * 0.86
        const rattle = warned > 0 ? Math.sin(time * 1.7) * 0.03 * warned : 0
        leaf.rotation = -(at * SWING + rattle) * way
        halo.alpha = Math.max(warned, isHot ? 1 : 0)

        glow.clear()
        if (at > 0.01) {
          const open = Math.min(1, at * 1.6)
          for (const [wide, high, color] of [
            [46, HALF, "#ff7a2a"],
            [30, HALF - 18, "#ffb848"],
            [15, HALF - 40, "#fff0b8"],
          ] as const) {
            glow
              .ellipse(mouth.x + 12 * way, mouth.y, wide * open, high)
              .fill({ color, alpha: 0.9 })
          }
        }

        light.clear()
        if (rays.length === 0 || (warned === 0 && heat < 0.02)) return
        const pulse = 0.5 + 0.5 * Math.sin(warned * warned * 24)
        const strength = Math.max(warned * (0.17 + 0.12 * pulse), heat * 0.5)
        for (let i = 1; i < rays.length; i += 1) {
          const [a, b] = [rays[i - 1], rays[i]]
          const flicker = 0.86 + 0.14 * Math.sin(time / 5 + i * 1.9)
          light
            .poly([mouth.x, mouth.y, a.x, a.y, b.x, b.y])
            .fill({ color: HOT, alpha: strength * flicker })
          if (heat < 0.02) continue
          // Nearer to the fire it is yellow.
          const part = (ray: Ray, most: number) => {
            const far = Math.min(1, most / ray.far)
            return [
              mouth.x + (ray.x - mouth.x) * far,
              mouth.y + (ray.y - mouth.y) * far,
            ]
          }
          for (const [most, color] of [
            [1150, "#ff9030"],
            [560, "#ffd070"],
          ] as const) {
            light
              .poly([mouth.x, mouth.y, ...part(a, most), ...part(b, most)])
              .fill({ color, alpha: heat * 0.3 * flicker })
          }
        }
        // Lead between the panes of it, and a bright edge where the shade begins.
        for (let i = 1; i < rays.length; i += 1) {
          const [a, b] = [rays[i - 1], rays[i]]
          const isEdge = Math.hypot(a.x - b.x, a.y - b.y) > 40
          const isPane = i % 3 === 0
          if (isPane) {
            light
              .moveTo(mouth.x, mouth.y)
              .lineTo(a.x, a.y)
              .stroke({ color: INK, width: 3.4, alpha: 0.6 * strength })
          }
          light
            .moveTo(a.x, a.y)
            .lineTo(b.x, b.y)
            .stroke({
              color: isEdge ? EDGE : HOT,
              width: isEdge ? 3.5 : 5,
              alpha: warned > 0 ? 0.25 + warned * 0.75 : heat,
            })
        }
      },
      lights: () => {
        const strength = Math.max(warned * 0.5, heat)
        return strength > 0.04
          ? [
              { ...mouth, reach: 620, color: WARM, strength },
              {
                x: mouth.x - 900 * way,
                y: mouth.y + 180,
                reach: 560,
                color: RED,
                strength: strength * 0.6,
              },
            ]
          : []
      },
    }
  },
}
