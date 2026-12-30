import { Graphics } from "pixi.js"
import type { Loot } from "@/src/sim/loot"
import type { Prop } from "@/src/sim/props"
import type { Shot } from "@/src/sim/shots"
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

const drawShot = (g: Graphics, shot: Shot, alpha: number) => {
  const { x, y: foot } = placeOf(shot, alpha)
  const y = foot - shot.height / 2
  switch (shot.look) {
    case "blot":
      g.circle(x - shot.vx * 1.6, y - shot.vy * 1.6, 9).fill("#5a3fc0")
      g.circle(x, y, 18).fill("#5a3fc0").stroke({ color: "#ffffff", width: 4 })
      break
    case "chip":
      g.poly([x - 20, y + 8, x, y - 20, x + 20, y + 6, x + 4, y + 18])
        .fill("#e0ad4c")
        .stroke({ color: "#ffffff", width: 4, join: "round" })
      break
    case "wave": {
      const way = Math.sign(shot.vx)
      g.moveTo(x - way * 60, foot)
        .quadraticCurveTo(x - way * 10, foot - 8, x - way * 6, foot - 66)
        .quadraticCurveTo(x + way * 40, foot - 50, x + way * 32, foot)
        .closePath()
        .fill("#ffcf6b")
        .stroke({ color: "#ffffff", width: 5, join: "round" })
      break
    }
    case "puddle": {
      // It shrinks before it goes out, so that it is seen when that is.
      const left = shot.lasts ? (shot.lasts - shot.age) / 50 : 1
      const big = Math.max(0.25, Math.min(1, shot.age / 8, left))
      g.ellipse(x, foot - 3, 34 * big, 9)
        .fill("#e98fa0")
        .stroke({ color: "#ffffff", width: 4 })
      for (const [aside, high] of [
        [-15, 26],
        [2, 42],
        [17, 24],
      ]) {
        const flicker = Math.sin(shot.age / 4 + aside + x) * 6
        const tip = foot - 4 - (high + flicker) * big
        g.moveTo(x + aside - 9 * big, foot - 4)
          .quadraticCurveTo(
            x + aside - 9 * big,
            foot - 18 * big,
            x + aside,
            tip,
          )
          .quadraticCurveTo(
            x + aside + 9 * big,
            foot - 18 * big,
            x + aside + 9 * big,
            foot - 4,
          )
          .closePath()
          .fill(aside === 2 ? "#ffd24d" : "#ff7a2e")
      }
      break
    }
    case "firefly":
      g.circle(x, y, 26).fill({ color: "#d9ff7a", alpha: 0.35 })
      g.circle(x, y, 11).fill("#f4ffd0")
      break
  }
}

/** Jars, chests, gold and all that flies. */
export const createThingsView = (): ThingsView => {
  const view = new Graphics()
  return {
    view,
    draw(run, alpha) {
      const { props, loot } = run.rooms[run.at]
      view.clear()
      for (const prop of props) drawProp(view, prop)
      for (const one of loot) drawLoot(view, one, alpha)
      for (const shot of run.shots) drawShot(view, shot, alpha)
    },
  }
}
