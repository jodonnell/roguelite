import { HERO_EDGE } from "../clear"
import { isGoingIn } from "@/src/sim/lordDoors"
import { clamp } from "@/src/sim/between"
import { isWon } from "@/src/sim/room"
import {
  Container,
  Graphics,
  Matrix,
  type PointData,
  RenderLayer,
} from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import { CELL, cellAt, isSlope, roofIn, SLOPES } from "@/src/sim/grid"
import { blowStats, type Hero, isCharged } from "@/src/sim/hero"
import { hasteOf } from "@/src/sim/haste"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { isInHand } from "@/src/sim/weapons/ways/chandelier"
import { mix, placeOf } from "../between"
import { createDrag, type Dragged } from "../drag"
import { dress, type Dress } from "../gear/dressed"
import type { Glass } from "../glass/paintPart"
import { createHalo } from "../glass/halo"
import { createPart, createRibbon, type Part } from "../glass/part"
import { createLamp, createSpill, type Glow } from "../glass/spill"
import { createStreaks, type StreakLook } from "../glass/streaks"
import type { HeroFigure, Spot } from "../look"
import type { Hanging, Life, Lively } from "./life/life"
import { createPoser, mixPose, unwindPose } from "../pose"
import { createSpring } from "../spring"
import { createSquash } from "../squash"
import { createSway, type Face, type Sway } from "./sway"
import {
  type HeroNumber,
  type HeroPose,
  type Change,
  cutOf,
  farHandOf,
  type Mood,
  moodOf,
  type Moves,
  MOVES,
  aimOf,
  standingAs,
  stiffTurnOf,
  weaponLengthOf,
} from "./moves"
import { type Head, isShut, oddAimOf, oddHead } from "./oddMoves"
import { createLife, type Extra, type Life as Lifelike, NO_EXTRA } from "./life"
import { createLoose, type Loose } from "./loose"

/** The edge that a hero has in a heap: of a warm light. */
const EDGE_REACH = 20

/** Where the parts of a hero are joined, with its feet at 0, 0. */
type Anatomy = Readonly<{
  /** The parts are drawn larger than they are in a room. */
  scale: number
  /** How high the hips are, and how long the legs. */
  hip: number
  leg: number
  neck: Readonly<{ x: number; y: number; turn: number }>
  /** Where a hat sits on the helm. */
  hat: PointData
  /** The middle of the eyes, in the helm. */
  eyes: PointData
  nearShoulder: PointData
  farShoulder: PointData
  /** How far that shoulder comes to the front as the hand reaches ahead. */
  twist?: number
  /** From the shoulder to the middle of the hand. */
  arm: number
  /** Where the cape is fastened, and the angle of each of its joints at rest. */
  cape: PointData
  hanging: readonly number[]
}>

/** What a hero has that does not say otherwise: the bellguard's. */
const ANATOMY: Anatomy = {
  scale: 0.7,
  hip: 30,
  leg: 38,
  neck: { x: 10, y: -88, turn: 0.04 },
  hat: { x: 4, y: -60 },
  eyes: { x: 28, y: -43 },
  nearShoulder: { x: 24, y: -82 },
  farShoulder: { x: -24, y: -82 },
  arm: 46,
  cape: { x: -20, y: -84 },
  hanging: [0.5, 0.75, 1, 1.2, 1.3].map((by) => Math.PI / 2 + by),
}

/**
 * A hero cut from glass, as separate parts. It faces right, and is about 230
 * high. Each part has its 0, 0 where it hangs from the rest, and those that a
 * hero does not have are left out.
 */
export type HeroGlass = Readonly<{
  anatomy?: Partial<Anatomy>
  /** How it moves, where that is not as the bellguard does. */
  moves?: Partial<Moves>
  /** Lies along the x axis, with its left end where it is fastened. */
  cape?: Glass
  /** Hangs down from the hip. */
  nearLeg?: Glass
  farLeg?: Glass
  /** Points right from the shoulder. */
  nearArm?: Glass
  farArm?: Glass
  /** Whether the near arm is seen before the head, as it would be behind a beard. */
  isArmInFront?: boolean
  /** Whether its weapon stands on the ground after a plunge, and doesn't go into it. */
  isBlunt?: boolean
  /** Whether the far arm is seen before a weapon as broad as a door. */
  isWeaponAtBack?: boolean
  /** Whether it brings the weapon to its face when it is bored. */
  isBoredInFront?: boolean
  /** Stands on the hips. */
  body: Glass
  /** Lies around the neck, over the shoulders, and ruffles in the air. */
  collar?: Glass
  /** Sits on the neck: a helm, or a head. */
  helm?: Glass
  /** Sits loose on the head. Without one, the helm itself is loose. */
  hat?: Glass
  /** The end of that hat, drawn in its place, which bobs after it around x, y. */
  tip?: Readonly<{ glass: Glass; x: number; y: number }>
  eyes?: Readonly<Record<Mood, Glass> & Partial<Record<Face, Glass>>>
  /** Other faces that it makes. They go where its eyes are. */
  faces?: Readonly<Record<string, Glass>>
  /** Its weight and its ways: see `life/`, or `life.ts` with what hangs on it loose. */
  weight?: Life
  life?: Lifelike
  loose?: readonly Loose[]
  /** What of it comes late, and what hangs from its head: see `sway.ts`. */
  sway?: Sway
  /** Whether its eyes are covered now, so that nothing is seen of them. */
  isBlind?: (run: Run) => boolean
  /** A shine in its eye when gold is near, which it also looks at. */
  gleam?: Glass
  /** Held at 0, 0 and pointing right, and how far away its tip is. */
  weapon: Glass
  weaponLength: number
  /** What of it swings by itself. */
  hangs?: Hanging
  /** A light around the weapon, from 0 to 1, when a knack is in it. */
  weaponGlow?: Readonly<{ color: string; much: (run: Run) => number }>
  /** What lies on the weapon, whenever this is so. */
  cover?: Readonly<{ glass: Glass; isShown: (run: Run) => boolean }>
  /** How much larger than its glass it is, for longer arms. */
  weaponScale?: number
  /** What was bought for its weapon: see `worked` in `src/draw/upgrades/worked.ts`. */
  worked?: Readonly<{
    /** How much broader it is. It is as long as ever, as it hits no farther. */
    broad: number
    /** From where on it leaves light behind, as a part of its length. */
    lightFrom: number
  }>
  /** What can be in it, such as soup, and where the middle of that is. */
  weaponLoad?: Readonly<{ glass: Glass; x: number; y: number }>
  /** What it looks like by what has become of it, if that is not always the same. */
  weaponStages?: Readonly<{
    of: (run: Run) => number
    all: readonly Stage[]
  }>
  /** How it is held just now, whatever else the hero does, if not as ever. */
  heldAs?: (run: Run) => Change | null
  /** It is thrust and not swung. */
  isThrust?: boolean
  isWeaponInFront?: boolean
  /** Its arms are under something just now, and so is whatever they hold. */
  isCovered?: (run: Run) => boolean
  /** The same for the far hand. It cuts every second time, if it is there. */
  farWeapon?: Glass
  /** What it is like with a weapon that it has found, if not as ever. */
  armed?: HeroGlass
  /** What it is like at other times, as when it has put its weapon down. */
  other?: Readonly<{ glass: HeroGlass; isNow: (run: Run) => boolean }>
  /** The light that it throws around it, and on the floor. */
  glow?: Glow
  /** The panes that the weapon leaves behind, and those of the hero itself. */
  bladeLight: readonly string[]
  /** What it has found and put on. */
  gear?: Dress
  ownColors: readonly string[]
}>

