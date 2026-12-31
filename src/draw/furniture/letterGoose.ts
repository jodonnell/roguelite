import { Container } from "pixi.js"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"

const PAPER = ["#f6ecd2", "#eaddba", "#fff6e2"]
const SHADE = ["#c9bfe0", "#b8add6"]
const INK = ["#6a78b8"]

/** All folds are straight, as it is of paper. It looks to the right, and sits on 0. */
const body = cutGlass((cut) => {
  cut([-40, -26, -8, -30, 20, -22, 10, 0, -18, 0], {
    colors: PAPER,
    light: 0.88,
    cut: (x, y) => (x * 0.5 + y < -20 ? 0 : 1),
    lead: 4,
  })
  // The seal that nobody broke
  cut(ellipse(4, -15, 6, 6, 10), { colors: ["#4fa0c8"], light: 0.9, lead: 3 })
})
const neck = cutGlass((cut) => {
  cut([8, -20, 20, -22, 27, -56, 18, -60], {
    colors: PAPER,
    light: 0.95,
    lead: 4,
  })
  cut([16, -52, 20, -66, 34, -62, 30, -51], {
    colors: PAPER,
    light: 1,
    lead: 4,
  })
  cut([33, -62, 50, -53, 30, -52], { colors: ["#f0b050"], light: 1, lead: 3 })
})
/** It is folded out from its root, at 0, 0. */
const wing = cutGlass((cut) => {
  cut([-16, 0, 14, 0, -14, -44, -40, -56], {
    colors: PAPER,
    light: 1,
    cut: (x, y) => Math.floor((x - y * 0.6) / 13),
    lead: 4,
  })
  cut([-22, -18, -4, -18, -10, -26, -27, -26], {
    colors: INK,
    light: 0.7,
    lead: 1.5,
  })
})
const farWing = cutGlass((cut) =>
  cut([-16, 0, 14, 0, -6, -44, -30, -56], {
    colors: SHADE,
    light: 0.75,
    lead: 4,
  }),
)

export const letterGoose: FurnitureLook = {
  glasses: [body, neck, wing, farWing],
  create(piece) {
    const parts = {
      far: createPart(farWing).view,
      body: createPart(body).view,
      neck: createPart(neck).view,
      wing: createPart(wing).view,
    }
    parts.wing.position.set(-6, -24)
    parts.far.position.set(0, -26)
    parts.neck.pivot.set(12, -20)
    parts.neck.position.set(12, -20)
    const view = new Container({
      children: [parts.far, parts.body, parts.neck, parts.wing],
    })
    let time = piece.id * 37
    return {
      view,
      step: () => {
        time += 1
      },
      draw(run, alpha) {
        const x = piece.wasX + (piece.x - piece.wasX) * alpha
        const y = piece.wasY + (piece.y - piece.wasY) * alpha
        view.position.set(x, y)
        view.visible = piece.state !== "gone"
        const flies = piece.state === "flies"
        const way = flies ? Math.sign(piece.vx) : run.hero.x < x ? -1 : 1
        view.scale.set(way * 1.15, 1.15)
        const beat = Math.sin(time * 0.62)
        parts.wing.scale.y = flies ? beat * 1.25 : -0.32
        parts.far.scale.y = flies ? beat * 1.1 : -0.25
        // It tucks its head in, and looks up now and then.
        const looksUp = !flies && time % 260 < 70
        parts.neck.rotation = flies ? 0.5 : looksUp ? -0.06 : 0.16
        parts.neck.scale.y = flies || looksUp ? 1 : 0.72
        view.rotation = flies ? way * -0.35 : 0
      },
    }
  },
}
