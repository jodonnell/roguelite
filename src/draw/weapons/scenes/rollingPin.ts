import { Container } from "pixi.js"
import { mix, placeOf } from "../../between"
import { createPart } from "../../glass/part"
import { createStreaks } from "../../glass/streaks"
import type { Scene, WeaponLook } from "../weapon"
import { pinEnd } from "./rollingPinGlass"

/** It is painted so wide from its middle. */
const PAINTED = 50
export const FLOUR = ["#fffaf0", "#f0e2ff", "#ffe0a8"]

const create = (): Scene => {
  const before = new Container()
  const streaks = createStreaks()
  const { view } = createPart(pinEnd)
  before.addChild(streaks.view, view)
  let turned = 0
  let wasTurned = 0
  let lastStep = -1
  let lastAge = 1000
  return {
    behind: new Container(),
    before,
    step(run) {
      if (run.events.some(({ type }) => type === "room")) streaks.clear()
      if (run.step === lastStep) return
      lastStep = run.step
      streaks.step()
      const { craft } = run.hero
      const pin = craft?.of === "rollingPin" ? craft.pin : null
      wasTurned = turned
      if (!pin) {
        lastAge = 1000
        return
      }
      turned += (pin.x - pin.wasX) / (pin.width / 2)
      if (pin.age <= lastAge) {
        streaks.begin({ colors: FLOUR, taper: 0.4, width: 0.9 })
      }
      lastAge = pin.age
      // The light is as high as it is itself: what is seen is what is hit.
      streaks.add({
        outer: { x: pin.x, y: pin.y - pin.height },
        inner: { x: pin.x, y: pin.y - pin.height * 0.35 },
      })
    },
    draw(run, alpha) {
      const part = run.freeze > 0 ? 1 : alpha
      streaks.draw(part)
      const { craft } = run.hero
      const pin = craft?.of === "rollingPin" ? craft.pin : null
      view.visible = pin !== null
      if (!pin) return
      const { x, y } = placeOf(pin, part)
      view.position.set(x, y - pin.height / 2)
      view.rotation = mix(wasTurned, turned, part)
      view.scale.set(pin.width / 2 / PAINTED)
    },
  }
}

export const rollingPinScene: WeaponLook["scene"] = {
  pictures: [pinEnd],
  create,
}
