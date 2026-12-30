import { Container, type PointData } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import { isPlunging } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "../between"
import type { Glass } from "../glass/paintPart"
import { createPart, createRibbon } from "../glass/part"
import { createShards } from "../glass/shards"
import { createStreaks, type StreakLook } from "../glass/streaks"
import type { HeroFigure } from "../look"
import { createPoser, mixPose, unwind } from "../pose"
import { createSpring } from "../spring"
import { createSquash } from "../squash"
import {
  type HeroNumber,
  type HeroPose,
  cutOf,
  type Mood,
  moodOf,
  aimOf,
  standing,
  weaponLengthOf,
} from "./moves"

/**
 * A hero cut from glass, as separate parts. It faces right, and is about 230
 * high. Each part has its 0, 0 where it hangs from the rest.
 */
export type HeroGlass = Readonly<{
  /** Lies along the x axis, with its left end at the shoulder. */
  cape: Glass
  /** Hangs down from the hip, 38 high. */
  nearLeg: Glass
  farLeg: Glass
  /** Points right from the shoulder, with the middle of the hand at 46. */
  nearArm: Glass
  farArm: Glass
  /** Stands on the hips, 30 above the ground. */
  body: Glass
  /** Sits on the neck, and moves on it. */
  helm: Glass
  eyes: Readonly<Record<Mood, Glass>>
  /** Held at 0, 0 and pointing right, and how far away its tip is. */
  weapon: Glass
  weaponLength: number
  /** The panes that the weapon leaves behind, and those of the hero itself. */
  bladeLight: readonly string[]
  ownColors: readonly string[]
}>

/** The parts are drawn larger than they are in a room. */
const SCALE = 0.7

const HIP_HEIGHT = 30
const LEG_HEIGHT = 38
const NECK = { x: 10, y: -88, turn: 0.04 }
/** The middle of the eyes, in the helm. */
const EYES = { x: 28, y: -43 }
const SHOULDER_HEIGHT = 82
const NEAR_SHOULDER = 24
const FAR_SHOULDER = -24
const ARM_LENGTH = 46
const CAPE_AT = { x: -20, y: -84 }

const CAPE_JOINTS = [0, 1, 2, 3, 4] as const
type CapeNumber = `cape${(typeof CAPE_JOINTS)[number]}`
/** The pose, and what is dragged along behind it. */
type FrameNumber = HeroNumber | CapeNumber | "wide"
type Frame = Readonly<Record<FrameNumber, number>>

const DOWN = Math.PI / 2
const HANGING = [0.5, 0.75, 1, 1.2, 1.3].map((by) => DOWN + by)
const CAPE_LEAST = DOWN - 0.35
const CAPE_MOST = DOWN * 2.8

const atRest: Frame = {
  ...standing,
  cape0: HANGING[0],
  cape1: HANGING[1],
  cape2: HANGING[2],
  cape3: HANGING[3],
  cape4: HANGING[4],
  wide: 1,
}

const clamp = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value))

/** What is left of its color when the light has gone out: a cold blue. */
const tintOf = (light: number) => {
  const channel = (dark: number) => Math.round(255 * mix(dark, 1, light))
  return (channel(0.08) << 16) | (channel(0.1) << 8) | channel(0.24)
}

