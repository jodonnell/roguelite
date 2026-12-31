import { Container, MeshSimple, type PointData, Texture } from "pixi.js"
import { mix } from "../between"
import { melt, wisp } from "./melt"
import type { Glass } from "./paintPart"
import { preloadGlass, wantTexture } from "./part"
import { band } from "./shine"

/*
 * Glass that is bent to where a blade or a whole hero has just been. It is painted
 * once, lying along the x axis with its oldest end at the left.
 */

/** One line across it: at a blade, from its tip to its hilt. */
export type Edge = Readonly<{ outer: PointData; inner: PointData }>

const LENGTH = 340
const WIDTH = 64

/** What a blade leaves: a crescent that is cut lengthwise. */
export const crescent = (colors: readonly string[]): Glass => {
  const at = (i: number) => colors[i % colors.length]
  const [w, l] = [WIDTH, LENGTH]
  return [
    melt(
      [
        0,
        2,
        l * 0.3,
        0,
        l * 0.7,
        0,
        l * 0.94,
        3,
        l,
        w * 0.42,
        l * 0.95,
        w * 0.86,
        l * 0.7,
        w,
        l * 0.3,
        w,
        0,
        w - 2,
      ],
      [
        [0, w / 2, at(1), 1.1],
        [l * 0.25, w * 0.2, at(0), 1.6],
        [l * 0.4, w * 0.8, at(1), 1.2],
        [l * 0.6, w * 0.25, at(2), 1.7],
        [l * 0.78, w * 0.8, at(1), 1.4],
        [l, w * 0.4, "#ffffff", 1.9],
      ],
      {
        seams: [
          {
            points: [
              0,
              w * 0.75,
              l * 0.3,
              w * 0.3,
              l * 0.65,
              w * 0.3,
              l,
              w * 0.4,
            ],
            widths: [0.6, 2.6, 2.6, 0.4],
          },
          {
            points: [
              l * 0.2,
              w,
              l * 0.5,
              w * 0.62,
              l * 0.8,
              w * 0.58,
              l,
              w * 0.45,
            ],
            widths: [0.6, 2.4, 2, 0.4],
          },
        ],
        milk: 0.12,
        outer: 4.5,
        way: [1, 0],
        fades: [l * 0.22, 0, 0, 0],
      },
    ),
  ]
}

/** What someone leaves who dashes: ribbons that come out of all of them. */
export const ribbons = (colors: readonly string[]): Glass =>
  [0.2, 0.5, 0.8].map((y, i) => {
    const [w, l] = [WIDTH * 1.5, LENGTH]
    const start = l * [0.12, 0, 0.2][i]
    const long = l - start
    const [first, second] = [
      colors[i % colors.length],
      colors[(i + 1) % colors.length],
    ]
    const wave = i % 2 ? -7 : 7
    return wisp(
      [
        start,
        y * w,
        start + long * 0.25,
        y * w + wave,
        start + long * 0.5,
        y * w - wave,
        start + long * 0.75,
        y * w + wave * 0.6,
        l,
        y * w,
      ],
      [22, 28, 22][i],
      [
        [start + long * 0.15, y * w, first, 1],
        [start + long * 0.5, y * w - 6, second, 1.15],
        [start + long * 0.8, y * w + 5, first, 1.25],
        [l, y * w, "#ffffff", 1.3],
      ],
      {
        seams: [
          {
            points: [
              start,
              y * w,
              start + long * 0.35,
              y * w + wave * 0.9,
              start + long * 0.7,
              y * w - wave * 0.4,
              l,
              y * w,
            ],
            widths: [0.4, 2.2, 2.2, 0.4],
          },
        ],
        outer: 4,
        way: [1, 0],
        fades: [start + long * 0.3, 0, start, 0],
      },
    )
  })

/** So many lines across it, with so many places on each. */
const LINES = 36
const PLACES = 5

type Strip = Readonly<{ mesh: MeshSimple; vertices: Float32Array }>

const createStrip = (): Strip => {
  const vertices = new Float32Array(LINES * PLACES * 2)
  const uvs = Array.from({ length: LINES * PLACES }, (_, i) => [
    Math.floor(i / PLACES) / (LINES - 1),
    (i % PLACES) / (PLACES - 1),
  ])
  const indices = uvs.flatMap(([u, v], i) =>
    u === 1 || v === 1
      ? []
      : [i, i + 1, i + PLACES, i + 1, i + PLACES + 1, i + PLACES],
  )
  const mesh = new MeshSimple({
    texture: Texture.EMPTY,
    vertices,
    uvs: new Float32Array(uvs.flat()),
    indices: new Uint32Array(indices),
  })
  return { mesh, vertices }
}

export type Sweep = Readonly<{
  view: Container
  /** `gone` is how much of its older end isn't there any more, from 0 to 1. */
  draw: (edges: readonly Edge[], gone: number) => void
}>

/** How far its light reaches outside of it, as a part of how wide it is. */
const GLOW = 1
/** How much of what is left of it runs out in a point. */
const POINT = 0.4

export const createSweep = (glass: Glass, glow: string): Sweep => {
  preloadGlass([glass])
  const light = createStrip()
  light.mesh.texture = band
  light.mesh.tint = glow
  const strip = createStrip()
  strip.mesh.visible = false
  wantTexture(glass, (texture) => {
    if (strip.mesh.destroyed) return
    strip.mesh.texture = texture
    strip.mesh.visible = true
  })
  const view = new Container({ children: [light.mesh, strip.mesh] })

  const lay = (
    { vertices }: Strip,
    edges: readonly Edge[],
    gone: number,
    more: number,
  ) => {
    for (let i = 0; i < LINES; i += 1) {
      const part = i / (LINES - 1)
      const place = Math.max(gone, part) * (edges.length - 1)
      const from = edges[Math.floor(place)]
      const to = edges[Math.min(edges.length - 1, Math.floor(place) + 1)]
      const share = place - Math.floor(place)
      // Its older end is a point, wherever that is by now.
      const left = Math.max(0, part - gone) / Math.max(0.01, 1 - gone)
      const wide = Math.min(1, left / POINT) ** 0.8
      const [outerX, outerY] = [
        mix(from.outer.x, to.outer.x, share),
        mix(from.outer.y, to.outer.y, share),
      ]
      const [innerX, innerY] = [
        mix(from.inner.x, to.inner.x, share),
        mix(from.inner.y, to.inner.y, share),
      ]
      const by = wide * (1 + more)
      for (let j = 0; j < PLACES; j += 1) {
        const across = 0.5 + (j / (PLACES - 1) - 0.5) * by
        const at = (i * PLACES + j) * 2
        vertices[at] = mix(outerX, innerX, across)
        vertices[at + 1] = mix(outerY, innerY, across)
      }
    }
  }

  return {
    view,
    draw(edges, gone) {
      view.visible = edges.length > 1 && gone < 1
      if (!view.visible) return
      lay(light, edges, gone, GLOW)
      lay(strip, edges, gone, 0)
      view.alpha = 1 - gone * 0.6
    },
  }
}
