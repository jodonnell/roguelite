import { Container } from "pixi.js"
import { createPart, preloadGlass } from "@/src/draw/glass/part"
import type { UpgradeName } from "@/src/sim/upgrades"
import { emblemOf } from "./index"

/** Over the picture of one that is closed, which leaves only its shape. */
export const SHADE = "#2a2558"

/** So large an emblem is without being made larger. */
const OWN_SIZE = 100

/** The picture of an upgrade, so many pixels large, with its middle at 0, 0. */
export const createPicture = (name: UpgradeName, size: number): Container => {
  const { view } = createPart(emblemOf(name))
  view.scale.set(size / OWN_SIZE)
  return new Container({ children: [view] })
}

/** Has them painted before they are to be seen. */
export const preloadPictures = (names: readonly UpgradeName[]) =>
  preloadGlass(names.map(emblemOf))
