import { Container, Graphics, Matrix, type PointData } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import { CELL, cellAt } from "@/src/sim/grid"
import { type Hero, isCharged, isPlunging } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "../between"
import { createDrag, type Dragged } from "../drag"
import type { Glass } from "../glass/paintPart"
import { bendSpine, createSpine } from "../glass/bend"
import { createPart, createRibbon, type Part } from "../glass/part"
import { createShards } from "../glass/shards"
import { createPool, createSpot, createTrail } from "../glass/shine"
import { createStreaks, type StreakLook } from "../glass/streaks"
import type { HeroFigure } from "../look"
import { createPoser, mixPose, unwindPose } from "../pose"
import { createSpring } from "../spring"
import { createSquash } from "../squash"
import {
  type HeroNumber,
  type HeroPose,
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
  /** Stands on the hips. */
  body: Glass
  /** Lies around the neck, over the shoulders, and ruffles in the air. */
  collar?: Glass
  /** Sits on the neck: a helm, or a head. */
  helm?: Glass
  /** Sits loose on the head. Without one, the helm itself is loose. */
  hat?: Glass
  eyes?: Readonly<Record<Mood, Glass>>
  /** A shine in its eye when gold is near, which it also looks at. */
  gleam?: Glass
  /** Held at 0, 0 and pointing right, and how far away its tip is. */
  weapon: Glass
  weaponLength: number
  /** How much larger than its glass it is, for longer arms. */
  weaponScale?: number
  /** What can be in it, such as soup, and where the middle of that is. */
  weaponLoad?: Readonly<{ glass: Glass; x: number; y: number }>
  /** It is thrust and not swung. */
  isThrust?: boolean
  isWeaponInFront?: boolean
  /** The same for the far hand. It cuts every second time, if it is there. */
  farWeapon?: Glass
  /** The panes that the weapon leaves behind, and those of the hero itself. */
  bladeLight: readonly string[]
  /** What its blade and its dash leave behind, if that isn't panes. */
  sweeps?: Readonly<{ blade?: Glass; body: Glass }>
  ownColors: readonly string[]
  /** What shines on it, and what leaves light in the air behind it. */
  lights?: readonly Light[]
  /** The colors that it throws on the floor, from back to front. */
  pool?: readonly string[]
  /** Its hat and its skirt bend a little as it moves: 1 is a lot. */
  sways?: number
}>

/** It is fastened to a part at a place, or to the end of the cape. */
type Light = Readonly<{
  on: "helm" | "hat" | "weapon" | "cape"
  at?: readonly [number, number]
  color: string
  /** How far it reaches, and how wide the light is that it leaves behind. */
  reach?: number
  trail?: number
}>

/** The pose, and how wide it is while it turns round. */
type Frame = Readonly<Record<HeroNumber | "wide", number>>
/** Nearer to the shoulder than this a hand pulls its arm down. */
const HANGING = 34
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
  wide: 1,
})

const clamp = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value))

/** What is left of its color when the light has gone out: a cold blue. */
const tintOf = (light: number) => {
  const channel = (dark: number) => Math.round(255 * mix(dark, 1, light))
  return (channel(0.08) << 16) | (channel(0.1) << 8) | channel(0.24)
}

/** What stands in for a part that a hero does not have. */
const createNothing = () => ({
  view: new Container(),
  flash: () => {},
  run: () => {},
  length: 0,
})
const partOf = (glass: Glass | undefined): Part =>
  glass ? createPart(glass) : createNothing()

type WeaponState = Readonly<{
  isGone: boolean
  heat: number
  isGlaring: boolean
  full: number
}>

