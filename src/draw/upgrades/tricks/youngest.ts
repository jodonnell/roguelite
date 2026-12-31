import { Container } from "pixi.js"
import { mix } from "@/src/draw/between"
import { createPart } from "@/src/draw/glass/part"
import { createSpring } from "@/src/draw/spring"
import {
  CROUCHES_STEPS,
  sizeOfChick,
  stageOf,
  youngestOf,
} from "@/src/sim/tricks/bought/youngest"
import { body, crowns, head, leg, tail, wing } from "./chickGlass"
import type { TrickView } from "./look"

/** It is painted so much larger than it is at first. */
const PAINTED = 0.52
const HEAD = { x: 24, y: -66 }
const SHOULDER = { x: 0, y: -40 }

/** A chick that trots along, crouches, and leaps at whoever is there. */
export const createYoungest = (): TrickView => {
  const far = createPart(leg).view
  const near = createPart(leg).view
  const flap = createPart(wing).view
  const other = createPart(wing).view
  const plume = createPart(tail).view
  const hats = crowns.map((glass) => createPart(glass).view)
  const face = new Container({
    ...HEAD,
    children: [createPart(head).view, ...hats],
  })
  const trunk = new Container({
    children: [other, plume, createPart(body).view, face, flap],
  })
  flap.position.set(SHOULDER.x, SHOULDER.y)
  other.position.set(SHOULDER.x + 12, SHOULDER.y - 6)
  const whole = new Container({ children: [far, near, trunk] })
  /** Behind the hero, who has to be seen however large it gets. */
  const behind = new Container({ children: [whole] })
  /** It doesn't get larger all at once, but with a jolt. */
  const grown = createSpring(0, { stiffness: 0.16, damping: 0.72 })
  let last = -1
  let walked = 0
  return {
    behind,
    draw({ run, alpha, now }) {
      behind.visible = true
      const chick = youngestOf(run)
      const size = sizeOfChick(run)
      if (run.step !== last) {
        if (last < 0 || run.step < last) grown.set(size)
        last = run.step
        grown.step(size)
        walked += (chick.x - chick.wasX) / size
      }
      const part = run.freeze > 0 ? 1 : alpha
      const x = mix(chick.wasX, chick.x, part)
      const y = mix(chick.wasY, chick.y, part)
      const stage = stageOf(chick)
      hats.forEach((hat, i) => {
        hat.visible = i === stage
      })
      plume.visible = stage === 3
      const { state, isInAir, steps, way } = chick
      const scale = PAINTED * grown.now()
      const speed = Math.abs(chick.x - chick.wasX)
      const isWalking = !isInAir && speed > 0.8
      const stride = walked * 0.09
      // It hops more than it walks.
      const hop = isWalking ? Math.abs(Math.sin(stride)) * 9 : 0
      const breath = Math.sin(now * 0.09) * 0.02
      const crouch = state === "crouches" ? Math.min(1, (steps + part) / 9) : 0
      const trembles = crouch * Math.sin(now * 1.7) * 1.6
      whole.position.set(x + trembles, y - hop * scale)
      whole.scale.set(
        way * scale * (1 + crouch * 0.16 - breath),
        scale * (1 - crouch * 0.24 + breath),
      )
      whole.rotation = state === "leaps" ? way * 0.35 : 0
      const swing = isWalking ? Math.sin(stride) * 0.7 : 0
      near.position.set(-3, -14)
      far.position.set(10, -15)
      near.rotation = isInAir ? 0.8 : swing
      far.rotation = isInAir ? 0.6 : -swing
      const beat = isInAir ? Math.sin(now * 0.95) * 0.8 + 0.7 : crouch * 0.9
      flap.rotation = beat
      other.rotation = beat * 0.9 + 0.2
      other.visible = isInAir || crouch > 0
      // The beak goes down before the leap, and first in it.
      const nod = Math.sin(now * 0.05) * 0.05
      const drawn =
        state === "crouches" ? Math.min(1, steps / CROUCHES_STEPS) : 0
      face.rotation = state === "leaps" ? 0.35 : nod + drawn * 0.3
      face.position.set(HEAD.x - drawn * 9, HEAD.y + drawn * 5)
    },
  }
}
