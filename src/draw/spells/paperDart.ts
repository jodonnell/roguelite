import { Container, Graphics } from "pixi.js"
import { eyes } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { drawArc } from "../glass/arcs"
import { glowing, popIn, type SpellLook } from "./look"

const PAPER = ["#fff6df", "#ffe9bb", "#ffffff"]
const BLUE = "#7aa8ff"

/** It flies to the right, with 0, 0 in its middle, and still looks where it goes. */
const dart: Glass = [
  // The far wing, the keel and the near wing.
  {
    points: [78, 0, -40, -40, -62, -30, -30, -4],
    colors: ["#ffe9bb", BLUE],
    isSharp: true,
    light: 1.05,
    cut: (x, y) => (y < -0.3 * (78 - x) + 2 && x < -14 ? 1 : 0),
  },
  {
    points: [78, 0, -30, 2, -44, 34, -22, 30],
    colors: ["#e8c98a", "#f5dcaa"],
    isSharp: true,
    light: 0.95,
    cut: (x) => (x < 4 ? 0 : 1),
  },
  {
    points: [78, 0, -30, -8, -72, 14, -44, 20, -26, 4],
    colors: [PAPER[2], BLUE, PAPER[0]],
    isSharp: true,
    light: 1.3,
    cut: (x) => (x < -48 ? 0 : x < -34 ? 1 : 2),
  },
  ...eyes(
    {
      at: [
        [16, -9],
        [34, -7],
      ],
      size: 7,
    },
    "calm",
  ),
]
/** The same, for lecterns: on its way up, and with fewer folds. */
const emblem: Glass = [
  {
    points: [42, -34, -40, -20, -26, 0],
    colors: ["#ffe9bb"],
    isSharp: true,
    light: 1.3,
    outer: 4,
  },
  {
    points: [42, -34, -8, 10, -14, 36, 4, 22],
    colors: ["#e8c98a"],
    isSharp: true,
    light: 1.1,
    outer: 4,
  },
  {
    points: [42, -34, -26, 0, -14, 8, 6, 40, 18, 26],
    colors: ["#ffffff", BLUE],
    isSharp: true,
    light: 1.35,
    outer: 4,
    cut: (x, y) => (y > x * 0.4 + 14 ? 1 : 0),
  },
]

/** So many panes of paper hang in the air behind it. */
const TRAIL = 7

export const paperDart: SpellLook = {
  emblem,
  colors: [...PAPER, BLUE],
  light: [0.75, 0.85, 1],
  pictures: [dart],
  create() {
    const flying = glowing(dart, "#cfe0ff")
    const trail = new Graphics()
    const view = new Container({ children: [trail, flying] })
    let places: { x: number; y: number }[] = []
    let isLeft = false
    return {
      view,
      draw({ look, way, height, reach, facing }, time) {
        flying.visible = look === "dart"
        trail.clear()
        const middle = -height / 2
        if (look !== "dart") {
          // Paper fans out inside of the blow, for as long as it can still hit.
          const ahead = facing > 0 ? 0 : Math.PI
          const open = Math.min(1, time / 8)
          drawArc(trail, {
            x: 0,
            y: middle,
            inner: reach * 0.42,
            outer: reach * (0.5 + 0.2 * open),
            from: ahead - open,
            to: ahead + open * 0.8,
            count: 6,
            filled: 0.78,
            colors: [PAPER[2], BLUE, PAPER[1]],
          })
          return
        }
        flying.y = middle
        flying.rotation = way
        // It never flies on its back.
        if (Math.abs(Math.cos(way)) > 0.1) isLeft = Math.cos(way) < 0
        const big = 0.82 * (0.4 + 0.6 * popIn(time, 6))
        const roll = 1 + Math.sin(time * 0.35) * 0.09
        flying.scale.set(big, (isLeft ? -big : big) * roll)
        places = [{ x: view.x, y: view.y + middle }, ...places]
        const newest = places[0]
        let far = 0
        const kept: typeof places = []
        for (const [i, place] of places.entries()) {
          const before = places[i - 1] ?? newest
          far += Math.hypot(place.x - before.x, place.y - before.y)
          if (far < 260) kept.push(place)
        }
        places = kept
        for (let i = 1; i <= TRAIL; i += 1) {
          const at = Math.floor((i / TRAIL) * (places.length - 1))
          const place = places[at]
          if (at < 2) continue
          const size = 13 * (1 - i / (TRAIL + 1.5)) + 3
          const [x, y] = [place.x - view.x, place.y - view.y]
          const turn = time * 0.2 + i * 1.7
          const corners = [0, 1, 2].flatMap((corner) => [
            x + Math.cos(turn + corner * 2.1) * size,
            y + Math.sin(turn + corner * 2.1) * size,
          ])
          trail
            .poly(corners)
            .fill([...PAPER, BLUE][i % 4])
            .stroke({ color: "#2b2433", width: 2.5, join: "round" })
        }
      },
    }
  },
}
