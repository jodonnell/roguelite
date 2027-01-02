import { Container, Graphics } from "pixi.js"
import { clamp01 } from "../between"
import { disc } from "../foes/pieces"
import { box as rect } from "../glass/shapes"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { scatter } from "../glass/noise"
import { redHalo, type TrapLook, warningOf } from "./figure"
import { drawDust } from "../danger/tells"

type Binding = Readonly<{
  wide: number
  high: number
  cover: readonly string[]
  band: string
  seal: string
}>
/** The spine of a book, standing on 0. */
const spine = ({ wide, high, cover, band, seal }: Binding): Glass => [
  {
    points: [
      -wide / 2,
      0,
      -wide / 2,
      -high + 6,
      -wide / 4,
      -high,
      wide / 4,
      -high,
      wide / 2,
      -high + 6,
      wide / 2,
      0,
    ],
    colors: cover,
    isSharp: true,
    light: 0.82,
    outer: 5,
    cut: (x, y) => Math.floor(-y / 34) * 2 + (x < 0 ? 0 : 1),
  },
  ...[0.2, 0.78].map((part) => ({
    points: rect(-wide / 2, -high * part - 6, wide, 12),
    colors: [band],
    isSharp: true,
    light: 0.95,
    outer: 3,
  })),
  disc(0, -high * 0.5, wide * 0.28, wide * 0.34, seal, {
    light: 0.95,
    outer: 3,
    cut: (_, y) => (y < -high * 0.5 ? 0 : 1),
  }),
]
const books: readonly Glass[] = [
  {
    wide: 56,
    high: 138,
    cover: ["#3a6ac0", "#3560b0"],
    band: "#d8b050",
    seal: "#e8dcb8",
  },
  {
    wide: 46,
    high: 126,
    cover: ["#2f8f7c", "#2a8070"],
    band: "#e8dcb8",
    seal: "#d8b050",
  },
  {
    wide: 60,
    high: 132,
    cover: ["#7a4ab0", "#6c40a0"],
    band: "#d8b050",
    seal: "#8fd0c0",
  },
  {
    wide: 50,
    high: 140,
    cover: ["#a8683a", "#985c32"],
    band: "#8fd0c0",
    seal: "#e8dcb8",
  },
].map(spine)

/** How far apart they stand, and how far over the last one leans. */
const APART = 66
const DOWN = 1.18
/** A book is down when the front has gone on by so much. */
const FALL_WAY = 92
/** When it rests, they get up again from this step on. */
const RISE_FROM = 84
const RISES_IN = 46

export const tomes: TrapLook = {
  glasses: books,
  splinters: ["#e8dcb8", "#d8b050", "#3a6ac0"],
  create({ box }) {
    const dust = new Graphics()
    const wide = box.right - box.left
    const count = Math.floor(wide / APART)
    const row = Array.from({ length: count }, (_, i) => {
      const glass =
        books[(i * 3 + Math.floor(scatter(i, 7) * 2)) % books.length]
      const halo = redHalo(glass)
      const view = new Container({ children: [halo, createPart(glass).view] })
      const x = box.left + ((i + 0.5) / count) * wide
      return { view, halo, x, half: 25 }
    })
    return {
      view: new Container({
        children: row.map(({ view }) => view),
      }),
      front: dust,
      draw(trap, at, time) {
        const { way, mood, moodSteps, goal } = trap
        const warned = warningOf(trap)
        const start = way > 0 ? box.left : box.right
        const first = start + way * goal
        for (const { view, halo, x, half } of row) {
          const far = (x - start) * way
          let down = 0
          if (far >= goal - half) {
            if (mood === "strike") down = clamp01((at - far + 30) / FALL_WAY)
            if (mood === "rest") {
              const later = RISE_FROM + (far / wide) * 18
              down = 1 - clamp01((moodSteps - later) / RISES_IN)
            }
          }
          const isFirst = Math.abs(x - first) < APART && far >= goal - half
          const teeter =
            isFirst && warned > 0
              ? warned * 0.36 + Math.sin(time * 0.9) * 0.07 * warned
              : 0
          // Those after it rattle, one after another, and lean that way.
          const comes = clamp01(warned * 2.2 - (far - goal) / wide)
          const rattles = !isFirst && warned > 0 && far > goal ? comes : 0
          const jumps = Math.max(0, Math.sin(time * 0.8 - far / 90)) * rattles
          // It tips over its foot, faster and faster.
          view.rotation = way * (down ** 2 * DOWN + teeter + jumps * 0.09)
          view.position.set(x + way * half, box.bottom - jumps * 9)
          view.pivot.x = way * half
          const isFalling = mood === "strike" && down > 0 && down < 1
          halo.alpha = isFalling ? 1 : teeter > 0 ? warned : 0
          view.alpha = 1
        }
        dust.clear()
        if (warned === 0) return
        // It runs along the shelf, the way that they will come.
        const long = way * ((way > 0 ? box.right : box.left) - first)
        drawDust(dust, { x: first, y: box.bottom, long }, way, warned, time)
      },
    }
  },
}
