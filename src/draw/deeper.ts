import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { line } from "./glass/brush"
import { bricks, fan, strips } from "./glass/cuts"
import { chevron } from "./glass/doors"
import { createHalo } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { arch, box, ellipse } from "./glass/shapes"
import { looksOf } from "./parts"

/*
 * The gate that opens in the hall of a lord who has fallen. Beside it, the wall is a
 * window onto the stairs of the next part of the castle, in the light that is there.
 * It is painted for a way out at the right, whose sill is at (0, 0), and mirrored.
 */

const DOOR = { width: CELL, height: 3 * CELL }
const ARCH = { x: -186, width: 268, height: 408 }
const STONES = ["#c98a4a", "#dca25a", "#b87a48", "#e0b068"]
const GILT = ["#ffcf6a", "#ffe09a", "#f4b84c"]
const STEPS = 6
const STAIR = { from: -290, to: -84, rise: 34 }
/** It rises out of the floor in so many steps, and is brightest as it does. */
const RISES = 44
const GLARES = 70

/** Stairs that go up to the door, away from who looks at them. */
const stairs = (colors: readonly string[]): Glass =>
  Array.from({ length: STEPS }, (_, i) => {
    const wide = (STAIR.to - STAIR.from) / STEPS
    const x = STAIR.from + i * wide
    return {
      points: box(x, -(i + 1) * STAIR.rise, wide, (i + 1) * STAIR.rise),
      colors,
      isSharp: true,
      light: 0.62 + 0.06 * i,
      outer: 4,
      inner: 2,
      cut: bricks(wide, STAIR.rise, 3),
    }
  })

const gate = (part: number): Glass => {
  const { light, glass } = looksOf(part)
  const { x, width, height } = ARCH
  const sun = { x: STAIR.to + 6, y: -STEPS * STAIR.rise - 60 }
  return [
    {
      points: arch(x, 0, width + 52, height + 28),
      colors: STONES,
      isSharp: true,
      light: 0.86,
      outer: 6,
      inner: 3,
      cut: fan(x, -height + width / 2, 26, [width / 2 + 8]),
      painted: { deep: "#6c3a34", high: "#fff0c8", round: 8, hatch: 0.1 },
    },
    {
      points: arch(x, 0, width, height),
      colors: light,
      isSharp: true,
      light: 0.96,
      outer: 6,
      inner: 2.4,
      cut: fan(sun.x, sun.y, 22, [70, 150, 240]),
    },
    {
      points: ellipse(sun.x - 24, sun.y - 10, 40, 40, 24),
      colors: ["#fff8dc", "#fff0c0"],
      light: 1.5,
      outer: 4,
      inner: 2,
      cut: fan(sun.x - 24, sun.y - 10, 7),
    },
    ...stairs(glass),
    {
      // The key stone, with an arrow that says where to
      points: [
        x - 34,
        -height - 44,
        x + 34,
        -height - 44,
        x + 24,
        -height + 22,
        x - 24,
        -height + 22,
      ],
      colors: GILT,
      isSharp: true,
      light: 1.1,
      outer: 5.5,
      cut: strips(0, 23),
      painted: {
        deep: "#8a5030",
        high: "#fff8dc",
        round: 7,
        strokes: [
          line([x - 14, -height - 24, x + 10, -height - 11], 5),
          line([x + 10, -height - 11, x - 14, -height + 2], 5),
        ],
      },
    },
    {
      points: box(0, -DOOR.height, DOOR.width, DOOR.height),
      colors: light,
      isSharp: true,
      light: 1.2,
      outer: 5,
      inner: 2,
      cut: fan(DOOR.width, -DOOR.height / 2, 14),
    },
    ...[6, 35].map((from) => ({
      points: chevron(from, 66, 24, 14).flatMap(([inside, aside]) => [
        DOOR.width - inside,
        -DOOR.height / 2 + aside,
      ]),
      colors: ["#fffbe8", "#fff4cc"],
      isSharp: true,
      light: 1.5,
      outer: 4,
      inner: 1.6,
      cut: strips(Math.PI / 2, 66),
    })),
    {
      points: box(-14, -DOOR.height - 30, DOOR.width + 14, 30),
      colors: GILT,
      isSharp: true,
      light: 1,
      outer: 5.5,
      inner: 3,
      cut: strips(0, 27),
      painted: { deep: "#8a5030", high: "#fff8dc", round: 7 },
    },
  ]
}

const gates = new Map<number, Glass>()
const gateTo = (part: number): Glass => {
  const glass = gates.get(part) ?? gate(part)
  gates.set(part, glass)
  return glass
}

export const createDeeperView = () => {
  const view = new Container()
  /** Which way is shown, by the step in which its part began. */
  let shownFor: number | null = null
  let prepared: number | null = null
  let age = 0
  let isShown = false
  let draw = () => {}

  const show = (run: Run) => {
    const { way } = run
    if (!way) return
    const glass = gateTo(run.part + 1)
    const isLeft = way.side === "left"
    const halo = createHalo(glass)
    halo.blendMode = "add"
    const body = new Container({ children: [halo, createPart(glass).view] })
    const top = ARCH.height + 80
    const edge = new Graphics()
      .rect(ARCH.x - ARCH.width / 2, -3, ARCH.width / 2 - ARCH.x + CELL, 6)
      .fill("#fff6c8")
    edge.blendMode = "add"
    const mask = new Graphics()
      .rect(ARCH.x - ARCH.width, 0, ARCH.width * 1.5 - ARCH.x, top)
      .fill("#ffffff")
    const all = new Container({ children: [body, edge, mask] })
    body.mask = mask
    all.scale.x = isLeft ? -1 : 1
    all.position.set(isLeft ? way.box.right : way.box.left, way.box.bottom)
    view.addChild(all)
    draw = () => {
      const up = 1 - (1 - Math.min(1, age / RISES)) ** 2.2
      mask.y = -top * up
      edge.y = -top * up
      edge.alpha = up < 1 ? 0.9 : 0
      const glare = Math.max(0, 1 - age / GLARES)
      halo.alpha = 0.3 + 0.7 * glare + 0.08 * Math.sin(age / 30)
      halo.tint = looksOf(run.part + 1).light[0]
    }
    draw()
  }

  const clear = () => {
    for (const child of view.removeChildren()) child.destroy({ children: true })
    draw = () => {}
    isShown = false
  }

  return {
    view,
    step(run: Run) {
      if (shownFor !== run.began) {
        shownFor = run.began
        clear()
      }
      // It is painted while the lord is still there.
      const isHall = run.at === run.castle.boss
      if (isHall && run.part < run.last && prepared !== run.part) {
        prepared = run.part
        preloadGlass([gateTo(run.part + 1)])
      }
      view.visible = isHall
      if (!run.way?.isOpen || !isHall || run.freeze > 0) return
      if (!isShown) {
        isShown = true
        age = 0
        show(run)
      }
      age += 1
      draw()
    },
  }
}
