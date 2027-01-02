import { Container, type PointData } from "pixi.js"
import { clamp01 } from "../between"
import { createHalo } from "../glass/halo"
import { createPart, createRibbon } from "../glass/part"
import { hands, MITT_LONG, THUMB, WRIST } from "./hand"

/** It bends at so many places: the palm is stiff, then come the knuckles, and the tips. */
const PIECES = 12
const PALM = 4
const KNUCKLES = 4
const TIPS = PIECES - PALM - KNUCKLES
/** Curled in so far, it is a fist. */
const FIST_FROM = -1.3
const LIGHT_REACH = 46

/** A mitten that can be held in any way. It turns about its wrist. */
export const createMitten = (which: number) => {
  const wool = hands[which]
  // Its picture begins with the fingertips, and so do its points.
  const points: PointData[] = Array.from({ length: PIECES + 1 }, (_, i) => ({
    x: (i / PIECES) * MITT_LONG - WRIST,
    y: 0,
  }))
  const mitt = createRibbon(wool.mitt, points).view
  const thumb = createPart(wool.thumb).view
  thumb.position.set(THUMB.x, THUMB.y)
  const fist = createPart(wool.fist).view
  const halo = createHalo(wool.fist, LIGHT_REACH)
  halo.tint = wool.light
  const open = new Container({ children: [thumb, mitt] })
  const view = new Container({ children: [halo, open, fist] })
  return {
    view,
    hold(
      how: Readonly<{
        turn: number
        fingers: number
        tip: number
        thumb: number
        light: number
      }>,
    ) {
      view.rotation = how.turn
      const isFist = how.fingers + how.tip < FIST_FROM
      fist.visible = isFist
      open.visible = !isFist
      thumb.rotation = how.thumb
      const long = MITT_LONG / PIECES
      let x = MITT_LONG - WRIST
      let y = 0
      let way = 0
      for (let i = PIECES; i >= 0; i -= 1) {
        const point = points[i]
        point.x = x
        point.y = y
        const at = PIECES - i
        if (at >= PALM) {
          way += at < PALM + KNUCKLES ? how.fingers / KNUCKLES : how.tip / TIPS
        }
        x -= Math.cos(way) * long
        y -= Math.sin(way) * long
      }
      const light = clamp01(how.light)
      halo.visible = light > 0.02
      halo.alpha = light
      halo.rotation = how.fingers * 0.4
      halo.scale.set(isFist ? 1 : 1.25)
    },
  }
}
