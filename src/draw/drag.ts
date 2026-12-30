import { mix } from "./between"
import { createSpring } from "./spring"

/** What is dragged along, as it is now. Angles are in radians. */
export type Dragged = Readonly<{
  /** Which way each joint of a cape or a tail points: down is a quarter turn. */
  bends: readonly number[]
  /** How far what sits loose on top is off its place, and how it is turned. */
  lift: number
  turn: number
}>

type Drag = Readonly<{
  /** One step. `ahead` and `down` are the speed of whoever drags it. */
  step: (speed: Readonly<{ ahead: number; down: number }>) => void
  /** One step for someone who lies on its back, on top of it. */
  lie: () => void
  /** One step in which all stands still. */
  hold: () => void
  /** Whoever drags it has turned round, and it is still where it was. */
  mirror: () => void
  /** Knocks what is on top down, or up if it is below zero. */
  kick: (by: number) => void
  /** Somewhere between the last two steps. */
  at: (alpha: number) => Dragged
}>

const DOWN = Math.PI / 2
const LEAST_BEND = DOWN - 0.35
const MOST_BEND = DOWN * 2.8
/** From this speed on, the wind has all of a cape. */
const WINDY_SPEED = 6

const clamp = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value))

/**
 * A cape or a tail, and a helm or a lid, that come late and swing past where
 * they should be. `hanging` has a joint for each angle at rest, or none.
 */
export const createDrag = (hanging: readonly number[] = []): Drag => {
  const joints = hanging.map((angle, i) =>
    createSpring(angle, {
      stiffness: Math.max(0.12, 0.3 - i * 0.035),
      damping: 0.7,
    }),
  )
  const lift = createSpring(0, { stiffness: 0.24, damping: 0.74 })
  const turn = createSpring(0, { stiffness: 0.2, damping: 0.78 })
  let time = 0
  const read = (): Dragged => ({
    bends: joints.map((joint) => joint.now()),
    lift: lift.now(),
    turn: turn.now(),
  })
  let was = read()
  let now = was

  return {
    step({ ahead, down }) {
      was = now
      time += 1
      const wind = Math.atan2(4.5 - down * 0.7, -ahead * 1.3 - 1.4)
      const blown = wind < -DOWN / 2 ? wind + Math.PI * 2 : wind
      const windy = Math.min(1, Math.hypot(ahead, down) / WINDY_SPEED)
      let before = blown
      joints.forEach((joint, i) => {
        const wave = Math.sin(time * (0.1 + windy * 0.3) - i * 1.1)
        const target =
          mix(hanging[i], mix(blown, before, i ? 0.5 : 0), windy) +
          wave * (0.03 + windy * 0.05 * (i + 1))
        joint.set(clamp(joint.step(target), LEAST_BEND, MOST_BEND))
        before = joint.now()
      })
      lift.step(clamp(-down * 0.6, -13, 4))
      turn.step(clamp(-ahead * 0.012 - down * 0.004, -0.25, 0.2))
      now = read()
    },
    lie() {
      was = now
      for (const joint of joints) joint.step(DOWN - 0.1)
      lift.step(0)
      turn.step(0)
      now = read()
    },
    hold() {
      was = now
    },
    mirror() {
      for (const joint of joints) joint.set(Math.PI - joint.now())
      turn.set(-turn.now())
      now = read()
    },
    kick: lift.kick,
    at: (alpha) => ({
      bends: now.bends.map((bend, i) => mix(was.bends[i], bend, alpha)),
      lift: mix(was.lift, now.lift, alpha),
      turn: mix(was.turn, now.turn, alpha),
    }),
  }
}
