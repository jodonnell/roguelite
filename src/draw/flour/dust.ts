import { Graphics } from "pixi.js"
import { INK } from "../look"

/** A puff of flour or dust, that rolls along and is gone. */
type Puff = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  age: number
  life: number
  color: string
  turn: number
}
type Options = Readonly<Omit<Puff, "age" | "color" | "turn">>

/** What a puff is made of, for its size: where each lobe is, and how large. */
const LOBES = [
  [-0.75, 0.2, 0.6],
  [0.75, 0.28, 0.52],
  [-0.1, -0.25, 0.75],
] as const

const COLORS = ["#b5aabb", "#9b91ae", "#c6bab6"]
const DRAG = 0.86

export const createDust = () => {
  const view = new Graphics()
  let puffs: Puff[] = []

  const puff = (options: Options) => {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)]
    puffs.push({
      ...options,
      age: 0,
      color,
      turn: Math.random() < 0.5 ? -1 : 1,
    })
  }

  return {
    view,
    puff,
    /** Out to both sides along the ground, and just as far as it hits. */
    skirt(x: number, y: number, reach: number) {
      for (const side of [-1, 1]) {
        for (let i = 1; i <= 5; i += 1) {
          const far = (reach * i) / 5
          puff({
            x,
            y: y - 8 - Math.random() * 8,
            vx: side * far * (1 - DRAG),
            vy: -0.5 - (5 - i) * 0.5,
            size: 12 + i * 3,
            life: 16 + i * 3,
          })
        }
      }
    },
    step() {
      for (const one of puffs) {
        one.x += one.vx
        one.y += one.vy
        one.vx *= DRAG
        one.vy *= DRAG
        one.age += 1
      }
      puffs = puffs.filter(({ age, life }) => age < life)
    },
    draw(alpha: number) {
      view.clear()
      const shown = puffs.map((one) => {
        const part = Math.min(1, (one.age + alpha) / one.life)
        const wide = Math.min(1, 0.45 + part * 2.2) * (1 - part ** 3)
        const x = one.x + one.vx * alpha
        const y = one.y + one.vy * alpha
        return { ...one, x, y, size: one.size * wide }
      })
      // The lead goes around all that touch, and not around each.
      for (const { x, y, size, turn } of shown) {
        for (const [dx, dy, part] of LOBES) {
          view.circle(x + dx * size * turn, y + dy * size, size * part + 3.5)
        }
      }
      view.fill(INK)
      for (const { x, y, size, turn, color } of shown) {
        for (const [dx, dy, part] of LOBES) {
          view.circle(x + dx * size * turn, y + dy * size, size * part)
        }
        view.fill(color)
        view.circle(x - size * 0.2, y - size * 0.4, size * 0.34)
        view.fill({ color: "#fff6e2", alpha: 0.35 })
      }
    },
    clear() {
      puffs = []
    },
  }
}
