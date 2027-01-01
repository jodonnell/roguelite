import { Container } from "pixi.js"
import { createPart, type Part, preloadGlass } from "@/src/draw/glass/part"
import type { HeroName } from "@/src/sim/heroes"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import { drawHero } from "@/src/draw/hero"
import { emblemOf } from "./index"

/** Over the picture of one that is closed, which leaves only its shape. */
export const SHADE = "#2a2558"

/** So large an emblem is without being made larger. */
const OWN_SIZE = 100
/** No hero is made larger than one of this size would be. */
const HERO = 150

/** The picture of an upgrade that can glare, so many pixels large, around 0, 0. */
export const createGlaringPicture = (name: UpgradeName, size: number): Part => {
  const { hatches, branch }: Upgrade = upgrades[name]
  if (hatches) {
    // Who is in an egg is seen as it is, though only small.
    const hero = drawHero(branch as HeroName)
    const { x, y, width, height } = hero.getLocalBounds()
    const small = size / Math.max(width, height, HERO)
    hero.scale.set(small)
    hero.position.set(-(x + width / 2) * small, -(y + height / 2) * small)
    return { view: new Container({ children: [hero] }), flash: () => {} }
  }
  const { view, flash } = createPart(emblemOf(name))
  view.scale.set(size / OWN_SIZE)
  return { view: new Container({ children: [view] }), flash }
}

export const createPicture = (name: UpgradeName, size: number): Container =>
  createGlaringPicture(name, size).view

/** Has them painted before they are to be seen. */
export const preloadPictures = (names: readonly UpgradeName[]) =>
  preloadGlass(names.map(emblemOf))