/** The parts, joined together, and put into any pose. */
const joinParts = (glass: HeroGlass) => {
  const nearLeg = createPart(glass.nearLeg)
  const farLeg = createPart(glass.farLeg)
  const nearArm = createPart(glass.nearArm)
  const farArm = createPart(glass.farArm)
  const body = createPart(glass.body)
  const helm = createPart(glass.helm)
  const weapon = createPart(glass.weapon)
  const eyes = {
    calm: createPart(glass.eyes.calm),
    fierce: createPart(glass.eyes.fierce),
    hurt: createPart(glass.eyes.hurt),
  }
  const capePoints = [0, 1, 2, 3, 4, 5].map((i) => ({ x: i, y: 0 }))
  const cape = createRibbon(glass.cape, capePoints)
  const parts = [nearLeg, farLeg, nearArm, farArm, body, helm, weapon, cape]

  helm.view.addChild(eyes.calm.view, eyes.fierce.view, eyes.hurt.view)
  /** The cape is behind the legs, and yet moves with the upper body. */
  const back = new Container({ children: [cape.view] })
  const upper = new Container()
  const view = new Container({
    children: [back, farLeg.view, nearLeg.view, upper],
  })
  for (const container of [back, upper]) {
    container.pivot.set(0, -HIP_HEIGHT)
  }
  body.view.y = -HIP_HEIGHT

  /** From back to front, by where the weapon is. */
  const orders = {
    behind: [farArm, weapon, body, nearArm, helm],
    before: [body, weapon, farArm, nearArm, helm],
    foremost: [farArm, body, helm, weapon, nearArm],
  }
  let weaponPlace: keyof typeof orders | null = null
  const layer = (place: keyof typeof orders) => {
    if (weaponPlace === place) return
    weaponPlace = place
    for (const part of orders[place]) upper.addChild(part.view)
  }
  layer("behind")

  const reach = (
    arm: Container,
    shoulderX: number,
    handX: number,
    handY: number,
  ) => {
    const x = handX - shoulderX
    const y = handY + SHOULDER_HEIGHT
    arm.position.set(shoulderX, -SHOULDER_HEIGHT)
    arm.rotation = Math.atan2(y, x)
    arm.scale.x = clamp(Math.hypot(x, y) / ARM_LENGTH, 0.5, 1.4)
  }

  const bendCape = (frame: Frame) => {
    let { x, y } = CAPE_AT
    capePoints[0].x = x
    capePoints[0].y = y
    for (const joint of CAPE_JOINTS) {
      const angle = frame[`cape${joint}`]
      const length = cape.length / CAPE_JOINTS.length
      x += Math.cos(angle) * length
      // It lies down on the ground rather than going through it.
      y = Math.min(-6, y + Math.sin(angle) * length)
      capePoints[joint + 1].x = x
      capePoints[joint + 1].y = y
    }
  }

  const face = (mood: Mood, isBlinking: boolean) => {
    for (const [name, part] of Object.entries(eyes)) {
      part.view.visible = name === mood
    }
    eyes.calm.view.scale.y = isBlinking ? 0.12 : 1
  }
  for (const { view: eye } of Object.values(eyes)) {
    eye.position.set(EYES.x, EYES.y)
  }
  face("calm", false)

  return {
    view,
    weapon: weapon.view,
    layer,
    face,
    flash(isFlashing: boolean) {
      for (const part of parts) part.flash(isFlashing)
    },
    pose(frame: Frame, facing: number, isGrounded = true) {
      view.scale.set(
        (facing * SCALE * frame.wide) / frame.tall,
        SCALE * frame.tall,
      )
      view.rotation = facing * frame.lean
      view.tint = tintOf(frame.light)
      for (const container of [back, upper]) {
        container.position.set(frame.bodyX, frame.bodyY - HIP_HEIGHT)
        container.rotation = frame.bodyTurn
      }
      nearLeg.view.position.set(frame.nearLegX, frame.nearLegY - LEG_HEIGHT)
      nearLeg.view.rotation = frame.nearLegTurn
      farLeg.view.position.set(frame.farLegX, frame.farLegY - LEG_HEIGHT)
      farLeg.view.rotation = frame.farLegTurn
      helm.view.position.set(NECK.x + frame.helmX, NECK.y + frame.helmY)
      helm.view.rotation = NECK.turn + frame.helmTurn
      weapon.view.position.set(frame.weaponX, frame.weaponY)
      weapon.view.rotation = frame.weaponTurn
      weapon.view.scale.x = isGrounded
        ? weaponLengthOf(frame, glass.weaponLength, HIP_HEIGHT)
        : 1
      reach(nearArm.view, NEAR_SHOULDER, frame.nearHandX, frame.nearHandY)
      reach(farArm.view, FAR_SHOULDER, frame.farHandX, frame.farHandY)
      bendCape(frame)
    },
  }
}

