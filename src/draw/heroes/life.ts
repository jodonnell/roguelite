import { clamp } from "@/src/sim/between"
import { mix } from "../between"
import type { Glass } from "../glass/paintPart"
import { createSpring } from "../spring"
import type { Mood, HeroPose } from "./moves"

/*
 * What gives a hero weight. Its key poses say where it goes: here is what comes late
 * on the way there. The head, a free hand and what it carries follow the body and swing
 * past it, and whiskers, a beard or a nose hang from the head and follow that.
 *
 * It only ever adds to a pose, and never to a weapon that strikes: that is where the
 * rules hit.
 */

/** What its face shows. The last two are seen only if it has eyes for them. */
export type Face = Mood | "wide" | "glad"

/** Something that hangs from the head, on top of it, painted in its place there. */
export type Hung = Readonly<{
  glass: Glass
  /** Where it is fastened, and which way it goes from there: 0 is ahead, more is down. */
  x: number
  y: number
  way: number
  /** How far it gives, 0 if it is stiff. */
  gives: number
  /** How far it is turned by what it feels. */
  faces?: Partial<Record<Face, number>>
}>

/** How loosely it holds itself, each from 0, as stiff as a board. */
export type Life = Readonly<{
  hung: readonly Hung[]
  head: number
  hand: number
  /** What it carries about, while it doesn't strike with that. */
  weapon: number
}>

type Going = Readonly<{
  pose: HeroPose
  /** What it is up to: a weapon is only carried in some of it. */
  doing: string
  face: Face
  ahead: number
  down: number
}>

type Living = Readonly<{
  step: (going: Going) => HeroPose
  /** It has turned round, and what hangs is still where it was. */
  mirror: () => void
  /** How far each thing that hangs is turned, somewhere between the last two steps. */
  turns: (alpha: number) => readonly number[]
  /** One step in which all stands still. */
  hold: () => void
}>

const CARRIED = ["idle", "run", "air", "land", "stop", "proud", "tired"]
/** A hand that is nearer to the weapon than this holds it, and doesn't come late. */
const HOLDS = 24
const MOST_HEAD = 0.34
const MOST_HAND = 26
const MOST_WEAPON = 0.3
const MOST_HUNG = 0.75

/** How far a push turns something that points this way. */
const torque = (way: number, x: number, y: number) =>
  y * Math.cos(way) - x * Math.sin(way)

export const createLife = ({ hung, head, hand, weapon }: Life): Living => {
  /** These run after the body, and how far behind they are is what is felt. */
  const body = createSpring(0, { stiffness: 0.3, damping: 0.72 })
  const ahead = createSpring(0, { stiffness: 0.26, damping: 0.66 })
  const down = createSpring(0, { stiffness: 0.3, damping: 0.66 })
  const handX = createSpring(0, { stiffness: 0.34, damping: 0.68 })
  const handY = createSpring(0, { stiffness: 0.34, damping: 0.68 })
  const swings = hung.map((_, i) =>
    createSpring(0, { stiffness: 0.2 - i * 0.012, damping: 0.8 }),
  )
  let isNew = true
  let time = 0
  let carried = 0
  let free = 0
  let wasHead = 0
  let was: readonly number[] = hung.map(() => 0)
  let now = was

  return {
    step({ pose, doing, face, ahead: vx, down: vy }) {
      time += 1
      const turn = pose.lean + pose.bodyTurn
      if (isNew) {
        isNew = false
        body.set(turn)
        handX.set(pose.farHandX)
        handY.set(pose.farHandY)
      }
      const late = body.step(turn) - turn
      const pushX = ahead.step(vx) - vx
      const pushY = down.step(vy) - vy

      const isFree =
        Math.hypot(pose.farHandX - pose.weaponX, pose.farHandY - pose.weaponY) >
        HOLDS
      free = isFree ? mix(free, 1, 0.34) : 0
      const offX = handX.step(pose.farHandX) - pose.farHandX + pushX * 1.3
      const offY = handY.step(pose.farHandY) - pose.farHandY + pushY * 1.1
      const isCarried = CARRIED.includes(doing)
      carried = isCarried ? mix(carried, 1, 0.3) : 0

      const helmTurn =
        pose.helmTurn +
        clamp((late * 0.75 + pushX * 0.018) * head, -MOST_HEAD, MOST_HEAD)
      const wind = Math.min(1, Math.hypot(vx, vy) / 14)
      const headNow = turn + helmTurn
      was = now
      now = hung.map(({ way, gives, faces }, i) => {
        // It lags behind the head, is blown about by the air, and never hangs quite still.
        const pushed = torque(
          way,
          pushX * 0.05 - vx * 0.026,
          pushY * 0.05 - vy * 0.024,
        )
        const flutter =
          Math.sin(time * (0.055 + wind * 0.5) - i * 1.3) * (0.03 + wind * 0.07)
        const rest = faces?.[face] ?? 0
        swings[i].kick((wasHead - headNow) * 0.5 * gives)
        const to = rest + (pushed + flutter) * gives
        return clamp(swings[i].step(to), rest - MOST_HUNG, rest + MOST_HUNG)
      })
      wasHead = headNow

      const swung = clamp(
        torque(pose.weaponTurn + turn, pushX, pushY) * 0.022 * weapon * carried,
        -MOST_WEAPON,
        MOST_WEAPON,
      )
      const sunk = clamp(pushY * 0.35, -5, 7) * weapon * carried
      const isHeldByNear = pose.nearHandX === pose.weaponX
      return {
        ...pose,
        helmX: pose.helmX + clamp(pushX * 0.7, -6, 6) * head,
        helmY: pose.helmY + clamp(pushY * 0.55, -6, 9) * head,
        helmTurn,
        farHandX:
          pose.farHandX + clamp(offX * hand * free, -MOST_HAND, MOST_HAND),
        farHandY:
          pose.farHandY + clamp(offY * hand * free, -MOST_HAND, MOST_HAND),
        weaponTurn: pose.weaponTurn + swung,
        weaponY: pose.weaponY + sunk,
        nearHandY: pose.nearHandY + (isHeldByNear ? sunk : 0),
      }
    },
    mirror() {
      for (const spring of [ahead, body]) spring.set(-spring.now())
      for (const swing of swings) swing.set(-swing.now())
      wasHead = -wasHead
      now = swings.map((swing) => swing.now())
    },
    turns: (alpha) => now.map((turn, i) => mix(was[i], turn, alpha)),
    hold() {
      was = now
    },
  }
}

/** What a hero does one after the other: each pose, and in which step it is there. */
export const through = <Pose extends Readonly<Record<string, number>>>(
  time: number,
  blend: (from: Pose, to: Pose, part: number) => Pose,
  beats: readonly (readonly [at: number, pose: Pose, steps?: number])[],
): Pose => {
  let pose = beats[0][1]
  for (const [at, next, steps = 10] of beats.slice(1)) {
    const part = clamp((time - at + steps) / steps, 0, 1)
    if (part === 0) break
    // A little too far, and back again.
    pose = blend(pose, next, 1 + 2.7 * (part - 1) ** 3 + 1.7 * (part - 1) ** 2)
  }
  return pose
}
