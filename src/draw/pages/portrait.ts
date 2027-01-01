import { Container } from "pixi.js"
import { drawHero } from "@/src/draw/hero"
import type { Worn } from "@/src/sim/gear"
import type { HeroName } from "@/src/sim/heroes"
import type { WeaponName } from "@/src/sim/weapons"

type Box = Readonly<{ width: number; height: number; scale: number }>

/**
 * A hero that stands at 0, 0, and is made smaller if it would not fit into its
 * box: some of them have long weapons. It is looked at again in each frame, as
 * its glass may still be on its way.
 */
export const createPortrait = (
  name: HeroName,
  { width, height, scale }: Box,
  worn: Worn = {},
  weapon: WeaponName | null = null,
) => {
  const hero = drawHero(name, worn, weapon)
  const view = new Container({ children: [hero] })
  return {
    view,
    fit() {
      hero.scale.set(1)
      const { x, y, width: wide, height: high } = hero.getLocalBounds()
      if (wide <= 0) return
      const size = Math.min(scale, width / wide, height / -y)
      hero.scale.set(size)
      // What it holds is a part of it, but the hero itself counts for more.
      const aside = (x + wide / 2) * size
      const free = Math.max(0, width - wide * size) / 2
      const least = Math.max(0, Math.abs(aside) - free)
      hero.x = -Math.sign(aside) * Math.max(least, Math.abs(aside) * 0.6)
      void high
    },
  }
}
