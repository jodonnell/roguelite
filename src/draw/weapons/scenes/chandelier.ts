import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import {
  type ChandelierCraft,
  isInHand,
  lampAt,
  partOf,
} from "@/src/sim/weapons/ways/chandelier"
import { mix, placeOf } from "../../between"
import { createHalo } from "../../glass/halo"
import { createPart } from "../../glass/part"
import { createStreaks, type StreakLook } from "../../glass/streaks"
import type { Scene, WeaponLook } from "../weapon"
import { HANGS_BY, lampGlass, LINK, linkGlass } from "./chandelierGlass"

const SCALE = 0.72
/** Where the chain is held: how far ahead, and how high over the feet. */
export const HAND = { x: 36, y: -118 }
const MOST_LINKS = 12
/** It is larger before the hero than behind it, by this part. */
const NEARER = 0.1
const LIGHT = ["#ffe9a8", "#ffc85a", "#c8b4ff"]
const TRAIL: StreakLook = { colors: LIGHT, taper: 0.5, width: 0.9 }
const HALF_TRAIL = 30

const create = (): Scene => {
  const behind = new Container()
  const before = new Container()
  const streaks = createStreaks()
  const farStreaks = createStreaks()
  behind.addChild(farStreaks.view)
  before.addChild(streaks.view)
  const chain = new Container()
  const links = Array.from({ length: MOST_LINKS }, () => {
    const { view } = createPart(linkGlass)
    chain.addChild(view)
    return view
  })
  const lamp = createPart(lampGlass)
  const halo = createHalo(lampGlass, 40)
  halo.tint = "#ffc85a"
  const hanging = new Container({ children: [halo, lamp.view] })
  const all = new Container({ children: [chain, hanging] })
  before.addChild(all)
  let lastStep = -1
  let time = 0
  /** Whether the trail goes on before the hero, or behind it. */
  let side = 0
  /** From 0, as it was in the ground, to 1: it is back on its way. */
  let back = 1

  /** Where it is seen from the feet of the hero. */
  const placeAt = (run: Run, craft: ChandelierCraft, alpha: number) => {
    const angle = mix(craft.wasAngle, craft.angle, alpha)
    const at = lampAt({ angle, spin: craft.spin }, run.stats.reach)
    // A wall takes up some of its way.
    const x = Math.sign(at.x) * Math.max(0, Math.abs(at.x) - craft.slack)
    return { x, y: at.y, deep: Math.sin(angle) }
  }

  const leaveLight = (run: Run, craft: ChandelierCraft) => {
    if (partOf(craft) < 0.25) {
      side = 0
      return
    }
    const { x, y, deep } = placeAt(run, craft, 1)
    const now = deep > 0 ? 1 : -1
    const trail = now > 0 ? streaks : farStreaks
    if (now !== side) trail.begin(TRAIL)
    side = now
    const middle = { x: run.hero.x + x, y: run.hero.y + y }
    const half = HALF_TRAIL * (0.5 + 0.5 * partOf(craft))
    trail.add({
      outer: { x: middle.x, y: middle.y - half },
      inner: { x: middle.x, y: middle.y + half },
    })
  }

  return {
    behind,
    before,
    step(run) {
      const { craft } = run.hero
      if (run.events.some(({ type }) => type === "room")) {
        streaks.clear()
        farStreaks.clear()
      }
      const isFlashing = run.events.some(
        (event) => event.type === "craft" && event.what === "well",
      )
      lamp.flash(isFlashing)
      if (run.step === lastStep) return
      lastStep = run.step
      time += 1
      streaks.step()
      farStreaks.step()
      back = isInHand(run.hero) ? 0 : Math.min(1, back + 0.12)
      if (craft?.of === "chandelier" && !isInHand(run.hero))
        leaveLight(run, craft)
    },
    draw(run, alpha) {
      const { hero } = run
      const { craft } = hero
      const isStill = run.freeze > 0
      streaks.draw(isStill ? 1 : alpha)
      farStreaks.draw(isStill ? 1 : alpha)
      all.visible = !isInHand(hero) && craft?.of === "chandelier"
      if (craft?.of !== "chandelier" || !all.visible) return
      const { x, y } = placeOf(hero, alpha)
      const { x: aside, y: up, deep } = placeAt(run, craft, isStill ? 1 : alpha)
      const parent = deep >= 0 ? before : behind
      if (all.parent !== parent) parent.addChild(all)
      const hand = {
        x: x + hero.facing * HAND.x * SCALE,
        y: y + HAND.y * SCALE,
      }
      const middle = {
        x: mix(x + hero.facing * 30, x + aside, back),
        y: mix(y - 10, y + up, back),
      }
      const scale = SCALE * (1 + NEARER * deep)
      const way = Math.atan2(middle.y - hand.y, middle.x - hand.x)
      // It hangs down when it is slow, and flies out from the hand when it is fast.
      const pulled = partOf(craft) ** 0.8
      const lean = way - Math.PI / 2
      const turn =
        Math.atan2(Math.sin(lean), Math.cos(lean)) * pulled * 0.7 +
        Math.sin(time * 0.05) * 0.04
      hanging.position.set(middle.x, middle.y)
      hanging.rotation = turn
      hanging.scale.set(scale)
      halo.alpha = 0.25 + 0.75 * partOf(craft)
      const top = {
        x: middle.x + Math.sin(turn) * HANGS_BY * scale,
        y: middle.y - Math.cos(turn) * HANGS_BY * scale,
      }
      const far = Math.hypot(top.x - hand.x, top.y - hand.y)
      const count = Math.min(
        MOST_LINKS,
        Math.max(1, Math.round(far / LINK) + 1),
      )
      const slope = Math.atan2(top.y - hand.y, top.x - hand.x)
      links.forEach((link, i) => {
        link.visible = i < count
        const part = count === 1 ? 0 : i / (count - 1)
        // Every second one is seen from its edge.
        link.position.set(mix(hand.x, top.x, part), mix(hand.y, top.y, part))
        link.rotation = slope
        link.scale.set(SCALE, SCALE * (i % 2 ? 0.55 : 1))
      })
    },
  }
}

export const chandelierScene: WeaponLook["scene"] = {
  pictures: [lampGlass, linkGlass],
  create,
}
