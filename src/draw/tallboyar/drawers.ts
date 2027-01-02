import { Container, Graphics } from "pixi.js"
import {
  DRAWERS,
  FLOORS,
  LIP,
  SHOULDERS,
  type Tall,
} from "@/src/sim/foes/tallboyarBody"
import { clamp01, mix } from "../between"
import { createHalo } from "../glass/halo"
import { createPart } from "../glass/part"
import { createSpring } from "../spring"
import type { Beat } from "./beat"
import {
  DRAWER_TALL,
  fronts,
  hanging,
  insideFor,
  keyhole,
  knob,
  knobBrow,
  knobPupil,
  paintOf,
} from "./chest"
import { jaw } from "./head"
import { chinFor, MAW_DEEP, teethFor, throatFor, tongue } from "./maw"

/*
 * One drawer of the Tallboyar. It has two knobs and a keyhole, and so a face, and below
 * that a mouth. Whatever he is about to do is seen in it, right at the feet of whoever
 * stands on it: before it shuts, it gapes as far as it can.
 */

/** How he feels, as all of his drawers show it. */
export type Feels = "asleep" | "yawns" | "calm" | "wild" | "worn" | "gone"

export type Moment = Readonly<{
  tall: Tall
  feels: Feels
  beat: Beat
  hero: Readonly<{ x: number; y: number }>
  time: number
}>

/** How much larger it is when it has come out towards us. */
const NEARER = 0.06
const KNOBS = { aside: 0.23, down: 50 }
/** So dark is one that is shut, as it lies flat in him. */
const SHUT_TINT = 0x8d83b4
const OPEN_TINT = 0xffffff
const PUPIL_REACH = 7.5
/** His chin is so far up behind his face as long as his mouth is shut. */
const TUCKED = 46
/** So far at most it drops. */
const DROPS = 128

/** How far down there is nothing under each of them. */
const roomUnder = (i: number): number => {
  const { left, right, y } = DRAWERS[i]
  const below = [
    ...FLOORS,
    SHOULDERS,
    ...DRAWERS.filter((one) => one.left < right && one.right > left).map(
      (one) => one.y,
    ),
  ].filter((at) => at > y)
  return Math.min(...below) - y
}

/** What a drawer's face does, each of which swings to where it should be. */
type Face = Readonly<{
  /** How much nearer to us it is than it usually is. */
  near: number
  /** How far its mouth is open, from 0 to 1. */
  gape: number
  /** How tall its front is: it throws back its head. */
  tall: number
  /** How far its brows are up, and how cross they are, or worried below zero. */
  brow: number
  cross: number
  /** How wide its eyes are: 0 is shut, and 1 as usual. */
  eyes: number
  /** How far its tongue is out. */
  tongue: number
  /** How far its linen jumps up. */
  jump: number
  /** How far it is lit from within. */
  light: number
}>
const CALM: Face = {
  near: 0,
  gape: 0,
  tall: 1,
  brow: 0,
  cross: 0,
  eyes: 1,
  tongue: 0,
  jump: 0,
  light: 0,
}
const NAMES = Object.keys(CALM) as (keyof Face)[]
const HICCUPS_EVERY = 370

/** It is about to shut: it starts, gapes wider and wider, gulps, and snaps. */
const gapes = ({ mood, steps, gathers, holds, sign }: Beat): Face => {
  if (mood === "strike") {
    return { ...CALM, near: -0.07, eyes: 0.14, cross: 1, jump: 1, light: 1 }
  }
  if (gathers === 0) {
    return {
      ...CALM,
      near: 0.05,
      brow: 1,
      eyes: 1.4,
      jump: steps < 6 ? 0.4 : 0,
    }
  }
  const gulp = sign > 0 ? Math.sin(Math.min(1, sign * 1.2) * Math.PI) : 0
  return {
    near: 0.05 + 0.15 * gathers + 0.06 * holds - gulp * 0.05,
    gape: 0.74 * gathers + 0.26 * holds + gulp * 0.06,
    tall: 1 - 0.24 * gathers - 0.04 * holds,
    brow: 0.5 - 0.4 * holds - gulp * 0.6,
    cross: 1.1 * gathers,
    eyes: sign > 0 ? 0.35 : 1.3 - 0.35 * holds,
    tongue: gathers * (1 - clamp01(sign * 3)) * (0.86 + 0.14 * holds),
    jump: 0,
    light: 0.4 * gathers + 0.4 * holds + gulp * 0.3,
  }
}

