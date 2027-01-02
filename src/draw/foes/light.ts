import type { Container } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { mix } from "../between"
import { FOE_EDGE, tiredLight } from "../clear"
import { EMBER } from "../danger/hot"
import { createSpill, type Glow } from "../glass/spill"
import { OPEN_LIGHT } from "../open/sign"
import type { FoeGlass } from "./foeGlass"
import type { Joint } from "./joints"

/*
 * The light of a foe: how bright it is itself, the edge by which one finds it, and what it
 * throws around it and on the floor.
 */

/** The light around every foe of a fight, and on the floor below it. */
const FOUND: Glow = { color: "#a070e0", floor: "#e0b0ff" }
/** For so many steps it flashes as it comes in. */
const ARRIVES = 32
/** How dark it is while it sleeps. */
const SLEEPING_LIGHT = 0.74

export const createLight = (
  glass: FoeGlass,
  view: Container,
  root: Container,
  joints: readonly Joint[],
) => {
  let spill: ReturnType<typeof createSpill> | null = null
  let pool: ReturnType<typeof createSpill> | null = null
  /** How far its light has gone down, from 0 to 1. */
  let dimmed = 0
  let edged = 0
  let opened = 0
  let isBlamed = false
  let pooled = 0
  let steps = 0

  const cool = () => {
    for (const { halos } of joints)
      for (const place of halos) place.visible = false
  }

  return {
    open(part: number) {
      opened = part
    },
    blame(isSo: boolean) {
      isBlamed = isSo
    },
    edge(part: number, pool: number) {
      edged = part
      pooled = pool
    },
    cool,
    step(foe: Foe) {
      steps += 1
      const spills = foe.width * (glass.spills ?? 1)
      const spillsUp = foe.height * (glass.spills ?? 1)
      if (glass.glow && !spill) {
        spill = createSpill(glass.glow, spills, spillsUp)
        view.addChildAt(spill.view, 0)
      }
      if (!pool) {
        pool = createSpill(FOUND, Math.max(spills * 1.25, 78), spillsUp)
        view.addChildAt(pool.view, 0)
      }
      spill?.step(foe.isGrounded)
      pool.step(foe.isGrounded)
      const isDim = foe.mood === "rest" || foe.isAsleep
      dimmed = mix(dimmed, isDim ? 1 : 0, 0.16)
    },
    draw(foe: Foe, alpha: number) {
      const least = foe.isAsleep ? SLEEPING_LIGHT : tiredLight()
      const light = mix(1, least, dimmed * (1 - opened))
      spill?.draw(0, 0, light, alpha)
      if (pool) {
        // It comes in with a flash, and then only keeps its place on the floor lit.
        const since = Math.max(0, 1 - steps / ARRIVES)
        pool.view.visible = pooled > 0
        pool.draw(0, 0, pooled * (1 + since * 2.3), alpha)
      }
      const shade = Math.round(255 * (isBlamed ? 1 : light))
      root.tint =
        (shade << 16) | (shade << 8) | Math.round(mix(255, shade, 0.7))
      const edge = foe.isAsleep ? edged * light : edged
      const shine = isBlamed ? 1 : Math.max(edge, opened)
      // That one can strike it now matters most. Who has hit the hero is as hot as the shots,
      // and as the frame around the blow.
      const tint = opened > 0 ? OPEN_LIGHT : isBlamed ? EMBER : FOE_EDGE
      for (const { halos, isGone } of joints) {
        if (isGone()) continue
        for (const place of halos) {
          const [halo] = place.children
          halo.visible = shine > 0
          halo.alpha = shine
          halo.tint = tint
        }
      }
    },
    /** It falls apart, and throws none any more. */
    putOut() {
      spill?.view.destroy({ children: true })
      spill = null
      pool?.view.destroy({ children: true })
      pool = null
      cool()
    },
  }
}
