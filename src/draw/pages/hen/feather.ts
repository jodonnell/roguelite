import { Container, Graphics } from "pixi.js"
import { createPart } from "@/src/draw/glass/part"
import { INK } from "@/src/draw/look"
import { createSpring } from "@/src/draw/spring"
import { createPicture, SHADE } from "@/src/draw/upgrades/picture"
import { costOf, isOpen, type Legacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { branchOf, heroOf } from "@/src/sim/upgrades/tree"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import { say } from "../text"
import { eyeGlass, QUILL, vanes } from "./glass"

type Place = Readonly<{ x: number; y: number; angle: number }>

/** From the middle of an eye to the ring of its levels. */
export const EYE_REACH = 68
const RING = 60
const TAG_DOWN = 82
/** Prices stay clear of the next feather, and one that is too high is the quieter. */
const TAG = { canPay: 0.84, tooHigh: 0.68 }
/** The feathers of a chick are shorter, as there is less room. */
const SHORT = 0.78
/** What isn't bought yet is unlit, and what is still closed is only a shape. */
const LIT = "#ffffff"
const FAINT = "#d8d2ee"
const UNLIT = "#77749f"
const PICTURE_UNLIT = "#a19dc6"
/** What ends a branch is larger than the others. */
const GREAT = 1.22
/** After this time, one that has opened shows itself. */
const OPENS_AFTER = 0.7

/** A star for what is complete. */
const STAR = Array.from({ length: 10 }, (_, i) => {
  const far = i % 2 ? 7 : 16
  const turn = (i / 10) * Math.PI * 2 - Math.PI / 2
  return [Math.cos(turn) * far, Math.sin(turn) * far]
}).flat()

/** One feather: its vane, its eye with the picture, its levels and its price. */
export const createFeather = (
  legacy: Legacy,
  name: UpgradeName,
  { x, y, angle }: Place,
) => {
  const { levels: most, isGreat, hatches }: Upgrade = upgrades[name]
  const size = isGreat ? GREAT : 1
  const long = heroOf(name) ? SHORT : 1
  const quill = {
    x: Math.cos(angle) * QUILL * long,
    y: Math.sin(angle) * QUILL * long,
  }
  const vane = createPart(vanes[branchOf(name)]).view
  vane.pivot.x = QUILL
  vane.position.set(x + quill.x, y + quill.y)

  const back = createPart(eyeGlass).view
  const picture = createPicture(name, 94)
  const ring = new Graphics()
  const plate = new Graphics()
  const price = say("", 0, 0, { size: 42, isBare: true })
  const tag = new Container({ x, y, children: [plate, price] })
  plate.y = TAG_DOWN
  price.y = TAG_DOWN
  const sign = say("?", 0, 0, { size: 50, color: "#c9c4f2" })
  const eye = new Container({
    x,
    y,
    children: [back, picture, sign, ring],
  })

  const grown = createSpring(1, { stiffness: 0.16, damping: 0.78 })
  const kicked = createSpring(1, { stiffness: 0.2, damping: 0.74 })
  /** Seconds until it springs out of the hen. */
  let waits = 0
  let isDark = !isOpen(legacy, name)
  let opensIn = OPENS_AFTER
  let drawn = ""
  let tagSize = 1

  const drawRing = (level: number) => {
    ring.clear()
    const count = most === Infinity ? 1 : most
    ring.circle(0, 0, RING).stroke({ color: INK, width: 17 })
    const gap = count > 1 ? 0.13 : 0
    for (let i = 0; i < count; i += 1) {
      const turn = (part: number) => (part / count) * Math.PI * 2 - Math.PI / 2
      const [from, to] = [turn(i) + gap / 2, turn(i + 1) - gap / 2]
      ring.moveTo(Math.cos(from) * RING, Math.sin(from) * RING)
      ring.arc(0, 0, RING, from, to)
      ring.stroke({ color: i < level ? "#ffd24a" : "#3a3a78", width: 9 })
      if (i >= level) continue
      ring.moveTo(Math.cos(from) * (RING + 2), Math.sin(from) * (RING + 2))
      ring.arc(0, 0, RING + 2, from, to)
      ring.stroke({ color: "#fff0b0", width: 3 })
    }
  }

  const drawTag = (cost: number | null, canPay: boolean, level: number) => {
    plate.clear()
    price.text = cost === null ? "" : String(cost)
    tagSize = cost === null ? 1 : canPay ? TAG.canPay : TAG.tooHigh
    if (isDark) price.text = ""
    else if (cost === null) {
      if (level >= most) {
        plate.poly(STAR).fill("#ffe27a")
        plate.stroke({ color: INK, width: 4, join: "round", alignment: 0 })
      }
    } else {
      const half = Math.max(40, price.width / 2 + 13)
      plate.roundRect(-half, -25, half * 2, 50, 12).fill(INK)
      plate
        .roundRect(-half + 3, -22, half * 2 - 6, 44, 9)
        .fill(canPay ? "#ffc93c" : "#34346e")
      if (canPay)
        plate.roundRect(-half + 6, -19, half * 2 - 12, 10, 5).fill("#ffe48c")
      price.style.fill = canPay ? INK : "#d0d0f2"
    }
  }

  return {
    name,
    vane,
    eye,
    tag,
    size,
    place: { x, y },
    isDark: () => isDark,
    isOut: () => waits <= 0,
    kick: () => kicked.kick(0.16),
    /** Has it spring out of the hen, so many seconds from now. */
    grow(after: number) {
      waits = after
      grown.set(0)
    },
    /** Tells what happens to it just now. */
    draw(now: Legacy, seconds: number, steps: number) {
      let what: "grows" | "opens" | null = null
      const isWaiting = waits > 0
      waits -= seconds
      if (isWaiting && waits <= 0) what = "grows"
      if (isDark && waits <= 0 && isOpen(now, name)) {
        opensIn -= seconds
        if (opensIn <= 0) {
          isDark = false
          what = "opens"
        }
      }
      for (let i = 0; i < steps; i += 1) {
        kicked.step(1)
        if (waits <= 0) grown.step(1)
      }
      const large = Math.max(0, grown.now()) * size
      vane.scale.set(large * long, large * Math.min(1, 0.4 + 0.6 * grown.now()))
      vane.rotation = angle
      eye.scale.set(large * kicked.now())
      tag.scale.copyFrom(eye.scale)
      for (const one of [plate, price]) one.scale.set(tagSize)
      // The eye goes out along with the feather.
      const out = 1 - Math.min(1.1, Math.max(0, grown.now()))
      eye.position.set(x + quill.x * out, y + quill.y * out)
      // What hatches a chick is on its egg, and is gone with it.
      const isEmpty = hatches && (now.levels[name] ?? 0) > 0
      vane.visible = waits <= 0 && !hatches
      eye.visible = waits <= 0 && !isEmpty
      tag.visible = waits <= 0 && !isEmpty

      const level = now.levels[name] ?? 0
      const cost = isDark ? null : costOf(now, name)
      const canPay = cost !== null && cost <= now.gold
      const key = `${level} ${cost} ${canPay} ${isDark}`
      if (key === drawn) return what
      drawn = key
      const isWhole = level >= most || most === Infinity
      vane.tint = isDark ? SHADE : level === 0 ? UNLIT : isWhole ? LIT : FAINT
      back.tint = isDark ? "#4a4486" : LIT
      // Who is in an egg is only seen as a shape.
      const isShape = isDark || hatches
      picture.tint = isShape ? SHADE : level === 0 ? PICTURE_UNLIT : LIT
      sign.visible = isDark
      ring.visible = !isDark
      drawRing(level)
      drawTag(cost, canPay, level)
      return what
    },
  }
}
export type Feather = ReturnType<typeof createFeather>
