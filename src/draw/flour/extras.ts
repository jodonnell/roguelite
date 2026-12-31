import { Graphics } from "pixi.js"
import { type Cloud, boomReach, FUSE_STEPS } from "@/src/sim/flour"
import { clamp01, placeOf } from "../between"
import { INK } from "../look"

/*
 * What there is to know about a cloud: how far it will get once it is lit.
 */

const TURN = Math.PI * 2
const PANES = 18
/** How far in the panes begin, as a part of how far it will get. */
const FROM = 0.72
const LIGHT = ["#ffe27a", "#fff4dc"]
const GREAT_LIGHT = ["#fff4dc", "#a9d8ff"]

export const createExtras = () => {
  /** Lies on the clouds. */
  const view = new Graphics()

  /** Panes that run out to where the boom will get, and are there when it goes up. */
  const ring = (cloud: Cloud, x: number, y: number, alpha: number) => {
    if (cloud.fuse === null) return
    const part = clamp01(1 - (cloud.fuse - alpha) / FUSE_STEPS)
    const reach = boomReach(cloud)
    const far = reach * (FROM + (1 - FROM) * (1 - (1 - part) ** 3))
    const thick = cloud.isGreat ? 17 : 10
    const colors = cloud.isGreat ? GREAT_LIGHT : LIGHT
    const half = (Math.PI / PANES) * (0.35 + 0.4 * part)
    for (let i = 0; i < PANES; i += 1) {
      const way = (i / PANES) * TURN + part * 0.3
      const at = (turn: number, out: number) => [
        x + Math.cos(way + turn) * out,
        y + Math.sin(way + turn) * out,
      ]
      view
        .poly([
          ...at(-half, far - thick),
          ...at(-half, far),
          ...at(half, far),
          ...at(half, far - thick),
        ])
        .fill(colors[i % 2])
        .stroke({ color: INK, width: 3, join: "round" })
    }
  }

  return {
    view,
    draw(clouds: readonly Cloud[], alpha: number) {
      view.clear()
      for (const cloud of clouds) {
        const at = placeOf(cloud, alpha)
        ring(cloud, at.x, at.y, alpha)
      }
    },
  }
}
