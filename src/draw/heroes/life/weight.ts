import { clamp } from "@/src/sim/between"
import { CELL } from "@/src/sim/grid"
import { mix } from "../../between"
import { createSpring } from "../../spring"
import { cutOf, type Change, type HeroNumber } from "../moves"
import { add, arm, type Body, fade, hop, isCutting, nearTo } from "./acting"
import type { Moment } from "./life"

/* What all bodies have in common. How much of it each has, is up to who it is. */

export type Weight = Readonly<{
  /** How deep its knees give when it lands, and how hard that pulls its head down. */
  knees: number
  nods: number
  /** How loose its head and its free hand are. */
  head: number
  hand: number
  /** How fast what it holds comes after its hand, and how long that swings on. */
  grip: Readonly<{ stiffness: number; damping: number }>
  /** And how far it is pulled along as the hero gets faster or slower. */
  swings: number
  /** How far its feet go apart as it stops. Without that, it has a pose for it. */
  brakes?: number
  /** How it turns round on the run. Without that, it has a pose for it. */
  turns?: "on its heels" | "on its toes"
  /** How much it makes of being in the air. Without that, it has poses for it. */
  airy?: number
  /** How much it goes from one foot to the other as it stands. */
  rocks: number
  /** How high it is thrown by what kills it. */
  thrown: number
  /** After a while on the floor, this goes up once more, and drops. */
  lastWord: Change
  /** In some poses its free hand is a foreleg, which it stands on. */
  isOnAllFour?: (key: string) => boolean
}>

/** Nothing else is going on in these, so that all of it may give way. */
const CALM =
  /^(idle|bored|run|trot|air|land|stop|turn|tired|proud|cheering|load|lug)$/
/** And in these, what it holds comes after its hand. Elsewhere it is led. */
const DRAGS = /^(hurt|shy|skid|recovery)/
const ON_FEET = new Set(["idle", "land", "tired", "stop"])

/** So late it may be: turns in radians, and all else in units of the glass. */
const LATE = [
  ["helmX", 0.34, 0.7, 16],
  ["helmY", 0.36, 0.68, 14],
  ["helmTurn", 0.32, 0.71, 0.5],
  ["farHandX", 0.3, 0.7, 40],
  ["farHandY", 0.27, 0.72, 40],
] as const
/** The far hand also holds the weapon if it is as near to it as this. */
const HOLDS_WITHIN = 24

const READY_WITHIN = 7 * CELL
/** How all hold themselves when somebody is near. */
const READY = (): Change => ({
  bodyY: 3,
  lean: 0.03,
  nearLegX: 6,
  farLegX: -6,
  farHandY: -8,
})

/** How broad a blade is in each step in which it cuts. */
const SMEARED = [1.34, 1.16, 1.04]

/** How far a push turns something that points this way. */
export const torque = (way: number, x: number, y: number) =>
  y * Math.cos(way) - x * Math.sin(way)

/** How much of its free hand is free. */
const freedomOf = ({ farHandX, farHandY, weaponX, weaponY }: Body) =>
  clamp(
    (Math.hypot(farHandX - weaponX, farHandY - weaponY) - HOLDS_WITHIN) / 20,
    0,
    1,
  )

/** Moves what it holds, and the hand or the hands that hold it. */
const carry = (pose: Body, x: number, y: number) => {
  const isByBoth = freedomOf(pose) === 0
  const nearAway = Math.hypot(
    pose.nearHandX - pose.weaponX,
    pose.nearHandY - pose.weaponY,
  )
  if (nearAway <= HOLDS_WITHIN) add(pose, arm(x, y))
  else add(pose, { weaponX: x, weaponY: y })
  if (isByBoth) add(pose, { farHandX: x, farHandY: y })
}

const spread = (pose: Body, by: number) =>
  add(
    pose,
    { nearLegX: 1, farLegX: -1, nearLegTurn: -0.016, farLegTurn: 0.016 },
    by,
  )

/** It is thrown in an arc, hits the floor, and its head and its legs hit it later. */
const tumble = (pose: Body, { run }: Moment, high: number, last: Change) => {
  const at = run.endingSteps
  const flies = hop(at, 2, 27)
  add(pose, {
    y: (-40 * flies - 11 * hop(at, 27, 39) - 3 * hop(at, 39, 46)) * high,
    lean: -0.16 * hop(at, 4, 24),
    helmTurn: -0.3 * hop(at, 4, 27) + 0.26 * hop(at, 28, 42),
    nearLegTurn: -0.9 * flies - 0.5 * hop(at, 28, 44),
    farLegTurn: -0.5 * flies - 0.7 * hop(at, 31, 49),
    farHandY: -18 * hop(at, 27, 44),
    capeTurn: 0.5 * hop(at, 4, 30),
  })
  add(pose, last, hop(at, 44, 72))
}

