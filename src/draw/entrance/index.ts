import { Container, Graphics } from "pixi.js"
import { isWon } from "@/src/sim/room"
import type { Legacy } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, smooth } from "../between"
import { createHalo } from "../glass/halo"
import { createPart, preloadGlass } from "../glass/part"
import { starOf } from "../glass/shapes"
import { KEEPSAKES } from "../hunter/keepsakes"
import { INK } from "../look"
import { SMALLER, STACK } from "../lucky/hats"
import { atHomeOf } from "./family"
import { coins, jar, leaf, lordPanes } from "./glass"
import { DOOR, FAN, HOOKS, RAILS, SHELF } from "./places"

/*
 * What is drawn over the front hall: its door, which falls shut behind whoever comes in,
 * and what the family has been through. See `family.ts` for what that is.
 */

/** The door stands open for a moment, and is shut after so many steps. */
const STAYS = 10
const SHUTS = 34
/** What is seen of a leaf's width while it is open. */
const EDGE_ON = 0.16
/** The hats that the last one has brought home still swing for a while. */
const SWINGS = 130
const HAT = 0.68
/** What is still out there has left a shadow on the wall. */
const SHADOW = { color: "#8a7cc4", alpha: 0.34 }
/** From its hook to the middle of its brim. */
const BRIM = { x: 7, y: 42 }
/** So many hang on one hook at most. Of a larger family the last ones are there. */
const DEEP = 3
const ALL_HOOKS = HOOKS.count * RAILS.length
/** So far the light of the evening gets on the floor, while the door is open. */
const LIGHT_TO = 1320

/** Where a hat hangs: one beside the other, and then a second one on each. */
const hookOf = (i: number) => {
  const hook = i % ALL_HOOKS
  const rail = RAILS[Math.floor(hook / HOOKS.count)]
  const deep = Math.floor(i / ALL_HOOKS)
  return {
    x: HOOKS.from + (hook % HOOKS.count) * HOOKS.apart + BRIM.x,
    y: rail + BRIM.y - deep * STACK * HAT * 0.8,
    size: HAT * SMALLER ** deep,
  }
}

/** A ribbon with a gold star at the brim: whoever wore it was not forgotten. */
const drawHonor = () => {
  const honor = new Graphics({ x: 34, y: 2 })
  honor.poly([-11, 8, -15, 44, -4, 34, 0, 44, 4, 34, 15, 44, 11, 8])
  honor.fill("#d8405a").stroke({ color: INK, width: 5, join: "round" })
  honor.poly([...starOf(0, 0, 25, 12, 5)])
  honor.fill("#ffd45a").stroke({ color: INK, width: 6, join: "round" })
  honor.circle(0, 0, 5).fill("#fff3b0")
  return honor
}

const drawLight = () => {
  const light = new Graphics()
  const { x, wide, foot, spring } = DOOR
  const half = wide / 2
  // Out of the door, over the floor and up the wall, in a few flat bands
  for (const [reach, alpha] of [
    [0.45, 0.1],
    [0.72, 0.08],
    [1, 0.07],
  ] as const) {
    light
      .poly([
        x - half,
        foot,
        x - half * 0.5,
        spring + 60,
        x + half,
        spring + 130,
        mix(x + half, LIGHT_TO, reach),
        foot,
      ])
      .fill({ color: "#ffb45a", alpha })
  }
  light.blendMode = "add"
  return light
}

export const createEntranceView = () => {
  preloadGlass([leaf, jar, ...lordPanes])
  const light = drawLight()
  const leaves = [1, -1].map((way) => {
    const { view } = createPart(leaf)
    view.position.set(DOOR.x - (way * DOOR.wide) / 2, DOOR.spring + 11)
    return { view, way }
  })
  const panes = lordPanes.map((glass) => {
    const halo = createHalo(glass)
    halo.alpha = 0.5
    return new Container({ children: [halo, createPart(glass).view] })
  })
  const fanlight = new Container({ children: panes })
  fanlight.position.set(FAN.x, FAN.y)
  const heap = new Container()
  const money = new Container({ children: [createPart(jar).view, heap] })
  money.position.set(SHELF.x, SHELF.y)
  const hats = new Container()
  const view = new Container({
    children: [...leaves.map((one) => one.view), fanlight, money, hats, light],
  })
  let shown: Run | null = null
  let fresh: Container[] = []

  const hang = (legacy: Legacy) => {
    const home = atHomeOf(legacy)
    for (const old of hats.removeChildren()) old.destroy({ children: true })
    fresh = []
    const seen = home.hooks.slice(-ALL_HOOKS * DEEP)
    for (const [i, { hero, isBack, isNew }] of seen.entries()) {
      const { x, y, size } = hookOf(i)
      const glass = createPart(KEEPSAKES[hero]).view
      const hat = new Container({ children: [glass] })
      if (isBack) hat.addChild(drawHonor())
      else {
        glass.tint = SHADOW.color
        glass.alpha = SHADOW.alpha
      }
      hat.position.set(x, y)
      hat.scale.set(size)
      hats.addChild(hat)
      if (isNew) fresh.push(hat)
    }
    panes.forEach((pane, i) => (pane.visible = home.lords[i]))
    for (const old of heap.removeChildren()) old.destroy({ children: true })
    const rows = Math.ceil(home.gold * coins.length)
    if (rows > 0) heap.addChild(createPart(coins[rows - 1]).view)
  }

  return {
    view,
    draw(run: Run, alpha: number, legacy: Legacy) {
      const { template } = run.castle.rooms[run.at]
      view.visible = template === "frontHall" && isWon(run.rooms[run.at])
      if (!view.visible) return
      if (shown !== run) {
        shown = run
        hang(legacy)
      }
      const at = run.step + alpha
      const isShut = smooth(clamp01((at - STAYS) / (SHUTS - STAYS)))
      for (const { view: one, way } of leaves)
        one.scale.x = way * mix(EDGE_ON, 1, isShut)
      light.alpha = mix(1, 0.22, isShut)
      const left = clamp01(1 - at / SWINGS)
      for (const hat of fresh)
        hat.rotation = Math.sin(at / 7) * 0.32 * left ** 1.5
    },
  }
}
