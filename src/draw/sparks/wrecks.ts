import { Container, type PointData, Rectangle, Sprite, Texture } from "pixi.js"
import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import type { Glass } from "../glass/paintPart"
import { onPainted } from "../glass/part"
import { propGlass, propPanes } from "../things/props"

type Pane = Readonly<{
  texture: Texture
  /** Its middle, from the 0, 0 of the whole. */
  x: number
  y: number
}>

type Flying = {
  sprite: Sprite
  x: number
  y: number
  vx: number
  vy: number
  spin: number
  age: number
  life: number
}

type Wrecks = Readonly<{
  view: Container
  /** This one breaks into its own panes, where it stood. */
  shatter: (glass: Glass, at: PointData, direction: number) => void
  step: (grid: Grid) => void
  draw: (alpha: number) => void
  clear: () => void
}>

const GRAVITY = 0.75
const SHRINKING_STEPS = 16

const chance = (from: number, to: number) => from + Math.random() * (to - from)

/** Jars and chests that fall apart where their lead was. */
export const createWrecks = (): Wrecks => {
  const view = new Container()
  const known = new Map<Glass, readonly Pane[]>()
  let flying: Flying[] = []
  /** Those that have gone are used again. */
  const spare: Sprite[] = []

  for (const kind of ["jar", "chest", "hoard"] as const) {
    for (const glass of propGlass[kind]) {
      onPainted(glass, ({ normal, left, top }) => {
        const { source, orig } = normal
        const fine = source.width / orig.width
        known.set(
          glass,
          propPanes[kind].map(([x, y, width, height]) => ({
            texture: new Texture({
              source,
              frame: new Rectangle(
                (x - left) * fine,
                (y - top) * fine,
                width * fine,
                height * fine,
              ),
              orig: new Rectangle(0, 0, width, height),
            }),
            x: x + width / 2,
            y: y + height / 2,
          })),
        )
      })
    }
  }

  const rest = (sprite: Sprite) => {
    sprite.visible = false
    spare.push(sprite)
  }

  return {
    view,
    shatter(glass, at, direction) {
      for (const { texture, x, y } of known.get(glass) ?? []) {
        const sprite = spare.pop() ?? view.addChild(new Sprite({ anchor: 0.5 }))
        sprite.texture = texture
        sprite.visible = true
        sprite.scale.set(1)
        sprite.rotation = 0
        flying.push({
          sprite,
          x: at.x + x,
          y: at.y + y,
          // Away from its middle, and the way of the blow. The top flies highest.
          vx: x * 0.13 + direction * chance(1.5, 5.5),
          vy: y * 0.1 - chance(2, 6),
          spin: chance(-0.16, 0.16) + direction * 0.05,
          age: 0,
          life: chance(34, 54),
        })
      }
    },
    step(grid) {
      flying = flying.filter((pane) => {
        pane.age += 1
        pane.vy += GRAVITY
        pane.vx *= 0.985
        const column = Math.floor(pane.x / CELL)
        const row = Math.floor((pane.y + pane.vy + 6) / CELL)
        const below = cellAt(grid, column, row)
        if (pane.vy > 0 && below === "solid") {
          pane.vy *= -0.36
          pane.vx *= 0.6
          pane.spin *= -0.45
        }
        pane.x += pane.vx
        pane.y += pane.vy
        pane.sprite.rotation += pane.spin
        if (pane.age < pane.life) return true
        rest(pane.sprite)
        return false
      })
    },
    draw(alpha) {
      for (const { sprite, x, y, vx, vy, age, life } of flying) {
        sprite.position.set(x + vx * alpha, y + vy * alpha)
        sprite.scale.set(Math.min(1, (life - age) / SHRINKING_STEPS))
      }
    },
    clear() {
      for (const { sprite } of flying) rest(sprite)
      flying = []
    },
  }
}
