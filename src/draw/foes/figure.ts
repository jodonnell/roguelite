import { clamp } from "@/src/sim/between"
import { Container, type Matrix } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { FoeName } from "@/src/sim/foes"
import type { Grid } from "@/src/sim/grid"
import { kindOf } from "@/src/sim/stepFoes"
import { mix, placeOf } from "../between"
import { FOE_EDGE, tiredLight } from "../clear"
import { EMBER } from "../danger/hot"
import { createSpill, type Glow } from "../glass/spill"
import { OPEN_LIGHT } from "../open/sign"
import type { Pressed } from "../blows/body"
import { createPoser, easeOut } from "../pose"
import { createSpring } from "../spring"
import { createSquash } from "../squash"
import { breakUp } from "./breaks/breakUp"
import { comeApart } from "./comeApart"
import { type Blow, faceFrom, flinchFrom, LIMP } from "./flinch"
import {
  ALL,
  type FoeGlass,
  type FoePart,
  type Place,
  type Pose,
} from "./foeGlass"
import { joinParts, lookOf } from "./joints"
import { flatten, nameOfKey, splitName } from "./poseKeys"
import { createEdges, type Edges, placeOfView } from "./edges"

export { ALL, glowingOf, picturesOf } from "./foeGlass"
export type { FoeGlass } from "./foeGlass"

const SCALE = 0.7
const FLASH_STEPS = 6
const FEND_STEPS = 5
/** What guards it lights up like steel, and not as bright as what is hurt. */
const FENDING = 0xa9a8bc
const IMPATIENT_EVERY = 22
const SMALL_FLASH_STEPS = 2
const BLINK_EVERY = 170
const BLINK_STEPS = 7
/** Every other time it blinks twice. */
const BLINKS_AGAIN = 13
/** It squints so far when it was hit, if it pulls no face of its own. */
const SQUINT = 0.5
const SMALL_BLOW = 0.55
/** Limbs that swing are so many steps further at once. */
const FLUNG = 3
/** Eyes move so far to who they look at, in jumps, and stay there in between. */
const GAZE = 5
const GLANCE_EVERY = 26
const GLANCES = 0.34
/** It looks up and down by this much at most. */
const MOST_NOD = 0.9
/** How it breathes, and moves its weight from foot to foot, while it stands. */
const BREATH = 0.014
const SHIFTING = 0.022
/** How much its body stays behind as it starts to walk, and goes on as it stops. */
const LAGS = 0.03
const MOST_LAG = 0.05
/** A wind-up that lasts goes on a little further all the time, by so much at most. */
const DRAWS_ON = 0.14
const DRAWS_ON_STEPS = 50
/** The light around every foe of a fight, and on the floor below it. */
const FOUND: Glow = { color: "#a070e0", floor: "#e0b0ff" }
/** For so many steps it flashes as it comes in. */
const ARRIVES = 32
/** How dark it is while it sleeps. */
const SLEEPING_LIGHT = 0.74
/** Whoever begins to wind up ducks by so much first: the eye goes to what moves. */
const DUCKS = 0.15
/** How much a foe swells with every breath while it rests. */
const PANTING = 0.035
/** And while it sleeps. */
const DREAMING = 0.05
const places = ["x", "y", "turn", "wide", "tall", "bend", "curl"] as const
/** How much further a pose has turned that has been held for so many steps. */
const drawnOn = (held: number) =>
  1 + DRAWS_ON * (1 - Math.exp(-Math.max(0, held) / DRAWS_ON_STEPS))

/** Where a foe looks: the way to the hero as it faces, one long, or straight ahead. */
type Gaze = Readonly<{ x: number; y: number }>
const AHEAD: Gaze = { x: 0, y: 0 }
/** Where the hero is, from the middle of its feet. */
type Seen = Readonly<{ x: number; y: number; height: number }>

/** Lords carry themselves in ways of their own. */
const isCommon = ({ kind }: Foe) => !kindOf(kind).isBoss