/** All that has to be painted before a hero is seen. */
export const picturesOf = (glass: HeroGlass): Glass[] => {
  const { cape, body, helm, eyes, weapon } = glass
  const { nearLeg, farLeg, nearArm, farArm } = glass
  const limbs = [nearLeg, farLeg, nearArm, farArm]
  return [body, helm, weapon, cape, ...limbs, ...Object.values(eyes)]
}

/** A picture that stands still, as on the heirs' cards. */
export const drawFigure = (glass: HeroGlass): Container => {
  const parts = joinParts(glass)
  parts.pose(atRest, 1)
  return new Container({ children: [parts.view] })
}

/** A cape and a helm that come late, and swing past where they should be. */
const createDrag = () => {
  const cape = HANGING.map((angle, i) =>
    createSpring(angle, { stiffness: 0.3 - i * 0.035, damping: 0.7 }),
  )
  const helmLift = createSpring(0, { stiffness: 0.24, damping: 0.74 })
  const helmTurn = createSpring(0, { stiffness: 0.2, damping: 0.78 })
  return {
    helmLift,
    helmTurn,
    /** The hero has turned round, and they are still where they were. */
    mirror() {
      for (const joint of cape) joint.set(Math.PI - joint.now())
      helmTurn.set(-helmTurn.now())
    },
    /** `ahead` and `down` are the hero's speed. */
    step(ahead: number, down: number, time: number) {
      const speed = Math.hypot(ahead, down)
      const wind = Math.atan2(4.5 - down * 0.7, -ahead * 1.3 - 1.4)
      const blown = wind < -DOWN / 2 ? wind + Math.PI * 2 : wind
      const windy = Math.min(1, speed / 6)
      let before = blown
      cape.forEach((joint, i) => {
        const wave = Math.sin(time * (0.1 + windy * 0.3) - i * 1.1)
        const target =
          mix(HANGING[i], mix(blown, before, i ? 0.5 : 0), windy) +
          wave * (0.03 + windy * 0.05 * (i + 1))
        joint.set(clamp(joint.step(target), CAPE_LEAST, CAPE_MOST))
        before = joint.now()
      })
      helmLift.step(clamp(-down * 0.6, -13, 4))
      helmTurn.step(clamp(-ahead * 0.012 - down * 0.004, -0.25, 0.2))
    },
    /** On its back, the hero lies on the cape. */
    lie() {
      for (const joint of cape) joint.step(DOWN - 0.1)
      helmLift.step(0)
      helmTurn.step(0)
    },
    numbers: () => ({
      cape0: cape[0].now(),
      cape1: cape[1].now(),
      cape2: cape[2].now(),
      cape3: cape[3].now(),
      cape4: cape[4].now(),
    }),
  }
}

/** One cycle of the legs takes this many pixels. */
const STRIDE = 150
/** How narrow it is while it turns round, and a step later. */
const TURNING_WIDTH = 0.45
const TURNED_WIDTH = 0.85
/** The blade is cut into edges this far apart as it swings. */
const EDGE_TURN = 0.15
/** From where on the blade leaves light behind. */
const LIGHT_FROM = 0.52
const FLASH_STEPS = 5
const BLINK_EVERY = 190
const BLINK_STEPS = 7