/** It pushes off, gathers itself at the top, and looks for the ground with its feet. */
const fly = (pose: Body, { hero: { vy } }: Moment, airy: number) => {
  const off = clamp((-vy - 9) / 9, 0, 1) * airy
  const top = clamp(1 - Math.abs(vy) / 6, 0, 1) * airy
  const down = clamp((vy - 8) / 12, 0, 1) * airy
  add(pose, {
    tall: off * 0.06 - top * 0.05 + down * 0.05,
    nearLegTurn: down * 0.3 - off * 0.3 - top * 0.3,
    farLegTurn: off * 0.35 + top * 0.3 - down * 0.2,
    nearLegY: down * 4 - top * 9,
    farLegY: off * 5 + down * 8 - top * 8,
    bodyTurn: top * 0.05 + down * 0.07,
    helmTurn: top * 0.08 - off * 0.1,
    farHandY: off * 12 - top * 10 - down * 20,
  })
  carry(pose, 0, off * 8 - top * 6 - down * 12)
}

/** From one foot to the other, and its head stays where it was. */
const rock = (pose: Body, { time }: Moment, much: number) => {
  const sway = clamp(Math.sin(time * 0.024) * 2.4, -1, 1)
  const isLifted = 1 - Math.abs(sway)
  const breath = Math.sin(time * 0.065)
  const lifted = Math.cos(time * 0.024) > 0 ? "nearLegY" : "farLegY"
  add(
    pose,
    {
      tall: breath * 0.01 - isLifted * 0.014,
      bodyX: sway * 5,
      lean: sway * 0.02,
      helmX: -sway * 2.5,
      helmTurn: -sway * 0.035,
      weaponTurn: sway * 0.05,
      farHandX: sway * 3,
      [lifted]: -isLifted * 7,
    },
    much,
  )
}

/** It sets its heels in and sits back, and so it does as it turns round. */
const brake = (
  pose: Body,
  { key, sinceRun, sinceTurn }: Moment,
  { brakes = 0, turns }: Weight,
) => {
  const stop = ON_FEET.has(key) ? fade(sinceRun - 1, 17) * brakes : 0
  spread(pose, stop)
  add(
    pose,
    { bodyX: -0.4, bodyY: 0.45, nearLegTurn: -0.023, farHandY: -1.1 },
    stop,
  )
  if (!turns) return
  const turned = fade(sinceTurn, 12)
  add(
    pose,
    turns === "on its heels"
      ? {
          lean: -0.2,
          bodyY: 5,
          helmX: 8,
          helmTurn: 0.1,
          farHandX: -20,
          farHandY: -16,
          nearLegX: 12,
          nearLegTurn: -0.35,
        }
      : { lean: 0.12, bodyY: 5, helmX: 5, farLegX: -11, farLegTurn: 0.5 },
    turned,
  )
}