/** A weapon that has changed is as long as this now, and held as it needs. */
type Stage = Readonly<{ glass: Glass; length: number; moves: Moves }>

/** A head that goes back or forth, on top of whatever else it does. */
const nodded = (pose: HeroPose, head: Head): HeroPose => ({
  ...pose,
  helmX: pose.helmX + head.helmX,
  helmY: pose.helmY + head.helmY,
  helmTurn: pose.helmTurn + head.helmTurn,
})

/** The pose, and how wide it is while it turns round. */
type Frame = Readonly<Record<HeroNumber | "wide" | keyof Extra, number>>
/** So much broader a weapon is as it is a smear. */
const SMEARED = 0.5
/** Nearer to the shoulder than this a hand pulls its arm down. */
const HANGING = 34
/** So far the end of a hat bobs. */
const MOST_BOB = 0.6

/** What can go all the way round. */
const TURNING = ["weaponTurn", "farWeaponTurn"] as const

export const anatomyOf = ({ anatomy }: HeroGlass): Anatomy => ({
  ...ANATOMY,
  ...anatomy,
})
/** How far the tip of its weapon is from its hand. */
export const tipOf = ({ weaponLength, weaponScale = 1 }: HeroGlass) =>
  weaponLength * weaponScale
const movesOf = ({ moves }: HeroGlass): Moves => ({ ...MOVES, ...moves })
const restOf = (glass: HeroGlass): Frame => ({
  ...standingAs(movesOf(glass)),
  ...NO_EXTRA,
  wide: 1,
})

/** What is left of its color when the light has gone out: a cold blue. */
const tintOf = (light: number) => {
  const channel = (dark: number) => Math.round(255 * mix(dark, 1, light))
  return (channel(0.08) << 16) | (channel(0.1) << 8) | channel(0.24)
}

/** What stands in for a part that a hero does not have. */
const createNothing = (): Part & Readonly<{ length: number }> => ({
  view: new Container(),
  flash: () => {},
  length: 0,
})
const partOf = (glass: Glass | undefined): Part =>
  glass ? createPart(glass) : createNothing()

/** Several of which only one is seen. */
const createStaged = (all: readonly Stage[]) => {
  const parts = all.map(({ glass }) => createPart(glass))
  return {
    view: new Container({ children: parts.map(({ view }) => view) }),
    length: 0,
    flash(isFlashing: boolean) {
      for (const part of parts) part.flash(isFlashing)
    },
    show(stage: number) {
      parts.forEach(({ view }, i) => (view.visible = i === stage))
    },
  }
}

/** Something may lie so far aside of the middle of a hat, and still be its top. */
const TOP_WIDTH = 16
const topOf = (glass: Glass): number => {
  const all = glass.flatMap(({ points }) => points)
  const highs = all.filter(
    (_, i) => i % 2 === 1 && Math.abs(all[i - 1]) < TOP_WIDTH,
  )
  return Math.min(0, ...highs)
}
/** Where a key can be put into a back. */
const BACK = { x: -32, y: -84 }
type WeaponState = Readonly<{
  isGone: boolean
  heat: number
  isGlaring: boolean
  full: number
}>

const weaponStateOf = ({ hero, stats: usual }: Run): WeaponState => {
  const stats = blowStats(hero, usual)
  const { chargeSteps, streakMost, ladleful } = stats
  const isHeld = hero.move === "swing" && isCharged(hero, stats)
  return {
    isGone: hero.thrown !== null || (stats.isLoose && !isInHand(hero)),
    heat: streakMost > 0 ? hero.streak / streakMost : 0,
    isGlaring: chargeSteps > 0 && isHeld && hero.moveSteps < stats.windup,
    full: ladleful > 0 ? hero.soup / ladleful : 0,
  }
}

