import { Container } from "pixi.js"
import {
  type DishName,
  HIGH,
  leanOf,
  trayOf,
} from "@/src/sim/foes/butlerflyTray"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { mix } from "./between"
import { line } from "./glass/brush"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { createDish, dishGlass } from "./shots/dishes"

/** The tray of silver from its edge, as he holds it up. */
const edge: Glass = [
  {
    points: [-58, -6, 58, -6, 50, 5, -50, 5],
    colors: ["#c8d4f8"],
    light: 1.35,
    outer: 5,
    painted: {
      deep: "#4a4aa0",
      high: "#ffffff",
      round: 4,
      strokes: [line([-50, -2, 50, -2], 3, { paint: "#ffcf6a" })],
    },
  },
]

const himIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind }) => kind === "butlerfly")

type Shown = ReturnType<typeof createDish> & { name: DishName; fresh: number }

/**
 * What the Butlerfly has on his hand: as high as the rules say, and it leans the more, the
 * higher it is. Each dish jumps a little as it is caught.
 */
export const createTrayView = () => {
  const view = new Container()
  const flat = createPart(edge).view
  const tower = new Container()
  view.addChild(tower, flat)
  view.visible = false
  let shown: Shown[] = []
  let time = 0
  /** How hard it was knocked by a blow. */
  let rings = 0
  let leans = 0
  /** How far he has bent down under it. */
  let bends = 0

  const fill = (dishes: readonly DishName[]) => {
    const isSame = shown.every(({ name }, i) => dishes[i] === name)
    if (!isSame || shown.length > dishes.length) {
      for (const one of shown) one.view.destroy({ children: true })
      shown = []
    }
    for (const name of dishes.slice(shown.length)) {
      const one = { ...createDish(name), name, fresh: 1 }
      shown.push(one)
      tower.addChild(one.view)
    }
  }

  return {
    view,
    step(run: Run) {
      const him = himIn(run)
      if (him && run.events.some(({ type }) => type === "room"))
        preloadGlass([...dishGlass, edge])
      if (!him) return
      for (const event of run.events) {
        if (event.type === "foeHit" && event.foe === him.id) rings = 1
      }
      if (run.freeze > 0) return
      time += 1
      rings *= 0.86
      fill(trayOf(him).dishes)
      for (const one of shown) one.fresh *= 0.84
      // The nearer it is to coming down, the further and the faster it sways.
      const lean = leanOf(him)
      const wants =
        him.vx * -0.006 +
        Math.sin(time / (24 - 15 * lean)) * (0.02 + 0.13 * lean)
      leans += (wants - leans) * 0.16
      const isBent = him.attack === "lid" && him.mood !== "windup"
      bends += ((isBent ? 1 : 0) - bends) * 0.3
    },
    draw(run: Run, alpha: number) {
      const him = himIn(run)
      view.visible = !!him && him.attack !== "down"
      if (!him || !view.visible) return
      const x = mix(him.wasX, him.x, alpha) + him.facing * bends * 24
      const y = mix(him.wasY, him.y, alpha)
      const top = y - him.height + bends * 52
      // His hand is empty while what was on it is in the air.
      const { isBare } = trayOf(him)
      flat.visible = !isBare && him.cracks < 2
      flat.position.set(x, top + 2)
      flat.rotation = leans + Math.sin(time * 1.7) * rings * 0.08
      tower.position.set(x, top - 3)
      let high = 0
      shown.forEach(({ view: dish, name, fresh, draw }, i) => {
        // It bends like a reed: each one a little further out than the last.
        const off = high * leans + (high / 60) ** 2 * leans * 14
        const aside = Math.sin(i * 2.4) * 4
        dish.position.set(off + aside, -high - fresh * 22)
        dish.rotation = leans * (1 + i * 0.3) + Math.sin(time * 0.8 + i) * fresh * 0.3 // prettier-ignore
        draw(time)
        high += HIGH[name]
      })
    },
  }
}
