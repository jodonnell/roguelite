import {
  BufferImageSource,
  Container,
  MeshRope,
  type PointData,
  Rectangle,
  Sprite,
  Texture,
} from "pixi.js"
import { mix } from "../between"

/*
 * Light around what glows: spots of it, pools of it on the floor, and trails of
 * it behind whatever moves. None has any alpha, so it only adds to what is there,
 * and is drawn in one go with all the glass.
 */

const SIZE = 64

/** `lightAt` gets places from -1 to 1. */
const paintLight = (lightAt: (x: number, y: number) => number): Texture => {
  const resource = new Uint8Array(SIZE * SIZE * 4)
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    const x = (((i % SIZE) + 0.5) / SIZE) * 2 - 1
    const y = ((Math.floor(i / SIZE) + 0.5) / SIZE) * 2 - 1
    resource.fill(255 * Math.max(0, lightAt(x, y)), i * 4, i * 4 + 3)
  }
  const source = new BufferImageSource({
    resource,
    width: SIZE,
    height: SIZE,
    format: "rgba8unorm",
    alphaMode: "premultiplied-alpha",
  })
  return new Texture({ source })
}

const spot = paintLight((x, y) => Math.max(0, 1 - Math.hypot(x, y)) ** 2)
/** It is thickest near its start, and ends in a point. */
const streak = paintLight((x, y) => {
  const along = (x + 1) / 2
  const wide = (1 - along) ** 0.7 * Math.min(1, along * 9 + 0.35)
  return Math.max(0, 1 - Math.abs(y) / Math.max(0.02, wide)) ** 1.5 * wide
})

/** It is brightest along its middle, and shortly before its newer end. */
export const band = paintLight((x, y) => {
  const along = (x + 1) / 2
  const end = Math.min(1, (1 - along) / 0.3)
  return (1 - Math.abs(y)) ** 2 * along ** 1.5 * end * 0.7
})

/** A spot of light that reaches this far. */
export const createSpot = (color: string, reach: number): Sprite => {
  const sprite = new Sprite({ texture: spot, anchor: 0.5, tint: color })
  sprite.scale.set((reach * 2) / SIZE)
  return sprite
}

type Pool = Readonly<{
  view: Container
  /** Lies on the ground here, and is fainter the higher its owner is. */
  lie: (at: PointData, height: number, facing: number) => void
}>

/** How high up its owner can be for its light to reach the ground. */
const POOL_REACH = 190
const POOL_FLATNESS = 0.2
/** The floor is seen a little from above. */
const POOL_DEPTH = 9

/** The colors that a figure this wide throws on the floor, from back to front. */
export const createPool = (colors: readonly string[], width: number): Pool => {
  const reach = width * 0.62
  const spots = colors.map((color, i) => {
    const sprite = createSpot(color, reach)
    sprite.scale.y *= POOL_FLATNESS
    sprite.x = ((i + 0.5) / colors.length - 0.5) * width * 1.15
    return sprite
  })
  const view = new Container({ children: spots })
  return {
    view,
    lie({ x, y }, height, facing) {
      const near = 1 - height / POOL_REACH
      view.visible = near > 0
      if (!view.visible) return
      view.position.set(x, y + POOL_DEPTH)
      view.scale.set(facing * (1.25 - near * 0.25), 1)
      for (const sprite of spots) sprite.alpha = 0.7 * near
    },
  }
}

type Trail = Readonly<{
  view: Container
  /** One step, in which the light that is left drifts this way. */
  step: (drift: PointData) => void
  draw: (from: PointData) => void
  /** Begins anew, as when a door has been gone through. */
  clear: () => void
}>

const TRAIL_POINTS = 16
const SMOOTHING = 0.5
/** How long it is when it is seen, in pixels: nothing glows behind who stands. */
const SEEN_FROM = 110
const TOO_FAST = 34

/** Light that something leaves in the air behind it, this wide. */
export const createTrail = (color: string, width: number): Trail => {
  const view = new Container()
  const points = Array.from({ length: TRAIL_POINTS }, () => ({ x: 0, y: 0 }))
  let isNew = true
  let time = Math.random() * 100
  const [head] = points
  // A rope is as wide as its texture says.
  const texture = new Texture({
    source: streak.source,
    orig: new Rectangle(0, 0, SIZE, width),
  })

  return {
    view,
    step({ x, y }) {
      if (isNew) return
      time += 1
      for (let i = points.length - 1; i > 0; i -= 1) {
        const before = points[i - 1]
        const waver = Math.sin(time * 0.13 - i * 0.7) * 0.35
        points[i].x = before.x + x + waver
        points[i].y = before.y + y
      }
      // It grows smoother the longer it hangs in the air.
      let long = 0
      for (let i = 1; i < points.length; i += 1) {
        const [before, point] = [points[i - 1], points[i]]
        const after = points[i + 1] ?? point
        point.x = mix(point.x, (before.x + after.x) / 2, SMOOTHING)
        point.y = mix(point.y, (before.y + after.y) / 2, SMOOTHING)
        long += Math.hypot(point.x - before.x, point.y - before.y)
      }
      view.alpha = mix(view.alpha, Math.min(1, long / SEEN_FROM) ** 2, 0.3)
    },
    draw({ x, y }) {
      if (view.children.length === 0) {
        const rope = new MeshRope({
          texture,
          points: points as ConstructorParameters<typeof MeshRope>[0]["points"],
        })
        rope.tint = color
        view.addChild(rope)
      }
      // What is that fast has a streak of its own.
      if (Math.hypot(x - head.x, y - head.y) > TOO_FAST) isNew = true
      if (isNew) for (const point of points) Object.assign(point, { x, y })
      isNew = false
      head.x = x
      head.y = y
    },
    clear() {
      isNew = true
    },
  }
}
