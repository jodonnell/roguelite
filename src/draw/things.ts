import type { Container } from "pixi.js"
import { isPanting, isTimid } from "@/src/sim/candles/timidTaper"
import type { Loot } from "@/src/sim/loot"
import type { Prop } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { heldTint } from "./clear"
import { warmPie } from "./upgrades/warmPie"
import { createCrowd } from "./things/crowd"
import { cakeFace, cakeLeg, lootGlass } from "./things/loot"
import { propGlass } from "./things/props"

type ThingsView = Readonly<{
  view: Container
  /** Jars and chests are darker while the room holds back. What is to be taken isn't. */
  hold: (part: number) => void
  draw: (run: Run, alpha: number) => void
}>

/** Jars stand on every ledge, so they step back further than other things. */
const HELD_MORE = 1.25
/** Coins that are worth more than this are bigger. */
const SMALL_VALUE = 9
/** A pie is the picture of its upgrade, which is larger than it is in a room. */
const PIE = { size: 0.66, foot: 26 }

/** Jars, chests, gold and cakes, in stained glass. */
export const createThingsView = (): ThingsView => {
  const crowd = createCrowd([
    ...Object.values(propGlass).flat(),
    cakeLeg,
    ...Object.values(lootGlass),
    cakeFace,
    warmPie,
  ])

  let tint = 0xffffff
  /** Gold is to be seen, but not before whoever drops it. */
  let ofLoot = 0xffffff
  const drawProp = ({ kind, id, x, y }: Prop) => {
    const looks = propGlass[kind]
    crowd.put(looks[id % looks.length], { x, y, tint })
  }

  /** One that has grown legs runs as fast as those go. */
  const drawTimid = (cake: Loot, alpha: number) => {
    const { x, y } = placeOf(cake, alpha)
    const { vx, age, isGrounded } = cake
    const way = vx < 0 ? -1 : 1
    const isRunning = Math.abs(vx) > 1
    const stride = age * 0.7
    const bob = isRunning ? Math.abs(Math.sin(stride)) * 5 : 0
    // Out of breath, it goes up and down like a bellows.
    const breath = isPanting(cake) ? Math.sin(age * 0.45) * 0.09 : 0
    for (const side of [0, Math.PI]) {
      const swing = isGrounded && !isRunning ? 0 : Math.sin(stride + side)
      const hip = { x: x + (side ? 8 : -8), y: y - 17 - bob }
      crowd.put(cakeLeg, { ...hip, angle: swing * way, wide: way })
    }
    const body = {
      x,
      y: y - 14 - bob,
      angle: isRunning ? way * 0.12 : 0,
      high: 1 + breath,
    }
    crowd.put(lootGlass.cake, { ...body, wide: 1 - breath })
    crowd.put(cakeFace, { ...body, wide: way * (1 - breath) })
  }

  const drawLoot = (run: Run, loot: Loot, alpha: number) => {
    const { x, y } = placeOf(loot, alpha)
    if (isTimid(run, loot)) {
      drawTimid(loot, alpha)
      return
    }
    if (loot.isPie) {
      const { size, foot } = PIE
      crowd.put(warmPie, { x, y: y - foot, wide: size, high: size })
      return
    }
    if (loot.look === "cake") {
      crowd.put(lootGlass.cake, { x, y, tint: ofLoot })
      return
    }
    // In the air it spins like one that was tossed. On the floor it turns
    // slowly, each in its own time, and is never so thin that it's lost.
    const turn = loot.isGrounded
      ? 0.42 + 0.58 * Math.abs(Math.sin(loot.age / 26 + loot.x))
      : 0.14 + 0.86 * Math.abs(Math.cos(loot.age / 3.4 + loot.value))
    const big = loot.value > SMALL_VALUE ? 1.4 : 1
    const pose = {
      x,
      y: y - 14 * big,
      wide: turn * big,
      high: big,
      tint: ofLoot,
    }
    crowd.put(lootGlass.coin, pose)
  }

  return {
    view: crowd.view,
    hold(part) {
      tint = heldTint(part * HELD_MORE)
      ofLoot = heldTint(part * 0.5)
    },
    draw(run, alpha) {
      const { props, loot } = run.rooms[run.at]
      for (const prop of props) drawProp(prop)
      for (const one of loot) drawLoot(run, one, alpha)
      crowd.finish()
    },
  }
}
