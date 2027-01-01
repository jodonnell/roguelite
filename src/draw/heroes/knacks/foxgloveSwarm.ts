import { Container, Graphics, type PointData } from "pixi.js"
import type { FoxgloveKnack } from "@/src/sim/heroes/knacks/foxglove"
import { mix } from "../../between"
import { createPart } from "../../glass/part"
import { createGlowing } from "./glowing"
import { fly, flyWing, GLOW } from "./foxgloveGlass"

const FLIES = 5
/** So many steps lie between a firefly and the next one after it. */
const APART = 1.6
/** How far a firefly gets from the way that all of them go. */
const STRAYS = 15
/** How far while they hang where she has left them. */
const HANGING = 34

const createFly = () => {
  const wings = [createPart(flyWing).view, createPart(flyWing).view]
  const body = createGlowing(fly, GLOW, 0.4)
  const view = new Container({ children: [wings[0], body.view, wings[1]] })
  return {
    view,
    pose({ x, y }: PointData, turn: number, time: number, size: number) {
      const isBack = Math.cos(turn) < 0
      view.position.set(x, y)
      view.rotation = turn
      view.scale.set(size, isBack ? -size : size)
      wings.forEach((wing, i) => {
        wing.position.set(-1, -6)
        wing.rotation = Math.sin(time * 1.5 + i) * 0.6 - i * 0.4
      })
    },
  }
}

/** The fireflies when they are out: one behind the other, and never quite in line. */
export const createSwarm = () => {
  const flies = Array.from({ length: FLIES }, createFly)
  const trail = new Graphics()
  const view = new Container({
    children: [trail, ...flies.map((one) => one.view).reverse()],
  })
  /** Where they were in the last steps, the newest first. */
  let path: PointData[] = []
  let time = 0
  /** They swell between two flowers, where they sting hardest. */
  let swell = 1
  /** How much they hang about, from 0 to 1. */
  let loose = 0

  const at = (steps: number): PointData => {
    const i = Math.max(0, Math.min(path.length - 1, steps))
    const [a, b] = [path[Math.floor(i)], path[Math.ceil(i)]]
    return { x: mix(a.x, b.x, i % 1), y: mix(a.y, b.y, i % 1) }
  }

  return {
    view,
    step(swarm: FoxgloveKnack["swarm"], isStill: boolean) {
      if (isStill) return
      time += 1
      if (!swarm) {
        // Those that come last go into the lantern a little later.
        path = path.length > 1 ? path.slice(0, -2) : []
        return
      }
      loose += ((swarm.waits > 0 ? 1 : 0) - loose) * 0.25
      const isBetween = swarm.pollen > 0 && swarm.stops.length > 0
      swell += ((isBetween ? 1.45 : 1) - swell) * 0.3
      if (path.length === 0) path.push({ x: swarm.wasX, y: swarm.wasY })
      path = [{ x: swarm.x, y: swarm.y }, ...path].slice(0, 14)
    },
    draw(alpha: number) {
      view.visible = path.length > 1
      trail.clear()
      if (!view.visible) return
      const now = time + alpha
      for (let i = path.length - 2; i >= 0; i -= 1) {
        const [a, b] = [at(i + 1 - alpha), at(i + 2 - alpha)]
        const left = 1 - i / 13
        trail
          .moveTo(a.x, a.y)
          .lineTo(b.x, b.y)
          .stroke({
            color: GLOW,
            width: 18 * left * swell,
            alpha: 0.08 * left,
            cap: "round",
          })
          .moveTo(a.x, a.y)
          .lineTo(b.x, b.y)
          .stroke({
            color: "#f4ffd0",
            width: 5 * left * swell,
            alpha: 0.28 * left,
            cap: "round",
          })
      }
      flies.forEach((one, i) => {
        const behind = i * APART + 1 - alpha
        const here = at(behind)
        const before = at(behind + 1)
        const aside = mix(i === 0 ? 4 : STRAYS, HANGING, loose)
        const stray = (when: number, from: PointData) => ({
          x: from.x + Math.cos(when * 0.31 + i * 2.4) * aside,
          y: from.y + Math.sin(when * 0.43 + i * 1.9) * aside,
        })
        const place = stray(now, here)
        const last = loose > 0.5 ? stray(now - 1, before) : before
        const next = loose > 0.5 ? place : here
        const turn = Math.atan2(next.y - last.y, next.x - last.x)
        one.pose(place, turn, now + i * 3, (0.72 - i * 0.05) * swell)
      })
    },
    clear() {
      path = []
    },
  }
}
