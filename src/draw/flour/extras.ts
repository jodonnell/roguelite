import { Graphics } from "pixi.js"
import { type Cloud, boomReach, FUSE_STEPS } from "@/src/sim/flour"
import { SNEEZE_STEPS } from "@/src/sim/finds/wrongMill"
import { foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { clamp01, placeOf } from "../between"
import { INK } from "../look"

/*
 * What there is to know about a cloud: how far it will get once it is lit, the pepper
 * in it, and the dough by which it hangs on to somebody.
 */

const TURN = Math.PI * 2
const PANES = 18
/** How far in the panes begin, as a part of how far it will get. */
const FROM = 0.72
const LIGHT = ["#ffe27a", "#fff4dc"]
const GREAT_LIGHT = ["#fff4dc", "#a9d8ff"]
const CORNS = 11
const CORN = { dark: "#3a2036", light: "#d88a4c" }
const DOUGH = { deep: "#b98a72", light: "#ffe9c8" }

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

  /** It lies still, until it tickles somebody. */
  const pepper = (cloud: Cloud, x: number, y: number, time: number) => {
    const tickles = clamp01(cloud.tickled / SNEEZE_STEPS)
    for (let i = 0; i < CORNS; i += 1) {
      const way = i * 2.4 + cloud.id
      const far = cloud.reach * 0.82 * Math.sqrt((i + 0.7) / CORNS)
      const shake = tickles * 7
      const size = 5.5 + (i % 3) * 1.4
      const at = {
        x: x + Math.cos(way) * far + Math.sin(time * 1.7 + i * 2) * shake,
        y: y + Math.sin(way) * far + Math.cos(time * 2.1 + i * 3) * shake,
      }
      view.circle(at.x, at.y, size).fill(CORN.dark)
      view
        .circle(at.x + size * 0.25, at.y - size * 0.3, size * 0.42)
        .fill(CORN.light)
    }
  }

  /** Two arms of dough around whoever is below, that drip a little. */
  const dough = (
    { reach, id }: Cloud,
    { x, y }: Readonly<{ x: number; y: number }>,
    foe: Readonly<{ width: number; height: number; y: number }>,
    time: number,
  ) => {
    const wide = Math.min(reach * 0.8, foe.width * 0.5 + 12)
    const top = y + reach * 0.25
    const low = foe.y - Math.min(16, foe.height * 0.2)
    const sway = Math.sin(time * 0.11 + id) * 4
    const drips = [-0.72, 0.1, 0.62].map((side, i) => ({
      x: x + side * wide + sway * 0.4,
      y: low - side ** 2 * 26,
      long: 9 + 5 * (1 + Math.sin(time * 0.07 + i * 2 + id)),
    }))
    for (const [width, color] of [
      [24, INK],
      [15, DOUGH.light],
    ] as const) {
      view
        .moveTo(x - wide * 0.9, top)
        .bezierCurveTo(
          x - wide * 1.25,
          low + 4,
          x - wide * 0.5 + sway,
          low + 8,
          x,
          low,
        )
        .bezierCurveTo(
          x + wide * 0.5 + sway,
          low + 8,
          x + wide * 1.25,
          low + 4,
          x + wide * 0.9,
          top,
        )
        .stroke({ color, width, cap: "round", join: "round" })
      for (const one of drips) {
        view.circle(one.x, one.y + one.long, width * 0.42).fill(color)
      }
    }
    view
      .moveTo(x - wide * 0.7, low - 5)
      .quadraticCurveTo(x, low + 11, x + wide * 0.7, low - 5)
      .stroke({ color: DOUGH.deep, width: 3, alpha: 0.6, cap: "round" })
  }

  return {
    view,
    draw(run: Run, clouds: readonly Cloud[], alpha: number, time: number) {
      view.clear()
      const isPeppered = run.finds.has.includes("wrongMill")
      for (const cloud of clouds) {
        const at = placeOf(cloud, alpha)
        const foe = foeWith(run, cloud.on)
        if (foe) dough(cloud, at, { ...foe, y: placeOf(foe, alpha).y }, time)
        if (isPeppered) pepper(cloud, at.x, at.y, time)
        ring(cloud, at.x, at.y, alpha)
      }
    },
  }
}