/** The parts, joined together, and put into any pose. */
const joinParts = (glass: HeroGlass) => {
  const anatomy = anatomyOf(glass)
  const { scale, hip, leg, neck, hanging } = anatomy
  const nearLeg = partOf(glass.nearLeg)
  const farLeg = partOf(glass.farLeg)
  const nearArm = partOf(glass.nearArm)
  const farArm = partOf(glass.farArm)
  const body = partOf(glass.body)
  const collar = partOf(glass.collar)
  const helm = partOf(glass.helm)
  const hat = partOf(glass.hat)
  const tip = partOf(glass.tip?.glass)
  if (glass.tip) {
    tip.view.pivot.copyFrom(glass.tip)
    tip.view.position.copyFrom(glass.tip)
    hat.view.addChild(tip.view)
  }
  const staged = glass.weaponStages && createStaged(glass.weaponStages.all)
  staged?.show(0)
  const weapon = staged ?? partOf(glass.hangs?.bare ?? glass.weapon)
  const hung = partOf(glass.hangs?.glass)
  if (glass.hangs) {
    hung.view.pivot.copyFrom(glass.hangs)
    hung.view.position.copyFrom(glass.hangs)
    weapon.view.addChild(hung.view)
  }
  let weaponLength = glass.weaponLength
  const cover = partOf(glass.cover?.glass)
  ;(glass.hangs ? hung : weapon).view.addChild(cover.view)
  const farWeapon = partOf(glass.farWeapon)
  const weaponGlow = glass.weaponGlow && createHalo(glass.weapon)
  if (glass.weaponGlow && weaponGlow) {
    weaponGlow.tint = glass.weaponGlow.color
    weaponGlow.alpha = 0
    // The glass itself comes when it is painted, and yet lies on top.
    weaponGlow.zIndex = -1
    weapon.view.sortableChildren = true
    weapon.view.addChild(weaponGlow)
  }
  const load = partOf(glass.weaponLoad?.glass)
  load.view.position.copyFrom(glass.weaponLoad ?? { x: 0, y: 0 })
  load.view.visible = false
  weapon.view.addChild(load.view)
  const eyes = {
    calm: partOf(glass.eyes?.calm),
    tired: partOf(glass.eyes?.tired),
    fierce: partOf(glass.eyes?.fierce),
    hurt: partOf(glass.eyes?.hurt),
    ...(glass.eyes?.wide && { wide: partOf(glass.eyes.wide) }),
    ...(glass.eyes?.glad && { glad: partOf(glass.eyes.glad) }),
  }
  const faces: Record<string, Part> = {
    ...eyes,
    ...Object.fromEntries(
      Object.entries(glass.faces ?? {}).map(([name, one]) => [
        name,
        createPart(one),
      ]),
    ),
  }
  const loose = createLoose(glass.loose ?? [])
  loose.hangOn({
    helm: helm.view,
    body: body.view,
    nearLeg: nearLeg.view,
    farLeg: farLeg.view,
  })
  const swaying = (glass.sway?.hung ?? []).map((one) => {
    const part = partOf(one.glass)
    part.view.pivot.copyFrom(one)
    part.view.position.copyFrom(one)
    return part
  })
  const gleam = partOf(glass.gleam)
  const capePoints = [0, ...hanging].map((_, i) => ({ x: i, y: 0 }))
  const cape = glass.cape
    ? createRibbon(glass.cape, capePoints)
    : createNothing()
  const limbs = [nearLeg, farLeg, nearArm, farArm]
  /** All of it lies behind the whole hero, and so only its edge is seen. */
  const edge = new RenderLayer()
  const edges: Container[] = []
  for (const [part, picture] of [
    [nearLeg, glass.nearLeg],
    [farLeg, glass.farLeg],
    [nearArm, glass.nearArm],
    [farArm, glass.farArm],
    [body, glass.body],
    [collar, glass.collar],
    [helm, glass.helm],
    [hat, glass.hat],
    [tip, glass.tip?.glass],
    ...loose.parts
      .filter(({ on }) => on === "helm" || on === "body")
      .map(({ part, glass: one }) => [part, one] as const),
    ...swaying.map((part, i) => [part, glass.sway?.hung[i].glass] as const),
  ] as const) {
    if (!picture) continue
    const light = createHalo(picture, EDGE_REACH)
    light.tint = HERO_EDGE
    light.visible = false
    part.view.addChild(light)
    edge.attach(light)
    edges.push(light)
  }
  const worn = dress(glass.gear ?? {}, {
    body: body.view,
    bodyGlass: glass.body,
    arm: glass.nearArm ? nearArm.view : null,
    hand: anatomy.arm,
    legs: [
      ...(glass.nearLeg ? [nearLeg.view] : []),
      ...(glass.farLeg ? [farLeg.view] : []),
    ],
    foot: leg,
  })
  const parts = [
    ...limbs,
    body,
    collar,
    helm,
    hat,
    tip,
    weapon,
    hung,
    farWeapon,
    cape,
    ...loose.parts.map(({ part }) => part),
    ...swaying,
    ...worn.parts,
  ]

  helm.view.addChild(
    ...swaying.map(({ view: one }) => one),
    ...Object.values(faces).map(({ view: eye }) => eye),
    gleam.view,
    hat.view,
  )
  hat.view.position.copyFrom(anatomy.hat)
  /** Nothing is seen of these: they are carried along, to tell where they are. */
  const crown = new Container({
    y: topOf([...(glass.hat ?? glass.helm ?? []), ...(glass.tip?.glass ?? [])]),
  })
  ;(glass.hat ? hat : helm).view.addChild(crown)
  const behind = new Container({ position: BACK })
  /** The cape is behind the legs, and yet moves with the upper body. */
  const back = new Container({ children: [cape.view] })
  const upper = new Container({ children: [behind] })
  const view = new Container({
    children: [edge, back, farLeg.view, nearLeg.view, upper],
  })
  for (const container of [back, upper]) {
    container.pivot.set(0, -hip)
  }
  body.view.y = -hip

  /** From back to front, by where the weapon is. */
  const front = glass.isArmInFront
    ? [collar, helm, nearArm]
    : [nearArm, collar, helm]
  const orders = {
    behind: glass.isWeaponAtBack
      ? [farWeapon, weapon, farArm, body, ...front]
      : [farWeapon, farArm, weapon, body, ...front],
    before: [body, farWeapon, weapon, farArm, ...front],
    foremost: [farWeapon, farArm, body, collar, helm, weapon, nearArm],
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
    shoulder: PointData,
    handX: number,
    handY: number,
  ) => {
    const x = handX - shoulder.x
    const straight = handY - shoulder.y
    // It hangs down as the hand goes by the shoulder, rather than flipping over.
    const y = straight + Math.max(0, HANGING - Math.hypot(x, straight))
    arm.position.copyFrom(shoulder)
    arm.rotation = Math.atan2(y, x)
    arm.scale.x = clamp(Math.hypot(x, y) / anatomy.arm, 0.5, 1.4)
  }

  const farShoulderOf = ({ farHandX }: Frame): PointData => {
    const { farShoulder, arm, twist = 0 } = anatomy
    const { x, y } = farShoulder
    return { x: x + clamp(farHandX - x - arm * 1.1, 0, twist), y }
  }

  /** Puts a weapon into a hand, and takes the stretching of the body off it. */
  const holdStiff = (
    held: Container,
    frame: Frame,
    isStopped: boolean,
    side: 1 | -1,
  ) => {
    const { tall, bodyTurn, weaponX, weaponY } = frame
    const { weaponScale = 1, worked: { broad = 1 } = {} } = glass
    const length = weaponLength * weaponScale
    const long = isStopped ? weaponLengthOf(frame, length, hip) : 1
    held.setFromMatrix(
      new Matrix()
        .scale(
          long * weaponScale,
          side *
            weaponScale *
            broad *
            frame.weaponWide *
            (1 + frame.smear * SMEARED),
        )
        .rotate(stiffTurnOf(frame))
        .scale(tall, 1 / tall)
        .rotate(-bodyTurn)
        .translate(weaponX, weaponY),
    )
  }

  const bendCape = (bends: readonly number[], thrown: number) => {
    let { x, y } = anatomy.cape
    capePoints[0].x = x
    capePoints[0].y = y
    bends.forEach((angle, i) => {
      const length = cape.length / bends.length
      const turn = angle + (thrown * (i + 1)) / bends.length
      x += Math.cos(turn) * length
      // It lies down on the ground rather than going through it.
      y = Math.min(-6, y + Math.sin(turn) * length)
      capePoints[i + 1].x = x
      capePoints[i + 1].y = y
    })
  }

  const face = (mood: string | null, isBlinking: boolean) => {
    for (const [name, part] of Object.entries(faces)) {
      part.view.visible = name === mood
    }
    for (const { view: open } of [eyes.calm, eyes.tired]) {
      open.scale.y = isBlinking ? 0.12 : 1
    }
  }
  /** Its eyes go a little to where it looks, and its head turns after them. */
  const look = ({ x, y }: PointData) => {
    for (const { view: eye } of Object.values(faces)) {
      eye.position.set(anatomy.eyes.x + x * 7, anatomy.eyes.y + y * 5)
    }
    helm.view.rotation += y * 0.2
  }
  /** It twinkles while there is gold, and goes out when there is none. */
  const shine = (much: number) => {
    gleam.view.visible = much > 0
    gleam.view.scale.set(much)
    gleam.view.rotation = much * 0.6
  }
  gleam.view.position.set(anatomy.eyes.x + 16, anatomy.eyes.y - 7)
  shine(0)
  look({ x: 0, y: 0 })
  face("calm", false)

  return {
    view,
    anatomy,
    weapon: weapon.view,
    hung: glass.hangs ? hung.view : weapon.view,
    farWeapon: glass.farWeapon ? farWeapon.view : weapon.view,
    crown,
    back: behind,
    cover: cover.view,
    layer,
    face,
    look,
    loose,
    shine,
    stage(number: number, length: number) {
      staged?.show(number)
      weaponLength = length
    },
    flash(isFlashing: boolean) {
      for (const part of parts) part.flash(isFlashing)
    },
    /** How far each thing is turned that hangs from its head. */
    hang(turns: readonly number[]) {
      swaying.forEach(({ view: one }, i) => (one.rotation = turns[i]))
    },
    /** The light edge around all but the weapon, from 0 to 1. */
    rim(much: number) {
      for (const light of edges) {
        light.visible = much > 0
        light.alpha = much
      }
    },
    glow(much: number) {
      if (weaponGlow) weaponGlow.alpha = much
    },
    /**
     * What a weapon shows of what the rules say: that it is thrown and gone, how
     * hot it has got, from 0 to 1, whether it glares, and how full it is.
     */
    show({ isGone, heat, isGlaring, full }: WeaponState) {
      weapon.view.visible = !isGone
      const cold = Math.round(255 * (1 - heat * 0.5))
      weapon.view.tint = (255 << 16) | (cold << 8) | cold
      if (isGlaring) weapon.flash(true)
      load.view.visible = full > 0
      load.view.scale.set(0.45 + 0.55 * full)
    },
    /** What is seen of the weapons, or all of them. */
    clip(by: Container | null) {
      weapon.view.mask = by
      farWeapon.view.mask = by
    },
    /** A weapon that stops at the ground looks shorter there. */
    pose(
      frame: Frame,
      { bends, lift, turn }: Dragged,
      facing: number,
      isStopped = true,
      slant = 0,
    ) {
      view.scale.set(
        (facing * scale * frame.wide) / frame.tall,
        scale * frame.tall,
      )
      view.rotation = facing * frame.lean
      view.tint = tintOf(frame.light)
      for (const container of [back, upper]) {
        container.position.set(frame.bodyX, frame.bodyY - hip)
        container.rotation = frame.bodyTurn
      }
      nearLeg.view.position.set(frame.nearLegX, frame.nearLegY - leg)
      nearLeg.view.rotation = frame.nearLegTurn
      farLeg.view.position.set(frame.farLegX, frame.farLegY - leg)
      farLeg.view.rotation = frame.farLegTurn
      // Each foot stands where the ground is under it.
      for (const { view: foot } of [nearLeg, farLeg]) {
        foot.y -= clamp(foot.x * facing * slant, -MOST_STEP, MOST_STEP)
      }
      collar.view.position.set(neck.x + frame.helmX * 0.4, neck.y)
      collar.view.rotation = turn * 0.5
      collar.view.scale.set(1 - lift * 0.012, 1 - lift * 0.03)
      helm.view.position.set(neck.x + frame.helmX, neck.y + frame.helmY)
      helm.view.rotation = neck.turn + frame.helmTurn
      const top = glass.hat ? hat.view : helm.view
      if (glass.hat) top.position.copyFrom(anatomy.hat)
      top.y += lift + frame.hatY
      worn.swing(turn * 1.6)
      top.rotation = turn + frame.hatTurn + (glass.hat ? 0 : top.rotation)
      // It comes after the hat, as the end of the cape does after its root.
      const late = (bends.at(-1) ?? 0) - (hanging.at(-1) ?? 0)
      tip.view.rotation = clamp(turn * 1.5 + late * 0.3, -MOST_BOB, MOST_BOB)
      holdStiff(weapon.view, frame, isStopped, 1)
      hung.view.rotation = frame.hangTurn
      // It is the other way up in the other hand.
      holdStiff(farWeapon.view, farHandOf(frame), isStopped, -1)
      reach(
        nearArm.view,
        anatomy.nearShoulder,
        frame.nearHandX,
        frame.nearHandY,
      )
      reach(farArm.view, farShoulderOf(frame), frame.farHandX, frame.farHandY)
      bendCape(bends, frame.capeTurn)
    },
  }
}

