import { Container, Graphics } from "pixi.js"
import { mix, placeOf } from "@/src/draw/between"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createHalo } from "@/src/draw/glass/halo"
import { createPart } from "@/src/draw/glass/part"
import { INK } from "@/src/draw/look"
import { countOf, SOME, WHOLE } from "@/src/sim/gear"
import type { Run } from "@/src/sim/state"
import { SET_COLORS } from "../colors"
import { bow, kiteOf } from "../sets/kiteWeather"

/*
 * The kite of Kite Weather, on its string. It hangs about while the hero stands, pulls
 * while it is in the air, and shines while there is one more jump in it.
 */

const sail: Glass = [kiteOf(0, 0, 1)]
export const kiteGlass = [sail, bow]

const BOWS = 3
const APART = 34
/** Where it is in the air and on the ground, from the feet of the hero. */
const IN_AIR = { x: 92, y: -262 }
const AT_REST = { x: 104, y: -196 }
/** Farther off than this the hero has gone through a door. */
const LOST = 900

type Point = { x: number; y: number; vx: number; vy: number }
const pointAt = (x: number, y: number): Point => ({ x, y, vx: 0, vy: 0 })

export const createKiteView = () => {
  const string = new Graphics()
  const halo = createHalo(sail, 46)
  halo.tint = SET_COLORS.kiteWeather[0]
  const kite = new Container({ children: [halo, createPart(sail).view] })
  const bows = Array.from({ length: BOWS }, () => {
    const { view } = createPart(bow)
    view.scale.set(0.62)
    return view
  })
  const view = new Container({ children: [string, ...bows, kite] })
  const at = pointAt(0, 0)
  const tail = bows.map(() => pointAt(0, 0))
  let side = 1
  let high = 0
  let shine = 0
  let isNew = true

  const place = (x: number, y: number) => {
    Object.assign(at, pointAt(x, y))
    tail.forEach((one, i) => {
      Object.assign(one, pointAt(x, y + 60 + i * APART))
    })
  }

  return {
    view,
    step(run: Run) {
      const { hero, stats, gear } = run
      const count = countOf(gear.worn, "kiteWeather")
      view.visible = count >= SOME && !run.ending
      if (!view.visible) {
        isNew = true
        return
      }
      side += (hero.facing - side) * 0.12
      high += ((hero.isGrounded ? 0 : 1) - high) * 0.14
      const hasLift = count >= WHOLE && hero.airJumps > stats.airJumps
      shine += ((hasLift ? 1 : 0) - shine) * 0.3
      const sway = Math.sin(run.step * 0.045) * 10
      const x = hero.x - side * mix(AT_REST.x, IN_AIR.x, high) + sway
      const y =
        hero.y + mix(AT_REST.y, IN_AIR.y, high) + Math.sin(run.step * 0.07) * 6
      if (isNew || Math.hypot(at.x - x, at.y - y) > LOST) place(x, y)
      isNew = false
      at.vx = (at.vx + (x - at.x) * 0.05) * 0.76
      at.vy = (at.vy + (y - at.y) * 0.05) * 0.76
      at.x += at.vx
      at.y += at.vy
      // Each bow is drawn along by the one before it.
      let before: Point = { ...at, y: at.y + 44 }
      tail.forEach((one, i) => {
        one.x += Math.sin(run.step * 0.13 - i * 1.1) * 0.9
        one.y += 1.6
        const [right, down] = [one.x - before.x, one.y - before.y]
        const far = Math.hypot(right, down) || 1
        const held = Math.min(1, APART / far)
        one.x = before.x + right * held
        one.y = before.y + down * held
        before = one
      })
    },
    draw(run: Run, alpha: number) {
      if (!view.visible) return
      const { x, y } = placeOf(run.hero, alpha)
      const [kx, ky] = [at.x + at.vx * alpha, at.y + at.vy * alpha]
      kite.position.set(kx, ky)
      kite.scale.set(mix(0.62, 0.74, high))
      // It leans the way that it is drawn.
      kite.rotation = side * 0.32 + Math.max(-0.5, Math.min(0.5, at.vx * 0.04))
      halo.alpha = shine * (0.75 + 0.25 * Math.sin(run.step * 0.3))
      view.alpha = mix(0.8, 1, high)
      const hand = { x: x + side * 8, y: y - run.hero.height * 0.55 }
      const slack = mix(34, 4, high)
      string.clear()
      const draw = (width: number, color: string) => {
        string.moveTo(hand.x, hand.y)
        const [mx, my] = [(hand.x + kx) / 2, (hand.y + ky) / 2 + slack]
        string.quadraticCurveTo(mx, my, kx, ky)
        string.moveTo(kx, ky + 44)
        for (const one of tail) string.lineTo(one.x, one.y)
        string.stroke({ width, color, cap: "round", join: "round" })
      }
      draw(7, INK)
      draw(3, "#fff4d8")
      bows.forEach((one, i) => {
        one.position.set(tail[i].x, tail[i].y)
        one.rotation = 0.5 * Math.sin(run.step * 0.13 - i * 1.1)
      })
    },
  }
}
