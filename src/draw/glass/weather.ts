import { Container, Graphics, GraphicsContext } from "pixi.js"
import type { Camera } from "@/src/draw/camera"
import type { Weather } from "@/src/draw/moods/mood"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { scatter } from "./noise"

/*
 * What drifts by outside of the windows. Some of it is nearer than the rest, and
 * all of it goes by the game's steps, so that it stands still with the game.
 */

type Kind = Readonly<{
  count: number
  /** Drawn around 0, 0. */
  shape: (g: GraphicsContext) => GraphicsContext
  /** Pixels in a step. */
  right: number
  down: number
  /** How far it sways to the sides, and how fast it turns. */
  sway: number
  turn: number
  alpha: number
  /** Whether it goes on and off, as what glows by itself does. */
  blinks?: boolean
}>

const KINDS: Record<Weather, Kind> = {
  snow: {
    count: 70,
    shape: (g) => g.poly([0, -5, 4, 0, 0, 5, -4, 0]).fill("#dfe6ff"),
    right: -0.35,
    down: 1.1,
    sway: 24,
    turn: 0.01,
    alpha: 0.75,
  },
  embers: {
    count: 34,
    shape: (g) => g.poly([0, -4, 3, 0, 0, 4, -3, 0]).fill("#ffd08a"),
    right: 0.3,
    down: -0.9,
    sway: 30,
    turn: 0.03,
    alpha: 0.8,
    blinks: true,
  },
  drizzle: {
    count: 90,
    shape: (g) => g.poly([0, -26, 1.5, 0, 0, 5, -1.5, 0]).fill("#dcf6ea"),
    right: 0,
    down: 11,
    sway: 0,
    turn: 0,
    alpha: 0.34,
  },
  feathers: {
    count: 16,
    shape: (g) =>
      g
        .poly([-15, 2, -6, -5, 9, -4, 17, 1, 8, 5, -5, 5])
        .fill("#f6f4ea")
        .stroke({ color: "#6a7488", width: 1.6 }),
    right: 1.5,
    down: 0.45,
    sway: 46,
    turn: 0.012,
    alpha: 0.85,
  },
  glowworms: {
    count: 34,
    shape: (g) =>
      g
        .circle(0, 0, 10)
        .fill({ color: "#baf0a0", alpha: 0.22 })
        .circle(0, 0, 3.4)
        .fill("#e8ffc0"),
    right: 0.18,
    down: -0.14,
    sway: 44,
    turn: 0,
    alpha: 0.9,
    blinks: true,
  },
  gale: {
    count: 80,
    shape: (g) => g.poly([-34, 1, 0, -1.6, 10, 0, 0, 1.6]).fill("#cfeee2"),
    right: -15,
    down: 7,
    sway: 0,
    turn: 0,
    alpha: 0.3,
  },
}

const EDGE = 60
const WIDE = STAGE_WIDTH + EDGE * 2
const HIGH = STAGE_HEIGHT + EDGE * 2
const PACE = 0.35

const wrap = (value: number, size: number) => ((value % size) + size) % size

export const createWeather = () => {
  const view = new Container()
  const contexts = new Map<Weather, GraphicsContext>()
  let kind: Weather | null = null
  let time = 0

  return {
    view,
    show(to: Weather) {
      if (to === kind) return
      kind = to
      for (const child of view.removeChildren()) child.destroy()
      const { count, shape } = KINDS[to]
      const context = contexts.get(to) ?? shape(new GraphicsContext())
      contexts.set(to, context)
      for (let i = 0; i < count; i += 1) view.addChild(new Graphics(context))
    },
    step() {
      time += 1
    },
    draw(camera: Camera, light: number) {
      if (!kind) return
      const { right, down, sway, turn, alpha, blinks } = KINDS[kind]
      const angle = down === 0 || turn ? 0 : Math.atan2(down, right)
      view.children.forEach((flake, i) => {
        const near = 0.45 + 0.75 * scatter(i, 2)
        const phase = scatter(i, 3) * 6.3
        const swing = Math.sin(time * 0.017 * near + phase) * sway
        const x =
          scatter(i, 5) * WIDE +
          time * right * near +
          swing -
          (camera.x + camera.leanX) * PACE * near
        const y =
          scatter(i, 7) * HIGH +
          time * down * near -
          (camera.y + camera.leanY) * PACE * near
        flake.position.set(wrap(x, WIDE) - EDGE, wrap(y, HIGH) - EDGE)
        flake.scale.set(near)
        flake.rotation = turn
          ? phase + time * turn * near
          : kind === "gale"
            ? angle + Math.PI
            : 0
        const glow = blinks
          ? 0.5 + 0.5 * Math.sin(time * 0.03 * near + phase * 3)
          : 1
        flake.alpha = alpha * glow * light
      })
    },
  }
}