/** All that has to be painted before a hero is seen. */
export const picturesOf = (glass: HeroGlass): Glass[] => {
  const { cape, body, collar, helm, hat, tip, eyes, gleam } = glass
  const { weapon, farWeapon, cover, weaponLoad, faces, hangs } = glass
  const { nearLeg, farLeg, nearArm, farArm } = glass
  const limbs = [nearLeg, farLeg, nearArm, farArm]
  return [
    body,
    collar,
    helm,
    hat,
    tip?.glass,
    gleam,
    weapon,
    ...(glass.weaponStages?.all.map((stage) => stage.glass) ?? []),
    farWeapon,
    cover?.glass,
    weaponLoad?.glass,
    cape,
    ...limbs,
    ...Object.values(eyes ?? {}),
    ...Object.values(faces ?? {}),
    ...(hangs ? [hangs.bare, hangs.glass] : []),
    ...(glass.loose ?? []).map((one) => one.glass),
    ...Object.values(glass.gear ?? {}),
    ...(glass.sway?.hung.map((one) => one.glass) ?? []),
  ].filter((part) => part !== undefined)
}

/** A picture that stands still, as on the heirs' cards. */
export const drawFigure = (glass: HeroGlass): Container => {
  const parts = joinParts(glass)
  parts.cover.visible = false
  parts.pose(
    restOf(glass),
    { bends: parts.anatomy.hanging, lift: 0, turn: 0 },
    1,
  )
  return new Container({ children: [parts.view] })
}

