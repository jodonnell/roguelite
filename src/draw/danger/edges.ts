import { Container, Graphics, GraphicsContext } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Corner } from "../hud/clear"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../size"
import { CORE, EDGE, RING } from "./hot"

/** It is told of so many steps before it comes into the picture. */
const AHEAD = 48
const EVERY = 3
/** How far from the edge of the picture a mark is. */
const IN = 46
/** What passes farther from the hero than this is no concern of anybody. */
const NEAR = 420

/** A wedge that points to the right, into the picture. */
const wedge = [-22, -30, 30, 0, -22, 30, -10, 0]
let shape: GraphicsContext | null = null
const mark = () => {
  shape ??= new GraphicsContext()
    .poly(wedge)
    .fill(EDGE)
    .stroke({ color: EDGE, width: 26, join: "round" })
    .poly(wedge)
    .stroke({ color: RING, width: 13, join: "round" })
    .poly(wedge)
    .fill(CORE)
  return shape
}

type Coming = Readonly<{ x: number; y: number; angle: number; steps: number }>

/** Where and when a shot comes into the picture, if it does soon. */
export const comingFrom = (
  shot: Shot,
  { x, y, scale }: Corner,
  hero: Readonly<{ x: number; y: number }>,
): Coming | null => {
  const [right, bottom] = [x + STAGE_WIDTH / scale, y + STAGE_HEIGHT / scale]
  const placeAt = (steps: number) => ({
    x: shot.x + shot.vx * steps,
    y:
      shot.y -
      shot.height / 2 +
      shot.vy * steps +
      (shot.gravity * steps ** 2) / 2,
  })
  const isIn = (at: { x: number; y: number }) =>
    at.x > x && at.x < right && at.y > y && at.y < bottom
  if (isIn(placeAt(0))) return null
  const waits = Math.max(0, (shot.waits ?? 0) - shot.age)
  for (let steps = EVERY; steps + waits <= AHEAD; steps += EVERY) {
    const at = placeAt(steps)
    if (!isIn(at)) continue
    const past = Array.from({ length: 13 }, (_, i) => placeAt(steps + i * 12))
    if (!past.some((one) => Math.hypot(one.x - hero.x, one.y - hero.y) < NEAR))
      return null
    const before = placeAt(steps - EVERY)
    return {
      x: Math.max(x + IN, Math.min(right - IN, at.x)),
      y: Math.max(y + IN, Math.min(bottom - IN, at.y)),
      angle: Math.atan2(at.y - before.y, at.x - before.x),
      steps: steps + waits,
    }
  }
  return null
}

/** Those who throw from afar, and so may do it from out of the picture. */
const THROWERS: readonly string[] = [
  "battledore",
  "eavesdropper",
  "leaflet",
  "mothball",
  "sloshpot",
  "stenotaph",
  "treble",
]
const WITHIN = 1100
/** As long as the shortest warning that is fair. */
const WINDS_UP = 42

/** Who winds up for a throw out of sight: where that is, seen from the hero. */
export const throwerAt = (
  { kind, mood, moodSteps, x: footX, y: footY, height }: Foe,
  { x, y, scale }: Corner,
  hero: Readonly<{ x: number; y: number }>,
): Coming | null => {
  if (mood !== "windup" || !THROWERS.includes(kind)) return null
  const [right, bottom] = [x + STAGE_WIDTH / scale, y + STAGE_HEIGHT / scale]
  const at = { x: footX, y: footY - height / 2 }
  if (at.x > x && at.x < right && at.y > y && at.y < bottom) return null
  if (Math.hypot(at.x - hero.x, at.y - hero.y) > WITHIN) return null
  return {
    x: Math.max(x + IN, Math.min(right - IN, at.x)),
    y: Math.max(y + IN, Math.min(bottom - IN, at.y)),
    angle: Math.atan2(hero.y - at.y, hero.x - at.x),
    steps: Math.max(0, WINDS_UP - moodSteps),
  }
}

/** Marks at the edge of the picture, for what is about to fly in from outside. */
export const createEdgeMarks = () => {
  const view = new Container()
  return {
    view,
    draw(
      shots: readonly Shot[],
      { hero, step, rooms, at: here }: Run,
      seen: Corner,
    ) {
      const coming = [
        ...shots.flatMap((shot) => comingFrom(shot, seen, hero) ?? []),
        ...rooms[here].foes.flatMap((foe) => throwerAt(foe, seen, hero) ?? []),
      ]
      while (view.children.length < coming.length)
        view.addChild(new Graphics(mark()))
      view.children.forEach((one, i) => {
        const at = coming[i]
        one.visible = !!at
        if (!at) return
        one.position.set(at.x, at.y)
        one.rotation = at.angle
        // It grows as that comes nearer, and never stops moving.
        const near = 1 - at.steps / AHEAD
        one.scale.set(0.75 + near * 0.4 + Math.sin(step * 0.5) * 0.07)
      })
    },
  }
}
