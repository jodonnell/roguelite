import { Container, Graphics, GraphicsContext } from "pixi.js"
import { clamp } from "@/src/sim/between"
import { FOE_GRAVITY, type Foe } from "@/src/sim/foes/foe"
import type { FurnitureName } from "@/src/sim/furniture"
import type { Piece } from "@/src/sim/furniture/piece"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { hurtsByTouch, kindOf, natureOf } from "@/src/sim/stepFoes"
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

/** Here are the hero's health and spells, and there is the map: a mark isn't seen on them. */
export const OWN_CORNER = { left: 0, right: 420, bottom: 330 }
export const MAP_CORNER = { left: 1440, right: STAGE_WIDTH, bottom: 310 }

/** The place at the edge of the picture that is nearest to this, and where a mark is seen. */
const edgeAt = (
  at: Readonly<{ x: number; y: number }>,
  { x, y, scale }: Corner,
) => {
  const place = {
    x: clamp((at.x - x) * scale, IN, STAGE_WIDTH - IN),
    y: clamp((at.y - y) * scale, IN, STAGE_HEIGHT - IN),
  }
  for (const corner of [OWN_CORNER, MAP_CORNER]) {
    const { left, right, bottom } = corner
    const isOn = place.x > left && place.x < right && place.y < bottom
    if (!isOn) continue
    // It stays at the edge that it comes over.
    if (place.y > IN) place.y = bottom + IN
    else place.x = corner === OWN_CORNER ? right + IN : left - IN
  }
  return { x: x + place.x / scale, y: y + place.y / scale }
}

type Coming = Readonly<{ x: number; y: number; angle: number; steps: number }>

/** Whatever goes on by itself as it does now. */
type Flying = Pick<Shot, "x" | "y" | "height" | "vx" | "vy" | "gravity"> &
  Partial<Pick<Shot, "drift" | "waits" | "age" | "lasts" | "bounces">>

/** Where and when something comes into the picture, if it does soon and nothing stops it. */
export const comingFrom = (
  shot: Flying,
  { x, y, scale }: Corner,
  hero: Readonly<{ x: number; y: number }>,
  grid?: Grid,
): Coming | null => {
  const [right, bottom] = [x + STAGE_WIDTH / scale, y + STAGE_HEIGHT / scale]
  const placeAt = (steps: number) => ({
    x: shot.x + shot.vx * steps + ((shot.drift ?? 0) * steps ** 2) / 2,
    y:
      shot.y -
      shot.height / 2 +
      shot.vy * steps +
      (shot.gravity * steps ** 2) / 2,
  })
  const isIn = (at: { x: number; y: number }) =>
    at.x > x && at.x < right && at.y > y && at.y < bottom
  if (isIn(placeAt(0))) return null
  const age = shot.age ?? 0
  const waits = Math.max(0, (shot.waits ?? 0) - age)
  const isOver = (steps: number) => {
    if (shot.lasts && age + waits + steps > shot.lasts) return true
    if (!grid || shot.bounces) return false
    const at = placeAt(steps)
    return isStoneAt(grid, at.x, at.y)
  }
  for (let steps = EVERY; steps + waits <= AHEAD; steps += EVERY) {
    if (isOver(steps)) return null
    const at = placeAt(steps)
    if (!isIn(at)) continue
    const past = Array.from({ length: 13 }, (_, i) => placeAt(steps + i * 12))
    if (!past.some((one) => Math.hypot(one.x - hero.x, one.y - hero.y) < NEAR))
      return null
    const before = placeAt(steps - EVERY)
    return {
      ...edgeAt(at, { x, y, scale }),
      angle: Math.atan2(at.y - before.y, at.x - before.x),
      steps: steps + waits,
    }
  }
  return null
}

/** Who strikes from out of the picture, and comes into it with that. */
export const flyingIn = (
  foe: Foe,
  seen: Corner,
  hero: Readonly<{ x: number; y: number }>,
): Coming | null => {
  if (kindOf(foe.kind).isBoss || !hurtsByTouch(foe)) return null
  const isHeld = foe.isGrounded || !!natureOf(foe).flies
  const { x, y, height, vx, vy } = foe
  const gravity = isHeld ? 0 : FOE_GRAVITY
  return comingFrom({ x, y, height, vx, vy, gravity }, seen, hero)
}

/** What of the room itself falls or rolls over whoever is there, and while it does what. */
const FALLING: Partial<Record<FurnitureName, readonly string[]>> = {
  chandelier: ["falls"],
  cheese: ["rolls", "falls"],
  flatIron: ["acts"],
  inkNib: ["falls"],
  toyRam: ["acts"],
}

/** The same for these. */
export const fallingIn = (
  { kind, state, x, y, wasX, wasY }: Piece,
  seen: Corner,
  hero: Readonly<{ x: number; y: number }>,
): Coming | null => {
  const [vx, vy] = [x - wasX, y - wasY]
  if (!FALLING[kind]?.includes(state) || (vx === 0 && vy === 0)) return null
  return comingFrom({ x, y, height: 0, vx, vy, gravity: 0 }, seen, hero)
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
    ...edgeAt(at, { x, y, scale }),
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
      const { grid, foes, pieces } = rooms[here]
      const coming = [
        ...shots.flatMap((shot) => comingFrom(shot, seen, hero, grid) ?? []),
        ...foes.flatMap(
          (foe) =>
            throwerAt(foe, seen, hero) ?? flyingIn(foe, seen, hero) ?? [],
        ),
        ...pieces.flatMap((piece) => fallingIn(piece, seen, hero) ?? []),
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
