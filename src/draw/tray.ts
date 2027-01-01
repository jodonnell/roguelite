import { Container } from "pixi.js"
import {
  type DishName,
  HIGH,
  isFull,
  loadOf,
  trayOf,
} from "@/src/sim/foes/butlerflyTray"
import { hasServed } from "@/src/sim/foes/butlerfly"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { mix } from "./between"
import { line, ring } from "./glass/brush"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { createDish, dishGlass } from "./shots/dishes"

/** The tray of silver, from above. It is a shield to all who have sent nothing back. */
const tray: Glass = [
  {
    points: ring(0, 0, 58, 58).slice(0, 48),
    colors: ["#c8d4f8", "#a8b8ec"],
    light: 1.3,
    outer: 6,
    cut: (x, y) => (Math.hypot(x, y) > 42 ? 1 : 0),
    inner: 3.4,
    painted: {
      deep: "#4a4aa0",
      high: "#ffffff",
      round: 14,
      strokes: [
        line(ring(0, 0, 50), 3, { paint: "#ffcf6a" }),
        line([12, -32, 30, -14, 34, 8], 8, { paint: "light" }),
        line([-32, 4, -22, 24, -4, 34], 4, { strength: 0.5 }),
      ],
    },
  },
]
/** And from its edge, as he holds it up. */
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
  const shield = createPart(tray).view
  const flat = createPart(edge).view
  const tower = new Container()
  view.addChild(tower, flat, shield)
  view.visible = false
  let shown: Shown[] = []
  let time = 0
  /** How far he has lifted it, from 0 to 1. */
  let lifted = 0
  /** How far he has let it sink after he has served, from 0 to 1. */
  let sunk = 0
  /** How hard it was knocked by a blow. */
  let rings = 0
  let leans = 0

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
        preloadGlass([...dishGlass, tray, edge])
      if (!him) return
      for (const event of run.events) {
        if (event.type === "foeHit" && event.foe === him.id) rings = 1
      }
      if (run.freeze > 0) return
      time += 1
      rings *= 0.86
      const isUp = loadOf(him) > 0
      lifted += ((isUp ? 1 : 0) - lifted) * 0.3
      sunk += ((hasServed(him) ? 1 : 0) - sunk) * 0.3
      fill(trayOf(him).dishes)
      for (const one of shown) one.fresh *= 0.84
      const wants =
        him.vx * -0.006 +
        Math.sin(time / (isFull(him) ? 8 : 24)) * (isFull(him) ? 0.09 : 0.02)
      leans += (wants - leans) * 0.16
    },
    draw(run: Run, alpha: number) {
      const him = himIn(run)
      view.visible = !!him && him.attack !== "down"
      if (!him || !view.visible) return
      const x = mix(him.wasX, him.x, alpha)
      const y = mix(him.wasY, him.y, alpha)
      const top = y - him.height
      shield.visible = lifted < 0.5
      flat.visible = !shield.visible
      tower.visible = flat.visible
      const isAside =
        him.mood !== "idle" && him.mood !== "rest" && him.attack !== "napkin"
      // Down at his side it lies flat, and covers him no more.
      const ahead = (isAside ? 34 : 46) * (1 - sunk) + 30 * sunk
      shield.position.set(x + him.facing * ahead, y - 112 + 62 * sunk)
      const wide = 0.62 * (1 - lifted) + 0.12
      shield.scale.set(wide + 0.2 * sunk, 0.94 - 0.66 * sunk)
      shield.rotation = him.facing * 0.1 + Math.sin(time * 1.7) * rings * 0.16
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
