import { Container } from "pixi.js"
import type { Cloud } from "@/src/sim/flour"
import { CLOUD_STEPS, FUSE_STEPS, THIN_STEPS } from "@/src/sim/flour"
import { placeOf } from "../between"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { cloudGlass, PAINTED_REACH } from "./glass"

/** So much of it is seen over what is in it. */
const VEIL = 0.08
/** And of the cloud itself, which hangs there for long and hurts nobody by itself. */
const BODY = 0.8

const createCloudView = (id: number) => {
  const { milk, ember } = cloudGlass[id % cloudGlass.length]
  const halo = createHalo(ember, 34)
  halo.tint = "#ffd45a"
  const glowing = new Container({ children: [halo, createPart(ember).view] })
  const body = new Container({ children: [createPart(milk).view, glowing] })
  const veil = createPart(milk).view
  let from = NaN

  return {
    body,
    veil,
    draw(cloud: Cloud, alpha: number, time: number, part: number) {
      const { x, y } = placeOf(cloud, alpha)
      if (Number.isNaN(from)) from = x
      const age = cloud.age + alpha
      const thin = Math.max(0, 1 - (CLOUD_STEPS - age) / THIN_STEPS)
      const lit =
        cloud.fuse === null ? 0 : 1 - (cloud.fuse - alpha) / FUSE_STEPS
      // It draws its breath before it goes up.
      const breath = lit
        ? 1 - 0.13 * Math.sin(Math.min(1, lit * 1.5) * Math.PI) + lit ** 5 * 0.2
        : 1 + Math.sin(time / 26 + id) * 0.025
      // While it flies it is long, and it rolls.
      const roll = Math.sign(cloud.x - from) * -1.1
      const fast = Math.min(0.35, Math.abs(cloud.vx) / 50)
      const size = (cloud.reach / PAINTED_REACH) * breath * (1 + thin * 0.2)
      for (const one of [body, veil]) {
        one.position.set(x, y)
        one.rotation = roll * 0.94 ** age + Math.sin(time / 47 + id) * 0.07
        one.scale.set(size * (1 + fast * 0.4), size * (1 - fast * 0.3))
      }
      const seen = Math.min(1, age / 4) * (1 - thin)
      body.alpha = BODY * seen * part
      veil.alpha = VEIL * seen * part
      glowing.visible = lit > 0
      const flicker = Math.sin(age * 2.1) * 0.12
      glowing.alpha = Math.min(1, 0.45 + lit * 0.7 + flicker)
    },
  }
}
type CloudView = ReturnType<typeof createCloudView>

/** The flour that hangs in a room: behind the foes, and a little before them. */
export const createClouds = () => {
  const far = new Container()
  const near = new Container()
  const views = new Map<Cloud, CloudView>()
  return {
    far,
    near,
    /** `partOf` tells how much of each is seen. */
    draw(
      clouds: readonly Cloud[],
      alpha: number,
      time: number,
      partOf: (cloud: Cloud) => number,
    ) {
      for (const [cloud, { body, veil }] of views) {
        if (clouds.includes(cloud)) continue
        body.destroy({ children: true })
        veil.destroy({ children: true })
        views.delete(cloud)
      }
      for (const cloud of clouds) {
        let view = views.get(cloud)
        if (!view) {
          view = createCloudView(cloud.id)
          views.set(cloud, view)
          far.addChild(view.body)
          near.addChild(view.veil)
        }
        view.draw(cloud, alpha, time, partOf(cloud))
      }
    },
  }
}