/** When its weight is seen, as nothing else is going on. */
const WALKING = ["run", "idle", "land", "turn", "stop"]
const STANDING = ["idle", "bored"]
/** What it does with its hands is up to its weapon, if that has a say in it. */
const HOLDING = ["idle", "bored", "run", "air", "land", "dash", "tired"]
/** From this near, a foe that winds up is looked at. */
const WATCHED_WITHIN = 640

const GOLD_WITHIN = 420

/** Which way the nearest of these is from the hero's eyes, one long. */
const wayToNearest = (
  hero: Hero,
  things: readonly PointData[],
  within: number,
): PointData | null => {
  let nearest = within
  let way: PointData | null = null
  for (const thing of things) {
    const x = thing.x - hero.x
    const y = thing.y - (hero.y - hero.height * 0.7)
    const far = Math.max(1, Math.hypot(x, y))
    if (far >= nearest) continue
    nearest = far
    way = { x: x / far, y: y / far }
  }
  return way
}

/** Which way the nearest foe is that is about to strike. */
const watched = ({ hero, rooms, at }: Run) =>
  wayToNearest(
    hero,
    rooms[at].foes
      .filter(({ mood }) => mood === "windup")
      .map(({ x, y, height }) => ({ x, y: y - height / 2 })),
    WATCHED_WITHIN,
  )
/** From this near, a wind-up makes its eyes wide. */
const SCARED_WITHIN = 330
/** Which way the nearest foe is, for a hero with a life of its own. */
const foeNear = ({ hero, rooms, at }: Run) =>
  wayToNearest(
    hero,
    rooms[at].foes.map(({ x, y, height }) => ({ x, y: y - height / 2 })),
    WATCHED_WITHIN,
  )
const isScared = ({ hero, rooms, at }: Run) =>
  rooms[at].foes.some(
    ({ mood, x, y }) =>
      mood === "windup" && Math.hypot(x - hero.x, y - hero.y) < SCARED_WITHIN,
  )
/** For so long it is glad of a room that it has won. */
const GLAD_STEPS = 110
const goldNear = ({ hero, rooms, at }: Run) =>
  wayToNearest(
    hero,
    rooms[at].loot.filter(({ look }) => look === "coin"),
    GOLD_WITHIN,
  )

/** How far down a plunge is looked ahead. */
const GROUND_WITHIN = 3 * CELL
/** For so long a weapon stays in the ground after a plunge. */
const STUCK_STEPS = 24

/** How much of a slope it leans into, and how far apart it sets its feet. */
const LEANING = 0.07
const MOST_STEP = 16

/** The height of the ground under a hero, or null if it is far away. */
const groundUnder = ({ rooms, at }: Run, hero: Hero): number | null => {
  if (hero.isGrounded) return hero.y
  const { grid } = rooms[at]
  const slope = walkTo(grid, hero, hero.x)
  if (slope !== null) return slope
  const column = Math.floor(hero.x / CELL)
  for (let y = hero.y; y < hero.y + GROUND_WITHIN; y += CELL) {
    const row = Math.ceil(y / CELL)
    const cell = cellAt(grid, column, row)
    if (isSlope(cell)) {
      const [left, right] = SLOPES[cell]
      return row * CELL + mix(left, right, hero.x / CELL - column)
    }
    if (cell !== "empty" && !roofIn(cell)) return row * CELL
  }
  return null
}