/** He leans over, and whatever is open holds on by its teeth. */
const gritsTeeth = ({ mood, gathers, holds, sign, heaves }: Beat): Face => {
  if (mood === "strike") {
    return {
      ...CALM,
      near: 0.12,
      eyes: 1.4,
      brow: 1,
      gape: 0.4,
      jump: 1.25,
      light: 1,
    }
  }
  return {
    ...CALM,
    // With each heave all of them squeeze, and then look about what came of it.
    near: 0.05 * gathers + 0.07 * heaves,
    gape: 0.3 * gathers + 0.22 * holds - 0.2 * heaves,
    tall: 1 - 0.08 * gathers - 0.1 * heaves,
    jump: 0.7 * heaves,
    brow: 0.8 * gathers - 0.8 * holds,
    cross: -0.9 * gathers + 1.3 * holds + (sign > 0 ? 0.7 : 0) + heaves,
    eyes: sign > 0 ? 0.3 : 1 + 0.4 * gathers - heaves,
    light: 0.3 * holds + (sign > 0 ? 0.3 : 0),
  }
}

const createKnob = (x: number, side: 1 | -1) => {
  const ball = createPart(knob).view
  const pupil = createPart(knobPupil).view
  const eye = new Container({ children: [ball, pupil] })
  const brow = createPart(knobBrow).view
  const view = new Container({ children: [eye, brow] })
  view.position.set(x, KNOBS.down)
  return {
    view,
    look(
      face: Record<keyof Face, number>,
      to: Readonly<{ x: number; y: number }> | "rolls",
      time: number,
      isBlinking: boolean,
    ) {
      const roll =
        to === "rolls" ? time * 0.12 * side : Math.atan2(to.y, to.x - x)
      const open = isBlinking ? 0.12 : Math.max(0.1, face.eyes)
      pupil.position.set(
        Math.cos(roll) * PUPIL_REACH,
        Math.sin(roll) * PUPIL_REACH,
      )
      // Eyes that are wide open have small pupils.
      pupil.scale.set(Math.min(1, 1.5 - open * 0.5))
      eye.scale.set(Math.max(1, mix(1, open, 0.5)), open)
      brow.rotation = side * (-0.42 * face.cross + 0.05)
      brow.position.set(
        -side * Math.max(0, face.cross) * 4,
        -25 - face.brow * 13 + Math.max(0, face.cross) * 9,
      )
    },
  }
}

