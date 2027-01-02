import type { PointData } from "pixi.js"
import { clamp } from "@/src/sim/between"
import { mix } from "../../between"
import { cutOf, type HeroNumber, type HeroPose } from "../moves"
import type { Life, Lively, Seen } from "./life"
import { createTrail, hop, nearTo, pulse } from "./springs"

/* What all bodies have in common. How much of it each has, is up to who it is. */

type Body = Record<HeroNumber, number>
type Character = Readonly<{
  /** How deep its knees give when it lands, and how hard that pulls its head down. */
  knees: number
  nods: number
  /** How fast what it holds comes after its hand, and how long that swings on. */
  grip: Readonly<{ stiffness: number; damping: number }>
  /** How far its feet go apart as it brakes, and how far it leans into a turn. */
  brakes: number
  /** How much it makes of being in the air. */
  airy: number
  /** How it holds itself when somebody is near, from 0 to 1. */
  ready: (pose: Body, much: number, time: number) => void
  /** All that only it does. */
  own: (pose: Body, seen: Seen, landed: Landed) => void
  isGlad?: (seen: Seen) => boolean
}>

/** How long ago it came down, and how hard, from 0 to 1. */
type Landed = Readonly<{ since: number; hard: number }>

type Nearest = Readonly<{
  way: PointData
  far: number
  /** It draws back to strike. */
  isDangerous: boolean
}>

const SEES_WITHIN = 620
const READY_WITHIN = 430
/** One that is about to strike is looked at, even if another is this much nearer. */
const DANGER_COUNTS = 0.45
const STARTLED_WITHIN = 330
const GLAD_STEPS = 96
const SORE_STEPS = 34
/** From this speed on a landing is felt, and at this one it is as hard as can be. */
const SOFT = 7
const HARD = 24

/** What it holds is free to swing in these, and belongs to the blow in all others. */
const LOOSE = new Set([
  "idle",
  "bored",
  "run",
  "air",
  "land",
  "tired",
  "proud",
  "cheering",
])
const ON_FEET = new Set(["idle", "land", "tired"])

const nearestOf = ({ hero, rooms, at }: Seen["run"]): Nearest | null => {
  let least = SEES_WITHIN
  let nearest: Nearest | null = null
  for (const foe of rooms[at].foes) {
    const x = foe.x - hero.x
    const y = foe.y - foe.height / 2 - (hero.y - hero.height * 0.7)
    const far = Math.max(1, Math.hypot(x, y))
    const isDangerous = foe.mood === "windup"
    const counts = isDangerous ? far * DANGER_COUNTS : far
    if (counts >= least || far >= SEES_WITHIN) continue
    least = counts
    nearest = { way: { x: x / far, y: y / far }, far, isDangerous }
  }
  return nearest
}

/** Moves what it holds, and the hand or the hands that hold it. */
const carry = (pose: Body, x: number, y: number) => {
  for (const hand of ["near", "far"] as const) {
    const [nameX, nameY] = [`${hand}HandX`, `${hand}HandY`] as const
    const away = Math.hypot(
      pose[nameX] - pose.weaponX,
      pose[nameY] - pose.weaponY,
    )
    if (away > 24) continue
    pose[nameX] += x
    pose[nameY] += y
  }
  pose.weaponX += x
  pose.weaponY += y
}

const spread = (pose: Body, by: number) => {
  pose.nearLegX += by
  pose.farLegX -= by
  pose.nearLegTurn -= by * 0.016
  pose.farLegTurn += by * 0.016
}

