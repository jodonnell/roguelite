import { Container } from "pixi.js"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { blot } from "../shots/blot"
import { withHalo } from "../shots/shotView"
import { DANGER } from "../danger/hot"
import { createCrowd } from "../things/crowd"
import { thornsAround } from "./places"
import { thorn } from "./thorn"
import { springOut } from "./view"

type Sample = Readonly<{
  view: Container
  draw: (seconds: number, hasThorns: boolean) => void
}>

const HALF = 25

/** A blot of ink that flies on its place, to show what is chosen. */
export const createThornsSample = (): Sample => {
  const ink = withHalo(blot, DANGER)
  const crowd = createCrowd([thorn])
  const view = new Container({ children: [ink, crowd.view] })
  const box = { left: -HALF, right: HALF, top: -HALF, bottom: HALF }
  const [places] = thornsAround([box])
  const out = { far: 0, speed: 0 }
  let time = 0
  let late = 0
  return {
    view,
    draw(seconds, hasThorns) {
      time += seconds
      late = Math.min(6, late + seconds * STEPS_PER_SECOND)
      for (; late >= 1; late -= 1) springOut(out, Number(hasThorns))
      ink.scale.set(0.7 + 0.03 * Math.sin(time * 9), 0.7)
      ink.rotation = Math.sin(time * 5) * 0.06
      for (const { x, y, angle } of out.far > 0.05 ? places : []) {
        crowd.put(thorn, { x, y, angle, high: out.far })
      }
      crowd.finish()
    },
  }
}
