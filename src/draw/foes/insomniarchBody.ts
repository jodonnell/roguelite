import type { Foe } from "@/src/sim/foes/foe"
import { crookAt, crookEndsAt, CONE } from "@/src/sim/foes/insomniarchAttacks"
import { vigilOf } from "@/src/sim/foes/insomniarchEars"
import { clamp } from "@/src/sim/between"
import { mix } from "../between"
import { createPoser } from "../pose"
import { createSpring } from "../spring"
import type { Flung } from "./flinch"
import { ACTS, actOf } from "./insomniarchActs"

/*
 * How the Insomniarch moves. He holds on to a long pole with both hands, and the rules say
 * where its ends are as he strikes: so his hands and the pole are worked out together here,
 * once in each step. The figure of him asks for his parts, and `snuffer.ts` for the pole.
 */

/** He is drawn so much larger than his glass is. */
export const SIZE = 0.96
/** From the ring that the snuffer hangs on to the curl of the crook. */
export const POLE = 452
/** From a shoulder to the elbow, and from there to the hand. */
const UPPER = 74
const FORE = 84
const HIPS = 92
const WAIST = 94
const SHOULDERS = { near: [-24, -112], far: [26, -110] } as const
const CAPES = { near: [-24, -120], far: [20, -118] } as const
/** The crook is so high, from the floor to where it is held. */
const CURLS = 42
const CAPE = 262
const SHIN = 92

type Spot = Readonly<{ x: number; y: number }>
type Numbers = Record<string, number>
type Place = {
  x?: number
  y?: number
  turn?: number
  wide?: number
  tall?: number
}

/** What `snuffer.ts` has to know, in the room. */
export type Held = Readonly<{
  /** The ring at the top of the snuffer, and the curl at the other end of the pole. */
  ring: Spot
  curl: Spot
  /** How far the pole is bent aside in its middle. */
  bow: number
  cone: Readonly<{ turn: number; wide: number; tall: number; light: number }>
  hook: Readonly<{ light: number }>
  /** Where his hands are on it, if they are. */
  near: Spot | null
  far: Spot | null
  /** Which way the pole goes, as he faces. */
  turn: number
  facing: number
}>

const turned = ({ x, y }: Spot, by: number): Spot => ({
  x: x * Math.cos(by) - y * Math.sin(by),
  y: x * Math.sin(by) + y * Math.cos(by),
})
const add = (a: Spot, b: Spot): Spot => ({ x: a.x + b.x, y: a.y + b.y })
const between = (a: Spot, b: Spot, part: number): Spot => ({
  x: mix(a.x, b.x, part),
  y: mix(a.y, b.y, part),
})
/** The way from one angle to another, the short way round. */
const mixTurns = (from: number, to: number, part: number) =>
  from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * part
/** The turn at which what hangs down points from one place to another. */
const downTo = (from: Spot, to: Spot) =>
  Math.atan2(from.x - to.x, to.y - from.y)

/** Both halves of an arm that reaches there from its shoulder, and how far it is stretched. */
const reach = (from: Spot, to: Spot, side: 1 | -1) => {
  const far = Math.max(20, Math.hypot(to.x - from.x, to.y - from.y))
  const stretch = Math.max(1, far / (UPPER + FORE - 3))
  const a = UPPER * stretch
  const b = FORE * stretch
  const near = Math.max(far, Math.abs(a - b) + 1)
  const cos = (a * a + near * near - b * b) / (2 * a * near)
  const way = downTo(from, to)
  const upper = way + side * Math.acos(clamp(cos, -1, 1))
  const elbow = add(from, turned({ x: 0, y: a }, upper))
  return { upper, fore: downTo(elbow, to), stretch }
}