const gazeAt = ({ x, y, height, facing }: Foe, hero: Seen): Gaze => {
  const aside = (hero.x - x) * facing
  const down = hero.y - hero.height / 2 - (y - height * 0.6)
  const far = Math.hypot(aside, down) || 1
  return { x: aside / far, y: down / far }
}

/** How it falls: which way the blow goes, and what it is, for how it comes apart. */
type Fall = Readonly<{
  direction: number
  isFlashing?: boolean
  kind?: FoeName
  height?: number
  /** How hard the blow was, from 0 to 1. */
  force?: number
  /** How many others are falling apart now. */
  crowd?: number
}>

export type FoeFigure = Readonly<{
  view: Container
  /** A blow has hit it, that goes this way. One of many small ones lights it up for less long. */
  hit: (
    direction: number,
    isSmall?: boolean,
    isFlashing?: boolean,
    /** How soft it is: at 0 it is a rock, and nothing of it gives way. */
    soft?: number,
  ) => void
  /** A blow that did little or nothing: only what guards it lights up. */
  fend: (direction: number, isFlashing: boolean) => void
  /** It looks at the hero, if it is told where that is. */
  step: (foe: Foe, isFrozen: boolean, hero?: Seen) => void
  /** A blow that it takes without giving way: it lights up, and stays as it stands. */
  bear: (isFlashing: boolean) => void
  /** A blow presses it out of its shape, for as long as this is told. */
  press: (how: Pressed | null) => void
  /** It has just hit the hero: it has all of its light, and its edge is hot. */
  blame: (isSo: boolean) => void
  /** How bright the edge is by which one finds a foe, from 0 to 1, and the light below it. */
  edge: (part: number, pool: number) => void
  /** How far it lies open, from 0 to 1: then it stands in a warm light. */
  open: (part: number) => void
  /** Whether it is without its trick now. */
  strip: (isBare: boolean) => void
  draw: (foe: Foe, alpha: number) => void
  /** How far it reaches in the room, as it is drawn, with its light or without. */
  edges: (hasLight: boolean) => Edges
  /** It can do no more harm, so it has no edge from now on. */
  cool: () => void
  /** It has fallen: from now on its parts fly about, each by itself. */
  shatter: (fall: Fall) => void
  /** One step of falling apart. Tells whether there is anything left of it. */
  scatter: (grid: Grid) => boolean
  destroy: () => void
}>

/** What is left of a foe glares for a moment. */
const GLARE_STEPS = 2
/** How much of a slope it lies along. More would take it out of where it is hit. */
const SLANTING = 0.16

