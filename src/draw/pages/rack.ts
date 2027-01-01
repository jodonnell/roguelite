import { Container, Graphics } from "pixi.js"
import { printOf } from "@/src/draw/gear/blueprint"
import { createPart } from "@/src/draw/glass/part"
import type { Glass } from "@/src/draw/glass/paintPart"
import { heroLooks } from "@/src/draw/heroes"
import { INK } from "@/src/draw/look"
import { createSpring } from "@/src/draw/spring"
import { weaponLooks } from "@/src/draw/weapons"
import {
  placeInRack,
  RACK,
  RACK_CELL,
  type RackPlace,
  weaponAt,
} from "@/src/session/wardrobe"
import { isToMake, weaponFor, weaponPrice } from "@/src/sim/gear/arms"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Legacy } from "@/src/sim/legacy"
import type { WeaponName } from "@/src/sim/weapons"
import { tierOf, weaponOf } from "@/src/sim/weapons/rack"
import { createHalo, createTag } from "./tag"

/*
 * The rack at the foot of the wardrobe: the three weapons of whoever is about to set out.
 * One of them is always taken along.
 */

/** How much room the picture of one has in it. */
const ROOM = { width: 250, height: 78 }
const TAG_AT = 118
const PRINT = 0.43

/** What lies in a place of the rack for this hero, and what a press does there. */
export const lookAtRack = (
  { arms, gold: purse }: Pick<Legacy, "arms" | "gold">,
  hero: HeroName,
  place: RackPlace,
) => {
  const weapon = weaponAt(place, hero)
  const isHeld = weapon !== undefined && weaponFor(arms, hero) === weapon
  const taken = {
    gold: 0,
    isReady: false,
    state: isHeld ? "worn" : "made",
    does: isHeld ? null : "Take it along",
  } as const
  if (weapon === null) return { ...heroes[hero].weapon, ...taken }
  const nothing = { name: "", blurb: "", gold: 0, isReady: false, does: null }
  if (weapon === undefined) return { ...nothing, state: "empty" } as const
  const { name, blurb } = weaponOf(weapon)
  if (arms.has.includes(weapon)) return { name, blurb, ...taken }
  if (!isToMake(arms, weapon)) return { ...nothing, state: "empty" } as const
  const gold = weaponPrice(weapon)
  const isReady = gold <= purse
  const does = isReady ? "Have it made" : null
  return { name, blurb, gold, isReady, does, state: "print" } as const
}

const glassOf = (hero: HeroName, weapon: WeaponName | null): Glass =>
  weapon ? weaponLooks[weapon].glass : heroLooks[hero].weapon

type Room = Readonly<{ isPrint: boolean; width: number; height: number }>

/** A weapon that lies in the middle of so much room, or its blueprint. */
export const pictureOfWeapon = (
  hero: HeroName,
  weapon: WeaponName | null,
  { isPrint, width, height }: Room,
): Container => {
  if (isPrint && weapon) {
    const print = createPart(printOf({ weapon, tier: tierOf(weapon) })).view
    print.scale.set(height / 228)
    return new Container({ children: [print] })
  }
  const glass = glassOf(hero, weapon)
  const all = glass.flatMap(({ points }) => points)
  const endsOf = (from: number) => {
    const some = all.filter((_, i) => i % 2 === from)
    return [Math.min(...some), Math.max(...some)] as const
  }
  const [[left, right], [top, bottom]] = [endsOf(0), endsOf(1)]
  const [wide, high] = [right - left, bottom - top]
  const { view } = createPart(glass)
  // What stands on its end is laid down.
  const isTall = high > wide * 1.4
  const size = isTall
    ? Math.min(width / high, height / wide)
    : Math.min(width / wide, height / high)
  view.pivot.set((left + right) / 2, (top + bottom) / 2)
  view.scale.set(Math.min(1.2, size))
  if (isTall) view.rotation = Math.PI / 2
  return new Container({ children: [view] })
}

export const createRackCell = (place: RackPlace) => {
  const { x, y } = placeInRack(place)
  const picture = new Container()
  const halo = createHalo(RACK_CELL / 2 - 20, RACK.height / 2 - 18)
  const frame = new Graphics()
  const tag = new Container()
  const view = new Container({ x, y, children: [halo, picture, frame, tag] })
  const spring = createSpring(1, { stiffness: 0.2, damping: 0.7 })
  let shown = ""
  let isReady = false
  return {
    view,
    kick: (by = 0.14) => spring.kick(by),
    step: () => picture.scale.set(spring.step(1)),
    draw(legacy: Legacy, hero: HeroName, time: number) {
      tag.scale.set(isReady ? 1 + 0.045 * Math.sin(time * 4.4) : 1)
      const look = lookAtRack(legacy, hero, place)
      const now = JSON.stringify([hero, look])
      if (now === shown) return
      shown = now
      isReady = look.isReady
      for (const child of [
        ...picture.removeChildren(),
        ...tag.removeChildren(),
      ]) {
        child.destroy({ children: true })
      }
      const weapon = weaponAt(place, hero)
      const { state, gold } = look
      if (weapon !== undefined) {
        const isPrint = state === "print"
        const room = isPrint ? { width: 0, height: 228 * PRINT } : ROOM
        picture.addChild(pictureOfWeapon(hero, weapon, { isPrint, ...room }))
      }
      const isSeen = state !== "empty"
      halo.visible = state === "worn"
      const isFar = state === "made" || (state === "print" && !isReady)
      picture.tint = isSeen ? (isFar ? "#a3a2c8" : "#ffffff") : "#17153a"
      picture.alpha = isSeen ? 1 : 0.3
      if (state === "print") {
        const price = createTag({ gold }, isReady, false)
        price.position.set(TAG_AT, 0)
        tag.addChild(price)
      }
      frame.clear()
      if (state !== "worn") return
      const [wide, high] = [RACK_CELL - 12, RACK.height - 24]
      frame
        .roundRect(-wide / 2, -high / 2, wide, high, 22)
        .stroke({ color: "#ffd24a", width: 8, alpha: 0.95 })
        .circle(wide / 2 - 20, -high / 2 + 16, 20)
        .fill("#ffd24a")
        .stroke({ color: INK, width: 5 })
        .moveTo(wide / 2 - 30, -high / 2 + 16)
        .lineTo(wide / 2 - 22, -high / 2 + 24)
        .lineTo(wide / 2 - 10, -high / 2 + 8)
        .stroke({ color: INK, width: 6, cap: "round", join: "round" })
    },
  }
}
