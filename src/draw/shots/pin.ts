import { Container } from "pixi.js"
import { pin } from "../grounds/crumbailiff"
import { DANGER } from "../danger/hot"
import { SCALE, type ShotView, shotGlass } from "./shotView"

/** It rocks to and fro for longer and longer ways, and then it goes. */
const ROCKS = 9
const FADES_FOR = 10

/** The pin of a Crumbailiff that has fallen, and can't hold it any more. */
export const pinShot = (): ShotView => {
  const rolling = shotGlass(pin, DANGER)
  rolling.scale.set(SCALE)
  return {
    view: new Container({ children: [rolling] }),
    draw({ waits = 0, vx, height, lasts = 0 }, age) {
      const rocking = Math.min(1, age / Math.max(1, waits))
      const isLoose = age >= waits
      const aside = isLoose ? 0 : Math.sin(age * 0.7) * ROCKS * rocking
      rolling.x = aside
      rolling.rotation =
        ((isLoose ? (age - waits) * vx : 0) + aside) / (height / 2)
      rolling.alpha = Math.max(0, Math.min(1, (lasts - age) / FADES_FOR))
    },
  }
}
