import { Container, Graphics } from "pixi.js"
import { DRAWERS, LIP, type Tall } from "@/src/sim/foes/tallboyarBody"
import { mix } from "../between"
import { STRIKING, WARNING } from "../foes/figure"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import {
  fronts,
  hanging,
  insideFor,
  keyhole,
  knob,
  knobBrow,
  knobPupil,
  redKnob,
} from "./chest"
import { jaw } from "./head"

/*
 * One drawer of the Tallboyar. It has two knobs and a keyhole, and so a face: whatever he
 * is about to do is seen in it, right beside the feet of whoever stands on it.
 */

/** How he feels, as all of his drawers show it. */
export type Feels = "asleep" | "calm" | "wild" | "worn" | "gone"

type Moment = Readonly<{
  tall: Tall
  feels: Feels
  /** It is about to shut, or does. */
  isMeant: boolean
  isStriking: boolean
  /** Whether what it does hurts whoever stands on it then, or soon will. */
  isHot: boolean
  hero: Readonly<{ x: number; y: number }>
  time: number
  isHeroOn: boolean
}>

/** How much larger it is when it has come out towards us. */
const NEARER = 0.06
const KNOBS = { aside: 0.23, down: 50 }
/** So dark is one that is shut, as it lies flat in him. */
const SHUT_TINT = 0x8d83b4
const OPEN_TINT = 0xffffff
const PUPIL_REACH = 7.5

const createKnob = (x: number, side: 1 | -1) => {
  const calm = createPart(knob).view
  const red = createPart(redKnob).view
  const pupil = createPart(knobPupil).view
  const brow = createPart(knobBrow).view
  const view = new Container({ children: [calm, red, pupil, brow] })
  view.position.set(x, KNOBS.down)
  return {
    view,
    look({ feels, isMeant, hero, time }: Moment, at: number, y: number) {
      const isRed = isMeant
      calm.visible = !isRed
      red.visible = isRed
      const far = Math.atan2(hero.y - 60 - y, hero.x - at)
      const sees = feels === "asleep" || feels === "gone" ? 0 : PUPIL_REACH
      const roll = feels === "worn" ? time * 0.12 * side : far
      pupil.position.set(Math.cos(roll) * sees, Math.sin(roll) * sees)
      const isBlinking = feels === "calm" && (time + at) % 190 < 7
      const shut =
        feels === "asleep" || feels === "gone" || isBlinking ? 0.12 : 1
      for (const one of [calm, red, pupil]) one.scale.y = shut
      const isCross = isMeant || feels === "wild"
      brow.rotation = side * (isCross ? -0.42 : feels === "worn" ? 0.34 : 0.05)
      brow.y = isCross ? -15 : feels === "asleep" ? -12 : -25
    },
  }
}

export const createDrawer = (i: number) => {
  const { left, right, y } = DRAWERS[i]
  const wide = right - left
  const isLip = i === LIP
  const view = new Container()
  view.position.set((left + right) / 2, y)
  const shade = new Graphics()
    .poly([
      -wide / 2 + 6,
      96,
      wide / 2 - 6,
      96,
      wide / 2 - 26,
      142,
      26 - wide / 2,
      142,
    ]) // prettier-ignore
    .fill({ color: "#12061f", alpha: 0.5 })
  const glass = isLip ? jaw : fronts[i]
  const halo = createHalo(glass)
  const front = createPart(glass).view
  // His lip is painted half as large as it is.
  if (isLip) {
    halo.scale.set(2)
    front.scale.set(2)
  }
  const box = createPart(insideFor(i)).view
  const hung =
    i % 3 === 1 && !isLip ? createPart(hanging[i % hanging.length]).view : null
  hung?.position.set(wide * (i % 2 ? 0.37 : -0.37), 4)
  const knobs = isLip
    ? []
    : ([-1, 1] as const).map((side) =>
        createKnob(side * wide * KNOBS.aside, side),
      )
  const mouth = createPart(keyhole).view
  mouth.position.set(0, KNOBS.down + 12)
  mouth.visible = !isLip
  const body = new Container({
    children: [
      halo,
      front,
      ...knobs.map((one) => one.view),
      mouth,
      box,
      ...(hung ? [hung] : []),
    ],
  })
  view.addChild(shade, body)
  /** The bottom has fallen out of one that somebody has plunged through as it rattled. */
  let sags = 0
  return {
    view,
    draw(moment: Moment, was: number) {
      const { tall, feels, isMeant, isStriking, isHot, time, isHeroOn } = moment
      const out = was
      const isStuck = tall.stuck.includes(i)
      sags = mix(sags, isStuck ? 1 : 0, 0.2)
      // It rattles faster and faster, and it is drawn out a little before it snaps.
      const rattle = isMeant && !isStriking ? 3.2 : 0
      const pulled = rattle > 0 ? 0.35 : 0
      const size = 1 + (out + pulled) * NEARER
      body.scale.set(size, size + pulled * 0.03)
      body.position.set(
        Math.sin(time * 2.3) * rattle,
        Math.cos(time * 2.9) * rattle * 0.3,
      )
      // What holds stays level, whatever hangs out of it.
      front.rotation = sags * 0.045 * (isLip ? 2 : 1)
      box.visible = out > 0.03
      box.scale.set(1 / size, Math.max(0.05, out))
      shade.visible = out > 0.1
      shade.alpha = out
      const isBright = out > 0.5
      front.tint = isBright ? OPEN_TINT : SHUT_TINT
      for (const { view: one } of knobs)
        one.tint = isBright ? OPEN_TINT : 0xb4a8d0
      if (hung) {
        hung.visible = out > 0.3
        hung.rotation = Math.sin(time * 0.03 + i) * 0.06
        hung.scale.y = out
      }
      halo.visible = isHot && out > 0.3
      halo.tint = isStriking ? STRIKING : WARNING
      halo.alpha = 0.72 + 0.28 * Math.sin(time * 0.3)
      for (const one of knobs) one.look(moment, view.x, y + KNOBS.down)
      const says = isMeant ? 1.5 : feels === "worn" ? 1.35 : isHeroOn ? 1.12 : 1
      mouth.scale.set(1, feels === "gone" ? 1.2 : says)
    },
  }
}