export const createWeight = (
  weight: Weight,
  ready: (time: number) => Change = READY,
) => {
  const { knees, nods, head, hand, grip, swings } = weight
  const late = LATE.map(
    ([name, stiffness, damping, most]) =>
      [name, createSpring(0, { stiffness, damping }), most] as const,
  )
  const body = createSpring(0, { stiffness: 0.3, damping: 0.72 })
  const near = createSpring(0, grip)
  const far = createSpring(0, grip)
  const aside = createSpring(0, { stiffness: 0.34, damping: 0.66 })
  /** How deep it has gone, and where its head and its hands are by then. */
  const dip = createSpring(0, { stiffness: 0.2, damping: 0.74 })
  const chin = createSpring(0, { stiffness: 0.24, damping: 0.76 })
  const hands = createSpring(0, { stiffness: 0.18, damping: 0.8 })
  let isNew = true
  let readiness = 0
  let heldAt = 0

  /** Its head and its free hand are where they were, and go on when it stops. */
  const lag = (pose: Body, { key, pushX, pushY }: Moment) => {
    const turn = pose.lean + pose.bodyTurn
    if (isNew) body.set(turn)
    const isFree = !isCutting(key) && !weight.isOnAllFour?.(key)
    const free = isFree ? freedomOf(pose) * hand : 0
    const lates: Partial<Record<HeroNumber, number>> = {}
    for (const [name, spring, most] of late) {
      if (isNew) spring.set(pose[name])
      const by = clamp(spring.step(pose[name]) - pose[name], -most, most)
      lates[name] = by * (name.startsWith("far") ? free : head)
    }
    const bent = body.step(turn) - turn
    add(pose, lates)
    add(
      pose,
      {
        helmX: clamp(pushX * 0.7, -6, 6),
        helmY: clamp(pushY * 0.5, -6, 8),
        helmTurn: clamp(bent * 0.75 + pushX * 0.018, -0.34, 0.34),
      },
      head,
    )
    add(
      pose,
      {
        farHandX: clamp(pushX * 1.3, -20, 20),
        farHandY: clamp(pushY * 1.1, -20, 20),
      },
      free,
    )
  }

  const drag = (pose: Body, { key, sinceTurn, pushX, pushY }: Moment) => {
    const isCalm = CALM.test(key)
    const isDragged = isCalm || DRAGS.test(key)
    for (const [name, spring] of [
      ["weaponTurn", near],
      ["farWeaponTurn", far],
    ] as const) {
      const to = pose[name]
      spring.set(nearTo(spring.now(), to))
      // Whoever turns round has it where it was, and has to bring it along.
      if (sinceTurn === 0) spring.set(nearTo(Math.PI - spring.now(), to))
      if (isNew || !isDragged) spring.set(to)
      const now = spring.step(to)
      if (isDragged) pose[name] = now
    }
    if (sinceTurn === 0 && isCalm) aside.set(-1.4 * heldAt)
    if (!isCalm) aside.set(0)
    const by = aside.step(0)
    if (isCalm) {
      const way = pose.weaponTurn + pose.lean + pose.bodyTurn
      const swung = torque(way, pushX, pushY) * 0.022 * swings
      pose.weaponTurn += clamp(swung, -0.3, 0.3)
      const sunk = clamp(pushY * 0.35, -5, 7) * swings
      carry(pose, by, Math.abs(by) * 0.12 + sunk)
    }
    heldAt = pose.weaponX
  }

  const land = (pose: Body, { key, hero, sinceLand, hard }: Moment) => {
    if (sinceLand === 1) dip.kick(knees * (0.6 + 0.4 * hard))
    if (!hero.isGrounded) dip.set(0)
    const deep = clamp(dip.step(0), -7, 30)
    const low = chin.step(deep)
    const held = hands.step(deep)
    const isSlammed = key === "slam"
    if (!isSlammed && !CALM.test(key)) return
    add(pose, {
      bodyY: deep * (isSlammed ? 0.7 : 1),
      helmY: low * nods - (isSlammed ? 0 : (deep - low) * 0.5),
      helmTurn: low * nods * 0.016,
    })
    if (isSlammed) return
    // The hands are still up when the knees are down, and the other way round.
    carry(pose, 0, (held - deep) * 0.9)
    pose.farHandY += (held - deep) * 0.5
    if (!ON_FEET.has(key)) return
    spread(pose, Math.max(0, deep) * 0.55)
    // It comes up again, and goes a little too far.
    const up = hop(sinceLand, 9, 22) * (0.6 + 0.4 * hard)
    add(pose, { tall: 0.055, helmY: -5, capeTurn: 0.3 }, up)
  }

  /** It looks up or down at whoever it minds, and is ready for it. */
  const mind = (pose: Body, { key, foe, hero, run, time }: Moment) => {
    const isReady = !!foe && foe.far < READY_WITHIN && !run.ending
    readiness = mix(readiness, isReady ? 1 : 0, 0.14)
    if (ON_FEET.has(key)) add(pose, ready(time), readiness)
    if (!foe || !CALM.test(key) || key === "proud") return
    const isBehind = foe.way.x * hero.facing < 0
    add(pose, {
      helmTurn: clamp(foe.way.y, -0.8, 0.5) * (isBehind ? -0.07 : 0.12),
      helmX: isBehind ? -4 : 0,
    })
  }

  return {
    /** What is under all that only it does, */
    before(pose: Body, moment: Moment) {
      const { key, run } = moment
      lag(pose, moment)
      mind(pose, moment)
      if (key === "idle") rock(pose, moment, weight.rocks)
      if (key === "air" && weight.airy) fly(pose, moment, weight.airy)
      if (run.ending === "fallen")
        tumble(pose, moment, weight.thrown, weight.lastWord)
    },
    /** and what even that gives way to. */
    after(pose: Body, moment: Moment) {
      // The blade is broad for a moment as it goes by.
      pose.weaponWide *= SMEARED[cutOf(moment.run)?.at ?? SMEARED.length] ?? 1
      drag(pose, moment)
      land(pose, moment)
      if (CALM.test(moment.key) && moment.hero.isGrounded)
        brake(pose, moment, weight)
      isNew = false
    },
  }
}