/** Gives a hero weight, by who it is. */
export const weighed =
  (create: () => Character): Life =>
  () => {
    const { knees, nods, grip, brakes, airy, ready, own, isGlad } = create()
    const near = createTrail(grip.stiffness, grip.damping)
    const far = createTrail(grip.stiffness, grip.damping)
    const handX = createTrail(0.34, 0.66)
    /** How deep it has gone, and where its head and its hands are by then. */
    const dip = createTrail(0.2, 0.74)
    const head = createTrail(0.24, 0.76)
    const hands = createTrail(0.18, 0.8)
    const lag = createTrail(0.22, 0.74)
    let last: HeroPose | null = null
    let wasAir = false
    let fell = 0
    let landed: Landed = { since: 99, hard: 0 }
    let speed = 0
    let sinceStop = 99
    let sinceDash = 99
    let readiness = 0
    /** Which way the weapon goes in the cut that is seen now. */
    let way = 0

    const trail = (pose: Body, seen: Seen, before: HeroPose) => {
      const isLoose = LOOSE.has(seen.doing)
      for (const [name, one] of [
        ["weaponTurn", near],
        ["farWeaponTurn", far],
      ] as const) {
        const to = pose[name]
        one.set(nearTo(one.now(), to))
        if (!isLoose) {
          one.snap(to)
          continue
        }
        // Whoever turns round has it where it was, and has to bring it along.
        if (seen.sinceTurn === 0) one.set(nearTo(Math.PI - one.now(), to))
        pose[name] = one.follow(to)
      }
      if (seen.sinceTurn === 0) handX.set(-2 * before.weaponX * 0.7)
      if (!isLoose) handX.set(0)
      const aside = handX.follow(0)
      if (isLoose) carry(pose, aside, Math.abs(aside) * 0.12)
    }

    /** The blade is broad for a moment as it goes by, and then it goes on a little. */
    const smear = (pose: Body, { run }: Seen, before: HeroPose) => {
      const cut = cutOf(run)
      if (!cut) return
      const isFar = cut.cut % 2 === 1
      if (cut.at === 0) {
        const by = pose.weaponTurn - before.weaponTurn
        way = isFar || Math.abs(by) < 0.5 ? 0 : Math.sign(by)
      }
      pose.weaponWide = [1.34, 1.16, 1.04][cut.at] ?? 1
      const on = Math.max(0, cut.at - 1)
      pose.weaponTurn += way * Math.min(0.16, on * 0.06)
      pose.bodyTurn += way * Math.min(0.06, on * 0.025)
      pose.helmTurn += way * Math.min(0.1, on * 0.04)
    }

    const land = (pose: Body, seen: Seen) => {
      const { hero } = seen.run
      if (!hero.isGrounded) fell = Math.max(0, hero.vy)
      if (hero.isGrounded && wasAir) {
        const hard = clamp((fell - SOFT) / (HARD - SOFT), 0, 1)
        dip.kick(knees * (0.25 + 0.75 * hard * hard))
        landed = { since: -1, hard: 0.35 + 0.65 * hard }
      }
      landed = { ...landed, since: landed.since + 1 }
      if (!hero.isGrounded && !wasAir) dip.set(0)
      wasAir = !hero.isGrounded
      const deep = clamp(dip.follow(0), -7, 30)
      const low = head.follow(deep)
      const held = hands.follow(deep)
      if (seen.doing === "slam") {
        pose.bodyY += deep * 0.7
        pose.helmY += low * nods
        pose.helmTurn += low * nods * 0.016
      }
      if (!LOOSE.has(seen.doing)) return
      pose.bodyY += deep
      pose.helmY += (deep - low) * -0.5 + low * nods
      pose.helmTurn += low * nods * 0.016
      // The hands are still up when the knees are down, and the other way round.
      carry(pose, 0, (held - deep) * 0.9)
      pose.farHandY += (held - deep) * 0.5
      if (!ON_FEET.has(seen.doing)) return
      spread(pose, Math.max(0, deep) * 0.55)
      // It comes up again, and goes a little too far.
      const up = hop(landed.since, 8, 21) * landed.hard
      pose.tall += up * 0.055
      pose.helmY -= up * 5
      pose.capeTurn += up * 0.3
    }

    /** It pushes off, gathers itself at the top, and looks for the ground with its feet. */
    const fly = (pose: Body, { run, doing }: Seen) => {
      if (doing !== "air") return
      const { vy } = run.hero
      const off = clamp((-vy - 9) / 9, 0, 1) * airy
      const top = clamp(1 - Math.abs(vy) / 6, 0, 1) * airy
      const down = clamp((vy - 8) / 12, 0, 1) * airy
      pose.tall += off * 0.06 - top * 0.05 + down * 0.05
      pose.nearLegTurn -= off * 0.3 + top * 0.3 - down * 0.3
      pose.farLegTurn += off * 0.35 + top * 0.3 - down * 0.2
      pose.nearLegY += down * 4 - top * 9
      pose.farLegY += off * 5 + down * 8 - top * 8
      pose.bodyTurn += top * 0.05 + down * 0.07
      pose.helmTurn += top * 0.08 - off * 0.1
      pose.farHandY += off * 12 - top * 10 - down * 20
      carry(pose, 0, off * 8 - top * 6 - down * 12)
    }

    const brake = (pose: Body, seen: Seen) => {
      const { hero } = seen.run
      const ahead = hero.vx * hero.facing
      const slower = ahead - speed
      if (hero.isGrounded && slower < -1.4 && seen.sinceTurn > 2) {
        if (sinceStop > 12) sinceStop = 0
      }
      sinceStop += 1
      sinceDash = hero.move === "dash" ? 0 : sinceDash + 1
      const back = lag.follow(clamp(-slower * 1.6, -9, 9))
      speed = ahead
      if (!LOOSE.has(seen.doing)) return
      pose.helmX += back
      pose.helmTurn -= back * 0.016
      if (!hero.isGrounded) return
      const stop = seen.doing === "run" ? 0 : pulse(sinceStop, 15)
      const turned = pulse(seen.sinceTurn, 12)
      // It sets its heels in, and sits back.
      spread(pose, stop * brakes)
      pose.bodyX -= stop * brakes * 0.4
      pose.bodyY += stop * brakes * 0.45 + turned * brakes * 0.5
      pose.nearLegTurn -= stop * 0.3
      pose.farHandY -= stop * 14
      // It pushes off from the foot that is behind it now.
      pose.lean += turned * 0.12
      pose.farLegX -= turned * brakes
      pose.farLegTurn += turned * 0.5
      pose.helmX += turned * 5
      const skid = pulse(sinceDash, 10)
      pose.bodyY += skid * 7
      pose.bodyTurn -= skid * 0.1
    }

    return (seen): Lively => {
      const { run, doing, time, sinceHurt, sinceWon } = seen
      const { hero, ending } = run
      const pose: Body = { ...seen.pose }
      const before = last ?? seen.pose
      const foe = nearestOf(run)
      const isReady = !!foe && foe.far < READY_WITHIN && !ending
      readiness = mix(readiness, isReady ? 1 : 0, 0.14)
      if (ON_FEET.has(doing) && readiness > 0.02) ready(pose, readiness, time)
      if (foe && LOOSE.has(doing) && doing !== "proud") {
        const isBehind = foe.way.x * hero.facing < 0
        pose.helmTurn +=
          clamp(foe.way.y, -0.8, 0.5) * 0.12 * (isBehind ? -0.6 : 1)
        if (isBehind) pose.helmX -= 4
      }
      if (doing === "idle") {
        // From one foot to the other, and its head stays where it was.
        const sway = clamp(Math.sin(time * 0.024) * 2.4, -1, 1)
        const isLifted = 1 - Math.abs(sway)
        const breath = Math.sin(time * 0.065)
        pose.tall += breath * 0.01 - isLifted * 0.014
        pose.bodyX += sway * 5
        pose.lean += sway * 0.02
        pose.helmX -= sway * 2.5
        pose.helmTurn -= sway * 0.035
        pose.weaponTurn += sway * 0.05
        pose.farHandX += sway * 3
        pose[Math.cos(time * 0.024) > 0 ? "nearLegY" : "farLegY"] -=
          isLifted * 7
      }
      fly(pose, seen)
      own(pose, seen, landed)
      smear(pose, seen, before)
      trail(pose, seen, before)
      land(pose, seen)
      brake(pose, seen)
      last = pose
      const isFree = hero.move === "free" && !ending
      const isStartled =
        isFree && !!foe?.isDangerous && foe.far < STARTLED_WITHIN
      const isHappy =
        ending === "won" ||
        ending === "home" ||
        (isFree && (sinceWon < GLAD_STEPS || !!isGlad?.(seen)))
      const isSore = isFree && sinceHurt < SORE_STEPS
      return {
        pose,
        face: isStartled
          ? "wide"
          : isSore
            ? sinceHurt < 22
              ? "hurt"
              : "tired"
            : isHappy
              ? "glad"
              : null,
        gaze: foe?.way ?? null,
      }
    }
  }
