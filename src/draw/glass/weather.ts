import { Container, Graphics, GraphicsContext } from "pixi.js"
import { mix } from "@/src/draw/between"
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
  /** How far it goes past the edge of the screen before it comes back on the other side. */
  edge?: number
  /** At which height it is, as parts of the screen, if not at all of them. */
  between?: readonly [number, number]
}>

/** A long cloud of a few panes, drawn out by the wind. */
const cloud = (g: GraphicsContext) => {
  const lead = {
    color: "#4a5aa6",
    width: 5,
    join: "round",
    cap: "round",
  } as const
  return g
    .moveTo(-400, 30)
    .bezierCurveTo(-330, -20, -290, -34, -220, -30)
    .bezierCurveTo(-170, -110, -40, -122, 20, -62)
    .bezierCurveTo(90, -100, 190, -74, 210, -20)
    .bezierCurveTo(300, -28, 360, 0, 430, 34)
    .bezierCurveTo(260, 62, 120, 30, -20, 52)
    .bezierCurveTo(-150, 72, -280, 50, -400, 30)
    .fill("#d6e0fb")
    .stroke(lead)
    .moveTo(-220, -30)
    .bezierCurveTo(-150, -26, -90, 0, -20, 52)
    .moveTo(20, -62)
    .bezierCurveTo(10, -20, 40, 20, 110, 38)
    .stroke({ ...lead, width: 4 })
}

const GALE: Kind = {
  count: 80,
  shape: (g) => g.poly([-34, 1, 0, -1.6, 10, 0, 0, 1.6]).fill("#cfeee2"),
  right: -15,
  down: 7,
  sway: 0,
  turn: 0,
  alpha: 0.3,
}

/** Clouds, behind what the wind blows by. */
const CLOUDS: Kind = {
  count: 5,
  shape: cloud,
  right: -0.9,
  down: 0,
  sway: 0,
  turn: 0,
  alpha: 0.42,
  edge: 560,
  between: [0.04, 0.5],
}

const KINDS: Record<Weather, readonly Kind[]> = {
  snow: [
    {
      count: 70,
      shape: (g) => g.poly([0, -5, 4, 0, 0, 5, -4, 0]).fill("#dfe6ff"),
      right: -0.35,
      down: 1.1,
      sway: 24,
      turn: 0.01,
      alpha: 0.75,
    },
  ],
  embers: [
    {
      count: 34,
      shape: (g) => g.poly([0, -4, 3, 0, 0, 4, -3, 0]).fill("#ffd08a"),
      right: 0.3,
      down: -0.9,
      sway: 30,
      turn: 0.03,
      alpha: 0.8,
      blinks: true,
    },
  ],
  drizzle: [
    {
      count: 90,
      shape: (g) => g.poly([0, -26, 1.5, 0, 0, 5, -1.5, 0]).fill("#dcf6ea"),
      right: 0,
      down: 11,
      sway: 0,
      turn: 0,
      alpha: 0.34,
    },
  ],
  feathers: [
    {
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
  ],
  glowworms: [
    {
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
  ],
  gale: [GALE],
  clouds: [CLOUDS, GALE],
}

const EDGE = 60
const PACE = 0.35

const wrap = (value: number, size: number) => ((value % size) + size) % size

export const createWeather = () => {
  const view = new Container()
  const contexts = new Map<Kind, GraphicsContext>()
  let shown: Weather | null = null
  let layers: Readonly<{ kind: Kind; flakes: Graphics[] }>[] = []
  let time = 0

  return {
    view,
    show(to: Weather) {
      if (to === shown) return
      shown = to
      for (const child of view.removeChildren()) child.destroy()
      layers = KINDS[to].map((kind) => {
        const context = contexts.get(kind) ?? kind.shape(new GraphicsContext())
        contexts.set(kind, context)
        const flakes = Array.from(
          { length: kind.count },
          () => new Graphics(context),
        )
        view.addChild(...flakes)
        return { kind, flakes }
      })
    },
    step() {
      time += 1
    },
    draw(camera: Camera, light: number) {
      for (const { kind, flakes } of layers) {
        const { right, down, sway, turn, alpha, blinks, between } = kind
        const { edge = EDGE } = kind
        const wide = STAGE_WIDTH + edge * 2
        const high = STAGE_HEIGHT + edge * 2
        const angle = down === 0 || turn ? 0 : Math.atan2(down, right)
        flakes.forEach((flake, i) => {
          const near = 0.45 + 0.75 * scatter(i, 2)
          const phase = scatter(i, 3) * 6.3
          const swing = Math.sin(time * 0.017 * near + phase) * sway
          // So few are spread evenly, or they come in heaps.
          const start = between
            ? (i + 0.6 * scatter(i, 5)) / kind.count
            : scatter(i, 5)
          const x =
            start * wide +
            time * right * near +
            swing -
            (camera.x + camera.leanX) * PACE * near
          const lean = (camera.y + camera.leanY) * PACE * near
          const y = between
            ? STAGE_HEIGHT * mix(...between, scatter(i, 7)) - lean * 0.2
            : wrap(scatter(i, 7) * high + time * down * near - lean, high) -
              edge
          flake.position.set(wrap(x, wide) - edge, y)
          flake.scale.set(near)
          flake.rotation = turn
            ? phase + time * turn * near
            : kind === GALE
              ? angle + Math.PI
              : 0
          const glow = blinks
            ? 0.5 + 0.5 * Math.sin(time * 0.03 * near + phase * 3)
            : 1
          flake.alpha = alpha * glow * light
        })
      }
    },
  }
}