/** How narrow it is while it turns round, and a step later. */
const TURNING_WIDTH = 0.45
const TURNED_WIDTH = 0.85
/** The blade is cut into edges this far apart as it swings. */
const EDGE_TURN = 0.15
/** From where on the blade leaves light behind. */
export const LIGHT_FROM = 0.52
/** Half as wide as the light of a thrust is, and how many edges it has. */
const THRUST_WIDTH = 13
const THRUST_EDGES = 5
const FLASH_STEPS = 5
const LAMP_LIGHT = 0.5
/** How large the light is that a hero throws. */
const SPILL_WIDTH = 84
const SPILL_HEIGHT = 132
/** What its knack does is seen for so long without flickering. */
const PROUD_STEPS = 40
/** It fades and comes back this fast while nothing can hurt it, and never flickers. */
const SAFE_PACE = (Math.PI * 2) / 26
/**
 * It is as clear as a ghost for just as long as nothing can hurt it: whoever runs
 * through it then does no harm, and one sees why. In a heap it stays nearly whole, as it
 * must be found, and its edge tells of it.
 */
const GHOSTLY = { usually: 0.48, inHeap: 0.62 }
const GHOSTLY_SWAY = 0.12
/** In its last steps it is whole again: from here on it can be hurt. */
const WHOLE_IN = 6
const BLINK_EVERY = 190
const BLINK_STEPS = 7

/** Faster than after any jump of its own, and with so much more it can't be harder. */
const HARD_FALL = { from: 21.6, more: 1.2 }
/** How hard it lands, from 0 to 1. */
const hardness = (fell: number) =>
  clamp((fell - HARD_FALL.from) / HARD_FALL.more, 0, 1)