const GAIT = { half: 84, lifts: 84 }
/** Where a foot is as he tiptoes: it stays on the floor, and then is lifted over to the front. */
const footAt = (phase: number) => {
  const part = (((phase / (Math.PI * 2)) % 1) + 1) % 1
  if (part < 0.5) return { x: GAIT.half * (1 - 4 * part), up: 0, turn: 0.3 }
  const over = (part - 0.5) * 2
  const eased = over * over * (3 - 2 * over)
  return {
    x: GAIT.half * (2 * eased - 1),
    up: Math.sin(over * Math.PI) * GAIT.lifts,
    turn: mix(0.95, -0.1, eased),
  }
}

const createBody = () => {
  const poser = createPoser<string>(ACTS.idle.keys[0].pose)
  const swing = createSpring(0, { stiffness: 0.05, damping: 0.94 })
  /** His mantle comes late, and goes too far. */
  const flares = {
    near: createSpring(0, { stiffness: 0.15, damping: 0.52 }),
    far: createSpring(0, { stiffness: 0.12, damping: 0.55 }),
  }
  /** His head comes a little after his body, and what hangs from it after that. */
  const nods = createSpring(0, { stiffness: 0.34, damping: 0.68 })
  const hangs = {
    beard: createSpring(0, { stiffness: 0.14, damping: 0.74 }),
    tail: createSpring(0, { stiffness: 0.11, damping: 0.78 }),
  }
  const bend = createSpring(0, { stiffness: 0.3, damping: 0.72 })
  let walked = 0
  let goes = 0
  let facing = 0
  let since = 100
  /** What is left of how he held it before he turned round. */
  let lag = 0
  let wasTurn = 0
  let wasRing: Spot | null = null
  let wasSpeed: Spot = { x: 0, y: 0 }
  let held: Held | null = null

  const step = (
    foe: Foe,
    time: number,
    flung: Flung,
  ): Record<string, Place> => {
    const act = ACTS[actOf(foe)]
    const keys = act.keys
    const i = Math.max(
      0,
      keys.findLastIndex(({ after = 0 }) => foe.moodSteps >= after),
    )
    const { steps = 12, ease, pose } = keys[i]
    const now: Numbers = {
      ...poser({
        key: `${actOf(foe)} ${i}`,
        pose,
        steps,
        ease: ease ?? ((part) => 1 - (1 - part) ** 3),
      }),
    }
    const more = (part: string, what: Place) => {
      for (const [name, value] of Object.entries(what))
        now[`${part}.${name}`] = (now[`${part}.${name}`] ?? 0) + (value ?? 0)
    }
    const at = (name: string) => now[name] ?? 0

    // He turns round: first his head is there, and the pole comes last.
    since += 1
    if (facing !== foe.facing) {
      if (facing) {
        lag = -wasTurn - at("pole.turn")
        lag = Math.atan2(Math.sin(lag), Math.cos(lag))
        since = 0
        wasRing = null
      }
      facing = foe.facing
      for (const one of [
        ...Object.values(flares),
        ...Object.values(hangs),
        nods,
      ])
        one.set(-one.now())
    }
    lag *= 0.8
    const turning = Math.max(0, 1 - since / 16)
    more("torso", { turn: -turning * 0.16 })
    more("head", { turn: turning * 0.3 })
    more("hips", { y: Math.sin(turning * Math.PI) * 14 })

    const ahead = (foe.x - foe.wasX) * foe.facing
    walked += ahead
    goes = mix(goes, clamp(Math.abs(ahead) / 3.5, 0, 1), 0.22)
    const phase = (walked / (GAIT.half * 4 * SIZE)) * Math.PI * 2
    act.stirs?.({ foe, time, more, steps: foe.moodSteps })

    const feet = { near: footAt(phase), far: footAt(phase + Math.PI) }
    const bob = goes * Math.cos(phase * 2)
    // As a thief in his own house: high on his toes, bent over, and with his knees up.
    more("hips", { y: bob * 17 - goes * 20, x: goes * 12 })
    more("torso", { turn: goes * (0.3 + bob * 0.1) })
    more("head", { turn: -goes * (0.24 + Math.cos(phase * 2 - 0.9) * 0.1) })
    more("skirt", {
      turn: goes * Math.sin(phase) * 0.1,
      tall: -goes * (0.24 + Math.cos(phase * 2) * 0.08),
      wide: goes * 0.1,
    })
    more("pole", { y: bob * 8, turn: goes * Math.sin(phase) * 0.07 })

    // He holds on to his pole, and the rest of him is blown about it like a coat on a hook.
    more("hips", { x: flung() * 12, y: Math.abs(flung()) * 9 })
    more("torso", { turn: flung() * 0.2 })
    more("head", { turn: flung(2) * 0.34 })
    more("skirt", { turn: flung(3) * -0.2 })
    more("moustache", { y: -Math.abs(flung(2)) * 7 })
    more("nearBrow", { y: -Math.abs(flung(1)) * 10 })
    more("farBrow", { y: -Math.abs(flung(1)) * 10 })

    const counted = foe.attack === "doze" ? 0 : vigilOf(foe).counted
    more("torso", { turn: counted * 0.06 })
    more("head", { turn: counted * 0.17 })

    const all = { x: at("all.x"), y: at("all.y") }
    const tips = at("all.turn")
    const hips = { x: at("hips.x"), y: at("hips.y") - HIPS }
    const waist = add(hips, { x: 0, y: -WAIST })
    const leans = at("torso.turn")
    const onTorso = ([x, y]: readonly [number, number]) =>
      add(
        waist,
        turned(
          { x: x * (1 + at("torso.wide")), y: y * (1 + at("torso.tall")) },
          leans,
        ),
      )
    /** From a place in his own picture to one in the room, and back. */
    const inRoom = (spot: Spot, by = tips): Spot => {
      const { x, y } = add(turned(spot, by), all)
      return { x: foe.x + x * SIZE * foe.facing, y: foe.y + y * SIZE }
    }
    const inHim = ({ x, y }: Spot): Spot =>
      turned(
        {
          x: ((x - foe.x) * foe.facing) / SIZE - all.x,
          y: (y - foe.y) / SIZE - all.y,
        },
        -tips,
      )

    // The pole: where he holds it, and which way it goes. The rules have a say in that.
    const grip = { x: at("pole.x"), y: at("pole.y") }
    let way = at("pole.turn") + lag
    let up = at("pole.up")
    const obeys = clamp(at("pole.rules"), 0, 1)
    const { cone } = vigilOf(foe)
    if (obeys > 0 && foe.attack === "snuff" && cone) {
      const ring = inHim({
        x: cone.x,
        y: cone.y - CONE.high - 6 - at("cone.y"),
      })
      const posed = add(grip, turned({ x: 0, y: -up }, way))
      const to = between(posed, ring, obeys)
      way = Math.atan2(to.x - grip.x, grip.y - to.y)
      up = Math.hypot(to.x - grip.x, to.y - grip.y)
    }
    const hooked =
      crookAt(foe) ?? (foe.attack === "crook" ? crookEndsAt(foe) : null)
    if (obeys > 0 && hooked !== null) {
      const curl = inHim({ x: hooked, y: foe.y - CURLS })
      const posed = add(grip, turned({ x: 0, y: POLE - up }, way))
      const to = between(posed, curl, obeys)
      way = Math.atan2(grip.x - to.x, to.y - grip.y)
      up = POLE - Math.hypot(to.x - grip.x, to.y - grip.y)
    }
    const along = (far: number) => add(grip, turned({ x: 0, y: -far }, way))
    const apart = 25 + at("pole.apart")
    const grips = { near: along(-apart), far: along(apart) }

    // If he lets go of it, it stays standing where it is, more awake than he is.
    const poleTips = tips * (1 - clamp(at("pole.free"), 0, 1))
    // As it is swung round, it passes before him and not through the floor.
    const over = (spot: Spot, by: number): Spot => ({
      ...spot,
      y: Math.min(spot.y, foe.y - by),
    })
    const isRuled = obeys > 0 && foe.attack === "snuff"
    const hangsDown = held ? Math.max(0, Math.cos(held.cone.turn)) : 1
    const ring = over(
      inRoom(along(up), poleTips),
      isRuled ? 0 : hangsDown * CONE.high,
    )
    const curl = over(inRoom(along(up - POLE), poleTips), CURLS)
    const onPole = (far: number) => between(ring, curl, (up + far) / POLE)
    // What hangs on it stays behind as it starts, and swings on as it stops.
    const speed = wasRing
      ? { x: ring.x - wasRing.x, y: ring.y - wasRing.y }
      : { x: 0, y: 0 }
    const pull = clamp(speed.x - wasSpeed.x, -30, 30)
    wasSpeed = speed
    wasRing = ring
    const stiff = clamp(at("cone.stiff"), 0, 1)
    swing.kick(pull * 0.0022)
    swing.step(0)
    swing.set(clamp(swing.now(), -0.6, 0.6))
    if (foe.mood === "strike" && foe.attack === "snuff") swing.set(0)
    const turns = Math.atan2(Math.sin(way - wasTurn), Math.cos(way - wasTurn))
    bend.step(since < 3 ? 0 : clamp(-turns * 170, -46, 46) + at("pole.bow"))
    wasTurn = way

    const hands = { near: at("hold.near"), far: at("hold.far") }
    held = {
      ring,
      curl,
      bow: bend.now() * foe.facing,
      cone: {
        turn:
          mixTurns(
            swing.now() * (1 - stiff * 0.8),
            (way + poleTips + Math.PI) * foe.facing,
            stiff,
          ) +
          at("cone.turn") * foe.facing,
        wide: 1 + at("cone.wide"),
        tall: 1 + at("cone.tall"),
        light: at("light.cone"),
      },
      hook: { light: at("light.hook") },
      near: hands.near > 0.6 ? onPole(apart) : null,
      far: hands.far > 0.6 ? onPole(-apart) : null,
      turn: way + poleTips,
      facing: foe.facing,
    }

    const parts: Record<string, Place> = {}
    for (const side of ["near", "far"] as const) {
      const shoulder = onTorso(SHOULDERS[side])
      const holds = clamp(hands[side], 0, 1)
      const bends = side === "near" ? 1 : -1
      const to = reach(
        shoulder,
        grips[side],
        at(`${side}Arm.bends`) < 0 ? (-bends as 1 | -1) : (bends as 1 | -1),
      )
      const free = at(`${side}Arm.turn`) + leans * 0.8
      const upper = mixTurns(free, to.upper, holds)
      const fore = mixTurns(free + at(`${side}Arm.fore`), to.fore, holds)
      const stretch = mix(1 + at(`${side}Arm.tall`), to.stretch, holds)
      const elbow = add(shoulder, turned({ x: 0, y: UPPER * stretch }, upper))
      const wrist = add(elbow, turned({ x: 0, y: (FORE - 12) * stretch }, fore))
      parts[`${side}Upper`] = { ...shoulder, turn: upper, tall: stretch - 1 }
      parts[`${side}Fore`] = { ...elbow, turn: fore, tall: stretch - 1 }
      parts[`${side}Hand`] = {
        ...wrist,
        turn: fore + at(`${side}Hand.turn`),
      }

      const gait = feet[side]
      const home = side === "near" ? -26 : 24
      const turn = at(`${side}Foot.turn`) + gait.turn * goes
      const foot = {
        x: home * (1 - goes * 0.5) + at(`${side}Foot.x`) + gait.x * goes,
        // On tiptoe its heel is up, and its toes stay where they are.
        y:
          at(`${side}Foot.y`) -
          gait.up * goes -
          Math.max(0, Math.sin(turn)) * 50 -
          Math.max(0, -Math.sin(turn)) * 12,
      }
      parts[`${side}Foot`] = { ...foot, turn }
      const ankle = { x: foot.x, y: foot.y - 14 }
      const hip = add(hips, { x: home * 0.8, y: 8 })
      const long = Math.hypot(hip.x - ankle.x, hip.y - ankle.y)
      parts[`${side}Shin`] = {
        ...ankle,
        turn: Math.atan2(hip.x - ankle.x, ankle.y - hip.y),
        tall: clamp(long / SHIN, 0.3, 2) - 1,
      }

      const cape = onTorso(CAPES[side])
      const flared = flares[side].step(
        at(`${side}Cape.turn`) +
          clamp(ahead, -12, 12) * 0.035 -
          // As he falls it stays above him.
          (foe.attack === "topple" && foe.mood !== "windup" ? 0 : tips * 0.7),
      )
      // It hangs down, however he leans, and never through the floor.
      const falls = Math.max(0.01, Math.cos(flared + tips))
      const aside = Math.abs(Math.sin(flared + tips)) * 46
      const high = -turned(cape, tips).y - all.y
      const room = (high - 22 - aside) / (CAPE * falls)
      parts[`${side}Cape`] = {
        ...cape,
        turn: flared,
        tall: clamp(room, 0.3, 1) * (1 + at(`${side}Cape.tall`)) - 1,
        wide: at(`${side}Cape.wide`),
      }
    }

    const sinks = at("hips.y")
    const world = nods.step(tips + leans + at("head.turn"))
    const opens = Math.max(0, at("jaw.open"))
    return {
      ...parts,
      all: { ...all, turn: tips, wide: at("all.wide"), tall: at("all.tall") },
      hips: { x: at("hips.x"), y: at("hips.y") },
      skirt: {
        turn: at("skirt.turn"),
        tall: clamp((HIPS - sinks - 14) / 44, 0.42, 1) - 1 + at("skirt.tall"),
        wide: Math.max(0, sinks) * 0.0028 + at("skirt.wide"),
      },
      torso: { turn: leans, tall: at("torso.tall"), wide: at("torso.wide") },
      head: {
        turn: world - tips - leans,
        x: at("head.x"),
        y: at("head.y"),
        // What makes his chest longer doesn't do that to his face.
        tall: 1 / (1 + at("torso.tall")) - 1 + opens * 0.05,
        wide: 1 / (1 + at("torso.wide")) - 1,
      },
      beard: {
        y: opens * 40,
        turn: hangs.beard.step(world * 0.25 + at("beard.turn")) - world,
      },
      moustache: { y: -opens * 5, wide: -opens * 0.12 },
      mouth: {
        tall: clamp(opens, 0.02, 1.5) - 1,
        wide: clamp(0.4 + opens * 0.55, 0.4, 1.2) - 1,
      },
      mask: {
        x: at("mask.x"),
        y: at("mask.y") - opens * 5,
        turn: at("mask.turn"),
      },
      nearBrow: { y: at("brows.y") - opens * 4, turn: at("brows.turn") },
      farBrow: { y: at("brows.y") - opens * 4, turn: -at("brows.turn") },
      tail: {
        turn: hangs.tail.step(world * 0.4 + at("tail.turn")) - world,
      },
      nearHorn: {
        turn: at("nearHorn.turn"),
        tall: at("nearHorn.tall"),
        wide: at("nearHorn.wide"),
      },
      farHorn: {
        turn: at("farHorn.turn"),
        tall: at("farHorn.tall"),
        wide: at("farHorn.wide"),
      },
      crown: { x: at("crown.x"), y: at("crown.y"), turn: at("crown.turn") },
      cap: { tall: at("cap.tall"), wide: at("cap.wide"), turn: at("cap.turn") },
    }
  }
  return { step, held: () => held }
}

const bodies = new WeakMap<Foe, ReturnType<typeof createBody>>()
export const bodyOf = (foe: Foe) => {
  const known = bodies.get(foe) ?? createBody()
  bodies.set(foe, known)
  return known
}
