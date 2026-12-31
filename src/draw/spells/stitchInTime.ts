import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { foeById } from "@/src/sim/spells/spell"
import type { Run } from "@/src/sim/state"
import { placeOf, smooth } from "../between"
import { line, spot } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { INK } from "../look"
import { glowing, type SpellLook } from "./look"

const THREAD = ["#ffd9f4", "#ff9ae0"]
const STEEL = "#dfe8ff"
/** What holds it: the spool, and the eye of the needle. */
const WOOD = { deep: "#6a2c50", high: "#ffe0a8", round: 6 }

/** It points to the right. */
const needle: Glass = [
  {
    points: [
      46, 0, 12, 4.5, -26, 7, -40, 5.5, -45, 0, -40, -5.5, -26, -7, 12, -4.5,
    ],
    colors: [STEEL],
    light: 1.45,
    outer: 4.5,
    painted: {
      deep: "#5a62b8",
      high: "#ffffff",
      round: 5,
      strokes: [spot(ellipse(-31, 0, 7, 2.4, 10), "ink", { soft: 0.4 })],
    },
  },
]

const disc = (y: number): Shape => ({
  points: [-25, y - 6, 25, y - 6, 28, y, 25, y + 6, -25, y + 6, -28, y],
  colors: ["#e8a860"],
  light: 1.1,
  outer: 4,
  painted: WOOD,
})
/** A spool of thread, with the needle stuck through it. */
const emblem: Glass = [
  {
    points: [-20, -24, 20, -24, 17, 0, 20, 24, -20, 24, -17, 0],
    colors: [THREAD[1], "#ffb4e8"],
    light: 1.15,
    outer: 4,
    cut: (x) => (x < 3 ? 0 : 1),
    painted: {
      deep: "#8a3aa8",
      high: "#fff0fc",
      round: 10,
      strokes: [-17, -10, -3, 4, 11, 18].map((y) =>
        line([-19, y - 2, 0, y + 1, 19, y - 3], 2.4, { strength: 0.7 }),
      ),
    },
  },
  disc(-28),
  disc(28),
  ...needle.map(({ points, painted, ...shape }) => {
    const [across, down] = [Math.cos(-0.75) * 0.92, Math.sin(-0.75) * 0.92]
    const turned = (from: readonly number[]) =>
      from.map((at, i) =>
        i % 2
          ? from[i - 1] * down + at * across
          : at * across - from[i + 1] * down,
      )
    return {
      ...shape,
      points: turned(points),
      painted: {
        ...painted,
        strokes: painted?.strokes?.map((stroke) => ({
          ...stroke,
          points: turned(stroke.points),
        })),
      },
    }
  }),
]

type Place = Readonly<{ x: number; y: number }>

/** Where the thread goes through a foe: under its face, which has to be seen. */
const middleOf = (foe: Foe, alpha: number): Place => {
  const { x, y } = placeOf(foe, alpha)
  return { x, y: y - Math.min(foe.height * 0.24, 60) }
}

/** Points on a thread that hangs between two places. */
const hangs = (from: Place, to: Place, sag: number): Place[] =>
  Array.from({ length: 13 }, (_, i) => {
    const part = i / 12
    return {
      x: from.x + (to.x - from.x) * part,
      y: from.y + (to.y - from.y) * part + 4 * sag * part * (1 - part),
    }
  })

const stroke = (pen: Graphics, points: readonly Place[], isSewn: boolean) => {
  const [first, ...rest] = points
  for (const [color, width] of [
    [INK, 9],
    [THREAD[1], 5],
  ] as const) {
    pen.moveTo(first.x, first.y)
    for (const { x, y } of rest) pen.lineTo(x, y)
    pen.stroke({ color, width, cap: "round", join: "round" })
  }
  if (!isSewn) return
  // Stitches across it, as somebody was in a hurry.
  for (let i = 1; i < points.length - 1; i += 2) {
    const [a, b] = [points[i], points[i + 1]]
    const long = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const [x, y] = [(-(b.y - a.y) / long) * 9, ((b.x - a.x) / long) * 9]
    const lean = i % 4 === 1 ? 5 : -5
    pen
      .moveTo(a.x + x + lean, a.y + y)
      .lineTo(a.x - x - lean, a.y - y)
      .stroke({ color: INK, width: 7, cap: "round" })
      .moveTo(a.x + x + lean, a.y + y)
      .lineTo(a.x - x - lean, a.y - y)
      .stroke({ color: THREAD[0], width: 3.4, cap: "round" })
  }
}