/** `seed` is any number, and makes it move at other times than others do. */
export const createFoeFigure = (glass: FoeGlass, seed: number): FoeFigure => {
  const { root, glow, joints, known } = joinParts(glass)
  const { scale = SCALE, gives = 1, stirs, poses, acts } = glass
  const acting = (foe: Foe) => (acts ? { ...foe, attack: acts(foe) } : foe)
  let spill: ReturnType<typeof createSpill> | null = null
  let pool: ReturnType<typeof createSpill> | null = null
  const view = new Container({ children: [glow, root] })
  const targets = flatten(glass)
  const poser = createPoser<string>(targets.idle)
  const squash = createSquash()
  const tilt = createSpring(0, { stiffness: 0.2, damping: 0.74 })
  const time0 = (seed * 67) % BLINK_EVERY
  let time = time0
  let walked = 0
  let facing = 0
  let wasSlant = 0
  let slant = 0
  let sinceTurn = 1000
  let flashSteps = 0
  let ahead = 0
  let down = 0
  let mood = ""
  /** How far its light has gone down, from 0 to 1. */
  let dimmed = 0
  let isStill = false
  let remains: ReturnType<typeof comeApart> | null = null
  let sinceFall = 0
  let coolDown = () => {}
  let edged = 0
  let opened = 0
  let fendSteps = 0
  let isBlamed = false
  let pooled = 0
  let steps = 0
  let pressed: Pressed | null = null
  let blow: Blow = { at: -Infinity, hard: 0, away: -1 }
  /** A blow has just landed, and isn't seen in its limbs yet. */
  let isStruck = false
  let seen: Foe | null = null
  let aims = AHEAD
  let gaze = AHEAD
  const atRest = { x: 0, y: 0, turn: 0, wide: 1, tall: 1 }
  let was = atRest
  let now = atRest

  const poseOf = (foe: Foe): Record<string, Partial<Place>> => {
    const look = lookOf(acting(foe), poses)
    const { next = [] } = poses[look]
    const i = next.filter(({ after }) => foe.moodSteps >= after).length
    const {
      steps = 12,
      ease = easeOut,
      after = 0,
    } = i > 0 ? next[i - 1] : { ...poses[look], after: 0 }
    const key = nameOfKey(look, i)
    const flat = poser({ key, pose: targets[key], steps, ease })
    const pose: Record<string, Partial<Record<keyof Place, number>>> = {}
    const further =
      isCommon(foe) && foe.mood === "windup"
        ? drawnOn(foe.moodSteps - after - steps)
        : 1
    for (const name in flat) {
      const value = flat[name]
      const [part, place] = splitName(name)
      ;(pose[part] ??= {})[place] = place === "turn" ? value * further : value
    }
    const add = (more: Pose) => {
      for (const [part, place] of Object.entries(more)) {
        const sum = (pose[part] ??= {})
        for (const name of places) {
          const value = place[name]
          if (value !== undefined) sum[name] = (sum[name] ?? 0) + value
        }
      }
    }
    if (stirs) add(stirs({ foe, time, walked, ahead, down }))
    const flinch = glass.winces && flinchFrom(LIMP, blow, time, foe.mood)
    if (flinch) add(glass.winces(flinch))
    return pose
  }
  const hasHurtFace = ({ mood }: Foe) =>
    !!glass.winces && !!faceFrom(LIMP, blow, time, mood)

  /** Its eyes jump to the hero now and then, and never leave who it is about to hit. */
  const look = (foe: Foe, hero?: Seen) => {
    const isWatching =
      hero && !foe.isAsleep && (foe.mood === "idle" || foe.mood === "windup")
    if (!isWatching) aims = AHEAD
    else if (foe.mood === "windup" || time % GLANCE_EVERY === 0)
      aims = gazeAt(foe, hero)
    gaze = {
      x: mix(gaze.x, aims.x, GLANCES),
      y: mix(gaze.y, aims.y, GLANCES),
    }
  }

  /** The same place, with a part that looks at the hero. */
  const gazing = (place: Partial<Place>, part: FoePart): Partial<Place> => {
    const { blinks, gazes = blinks ? GAZE : 0, nods = 0 } = part
    if (!gazes && !nods) return place
    return {
      ...place,
      x: (place.x ?? 0) + gaze.x * gazes,
      y: (place.y ?? 0) + gaze.y * gazes,
      turn: (place.turn ?? 0) + clamp(gaze.y, -MOST_NOD, MOST_NOD) * nods,
    }
  }

  const stepJoints = (
    foe: Foe,
    pose: Record<string, Partial<Place>>,
    jolt: number,
    isHurt: boolean,
  ) => {
    const speed = { ahead, down }
    for (const joint of joints) {
      const { on } = joint.part
      const onWorld = on ? known[on].worldAt(joint.part.along) : now.turn
      const place = gazing(pose[joint.name] ?? {}, joint.part)
      joint.step(place, speed, jolt, onWorld)
      joint.face(acting(foe), isHurt)
    }
  }

  /** The moment of the blow is the one that all look at: its limbs fly in that already. */
  const recoil = (foe: Foe, isHurt: boolean) => {
    isStruck = false
    const pose = poseOf(foe)
    for (let i = 0; i < FLUNG; i += 1) stepJoints(foe, pose, 0, isHurt)
  }

  const step = (foe: Foe, isFrozen: boolean, hero?: Seen) => {
    isStill = isFrozen
    seen = foe
    const isWarning = foe.mood === "windup"
    if (isFrozen) {
      // A blow is felt at once: all stands where it is.
      was = now
      if (isStruck) recoil(foe, hasHurtFace(foe))
      for (const joint of joints) joint.hold()
      return
    }
    isStruck = false
    time += 1
    steps += 1
    sinceTurn += 1
    flashSteps = Math.max(0, flashSteps - 1)
    fendSteps = Math.max(0, fendSteps - 1)
    if (facing !== foe.facing) {
      if (facing) {
        sinceTurn = 0
        for (const joint of joints) joint.mirror()
      }
      facing = foe.facing
    }
    const wasDown = down
    const wasAhead = ahead
    ahead = (foe.x - foe.wasX) * foe.facing
    if (isCommon(foe) && foe.isGrounded && sinceTurn > 0) {
      const gained = clamp((ahead - wasAhead) * LAGS, -MOST_LAG, MOST_LAG)
      tilt.kick(-gained)
    }
    look(foe, hero)
    // Walking down a slope is no fall.
    down = foe.tilt ? 0 : foe.y - foe.wasY
    wasSlant = slant
    slant = mix(slant, foe.isGrounded ? foe.tilt : 0, 0.3)
    if (foe.isGrounded) walked += ahead
    const spills = foe.width * (glass.spills ?? 1)
    const spillsUp = foe.height * (glass.spills ?? 1)
    if (glass.glow && !spill) {
      spill = createSpill(glass.glow, spills, spillsUp)
      view.addChildAt(spill.view, 0)
    }
    if (!pool) {
      pool = createSpill(FOUND, Math.max(spills * 1.25, 78), spillsUp)
      view.addChildAt(pool.view, 0)
    }
    spill?.step(foe.isGrounded)
    pool.step(foe.isGrounded)
    const does = `${foe.mood} ${foe.attack}`
    if (mood !== does) {
      // It pulls itself together after a rest, and shakes its head.
      if (mood.startsWith("rest") && foe.mood === "idle") {
        squash.hit(0.12)
        tilt.kick(-0.05)
      }
      // Each mood begins with a jolt, so that the change is seen.
      if (mood && foe.mood !== "idle") {
        const ducks = isWarning && isCommon(foe) ? DUCKS : 0.1
        squash.hit(foe.mood === "strike" ? 0.1 : -ducks)
      }
      mood = does
    }
    // It can hardly wait for its turn.
    if (foe.waited > 0 && time % IMPATIENT_EVERY === 0) squash.hit(-0.09)
    if (down === 0 && wasDown > 5) squash.hit(-Math.min(0.165, wasDown * 0.012))
    squash.step()
    tilt.step(0)
    const pose = poseOf(foe)
    const all = pose[ALL] ?? {}
    was = now
    const turn = (all.turn ?? 0) + tilt.now() * gives
    const given = 1 + (squash.scale() - 1) * gives
    now = {
      x: all.x ?? 0,
      y: all.y ?? 0,
      turn,
      wide:
        ((1 + (all.wide ?? 0)) / given) *
        (sinceTurn === 0 ? 0.5 : sinceTurn === 1 ? 0.85 : 1),
      tall: (1 + (all.tall ?? 0)) * given,
    }
    if (foe.mood === "rest") {
      // It is out of breath, and calms down.
      const breath = Math.sin(foe.moodSteps * 0.2) * PANTING * gives
      now.tall *= 1 + breath
      now.wide *= 1 - breath * 0.6
    }
    if (
      isCommon(foe) &&
      foe.mood === "idle" &&
      foe.isGrounded &&
      !foe.isAsleep
    ) {
      const breath = Math.sin(time * 0.075) * BREATH * gives
      now.tall *= 1 + breath
      now.wide *= 1 - breath * 0.6
      if (ahead === 0) now.turn += Math.sin(time * 0.034) * SHIFTING * gives
    }
    if (foe.isAsleep) {
      // Slow and deep, and its feet stay where they are.
      const breath = Math.sin(time * 0.05) * DREAMING * gives
      now.tall *= 1 + breath
      now.wide *= 1 - breath * 0.6
    }
    stepJoints(foe, pose, down - wasDown, hasHurtFace(foe))
    const isDim = foe.mood === "rest" || foe.isAsleep
    dimmed = mix(dimmed, isDim ? 1 : 0, 0.16)
  }

  const take = (away: number, hard: number) => {
    blow = { at: time, hard, away }
    isStruck = !!glass.winces
  }

  /** Where each part is, as all of it is at this place. */
  const placesFrom = (at: Matrix) => {
    const placed: Record<string, Matrix> = {}
    for (const { name, part, view: own } of joints)
      placed[name] = placeOfView(own, part.on ? placed[part.on] : at)
    return placed
  }

  const edges = (hasLight: boolean): Edges => {
    const placed = placesFrom(placeOfView(root, placeOfView(view)))
    const all = createEdges()
    for (const joint of joints) {
      const { light: isLight } = joint.part
      if (isLight && !hasLight) continue
      joint.reach(all, placed[joint.name])
    }
    return all
  }

  const cool = () => {
    for (const { halos } of joints)
      for (const place of halos) place.visible = false
  }

  return {
    view,
    hit(direction, isSmall = false, isFlashing = true, soft = 1) {
      if (isFlashing) flashSteps = isSmall ? SMALL_FLASH_STEPS : FLASH_STEPS
      const away = direction * (facing || 1)
      take(away, isSmall ? SMALL_BLOW : 1)
      squash.hit((isSmall ? -0.08 : -0.22) * soft)
      tilt.kick(away * 0.09 * soft)
      for (const joint of joints) joint.kick(-away * 0.12)
    },
    fend(direction, isFlashing) {
      if (isFlashing) fendSteps = FEND_STEPS
      tilt.kick(direction * (facing || 1) * 0.03)
    },
    bear(isFlashing) {
      if (isFlashing) flashSteps = SMALL_FLASH_STEPS
    },
    step,
    press(how) {
      pressed = how
    },
    open(part) {
      opened = part
    },
    blame(isSo) {
      isBlamed = isSo
    },
    edge(part, pool) {
      edged = part
      pooled = pool
    },
    strip(isBare) {
      for (const name of glass.trick ?? []) known[name].view.visible = !isBare
    },
    draw(foe, given) {
      if (!facing) step(foe, false)
      const alpha = isStill ? 1 : given
      const { x, y } = placeOf(foe, given)
      view.position.set(x, y)
      root.position.set(
        mix(was.x, now.x, alpha) * scale * foe.facing,
        mix(was.y, now.y, alpha) * scale,
      )
      root.rotation =
        mix(was.turn, now.turn, alpha) * foe.facing -
        mix(wasSlant, slant, alpha) * SLANTING
      root.scale.set(
        mix(was.wide, now.wide, alpha) * scale * foe.facing,
        mix(was.tall, now.tall, alpha) * scale,
      )
      root.skew.x = 0
      if (pressed) {
        root.x += pressed.aside * foe.width
        root.scale.x *= pressed.wide
        root.scale.y *= pressed.tall
        root.rotation += pressed.turn
        root.skew.x = -pressed.lean
      }
      const least = foe.isAsleep ? SLEEPING_LIGHT : tiredLight()
      const light = mix(1, least, dimmed * (1 - opened))
      spill?.draw(0, 0, light, alpha)
      if (pool) {
        // It comes in with a flash, and then only keeps its place on the floor lit.
        const since = Math.max(0, 1 - steps / ARRIVES)
        pool.view.visible = pooled > 0
        pool.draw(0, 0, pooled * (1 + since * 2.3), alpha)
      }
      const sinceBlink = time % BLINK_EVERY
      const isAgain = time % (2 * BLINK_EVERY) < BLINK_EVERY
      const isBlinking =
        foe.mood === "idle" &&
        !foe.isAsleep &&
        (sinceBlink < BLINK_STEPS ||
          (isAgain &&
            sinceBlink >= BLINKS_AGAIN &&
            sinceBlink < BLINKS_AGAIN + BLINK_STEPS))
      const isHurt = !!faceFrom(LIMP, blow, time, "idle")
      const hasOwnFace = hasHurtFace(foe) || (!!glass.grimaces && isHurt)
      const lids = isHurt && !hasOwnFace ? SQUINT : 1
      for (const joint of joints) {
        const { on, along } = joint.part
        joint.draw(
          alpha,
          on ? known[on].worldAt(along) : now.turn,
          isBlinking && !hasOwnFace ? 0.12 : lids,
          on && along !== undefined ? known[on].seat(along) : undefined,
        )
        if (joint.isGone()) continue
        const isFending = fendSteps > 0 && glass.guards?.includes(joint.name)
        joint.flash(flashSteps > 0 || !!isFending)
        joint.view.tint = isFending && flashSteps === 0 ? FENDING : 0xffffff
      }
      // It stands on its feet, or on whatever else is lowest.
      if (!glass.hovers?.(foe)) root.y -= Math.max(0, edges(false).bottom - y)
      const shade = Math.round(255 * (isBlamed ? 1 : light))
      root.tint =
        (shade << 16) | (shade << 8) | Math.round(mix(255, shade, 0.7))
      const edge = foe.isAsleep ? edged * light : edged
      const shine = isBlamed ? 1 : Math.max(edge, opened)
      // That one can strike it now matters most. Who has hit the hero is as hot as the shots,
      // and as the frame around the blow.
      const tint = opened > 0 ? OPEN_LIGHT : isBlamed ? EMBER : FOE_EDGE
      for (const { halos, isGone } of joints) {
        if (isGone()) continue
        for (const place of halos) {
          const [halo] = place.children
          halo.visible = shine > 0
          halo.alpha = shine
          halo.tint = tint
        }
      }
    },
    edges,
    cool,
    shatter({
      direction,
      isFlashing = true,
      kind,
      height = 0,
      force = 0.25,
      crowd = 0,
    }) {
      if (glass.winces && seen) {
        // It falls apart out of the pose of its last blow, and with that face.
        take(direction * (facing || 1), 1)
        recoil(seen, true)
        for (const joint of joints) {
          const { on } = joint.part
          joint.hold()
          joint.draw(1, on ? known[on].worldAt(joint.part.along) : now.turn, 1)
        }
      }
      glow.detachAll()
      spill?.view.destroy({ children: true })
      spill = null
      pool?.view.destroy({ children: true })
      pool = null
      cool()
      // It hasn't been painted in that pose, and so Pixi doesn't know its places yet.
      const flung = glass.winces && placesFrom(placeOfView(root))
      for (const joint of joints) {
        // With its eyes open, if it has just blinked.
        joint.lid(1)
        joint.fall()
        joint.flash(isFlashing)
      }
      // What hangs on something comes off before that does.
      const parts = joints
        .toReversed()
        .filter(({ part, view: own }) => {
          return own.visible && (part.glass ?? part.looks)
        })
        .filter(({ part }) => !part.isLost && !part.clings)
        .map((joint) => {
          joint.straighten()
          view.reparentChild(joint.view)
          if (flung) joint.view.setFromMatrix(flung[joint.name])
          const { name, view: own } = joint
          const isCommon = kind && !kindOf(kind).isBoss
          const broken = isCommon ? joint.brittleLook() : joint.brittle()
          return { name, view: own, glass: broken }
        })
        .toReversed()
      const { scatters, splinters: colors } = glass
      const broken = breakUp(parts, {
        kind,
        height,
        force,
        crowd,
        colors,
        isFlashing,
      })
      coolDown = broken.coolDown
      const how = { kind, direction, scatters, height, force }
      remains = comeApart(view, broken.pieces, how)
      for (const { part, view: lost } of joints) {
        if (part.isLost) lost.removeFromParent()
      }
      sinceFall = 0
    },
    scatter(grid) {
      sinceFall += 1
      if (sinceFall === GLARE_STEPS) {
        for (const joint of joints) joint.flash(false)
        coolDown()
      }
      return !!remains?.step(grid)
    },
    destroy() {
      glow.detachAll()
      view.destroy({ children: true })
    },
  }
}