const weaponStateOf = ({ hero, stats }: Run): WeaponState => {
  const { chargeSteps, streakMost, ladleful } = stats
  const isHeld = hero.move === "swing" && isCharged(hero, stats)
  return {
    isGone: hero.thrown !== null,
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
  const weapon = partOf(glass.weapon)
  const farWeapon = partOf(glass.farWeapon)
  const load = partOf(glass.weaponLoad?.glass)
  load.view.position.copyFrom(glass.weaponLoad ?? { x: 0, y: 0 })
  load.view.visible = false
  weapon.view.addChild(load.view)
  const eyes = {
    calm: partOf(glass.eyes?.calm),
    tired: partOf(glass.eyes?.tired),
    fierce: partOf(glass.eyes?.fierce),
    hurt: partOf(glass.eyes?.hurt),
  }
  const gleam = partOf(glass.gleam)
  const capePoints = createSpine(hanging.length)
  Object.assign(capePoints[0], anatomy.cape)
  const capeTip = new Container()
  const cape = glass.cape
    ? createRibbon(glass.cape, capePoints)
    : createNothing()
  const limbs = [nearLeg, farLeg, nearArm, farArm]
  const parts = [...limbs, body, collar, helm, hat, weapon, farWeapon, cape]

  helm.view.addChild(
    eyes.calm.view,
    eyes.tired.view,
    eyes.fierce.view,
    eyes.hurt.view,
    gleam.view,
    hat.view,
  )
  hat.view.position.copyFrom(anatomy.hat)
  /** The cape is behind the legs, and yet moves with the upper body. */
  const back = new Container({ children: [cape.view, capeTip] })
  const upper = new Container()
  const view = new Container({
    children: [back, farLeg.view, nearLeg.view, upper],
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
    behind: [farWeapon, farArm, weapon, body, ...front],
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

  /** Puts a weapon into a hand, and takes the stretching of the body off it. */
  const holdStiff = (
    held: Container,
    frame: Frame,
    isStopped: boolean,
    side: 1 | -1,
  ) => {
    const { tall, bodyTurn, weaponX, weaponY } = frame
    const long = isStopped ? weaponLengthOf(frame, tipOf(glass), hip) : 1
    const { weaponScale = 1 } = glass
    held.setFromMatrix(
      new Matrix()
        .scale(long * weaponScale, side * weaponScale)
        .rotate(stiffTurnOf(frame))
        .scale(tall, 1 / tall)
        .rotate(-bodyTurn)
        .translate(weaponX, weaponY),
    )
  }

  const bendCape = (given: readonly number[]) => {
    // It never folds over, which would tear its glass.
    let way = given[0]
    const bends = given.map((bend) => {
      way = clamp(bend, way - MOST_BEND, way + MOST_BEND)
      return way
    })
    // It lies down on the ground rather than going through it.
    bendSpine(capePoints, bends, cape.length, -6)
    capeTip.position.copyFrom(capePoints[capePoints.length - 4])
  }

  const face = (mood: Mood, isBlinking: boolean) => {
    for (const [name, part] of Object.entries(eyes)) {
      part.view.visible = name === mood
    }
    for (const { view: open } of [eyes.calm, eyes.tired]) {
      open.scale.y = isBlinking ? 0.12 : 1
    }
  }
  /** Its eyes go a little to where it looks, and its head turns after them. */
  const look = ({ x, y }: PointData) => {
    for (const { view: eye } of Object.values(eyes)) {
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
    /** What light can be fastened to. */
    places: {
      helm: helm.view,
      hat: hat.view,
      weapon: weapon.view,
      cape: capeTip,
    },
    weapon: weapon.view,
    farWeapon: glass.farWeapon ? farWeapon.view : weapon.view,
    layer,
    face,
    look,
    shine,
    flash(isFlashing: boolean) {
      for (const part of parts) part.flash(isFlashing)
    },
    /** Light goes through all of it, from the feet up. */
    run(turn: number) {
      parts.forEach((part, i) => part.run(turn - i * 0.5))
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
      collar.view.position.set(neck.x + frame.helmX * 0.4, neck.y)
      collar.view.rotation = turn * 0.5
      collar.view.scale.set(1 - lift * 0.012, 1 - lift * 0.03)
      helm.view.position.set(neck.x + frame.helmX, neck.y + frame.helmY)
      helm.view.rotation = neck.turn + frame.helmTurn
      const loose = glass.hat ? hat.view : helm.view
      if (glass.hat) loose.position.copyFrom(anatomy.hat)
      loose.y += lift
      loose.rotation = turn + (glass.hat ? 0 : loose.rotation)
      if (glass.sways) {
        hat.view.skew.x = -turn * glass.sways
        body.view.skew.x = turn * glass.sways * 0.8
      }
      holdStiff(weapon.view, frame, isStopped, 1)
      // It is the other way up in the other hand.
      holdStiff(farWeapon.view, farHandOf(frame), isStopped, -1)
      reach(
        nearArm.view,
        anatomy.nearShoulder,
        frame.nearHandX,
        frame.nearHandY,
      )
      reach(farArm.view, anatomy.farShoulder, frame.farHandX, frame.farHandY)
      bendCape(bends)
    },
  }
}

/** All that has to be painted before a hero is seen. */
export const picturesOf = (glass: HeroGlass): Glass[] => {
  const { cape, body, collar, helm, hat, eyes, gleam } = glass
  const { weapon, farWeapon, weaponLoad, sweeps } = glass
  const { nearLeg, farLeg, nearArm, farArm } = glass
  const limbs = [nearLeg, farLeg, nearArm, farArm]
  return [
    body,
    collar,
    helm,
    hat,
    gleam,
    weapon,
    farWeapon,
    weaponLoad?.glass,
    cape,
    ...limbs,
    ...Object.values(eyes ?? {}),
    ...Object.values(sweeps ?? {}),
  ].filter((part) => part !== undefined)
}

/** A picture that stands still, as on the heirs' cards. */
export const drawFigure = (glass: HeroGlass): Container => {
  const parts = joinParts(glass)
  parts.pose(
    restOf(glass),
    { bends: parts.anatomy.hanging, lift: 0, turn: 0 },
    1,
  )
  return new Container({ children: [parts.view] })
}

/** When its weight is seen, as nothing else is going on. */
const WALKING = ["run", "idle", "land"]
const STANDING = ["idle", "bored"]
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

/** The height of the ground under a hero, or null if it is far away. */
const groundUnder = ({ rooms, at }: Run, hero: Hero): number | null => {
  if (hero.isGrounded) return hero.y
  const { grid } = rooms[at]
  const column = Math.floor(hero.x / CELL)
  for (let y = hero.y; y < hero.y + GROUND_WITHIN; y += CELL) {
    const row = Math.ceil(y / CELL)
    if (cellAt(grid, column, row) !== "empty") return row * CELL
  }
  return null
}

/** As far up as light and splinters come from, on a hero drawn at full size. */
const BODY_HEIGHT = 186
/** How narrow it is while it turns round, and a step later. */
const TURNING_WIDTH = 0.45
const TURNED_WIDTH = 0.85
/** The blade is cut into edges this far apart as it swings. */
const EDGE_TURN = 0.15
/** How far each piece of a cape can turn from the one before. */
const MOST_BEND = 0.5
/** How wide the light is that it throws on the floor. */
const POOL_WIDTH = 120
/** From where on the blade leaves light behind. */
const LIGHT_FROM = 0.52
/** Half as wide as the light of a thrust is, and how many edges it has. */
const THRUST_WIDTH = 13
const THRUST_EDGES = 5
const FLASH_STEPS = 5
/** How far light runs through its glass in a step: 6.3 is a whole wave. */
const RUNNING_LIGHT = 0.075
const BLINK_EVERY = 190
const BLINK_STEPS = 7

/** If its weapon is new to it, it is proud of that for a moment. */
export const createFigure = (glass: HeroGlass, isNew = false): HeroFigure => {
  const parts = joinParts(glass)
  const streaks = createStreaks()
  const shards = createShards()
  /** All that is above the ground, where a weapon goes into it. */
  const above = new Graphics()
  const pool = createPool(glass.pool ?? [], POOL_WIDTH)
  const lights = (glass.lights ?? []).map(
    ({ on, at = [0, 0], color, reach, trail }) => {
      const place = new Container({ x: at[0], y: at[1] })
      if (reach) place.addChild(createSpot(color, reach))
      parts.places[on].addChild(place)
      return { place, trail: trail ? createTrail(color, trail) : null }
    },
  )
  const trails = lights.flatMap(({ trail }) => (trail ? [trail] : []))
  /** Light that it leaves on the floor and in the air. */
  const left = new Container({
    children: [pool.view, ...trails.map((trail) => trail.view)],
  })
  const view = new Container({
    children: [left, streaks.view, parts.view, shards.view, above],
  })
  const { bladeLight, ownColors, weaponLength } = glass
  const moves = movesOf(glass)
  const { scale, hanging } = parts.anatomy
  const tall = BODY_HEIGHT * scale
  const bladeLook: StreakLook = {
    colors: bladeLight,
    taper: 0,
    width: 1,
    glass: glass.sweeps?.blade,
  }
  const bodyLook: StreakLook = {
    colors: ownColors,
    taper: 0.5,
    width: 0.9,
    glass: glass.sweeps?.body,
  }
  const thrustLook: StreakLook = { colors: bladeLight, taper: 0.5, width: 1 }

  const atRest = restOf(glass)
  const poser = createPoser<HeroNumber>(standingAs(moves), TURNING)
  const drag = createDrag(hanging)
  const squash = createSquash()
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
  let sinceHurt = 1000
  let sinceTurn = 1000
  let facing = 0
  /** What he was up to in the last step. */
  let doing = ""
  /** Which blow, plunge or dash the last streak belongs to. */
  let streakOf = ""

  /** Whether a weapon goes into the ground now, instead of stopping at it. */
  const isStuck = ({ hero }: Run) =>
    hero.move === "plunge" || (hero.isGrounded && sinceSlam < STUCK_STEPS)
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

  /** Where the blade is, somewhere between the last two steps. */
  const bladeAt = (run: Run, alpha: number, isFar: boolean) => {
    const { hero } = run
    const { x, y } = placeOf(hero, alpha)
    const frame = mixPose(was, now, alpha)
    parts.pose(frame, drag.at(alpha), hero.facing, isStopped(run))
    parts.view.position.set(x, y + frame.y * scale)
    const place = (along: number): PointData => {
      const { x: left, y: top } = view.toLocal(
        { x: weaponLength * along, y: 0 },
        isFar ? parts.farWeapon : parts.weapon,
      )
      return { x: left, y: top }
    }
    const outer = place(1)
    if (!glass.isThrust) return { outer, inner: place(LIGHT_FROM) }
    // Across the tip, as light along the blade would have no width.
    const { x: farX, y: farY } = place(1.01)
    const away = Math.max(0.01, Math.hypot(farX - outer.x, farY - outer.y))
    const across = {
      x: ((outer.y - farY) / away) * THRUST_WIDTH,
      y: ((farX - outer.x) / away) * THRUST_WIDTH,
    }
    return {
      outer: { x: outer.x + across.x, y: outer.y + across.y },
      inner: { x: outer.x - across.x, y: outer.y - across.y },
    }
  }

  const leaveLight = (run: Run) => {
    const { hero } = run
    const { x, y, move } = hero
    const cutting = cutOf(run)
    if (cutting) {
      const name = `cut ${hero.swings} ${cutting.cut}`
      const isNew = streakOf !== name
      if (hero.thrown) return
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
    if (move !== "dash" && !isPlunging(hero)) {
      streakOf = ""
      return
    }
    if (streakOf !== move) streaks.begin(bodyLook)
    streakOf = move
    streaks.add(
      move === "dash"
        ? { outer: { x, y: y - tall }, inner: { x, y: y - 8 } }
        : {
            outer: { x: x - tall * 0.4, y: y - tall },
            inner: { x: x + tall * 0.4, y: y - tall },
          },
    )
  }

  const feel = (run: Run, event: GameEvent) => {
    const { hero } = run
    const chest = { x: hero.x, y: hero.y - tall / 2 }
    switch (event.type) {
      case "jump":
      case "airJump":
        squash.hit(0.24)
        drag.kick(5)
        break
      case "bounce":
        squash.hit(0.3)
        drag.kick(9)
        shards.star(event, 60)
        break
      case "land":
        squash.hit(-0.2)
        sinceLand = 0
        drag.kick(7)
        break
      case "slam":
        squash.hit(-0.32)
        drag.kick(12)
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
        drag.kick(-7)
        break
      case "heroHurt":
        squash.hit(-0.25)
        sinceHurt = 0
        drag.kick(-9)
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
        const isPeck = run.stats.repeats
        if (!isPeck) shards.star(at, 70)
        shards.burst(at, {
          count: isPeck ? 3 : 11,
          colors: ["#ffffff", ...bladeLight],
          vx: direction * 12,
          vy: -5,
          speed: 8,
        })
        break
      }
      case "foeFell":
        if (run.rooms[run.at].foes.length === 0) sinceWon = 0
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
        for (const trail of trails) trail.clear()
        streakOf = ""
        break
    }
  }

  const move = (run: Run) => {
    const { hero } = run
    time += 1
    sinceSlam += 1
    sinceLand += 1
    sinceWon += 1
    sinceHurt += 1
    sinceTurn += 1
    stride +=
      ((hero.isGrounded ? hero.vx * hero.facing : 0) / moves.stride) * 6.283
    for (const trail of trails) {
      trail.step({ x: hero.facing * -0.5, y: -0.6 })
    }
    was = now
    if (facing !== hero.facing) {
      if (facing) {
        drag.mirror()
        sinceTurn = 0
        was = { ...was, wide: TURNING_WIDTH }
      }
      facing = hero.facing
    }
    if (run.ending !== "fallen") {
      drag.step({
        ahead: hero.vx * hero.facing,
        down: hero.isGrounded ? 0 : hero.vy,
      })
    } else drag.lie()
    squash.step()
    const aim = aimOf(
      run,
      { time, stride, sinceSlam, sinceLand, sinceWon, still },
      moves,
    )
    const pose: HeroPose = poser(aim)
    doing = aim.key
    still = STANDING.includes(doing) ? still + 1 : 0
    const foe = watched(run)
    const gold = glass.gleam ? goldNear(run) : null
    sinceGold = gold ? sinceGold + 1 : 0
    const at = foe ?? gold ?? { x: 0, y: 0 }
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
    now = {
      ...pose,
      lean: pose.lean + (isWalking ? weight.now() : 0),
      tall: pose.tall * squash.scale(),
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
      if (isStill) {
        was = now
        drag.hold()
      }
      lastStep = run.step
    },
    draw(run, alpha) {
      const { hero, ending } = run
      const { x, y } = placeOf(hero, alpha)
      const frame = mixPose(was, now, alpha)
      parts.pose(frame, drag.at(alpha), hero.facing, isStopped(run))
      parts.view.position.set(x, y + frame.y * scale)
      showAbove(run)
      const ground = groundUnder(run, hero)
      if (ground === null) pool.view.visible = false
      else pool.lie({ x, y: ground }, ground - y, hero.facing)
      for (const { place, trail } of lights) {
        trail?.draw(view.toLocal({ x: 0, y: 0 }, place))
      }
      if (hero.move === "plunge") parts.layer("before")
      else if (doing === "slam" || glass.isWeaponInFront) {
        parts.layer("foremost")
      } else parts.layer("behind")
      parts.look(gaze)
      parts.shine(
        Math.min(1, sinceGold / 6) * (0.8 + Math.sin(time * 0.3) * 0.3),
      )
      parts.face(moodOf(run), time % BLINK_EVERY < BLINK_STEPS)
      parts.flash(sinceHurt < FLASH_STEPS)
      parts.run((time + alpha) * RUNNING_LIGHT)
      parts.show(weaponStateOf(run))
      const isSafe = hero.safeSteps > 0 && !ending && hero.move !== "hurt"
      parts.view.alpha = isSafe && time % 8 < 4 ? 0.45 : 1
      streaks.draw(isStill ? 1 : alpha)
      shards.draw(run.freeze > 0 ? 0 : alpha)
    },
  }
}