/** If its weapon is new to it, it is proud of that for a moment. */
export const createFigure = (glass: HeroGlass, isNew = false): HeroFigure => {
  const parts = joinParts(glass)
  const streaks = createStreaks()
  /** All that is above the ground, where a weapon goes into it. */
  const above = new Graphics()
  const spill = glass.glow
    ? createSpill(glass.glow, SPILL_WIDTH, SPILL_HEIGHT)
    : null
  const lamp = glass.glow?.lamp ? createLamp(glass.glow.lamp) : null
  if (lamp) parts.hung.addChild(lamp)
  const view = new Container({
    children: [
      streaks.view,
      new Container({
        children: [...(spill ? [spill.view] : []), parts.view],
      }),
      above,
    ],
  })
  const { bladeLight } = glass
  let { weaponLength } = glass
  /** Nothing is seen of it either. */
  const tip = new Container({ x: weaponLength })
  parts.weapon.addChild(tip)
  let moves = movesOf(glass)
  let stage = 0
  const { scale, hanging } = parts.anatomy
  const bladeLook: StreakLook = { colors: bladeLight, taper: 0, width: 1 }
  const thrustLook: StreakLook = { colors: bladeLight, taper: 0.5, width: 1 }

  const life = glass.life && createLife(glass.life)
  /** The face that it makes, if not the one of its mood. */
  let ownFace: string | null = null
  const atRest = restOf(glass)
  const poser = createPoser<HeroNumber>(standingAs(moves), TURNING)
  const drag = createDrag(hanging)
  const squash = createSquash()
  const weigh = glass.weight?.()
  let acted: Lively | null = null
  const sway = glass.sway && createSway(glass.sway)
  let seen: Face = "calm"
  /** How fast it fell until now, and as it landed. */
  let falls = 0
  let fell = 0
  let was = atRest
  let now = atRest
  let lastStep = -1
  /** While a blow is felt, all of it stands still. */
  let isStill = false
  let time = 0
  let stride = 0
  let sinceSlam = 1000
  let sinceLand = 1000
  let sinceWon = isNew ? 0 : 1000
  let still = 0
  /** For how long it has seen gold. */
  let sinceGold = 0
  /** Where it looks: at most 1 ahead, up or down. */
  let gaze = { x: 0, y: 0 }
  /** It leans back when it stops, and into it when it sets out. */
  const weight = createSpring(0, { stiffness: 0.25, damping: 0.68 })
  let lastSpeed = 0
  /** How steep the ground is that it stands on, a little behind. */
  let wasSlant = 0
  let slantNow = 0
  let sinceHurt = 1000
  let sinceTurn = 1000
  let sinceRun = 1000
  let sinceKnack = 1000
  /** How much of its light edge is seen. */
  let rim = 0
  /** Which way it is seen to look. */
  let facing = 1
  let hasLooked = false
  /** What he was up to in the last step. */
  let doing = ""
  /** Which blow the last streak belongs to. */
  let streakOf = ""

  /** Whether a weapon goes into the ground now, instead of stopping at it. */
  const isStuck = ({ hero }: Run) =>
    !glass.isBlunt &&
    (hero.move === "plunge" || (hero.isGrounded && sinceSlam < STUCK_STEPS))
  const isStopped = (run: Run) => run.hero.isGrounded && !isStuck(run)

  const showAbove = (run: Run) => {
    const { hero } = run
    const ground = isStuck(run) ? groundUnder(run, hero) : null
    above.visible = ground !== null
    parts.clip(ground === null ? null : above)
    if (ground === null) return
    above
      .clear()
      .rect(hero.x - 1000, ground - 2000, 2000, 2000)
      .fill("#ffffff")
  }

  const spotOf = (part: Container): Spot => {
    const { x, y } = view.toLocal({ x: 0, y: 0 }, part)
    const over = view.toLocal({ x: 0, y: -10 }, part)
    return { x, y, turn: Math.atan2(over.x - x, y - over.y) }
  }

  /** What its face shows, if it has one for that. */
  const faceOf = (run: Run): Face => {
    const mood = moodOf(run)
    if (mood === "hurt") return mood
    const { ending, hero } = run
    const isGlad =
      ending === "won" || ending === "home" || sinceWon < GLAD_STEPS
    if (glass.eyes?.glad && isGlad) return "glad"
    if (glass.eyes?.wide && hero.move === "free" && isScared(run)) return "wide"
    return mood
  }

  /** Where the blade is, somewhere between the last two steps. */
  const bladeAt = (run: Run, alpha: number, isFar: boolean) => {
    const { hero } = run
    const { x, y } = placeOf(hero, alpha)
    const frame = mixPose(was, now, alpha)
    parts.pose(frame, drag.at(alpha), facing, isStopped(run))
    parts.view.position.set(x, y + frame.y * scale)
    const place = (along: number): PointData => {
      const { x: left, y: top } = view.toLocal(
        { x: weaponLength * along, y: 0 },
        isFar ? parts.farWeapon : parts.weapon,
      )
      return { x: left, y: top }
    }
    const outer = place(1)
    const { lightFrom = LIGHT_FROM, broad = 1 } = glass.worked ?? {}
    if (!glass.isThrust) return { outer, inner: place(lightFrom) }
    // Across the tip, as light along the blade would have no width.
    const { x: farX, y: farY } = place(1.01)
    const away = Math.max(0.01, Math.hypot(farX - outer.x, farY - outer.y))
    const across = {
      x: ((outer.y - farY) / away) * THRUST_WIDTH * broad,
      y: ((farX - outer.x) / away) * THRUST_WIDTH * broad,
    }
    return {
      outer: { x: outer.x + across.x, y: outer.y + across.y },
      inner: { x: outer.x - across.x, y: outer.y - across.y },
    }
  }

  const leaveLight = (run: Run) => {
    const cutting = cutOf(run)
    if (cutting) {
      const name = `cut ${run.hero.swings} ${cutting.cut}`
      const isNew = streakOf !== name
      if (run.hero.thrown || run.stats.isLoose) return
      // The witch's staff only hits whoever she pushes. All else is thrown light.
      const { ownAttack } = run.stats
      const isCasting = ownAttack === "foxglove"
      if (isCasting && run.hero.struck.length === 0) return
      // A kick is no matter of the weapon.
      if (moves.isTurned?.(run)) return
      if (isNew) streaks.begin(glass.isThrust ? thrustLook : bladeLook)
      streakOf = name
      const isFar = cutting.cut % 2 === 1 && glass.farWeapon !== undefined
      const turning = isFar ? "farWeaponTurn" : "weaponTurn"
      const turn = Math.abs(now[turning] - was[turning])
      const count = glass.isThrust
        ? THRUST_EDGES
        : Math.max(1, Math.ceil(turn / EDGE_TURN))
      for (let i = isNew ? 0 : 1; i <= count; i += 1) {
        streaks.add(bladeAt(run, i / count, isFar))
      }
      return
    }
    streakOf = ""
  }

  const feel = (run: Run, event: GameEvent) => {
    life?.feel(run, event)
    switch (event.type) {
      case "jump":
      case "airJump":
        squash.hit(0.24)
        drag.kick(5)
        break
      case "bounce":
        squash.hit(0.3)
        drag.kick(9)
        break
      case "land":
        fell = falls
        squash.hit(sway ? -0.17 - 0.13 * hardness(fell) : -0.2)
        sinceLand = 0
        drag.kick(7)
        break
      case "slam":
        squash.hit(-0.32)
        drag.kick(12)
        sinceSlam = 0
        break
      case "knack":
        if (event.force === 0) break
        // What the angler throws comes down far from its own feet.
        if (event.hero === "angler" && event.what === "crash") break
        sinceKnack = 0
        // It springs up by as much as it is felt, and what sits loose hops.
        squash.hit(event.force * 0.5)
        drag.kick(-event.force * 30)
        break
      case "hiccup":
        squash.hit(0.2)
        drag.kick(-7)
        break
      case "heroHurt":
        squash.hit(-0.25)
        sinceHurt = 0
        drag.kick(-9)
        break
      case "foeFell":
        if (isWon(run.rooms[run.at])) sinceWon = 0
        break
      case "room":
        streaks.clear()
        streakOf = ""
        break
    }
  }

  const showStage = (run: Run) => {
    const { weaponStages: stages } = glass
    const next = stages?.of(run) ?? 0
    if (!stages || next === stage) return
    stage = next
    ;({ moves, length: weaponLength } = stages.all[stage])
    tip.x = weaponLength
    parts.stage(stage, weaponLength)
  }

  const move = (run: Run) => {
    const { hero } = run
    showStage(run)
    time += 1
    sinceSlam += 1
    sinceLand += 1
    sinceWon += 1
    sinceHurt += 1
    sinceTurn += 1
    sinceRun += 1
    sinceKnack += 1
    const ahead = hero.vx * hero.facing * hasteOf(hero)
    stride += ((hero.isGrounded ? ahead : 0) / moves.stride) * 6.283
    was = now
    const way = moves.isTurned?.(run) ? -hero.facing : hero.facing
    if (facing !== way) {
      if (hasLooked) {
        drag.mirror()
        sway?.mirror()
        sinceTurn = 0
        was = { ...was, wide: TURNING_WIDTH }
      }
      facing = way
      hasLooked = true
    }
    if (run.ending !== "fallen") {
      drag.step({
        ahead,
        down: hero.isGrounded ? 0 : hero.vy,
      })
    } else drag.lie()
    squash.step()
    const usual =
      oddAimOf(run, time) ??
      aimOf(
        run,
        {
          time,
          stride,
          sinceSlam,
          sinceLand,
          sinceWon,
          still,
          sinceRun,
          sinceTurn,
          hard: hardness(fell),
        },
        moves,
      )
    const held = HOLDING.includes(usual.key) ? glass.heldAs?.(run) : null
    const aim = held ? { ...usual, pose: { ...usual.pose, ...held } } : usual
    const plain = poser(aim)
    const alive = life?.step(run, aim, plain, { time, stride, still })
    if (alive) parts.loose.step(alive.moment, alive.pose)
    ownFace = alive?.face ?? null
    const usualPose = {
      ...NO_EXTRA,
      ...alive?.pose,
      ...nodded(alive?.pose ?? plain, oddHead(run, time)),
    }
    doing = aim.key
    const since = { sinceTurn, sinceHurt, sinceWon }
    acted =
      weigh?.({ run, pose: usualPose, doing, still, time, ...since }) ?? null
    let pose = { ...usualPose, ...acted?.pose }
    if (doing === "run") sinceRun = 0
    falls = hero.isGrounded ? 0 : hero.vy
    if (sway) {
      seen = faceOf(run)
      const going = { doing, face: seen, down: falls }
      const swayed = sway.step({ ...going, pose, ahead })
      pose = { ...pose, ...swayed }
    }
    still = STANDING.includes(doing) ? still + 1 : 0
    const foe = watched(run)
    const gold = glass.gleam ? goldNear(run) : null
    sinceGold = gold ? sinceGold + 1 : 0
    const at = foe ??
      gold ??
      acted?.gaze ??
      ((life || sway) && foeNear(run)) ?? { x: 0, y: 0 }
    gaze = {
      x: mix(gaze.x, at.x * hero.facing, 0.3),
      y: mix(gaze.y, at.y, 0.3),
    }
    if (!aim.isLong) {
      was = unwindPose(was, pose, TURNING)
    }
    const speed = hero.vx * hero.facing
    const isWalking = WALKING.includes(aim.key)
    weight.step(isWalking ? clamp((speed - lastSpeed) * 0.13, -0.24, 0.2) : 0)
    lastSpeed = speed
    wasSlant = slantNow
    slantNow = mix(slantNow, hero.isGrounded ? hero.tilt : 0, 0.3)
    now = {
      ...pose,
      lean: pose.lean + (isWalking ? weight.now() : 0),
      tall: pose.tall * squash.scale(),
      wide: sinceTurn === 0 ? TURNED_WIDTH : 1,
    }
    streaks.step()
    spill?.step(hero.isGrounded)
    leaveLight(run)
  }

  return {
    view,
    rim(much) {
      rim = much
    },
    blaze: streaks.blaze,
    spots: () => ({
      crown: spotOf(parts.crown),
      back: spotOf(parts.back),
      hand: spotOf(parts.weapon),
      tip: spotOf(tip),
    }),
    step(run) {
      for (const event of run.events) feel(run, event)
      if (run.step !== lastStep) move(run)
      isStill = run.step === lastStep || run.freeze > 0
      // A blow that stops everything is seen at once, not on the way there.
      if (isStill) {
        was = now
        wasSlant = slantNow
        drag.hold()
        parts.loose.hold()
        sway?.hold()
      }
      lastStep = run.step
    },
    draw(run, alpha) {
      const { hero, ending } = run
      const { x, y } = placeOf(hero, alpha)
      const frame = mixPose(was, now, alpha)
      const slant = mix(wasSlant, slantNow, alpha)
      frame.lean += slant * hero.facing * LEANING
      parts.pose(frame, drag.at(alpha), facing, isStopped(run), slant)
      parts.loose.draw(alpha)
      parts.cover.visible = glass.cover?.isShown(run) ?? false
      parts.view.position.set(x, y + frame.y * scale)
      showAbove(run)
      const isInFront = glass.isWeaponInFront && !glass.isCovered?.(run)
      if (hero.move === "plunge") parts.layer("before")
      else {
        const isForemost =
          doing === "slam" ||
          isInFront ||
          (doing === "bored" && glass.isBoredInFront)
        parts.layer(isForemost ? "foremost" : "behind")
      }
      parts.look(gaze)
      parts.shine(
        Math.min(1, sinceGold / 6) * (0.8 + Math.sin(time * 0.3) * 0.3),
      )
      if (sway) parts.hang(sway.turns(alpha))
      const ownMood =
        acted?.face ?? ownFace ?? (sway ? seen : null) ?? moodOf(run)
      const mood = glass.isBlind?.(run) ? null : ownMood
      parts.face(mood, isShut(run) || time % BLINK_EVERY < BLINK_STEPS)
      parts.flash(sinceHurt < FLASH_STEPS)
      const glow = glass.weaponGlow?.much(run) ?? 0
      parts.glow(glow * (0.88 + 0.12 * Math.sin(time * 0.35)))
      parts.show(weaponStateOf(run))
      const isSafe =
        hero.safeSteps > 0 &&
        !isGoingIn(run) &&
        !ending &&
        hero.move !== "hurt" &&
        !(run.odd.bow && run.odd.bow.steps > 0)
      // It isn't safe because it was hurt, so it is seen whole.
      const isProud = sinceKnack < PROUD_STEPS && sinceHurt > PROUD_STEPS
      const isFading = isSafe && !isProud
      const wave = Math.cos(time * SAFE_PACE)
      const ghostly =
        mix(GHOSTLY.usually, GHOSTLY.inHeap, rim) + GHOSTLY_SWAY * wave
      const left = Math.min(1, hero.safeSteps / WHOLE_IN)
      parts.view.alpha = isFading ? mix(1, ghostly, left) : 1
      parts.rim(rim * (isFading ? 0.75 + 0.25 * wave : 1))
      spill?.draw(x, y, frame.light, alpha)
      if (lamp) {
        // What burns in it is alive, and never quite still.
        const flicker = Math.sin(time * 0.13) + Math.sin(time * 0.31 + 1)
        const isDark = glass.cover?.isShown(run)
        lamp.alpha = isDark ? 0 : frame.light * (LAMP_LIGHT + flicker * 0.06)
      }
      streaks.draw(isStill ? 1 : alpha)
    },
  }
}