/** Where it goes in: a cross of two stitches. */
const cross = (pen: Graphics, { x, y }: Place, size: number) => {
  for (const [color, width] of [
    [INK, 9],
    [THREAD[0], 5],
  ] as const) {
    pen
      .moveTo(x - size, y - size)
      .lineTo(x + size, y + size)
      .moveTo(x + size, y - size)
      .lineTo(x - size, y + size)
      .stroke({ color, width, cap: "round" })
  }
}

const LASTS = 420
const FRAYS = 60

const placesOf = (run: Run, struck: readonly number[], alpha: number) =>
  struck.flatMap((id) => {
    const foe = foeById(run, id)
    return foe ? [{ foe, ...middleOf(foe, alpha) }] : []
  })

export const stitchInTime: SpellLook = {
  emblem,
  colors: [...THREAD, STEEL],
  light: [1, 0.7, 0.95],
  pictures: [needle],
  create() {
    const pen = new Graphics()
    const sharp = glowing(needle, THREAD[0], 20)
    const view = new Container({ children: [pen, sharp] })
    /** How hard the thread was pulled at last. It twangs. */
    let twang = 0
    let healths = ""
    let last = 0
    return {
      view,
      draw(thing, time, { run, alpha }) {
        const { look, struck, way, height } = thing
        const isFlying = look === "needle"
        // It is drawn in the places of the room.
        pen.position.set(-view.x, -view.y)
        pen.clear()
        const places = placesOf(run, struck, alpha)
        sharp.visible = isFlying
        sharp.y = -height / 2
        sharp.rotation = way
        if (isFlying) {
          const { x, y } = placeOf(run.hero, alpha)
          const tip = {
            x: view.x - Math.cos(way) * 34,
            y: view.y - height / 2 - Math.sin(way) * 34,
          }
          const all = [{ x, y: y - run.hero.height / 2 }, ...places, tip]
          for (let i = 1; i < all.length; i += 1) {
            stroke(pen, hangs(all[i - 1], all[i], 16), false)
          }
          for (const place of places) cross(pen, place, 11)
          return
        }
        const now = (thing.healths ?? []).join()
        if (healths !== now) twang = healths ? 1 : 0
        healths = now
        twang *= Math.exp(-Math.max(0, time - last) / 9)
        last = time
        const shaken = Math.sin(time * 1.7) * 20 * twang
        const left = smooth((LASTS - time) / FRAYS)
        pen.alpha = left < 1 && Math.floor(time / 5) % 2 ? 0.45 : 1
        for (let i = 1; i < places.length; i += 1) {
          const [from, to] = [places[i - 1], places[i]]
          const far = Math.hypot(to.x - from.x, to.y - from.y)
          stroke(pen, hangs(from, to, Math.min(46, far * 0.1) + shaken), true)
        }
        for (const place of places) {
          cross(pen, place, 11 + 7 * twang)
          if (places.length > 1) continue
          // Whoever is alone is sewn to its own shadow.
          const { foe } = place
          const ground = placeOf(foe, alpha)
          const wide = foe.width * 0.62
          pen
            .ellipse(ground.x, ground.y, wide, 10)
            .fill({ color: "#5a2c90", alpha: 0.75 })
            .stroke({ color: INK, width: 3 })
          const steps = Array.from({ length: 7 }, (_, i) => ({
            x: ground.x + ((i - 3) / 3) * wide * 0.86,
            y: ground.y + (i % 2 ? 7 : -9),
          }))
          stroke(pen, steps, false)
          stroke(pen, hangs(place, ground, shaken), true)
        }
      },
    }
  },
}
