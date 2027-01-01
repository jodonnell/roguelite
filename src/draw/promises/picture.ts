import { Container, Graphics } from "pixi.js"
import { createPart } from "@/src/draw/glass/part"
import { KEEPSAKES } from "@/src/draw/hunter/keepsakes"
import { INK } from "@/src/draw/look"
import { createLuckyFeller } from "@/src/draw/pages/feller"
import { drawCoin } from "@/src/draw/pages/text"
import { LAST_PART } from "@/src/sim/parts"
import type { Vow } from "@/src/sim/promises/vow"

/*
 * A small picture of what was promised, in a square of 100 around 0, 0: the hat, the one
 * that has it on, a heap of gold, or the door behind which nobody has been.
 */

const COINS = [
  [-30, 28],
  [0, 30],
  [30, 28],
  [-16, 4],
  [16, 4],
  [0, -20],
] as const

const drawHeap = () => {
  const heap = new Graphics()
  for (const [x, y] of COINS) drawCoin(heap, x, y, 20)
  return heap
}

const drawDoor = () => {
  const door = new Graphics()
  const arch = (half: number, top: number, color: string) =>
    door
      .moveTo(-half, 46)
      .lineTo(-half, top + half)
      .arc(0, top + half, half, Math.PI, 0)
      .lineTo(half, 46)
      .closePath()
      .fill(color)
  arch(40, -50, INK)
  arch(34, -44, "#c87a3a")
  arch(25, -34, INK)
  // It stands ajar, and there is light behind it.
  arch(21, -30, "#ffe9a8")
  door.poly([-21, 46, -21, -18, 3, -4, 3, 46]).fill("#3f8c9c")
  door.stroke({ color: INK, width: 5, join: "round" })
  door.circle(-4, 22, 3.5).fill("#ffd45a")
  return door
}

const drawBell = () => {
  const bell = new Graphics()
  bell.circle(0, 36, 11).fill("#e0813a").stroke({ color: INK, width: 5 })
  bell
    .poly([
      -44, 32, -33, 14, -29, -18, -14, -38, 14, -38, 29, -18, 33, 14, 44, 32,
    ]) // prettier-ignore
    .fill("#f0a82c")
    .stroke({ color: INK, width: 6, join: "round" })
  bell.poly([-25, 12, -21, -16, -10, -30, -2, -30, -9, 12]).fill("#ffe08a")
  bell.circle(0, -44, 6).stroke({ color: INK, width: 6 })
  return bell
}

const hatOf = (vow: Extract<Vow, { kind: "hat" }>) => {
  const hat = createPart(KEEPSAKES[vow.of.hero]).view
  hat.position.y = 38
  hat.rotation = -0.12
  return hat
}

const drawOf = (vow: Vow): Container => {
  switch (vow.kind) {
    case "hat":
      return hatOf(vow)
    case "score":
      return createLuckyFeller(vow.foe, [vow.of], 104)
    case "gold":
      return drawHeap()
    case "first":
      return vow.part > LAST_PART ? drawBell() : drawDoor()
  }
}

export const pictureOfVow = (vow: Vow, size: number): Container => {
  const view = new Container({ children: [drawOf(vow)] })
  view.scale.set(size / 100)
  return view
}
