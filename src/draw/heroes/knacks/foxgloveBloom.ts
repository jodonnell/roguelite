import { Graphics, type PointData } from "pixi.js"
import { INK } from "../../look"

type Bloom = PointData & {
  /** How long its petals get. */
  reach: number
  colors: readonly string[]
  turn: number
  age: number
}

const LIFE = 20
const PETALS = 7

/** A petal from its root to its tip, with the fold in the middle. */
const drawPetal = (
  g: Graphics,
  { x, y }: PointData,
  way: number,
  [near, far]: readonly [number, number],
  wide: number,
  color: string,
) => {
  const [cos, sin] = [Math.cos(way), Math.sin(way)]
  const at = (along: number, aside: number) => {
    const out = near + (far - near) * along
    return [x + cos * out - sin * aside, y + sin * out + cos * aside]
  }
  const side = (to: number) => [
    ...at(0.35, wide * 0.7 * to),
    ...at(0.68, wide * to),
    ...at(0.9, wide * 0.55 * to),
  ]
  const back = [
    ...at(0.9, -wide * 0.55),
    ...at(0.68, -wide),
    ...at(0.35, -wide * 0.7),
  ]
  g.poly([...at(0, 0), ...side(1), ...at(1, 0), ...back])
    .fill(color)
    .stroke({ color: INK, width: Math.min(3.5, wide * 0.5), join: "round" })
}

/** Flowers of light that open where the witch does something, and are gone. */
export const createBlooms = () => {
  const view = new Graphics()
  let blooms: Bloom[] = []
  return {
    view,
    bloom({ x, y }: PointData, reach: number, colors: readonly string[]) {
      blooms.push({ x, y, reach, colors, turn: Math.random() * 6, age: 0 })
    },
    step() {
      for (const one of blooms) one.age += 1
      blooms = blooms.filter(({ age }) => age < LIFE)
    },
    draw(alpha: number) {
      view.clear()
      for (const one of blooms) {
        const part = Math.min(1, (one.age + alpha) / LIFE)
        const out = 1 - (1 - part) ** 3
        // The petals let go in the middle, and get thin as they fly.
        const near = one.reach * (0.12 + 0.88 * part ** 1.5) * out
        const far = one.reach * (0.25 + 0.9 * out)
        const wide = one.reach * 0.2 * (1 - part) ** 0.7
        if (wide < 1 || far - near < 3) continue
        for (let i = 0; i < PETALS; i += 1) {
          const way = one.turn + (i / PETALS) * Math.PI * 2 + out * 0.7
          const color = one.colors[i % one.colors.length]
          drawPetal(view, one, way, [near, far], wide, color)
        }
      }
    },
    clear() {
      blooms = []
    },
  }
}