export const createDrawer = (i: number) => {
  const { left, right, y } = DRAWERS[i]
  const wide = right - left
  const isLip = i === LIP
  const middle = (left + right) / 2
  const view = new Container()
  view.position.set(middle, y)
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
  halo.tint = isLip ? "#ffb878" : paintOf(i).panel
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
  const nose = createPart(keyhole).view
  nose.visible = !isLip
  // His lip is the mouth of his whole face, and has that behind it.
  const throat = createPart(throatFor(i)).view
  const teeth = createPart(teethFor(i)).view
  const chin = createPart(chinFor(i)).view
  const licks = createPart(tongue).view
  const maw = new Container({ children: [throat, chin, licks, teeth] })
  const reach = Math.min(DROPS, roomUnder(i) - DRAWER_TALL * 0.72 - 34)
  const body = new Container({
    children: [
      halo,
      maw,
      front,
      ...knobs.map((one) => one.view),
      nose,
      box,
      ...(hung ? [hung] : []),
    ],
  })
  view.addChild(shade, body)
  /** The bottom has fallen out of one that somebody has plunged through as it rattled. */
  let sags = 0
  let isBlinking = false
  let looksAt: Readonly<{ x: number; y: number }> | "rolls" = { x: 0, y: 1 }
  let time = 0
  let chews = 0
  let shakes = 0
  const springs = Object.fromEntries(
    NAMES.map((name) => [
      name,
      createSpring(CALM[name], {
        // Its tongue comes late, and its eyes are quick.
        stiffness: name === "tongue" ? 0.14 : name === "eyes" ? 0.4 : 0.22,
        damping: name === "tongue" ? 0.78 : name === "eyes" ? 0.6 : 0.68,
      }),
    ]),
  ) as Record<keyof Face, ReturnType<typeof createSpring>>
  const read = () =>
    Object.fromEntries(
      NAMES.map((name) => [name, springs[name].now()]),
    ) as Record<keyof Face, number>
  let was = read()
  let now = was

  const faceNow = ({ tall, feels, beat }: Moment, isMeant: boolean): Face => {
    const isOut = tall.out[i] > 0.5
    if (feels === "gone") return { ...CALM, eyes: 0.1, brow: 0.3 }
    if (feels === "asleep") return { ...CALM, eyes: 0.1, brow: -1 }
    if (feels === "yawns") {
      // After three hundred years it has a good yawn first.
      return isOut
        ? {
            ...CALM,
            near: 0.05,
            gape: 0.56,
            tall: 0.9,
            tongue: 0.66,
            eyes: 0.14,
            brow: 0.9,
            cross: -0.7,
          }
        : { ...CALM, eyes: 0.5, brow: 0.6 }
    }
    if (isMeant) return gapes(beat)
    if (chews > 0) {
      // Nobody in there? It chews on it all the same.
      const chew = Math.max(0, Math.sin(time * 0.42))
      return { ...CALM, gape: chew * 0.2, eyes: 0.55, cross: 0.5 }
    }
    const isLeaning = beat.attack === "leans" && beat.mood !== "rest"
    if (isLeaning && (isOut || beat.mood === "windup")) {
      const face = gritsTeeth(beat)
      return isOut ? face : { ...face, gape: 0, near: 0, jump: 0, light: 0 }
    }
    if (feels === "worn") {
      // Out of breath, with its tongue out.
      const pants = isOut ? 0.34 + Math.sin(time * 0.24 + i) * 0.14 : 0
      return {
        ...CALM,
        gape: pants,
        tongue: pants * 1.7,
        eyes: 0.62,
        cross: -0.8,
      }
    }
    const isWild = feels === "wild"
    // It breathes, and the breath goes through him from below to the top.
    const breath = Math.sin(time * 0.045 - y * 0.004) * 0.016
    // And now and then a hiccup goes the same way.
    const hiccup = (time - i * 31 + y * 0.03) % HICCUPS_EVERY
    const hics = !isWild && hiccup > 0 && hiccup < 9
    return {
      ...CALM,
      near: isOut ? breath + (hics ? 0.07 : 0) : 0,
      cross: isWild ? 1 : 0,
      jump: hics ? 0.9 : 0,
      // Now and then one of them wonders.
      brow: hics || (!isWild && (time + i * 90) % 560 < 50) ? 1 : 0,
      eyes: hics ? 1.5 : tall.on === i ? 1.2 : 1,
    }
  }

  return {
    view,
    step(moment: Moment) {
      const { tall, feels, beat, hero } = moment
      time = moment.time + i * 31
      const isMeant =
        beat.attack === "shuts" && tall.which === i && beat.mood !== "rest"
      if (isMeant && beat.mood === "strike" && beat.steps <= 1) {
        springs.gape.set(0)
        springs.tongue.set(0)
        springs.tall.kick(0.16)
        chews = 62
      }
      if (!isMeant || beat.mood !== "strike") chews = Math.max(0, chews - 1)
      if (tall.stuck.includes(i)) chews = 0
      sags = mix(sags, tall.stuck.includes(i) ? 1 : 0, 0.2)
      const face = faceNow(moment, isMeant)
      was = now
      for (const name of NAMES) {
        springs[name].step(face[name])
        if (beat.mood === "strike") springs[name].step(face[name])
      }
      now = read()
      view.zIndex = isMeant ? 1 : 0
      // It trembles as it can hardly hold it any more.
      const strains = isMeant ? beat.holds * 2.6 : 0
      const leans =
        beat.attack === "leans" && tall.out[i] > 0.5 ? beat.holds : 0
      shakes = beat.mood === "windup" ? strains + leans * 1.6 : 0
      isBlinking = feels === "calm" && time % 190 < 7
      // When one of them is about to do something, all others stare at it.
      const isOther =
        beat.attack === "shuts" && beat.mood === "windup" && !isMeant
      const to = isOther ? DRAWERS[tall.which] : null
      if (feels === "worn") looksAt = "rolls"
      else if (to) {
        looksAt = {
          x: (to.left + to.right) / 2 - middle,
          y: to.y - y,
        }
      } else looksAt = { x: hero.x - middle, y: hero.y - 60 - y - KNOBS.down }
    },
    draw({ tall, feels }: Moment, out: number, alpha: number) {
      const face = Object.fromEntries(
        NAMES.map((name) => [name, mix(was[name], now[name], alpha)]),
      ) as Record<keyof Face, number>
      const size = 1 + out * NEARER + face.near
      body.scale.set(size)
      body.position.set(
        Math.sin(time * 2.3) * shakes,
        Math.cos(time * 2.9) * shakes * 0.3,
      )
      const scale = isLip ? 2 : 1
      // His lip has nowhere to go but towards us.
      const high = isLip ? 1 + (1 - face.tall) * 0.5 : face.tall
      front.scale.set(scale * (isLip ? 1 + face.gape * 0.06 : 1), scale * high)
      halo.scale.copyFrom(front.scale)
      // What holds stays level, whatever hangs out of it.
      const tilts = (tall.lean * 0.075 * out) / scale
      front.rotation = sags * 0.045 * scale + tilts
      maw.rotation = tilts
      const gape = Math.max(0, face.gape)
      const under = (DRAWER_TALL + 3) * high
      maw.visible = !isLip && gape > 0.015
      if (maw.visible) {
        const drop = gape * reach
        throat.y = under
        throat.scale.y = (drop + 12) / MAW_DEEP
        chin.y = under - TUCKED * (1 - Math.min(1, gape * 2.4)) + drop
        chin.rotation = Math.sin(time * 0.31) * 0.012 * gape
        teeth.y = under - 27 * (1 - Math.min(1, gape * 3))
        licks.visible = face.tongue > 0.05
        licks.position.set(wide * 0.06, under + 4)
        licks.rotation = -0.16 + Math.sin(time * 0.17) * 0.2
        // It hangs out over the chin.
        licks.scale.y = (Math.max(0, face.tongue) * (drop + 26)) / 104
      }
      box.visible = out > 0.03
      const jump = 1 + Math.max(0, face.jump) * 0.9
      box.scale.set(1 / size, (Math.max(0.05, out) * jump) / size)
      shade.visible = out > 0.1
      shade.alpha = out * (1 - gape * 0.6)
      const isBright = out > 0.5 || gape > 0.3
      front.tint = isBright ? OPEN_TINT : SHUT_TINT
      maw.tint = front.tint
      if (hung) {
        hung.visible = out > 0.3
        hung.rotation = Math.sin(time * 0.03) * 0.06 - tall.lean * 0.85
        hung.scale.y = out
      }
      const light = clamp01(face.light)
      halo.visible = light > 0.03
      halo.alpha = isLip ? light * 0.4 : light
      for (const one of knobs) {
        one.view.tint = isBright ? OPEN_TINT : 0xb4a8d0
        one.view.y = KNOBS.down * high
        one.look(face, looksAt, time, isBlinking)
      }
      nose.position.set(0, (KNOBS.down + 12) * high)
      nose.scale.set(1, (feels === "gone" ? 1.2 : 1) * mix(1, high, 0.6))
    },
  }
}
