import { Graphics } from "pixi.js"
import type { Loot } from "@/src/sim/loot"
import type { Prop } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { INK } from "./look"

type ThingsView = Readonly<{
  view: Graphics
  draw: (run: Run, alpha: number) => void
}>

const drawProp = (g: Graphics, { kind, x, y }: Prop) => {
  if (kind === "jar") {
    g.moveTo(x - 16, y - 58)
      .quadraticCurveTo(x - 36, y - 26, x - 18, y)
      .lineTo(x + 18, y)
      .quadraticCurveTo(x + 36, y - 26, x + 16, y - 58)
      .closePath()
      .fill("#c98f5e")
      .stroke({ color: INK, width: 5, join: "round" })
    g.roundRect(x - 21, y - 66, 42, 12, 4).fill("#f1e2c2")
    return
  }
  g.roundRect(x - 45, y - 62, 90, 62, 12)
    .fill("#a4683a")
    .stroke({ color: INK, width: 6 })
  g.rect(x - 45, y - 40, 90, 8).fill("#f0c24f")
  g.roundRect(x - 9, y - 46, 18, 24, 4).fill("#f0c24f")
}

const drawLoot = (g: Graphics, loot: Loot, alpha: number) => {
  const { x, y } = placeOf(loot, alpha)
  if (loot.look === "coin") {
    // It turns, each in its own time.
    const wide = 5 + 8 * Math.abs(Math.sin((loot.age + loot.vx * 9) / 9))
    const big = loot.value > 9 ? 1.4 : 1
    g.ellipse(x, y - 13, wide * big, 13 * big)
      .fill("#ffd24d")
      .stroke({ color: "#7c5312", width: 3 })
    return
  }
  g.roundRect(x - 20, y - 26, 40, 26, 8)
    .fill("#e8a13c")
    .stroke({ color: INK, width: 4 })
  g.roundRect(x - 20, y - 32, 40, 12, 6).fill("#fff0c4")
}

/** Jars, chests and gold. */
export const createThingsView = (): ThingsView => {
  const view = new Graphics()
  return {
    view,
    draw(run, alpha) {
      const { props, loot } = run.rooms[run.at]
      view.clear()
      for (const prop of props) drawProp(view, prop)
      for (const one of loot) drawLoot(view, one, alpha)
    },
  }
}
