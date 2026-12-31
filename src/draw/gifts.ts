import { Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { UpgradeName } from "@/src/sim/upgrades"
import { mix, placeOf } from "./between"
import type { Atlas } from "./pages/atlas"

/** They wait until the room is seen, come one after the other, and hang there. */
const FROM = 34
const APART = 12
const COME_STEPS = 16
const HANG_STEPS = 46
const DIVE_STEPS = 16
const GLOW_STEPS = 22
const LAST = COME_STEPS + HANG_STEPS + DIVE_STEPS + GLOW_STEPS
const SIZE = 150
const OVER = 250
const ASIDE = 170
/** Under a low roof, they hang beside the hero instead. */
const LEAST_Y = 150

const clamp = (value: number) => Math.max(0, Math.min(1, value))

/**
 * What the family has paid for flies into the hero as it sets out, so that one sees
 * where it went.
 */
export const createGiftsView = (atlas: Atlas) => {
  const view = new Container()
  let shown: Run | null = null
  let gifts: { view: Container; glow: Graphics }[] = []

  return {
    view,
    /** Has these ready for a new run. */
    bring(run: Run, bought: readonly UpgradeName[]) {
      if (shown === run) return
      shown = run
      for (const child of view.removeChildren()) {
        child.destroy({ children: true })
      }
      gifts = bought.map((name) => {
        const glow = new Graphics()
        for (const part of [1, 0.8, 0.6]) {
          glow.circle(0, 0, 105 * part).fill({ color: "#ffe9a8", alpha: 0.13 })
        }
        const gift = new Container()
        const picture = atlas.put(gift, name, 0, 0)
        picture?.setSize(SIZE, SIZE)
        view.addChild(glow, gift)
        return { view: gift, glow }
      })
    },
    draw(run: Run, alpha: number) {
      const { x, y } = placeOf(run.hero, alpha)
      gifts.forEach(({ view: gift, glow }, i) => {
        const steps = run.step + alpha - FROM - i * APART
        gift.visible = steps > 0 && steps < LAST - GLOW_STEPS
        glow.visible = steps > 0 && steps < LAST
        if (!glow.visible) return
        const come = clamp(steps / COME_STEPS)
        const pop = come + Math.sin(come * Math.PI) * 0.3
        const dive = clamp((steps - COME_STEPS - HANG_STEPS) / DIVE_STEPS) ** 2
        const spent = clamp((steps - LAST + GLOW_STEPS) / GLOW_STEPS)
        const isLow = y - OVER < LEAST_Y
        const aside = isLow
          ? (i % 2 ? -1 : 1) * ASIDE * (1 + Math.floor(i / 2))
          : (i - (gifts.length - 1) / 2) * ASIDE
        const bob = Math.sin(steps / 9) * 6
        gift.position.set(
          x + aside * (1 - dive),
          mix(Math.max(LEAST_Y, y - OVER) + bob, y - 60, dive),
        )
        gift.scale.set(pop * (1 - dive * 0.75))
        glow.position.copyFrom(gift.position)
        glow.scale.set(pop * (1 - dive * 0.5) + spent * 1.9)
        glow.alpha = 1 - spent
      })
    },
  }
}
