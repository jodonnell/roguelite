import { Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { HOTTEST, landingOf } from "@/src/sim/weapons/ways/pancake"
import { mix, placeOf } from "../../between"
import { createHalo } from "../../glass/halo"
import { createPart } from "../../glass/part"
import { createStreaks } from "../../glass/streaks"
import { INK } from "../../look"
import type { Scene, WeaponLook } from "../weapon"
import { cakeGlass } from "./pancakeGlass"

const SCALE = 0.78
const COOL = ["#fff0c0", "#ffd070", "#f0b050"]
const HOT = ["#fff8d0", "#ffc040", "#ff9a30"]
const HALF_TRAIL = 20

const create = (): Scene => {
  const behind = new Container()
  const before = new Container()
  const streaks = createStreaks()
  const mark = new Graphics()
  const cake = createPart(cakeGlass)
  const halo = createHalo(cakeGlass, 34)
  halo.tint = "#ffa030"
  const flying = new Container({ children: [halo, cake.view] })
  behind.addChild(mark, streaks.view)
  before.addChild(flying)
  let lastStep = -1
  let time = 0
  let spin = 0
  let wasSpin = 0
  /** It is squashed as it lands, or is struck. */
  let flat = 0
  let isFlying = false
  let landing: { x: number; y: number } | null = null

  const leaveLight = (run: Run) => {
    const { craft } = run.hero
    if (craft?.of !== "pancake" || !craft.cake || craft.cake.isDown) return
    const { x, y, vx, vy, height, age } = craft.cake
    const speed = Math.hypot(vx, vy)
    if (speed < 1) return
    const colors = craft.heat > HOTTEST / 2 ? HOT : COOL
    if (age <= 1 || !isFlying) streaks.begin({ colors, taper: 0.5, width: 0.9 })
    isFlying = true
    const wide = HALF_TRAIL * (0.6 + 0.4 * (craft.heat / HOTTEST))
    const [ax, ay] = [(-vy / speed) * wide, (vx / speed) * wide]
    const middle = y - height / 2
    streaks.add({
      outer: { x: x + ax, y: middle + ay },
      inner: { x: x - ax, y: middle - ay },
    })
  }

  /** Four slivers on the floor, that close in as it comes down. */
  const drawMark = (run: Run, alpha: number) => {
    mark.clear()
    const { craft } = run.hero
    if (!landing || craft?.of !== "pancake" || !craft.cake) return
    const { x, y } = landing
    const high = y - placeOf(craft.cake, alpha).y
    const open = 26 + Math.min(1, high / 420) * 34
    for (const way of [-1, 1]) {
      mark
        .poly([
          x + way * open,
          y - 3,
          x + way * (open + 26),
          y - 13,
          x + way * (open + 20),
          y - 3,
          x + way * (open + 26),
          y + 5,
        ])
        .fill("#ffe27a")
        .stroke({ color: INK, width: 4, join: "miter" })
    }
  }

  return {
    behind,
    before,
    step(run) {
      const { craft } = run.hero
      for (const event of run.events) {
        if (event.type === "room") streaks.clear()
        if (event.type !== "craft") continue
        if (["smack", "blaze", "volley", "flop"].includes(event.what)) flat = 1
      }
      const isHit = run.events.some(
        (event) => event.type === "craft" && event.what === "volley",
      )
      cake.flash(isHit)
      if (run.step === lastStep) return
      lastStep = run.step
      time += 1
      streaks.step()
      flat *= 0.8
      wasSpin = spin
      if (craft?.of !== "pancake" || !craft.cake) {
        isFlying = false
        landing = null
        return
      }
      spin += craft.cake.isDown
        ? 0
        : craft.cake.vx * 0.02 + 0.1 * Math.sign(craft.cake.vx || 1)
      leaveLight(run)
      landing = landingOf(run)
    },
    draw(run, alpha) {
      const { craft } = run.hero
      const isStill = run.freeze > 0
      streaks.draw(isStill ? 1 : alpha)
      drawMark(run, alpha)
      flying.visible = craft?.of === "pancake" && craft.cake !== null
      if (craft?.of !== "pancake" || !craft.cake) return
      const { x, y } = placeOf(craft.cake, isStill ? 1 : alpha)
      const { isDown, height } = craft.cake
      // On the floor it lies flat, and breathes a little.
      const breath = isDown ? Math.sin(time * 0.12) * 0.03 : 0
      const high = isDown ? 0.42 + breath : 1 - flat * 0.45
      flying.position.set(x, isDown ? y - 9 : y - height / 2)
      flying.rotation = isDown ? 0 : mix(wasSpin, spin, alpha)
      flying.scale.set(SCALE * (1 + flat * 0.3), SCALE * high)
      halo.alpha = craft.heat / HOTTEST
    },
  }
}

export const pancakeScene: WeaponLook["scene"] = {
  pictures: [cakeGlass],
  create,
}