export const createFigure = (glass: HeroGlass): HeroFigure => {
  const parts = joinParts(glass)
  const streaks = createStreaks()
  const shards = createShards()
  const view = new Container({
    children: [streaks.view, parts.view, shards.view],
  })
  const { bladeLight, ownColors, weaponLength } = glass
  const bladeLook: StreakLook = { colors: bladeLight, taper: 0, width: 1 }
  const bodyLook: StreakLook = { colors: ownColors, taper: 0.5, width: 0.9 }

  const poser = createPoser<HeroNumber>(standing, "weaponTurn")
  const drag = createDrag()
  const squash = createSquash()
  let was = atRest
  let now = atRest
  let lastStep = -1
  /** While a blow is felt, all of it stands still. */
  let isStill = false
  let time = 0
  let stride = 0
  let sinceSlam = 1000
  let sinceHurt = 1000
  let sinceTurn = 1000
  let facing = 0
  /** What he was up to in the last step. */
  let doing = ""
  /** Which blow, plunge or dash the last streak belongs to. */
  let streakOf = ""

  /** Where the blade is, somewhere between the last two steps. */
  const bladeAt = ({ hero }: Run, alpha: number) => {
    const { x, y } = placeOf(hero, alpha)
    const frame = mixPose(was, now, alpha)
    parts.pose(frame, hero.facing, hero.isGrounded)
    parts.view.position.set(x, y + frame.y * SCALE)
    const place = (along: number): PointData => {
      const { x: left, y: top } = view.toLocal(
        { x: weaponLength * along, y: 0 },
        parts.weapon,
      )
      return { x: left, y: top }
    }
    return { outer: place(1), inner: place(LIGHT_FROM) }
  }

  const leaveLight = (run: Run) => {
    const { hero } = run
    const { x, y, move } = hero
    const cutting = cutOf(run)
    if (cutting) {
      const name = `cut ${hero.swings} ${cutting.cut}`
      const isNew = streakOf !== name
      if (isNew) streaks.begin(bladeLook)
      streakOf = name
      const turn = Math.abs(now.weaponTurn - was.weaponTurn)
      const count = Math.max(1, Math.ceil(turn / EDGE_TURN))
      for (let i = isNew ? 0 : 1; i <= count; i += 1) {
        streaks.add(bladeAt(run, i / count))
      }
      return
    }
    if (move !== "dash" && !isPlunging(hero)) {
      streakOf = ""
      return
    }
    if (streakOf !== move) streaks.begin(bodyLook)
    streakOf = move
    streaks.add(
      move === "dash"
        ? { outer: { x, y: y - 128 }, inner: { x, y: y - 8 } }
        : {
            outer: { x: x - 52, y: y - 130 },
            inner: { x: x + 52, y: y - 130 },
          },
    )
  }

  const feel = (run: Run, event: GameEvent) => {
    const { hero } = run
    const chest = { x: hero.x, y: hero.y - 66 }
    switch (event.type) {
      case "jump":
      case "airJump":
        squash.hit(0.24)
        drag.helmLift.kick(5)
        break
      case "bounce":
        squash.hit(0.3)
        drag.helmLift.kick(9)
        shards.star(event, 60)
        break
      case "land":
        squash.hit(-0.2)
        drag.helmLift.kick(7)
        break
      case "slam":
        squash.hit(-0.32)
        drag.helmLift.kick(12)
        sinceSlam = 0
        shards.burst(event, { count: 8, colors: bladeLight, vy: -7, speed: 6 })
        // Whatever stands near him is hit, on both sides.
        if (run.stats.slamReach === 0) break
        for (const vx of [-18, 18]) {
          shards.burst(event, { count: 9, colors: bladeLight, vx, vy: -6 })
        }
        break
      case "hiccup":
        squash.hit(0.2)
        drag.helmLift.kick(-7)
        break
      case "heroHurt":
        squash.hit(-0.25)
        sinceHurt = 0
        drag.helmLift.kick(-9)
        shards.star({ x: chest.x - Math.sign(hero.vx) * 40, y: chest.y }, 56)
        shards.burst(chest, {
          count: 16,
          colors: ownColors,
          vx: hero.vx * 0.8,
          vy: -5,
          speed: 10,
        })
        break
      case "foeHit": {
        const { foes } = run.rooms[run.at]
        const foe = foes.find(({ id }) => id === event.foe)
        const { direction } = event
        const at = {
          // On the side where he is, as a slam also hits those behind him.
          x: event.x - Math.sign(event.x - hero.x) * (foe?.width ?? 0) * 0.15,
          y: event.y,
        }
        shards.star(at, 70)
        shards.burst(at, {
          count: 11,
          colors: ["#ffffff", ...bladeLight],
          vx: direction * 12,
          vy: -5,
          speed: 8,
        })
        break
      }
      case "foeFell":
        shards.burst(event, {
          count: 24,
          colors: ["#d8385a", "#8a4fc0", "#ffc23a", "#fff0c4", "#2fb5a0"],
          vx: event.direction * 7,
          vy: -8,
          speed: 13,
          size: 18,
        })
        break
      case "propHit":
        shards.star(event, 46)
        shards.burst(event, {
          count: event.isBroken ? 14 : 5,
          colors: ["#ff9a2e", "#ffb84a", "#a55c3a"],
          vx: hero.facing * 5,
          vy: -6,
          speed: 8,
        })
        break
      case "room":
        shards.clear()
        streaks.clear()
        streakOf = ""
        break
    }
  }

  const move = (run: Run) => {
    const { hero } = run
    time += 1
    sinceSlam += 1
    sinceHurt += 1
    sinceTurn += 1
    stride += ((hero.isGrounded ? hero.vx * hero.facing : 0) / STRIDE) * 6.283
    was = now
    if (facing !== hero.facing) {
      if (facing) {
        drag.mirror()
        sinceTurn = 0
        was = { ...was, ...drag.numbers(), wide: TURNING_WIDTH }
      }
      facing = hero.facing
    }
    if (run.ending !== "fallen") {
      drag.step(hero.vx * hero.facing, hero.isGrounded ? 0 : hero.vy, time)
    } else drag.lie()
    squash.step()
    const aim = aimOf(run, { time, stride, sinceSlam })
    const pose: HeroPose = poser(aim)
    doing = aim.key
    if (!aim.isLong) {
      was = { ...was, weaponTurn: unwind(was.weaponTurn, pose.weaponTurn) }
    }
    now = {
      ...pose,
      ...drag.numbers(),
      tall: pose.tall * squash.scale(),
      helmY: pose.helmY + drag.helmLift.now(),
      helmTurn: pose.helmTurn + drag.helmTurn.now(),
      wide: sinceTurn === 0 ? TURNED_WIDTH : 1,
    }
    streaks.step((place, color) =>
      shards.burst(place, { count: 1, colors: [color], speed: 3, size: 13 }),
    )
    shards.step(run.rooms[run.at].grid)
    leaveLight(run)
  }

  return {
    view,
    step(run) {
      for (const event of run.events) feel(run, event)
      if (run.step !== lastStep) move(run)
      isStill = run.step === lastStep || run.freeze > 0
      // A blow that stops everything is seen at once, not on the way there.
      if (isStill) was = now
      lastStep = run.step
    },
    draw(run, alpha) {
      const { hero, ending } = run
      const { x, y } = placeOf(hero, alpha)
      const frame = mixPose(was, now, alpha)
      parts.pose(frame, hero.facing, hero.isGrounded)
      parts.view.position.set(x, y + frame.y * SCALE)
      if (hero.move === "plunge") parts.layer("before")
      else parts.layer(doing === "slam" ? "foremost" : "behind")
      parts.face(moodOf(run), time % BLINK_EVERY < BLINK_STEPS)
      parts.flash(sinceHurt < FLASH_STEPS)
      const isSafe = hero.safeSteps > 0 && !ending && hero.move !== "hurt"
      parts.view.alpha = isSafe && time % 8 < 4 ? 0.45 : 1
      streaks.draw(isStill ? 1 : alpha)
      shards.draw(run.freeze > 0 ? 0 : alpha)
    },
  }
}
