import { Container } from "pixi.js"
import { OPENING } from "@/src/session/opening"
import { mix } from "../between"
import { cutGlass } from "../furniture/cutGlass"
import { fan } from "../glass/cuts"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"

/** It has no house yet, and is looking for one. */

const ORANGE = ["#f08a34", "#e07a3c", "#ff9c48"]

const leg = cutGlass((cut) => {
  cut(limb([0, 0, 16, -8, 26, 14], [5, 5, 3]), {
    colors: ORANGE,
    light: 1.05,
    lead: 4,
  })
})
const claw = cutGlass((cut) => {
  cut(limb([0, 0, 16, -14], [5, 6]), { colors: ORANGE, light: 1.05, lead: 4 })
  cut(
    [
      12, -12, 8, -34, 20, -48, 24, -34, 30, -32, 40, -44, 44, -26, 32, -8, 20,
      -4,
    ],
    { colors: ["#ff7a54", "#f05a3c"], light: 1.15, isSoft: true, lead: 5 },
  )
})
const body = cutGlass((cut) => {
  for (const x of [-12, 12]) {
    cut(limb([x, -26, x * 1.25, -46], [4, 4]), {
      colors: ORANGE,
      light: 1.05,
      lead: 4,
    })
    cut(ellipse(x * 1.3, -52, 10, 11, 14), {
      colors: ["#5ae8c0"],
      light: 1.5,
      lead: 4,
    })
    cut(ellipse(x * 1.3, -51, 4, 5, 8), {
      colors: ["#1b1238"],
      light: 0.3,
      lead: 1,
    })
  }
  cut(ellipse(0, -14, 36, 24, 24), {
    colors: ORANGE,
    light: 1.1,
    cut: fan(0, -6, 9),
    lead: 6,
  })
  cut(limb([-10, -8, 0, -4, 10, -8], [2, 3, 2]), {
    colors: ["#1b1238"],
    light: 0.3,
    lead: 1,
  })
})

/** Its way up, over the right side of the castle. The last is under the bell. */
const WAY = [
  [1960, 884, 0],
  [1330, 838, 0],
  [1310, 790, -1.4],
  [1306, 640, -1.4],
  [1236, 520, -0.7],
  [1150, 600, 0.6],
  [1138, 520, -1.4],
  [1070, 508, -0.2],
  [1052, 470, -0.9],
] as const
const HALF = 1

const clamp = (value: number) => Math.max(0, Math.min(1, value))

export const createCrab = () => {
  const legs = [-1, 1].flatMap((side) =>
    [0, 1, 2].map((i) => {
      const one = createPart(leg).view
      one.position.set(side * (14 + i * 7), -8)
      return { one, side, i }
    }),
  )
  const claws = [-1, 1].map((side) => {
    const one = createPart(claw).view
    one.position.set(side * 26, -18)
    one.scale.x = side
    return { one, side }
  })
  const trunk = createPart(body).view
  const view = new Container({
    children: [
      ...legs.map(({ one }) => one),
      trunk,
      ...claws.map(({ one }) => one),
    ],
  })
  return {
    view,
    /** Its way goes under the bell in the end. */
    draw(steps: number, bell: Readonly<{ x: number; y: number }>) {
      const { comes, climbs, arrives, hides } = OPENING
      view.visible = steps > comes && steps < hides + 16
      if (!view.visible) return
      const first = clamp((steps - comes) / (climbs - comes))
      const second = clamp((steps - climbs) / (arrives - climbs))
      const part = first < 1 ? first : HALF + second * (WAY.length - 1 - HALF)
      const from = Math.min(WAY.length - 2, Math.floor(part))
      const [a, b] = [WAY[from], WAY[from + 1]]
      const by = part - from
      const leap = clamp((steps - hides) / 14)
      view.position.set(
        mix(mix(a[0], b[0], by), bell.x, leap),
        mix(mix(a[1], b[1], by), bell.y, leap) - Math.sin(leap * Math.PI) * 60,
      )
      view.rotation = leap > 0 ? leap * -5 : mix(a[2], b[2], by)
      view.scale.set(1 - leap * 0.45)
      const isGoing = second < 1
      const run = steps * (isGoing ? 0.75 : 0)
      legs.forEach(({ one, side, i }) => {
        one.scale.x = side
        one.rotation = Math.sin(run + i * 2.1 + side) * 0.42 * side
      })
      trunk.y = isGoing ? Math.abs(Math.sin(run)) * -4 : 0
      // On top it looks to the one side and to the other, and claps its claws.
      const looks = isGoing ? 0 : Math.sin(((steps - arrives) / 22) * Math.PI)
      trunk.x = looks * 5
      for (const { one, side } of claws) {
        const clap = isGoing ? 0.12 : 0.3
        one.rotation = side * Math.sin(steps * (isGoing ? 0.3 : 0.7)) * clap
      }
    },
  }
}
