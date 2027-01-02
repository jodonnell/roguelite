import { clamp } from "@/src/sim/between"
import { Container, type Matrix, type PointData, RenderLayer } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { FoeName } from "@/src/sim/foes"
import type { Grid } from "@/src/sim/grid"
import { isBentOnIt } from "@/src/sim/foes/stubborn"
import { isRed, kindOf } from "@/src/sim/stepFoes"
import { mix, mixColors, placeOf } from "../between"
import { FOE_EDGE, tiredLight } from "../clear"
import { EMBER } from "../danger/hot"
import { createBandHalo, createHalo } from "../glass/halo"
import { type Glass, sizeOf } from "../glass/paintPart"
import {
  createBand,
  createPart,
  createRibbon,
  type WarmPart,
} from "../glass/part"
import { createSpill, type Glow } from "../glass/spill"
import { OPEN_LIGHT } from "../open/sign"
import type { Pressed } from "../blows/body"
import { createPoser, type Ease, easeOut } from "../pose"
import { createSpring } from "../spring"
import { createSquash } from "../squash"
import { bendAt, createSpine, includeBand, layBand, seatOn } from "./band"
import { breakUp } from "./breaks/breakUp"
import { createFlung, type Flung } from "./flung"
import { comeApart } from "./comeApart"
import {
  createEdges,
  type Edges,
  includeBroad,
  includeGlass,
  includeRibbon,
  placeOfView,
} from "./edges"

/** What a part can do: be moved, turned, and made wider or taller. */
type Place = Readonly<{
  x: number
  y: number
  turn: number
  wide: number
  tall: number
  /** How far the back of a part that `curls` is bent, and then its neck. */
  bend: number
  curl: number
}>
/** How far each part is off its place. What isn't named is where it belongs. */
type Pose = Readonly<Record<string, Partial<Place>>>

/** One glass, or one for each look: a mood, or a mood and an attack. */
type Looks = Readonly<Record<string, Glass>>

/** A piece of a foe. It hangs from its 0, 0, and what is on it moves with it. */
type FoePart = Readonly<{
  glass?: Glass
  /** Another glass for each look, as for eyes. It has to have one for "idle". */
  looks?: Looks
  /** Which of those it has now, if that isn't by its mood: none if this gives none. */
  wears?: (foe: Foe) => string | undefined
  /** And which of them it has as it falls apart. */
  falls?: string
  /** It stays on what it is fastened to, also as the foe falls apart. */
  clings?: boolean
  /** What it is fastened to, which has to be named before it. */
  on?: string
  /** Where on that, from its 0, 0. */
  at?: readonly [number, number]
  /** It lies under what it is fastened to. */
  isBehind?: boolean
  /** It comes after all else, and swings: 0.1 is stiff, and 1 is limp. */
  late?: number
  /** Late parts hang straight down, however they are held. */
  hangs?: boolean
  /** The way that it points, so that wind can take it. Up if it isn't said. */
  points?: number
  /** It hops up and down on its place by itself, this much. */
  hops?: number
  /**
   * It bends: the way that each of its joints points at rest. Its shapes lie along
   * the x axis, from 0.
   */
  bends?: readonly number[]
  /** What bends is about as broad as it is long, and its end is cut straight. */
  isBroad?: boolean
  /**
   * It is one thick body, with so many joints, and its poses bend it: see `band.ts`. Its
   * shapes lie along the x axis, and it stands on its 0, 0.
   */
  curls?: number
  /** Where on a body that curls this is fastened: from 0, its back end, to 1. */
  along?: number
  /** Its eyes close at their middle, or else "down", to its 0, 0, if they stand on that. */
  blinks?: boolean | "down"
  /**
   * How far it moves towards the hero, whom it keeps an eye on. What blinks does that by
   * itself.
   */
  gazes?: number
  /** How far it turns up or down to the hero, as a part of the way there. */
  nods?: number
  /** Nothing of it is left when the foe falls. */
  isLost?: boolean
  /** It is there only now and then. While it has no size, no time is spent on it. */
  isSeldom?: boolean
  /**
   * It is nothing but light of this color, as flames and sounds are. Only that may
   * be far outside of where the foe can be hit.
   */
  light?: string
  /** How bright the glow around that is, from 0 to 1. */
  shine?: number
  /**
   * It lies on a larger part, as what is in a face does: so it has no edge of its own
   * around it, which nobody would see, and which takes time to draw.
   */
  isInner?: boolean
}>

/** What a foe does right now, for all that goes on by itself. */
type Moment = Readonly<{
  foe: Foe
  /** In steps. Each foe has a time of its own, so that no two move alike. */
  time: number
  /** How far it has walked, in pixels. */
  walked: number
  /** Its speed. */
  ahead: number
  down: number
  /** Where the last blow throws it. */
  flung: Flung
}>

/** A blow that it still feels. */
type Blow = Readonly<{
  foe: Foe
  /** From 1, as it lands, down to 0. */
  much: number
  /** The way that it is pushed: 1 is ahead, and -1 is back. */
  away: number
}>

type KeyPose = Readonly<{
  pose: Pose
  /** How many steps it takes to get there. */
  steps?: number
  ease?: Ease
}>

type FoePose = KeyPose &
  Readonly<{
    /**
     * Where it goes from there, one after the other, each from so many steps of the mood
     * on: as in a wind-up that gathers, holds its breath, and is about to let go.
     */
    next?: readonly (KeyPose & Readonly<{ after: number }>)[]
  }>

/**
 * A foe cut from glass. It faces right, with the middle of its feet at 0, 0.
 * Later parts lie on top of earlier ones.
 */
export type FoeGlass = Readonly<{
  parts: Readonly<Record<string, FoePart>>
  /** The parts that a thief takes, and that it is without for a while. */
  trick?: readonly string[]
  /** The parts that keep blows off: these light up as one does nothing. */
  guards?: readonly string[]
  /**
   * Its body tells by itself what it is about to do, large enough to be seen from afar.
   * So it isn't flooded with red, and doesn't tremble by itself as it winds up.
   */
  tells?: boolean
  /** It pulls a face of its own as it is hit, so its eyes are left as that has them. */
  grimaces?: boolean
  /** Whether it hangs in the air now: then what reaches down from it doesn't lift it. */
  hovers?: (foe: Foe) => boolean
  /** How far it is squashed by blows and falls. Most foes do that by 1. */
  gives?: number
  /** Its parts are drawn larger than they are in a room. */
  scale?: number
  /**
   * For each mood. "windup toll" goes before "windup", for foes with more than
   * one attack. "all" is the foe itself, which turns about its feet.
   */
  poses: Readonly<Record<string, FoePose>>
  /** What moves all the time: added to the pose. */
  stirs?: (moment: Moment) => Pose
  /**
   * The same for a lord, who swings to and fro after a blow, and what hangs on him later.
   * It is `true` if what stirs him does that already. He wears his "hurt" looks as well.
   */
  flinches?: true | ((flung: Flung) => Pose)
  /**
   * What it does for a moment as a blow hits it: added to the pose, and there at once,
   * while the blow still stops the game. Whatever of it has a look named "hurt" wears that
   * meanwhile, and as it falls.
   */
  winces?: (blow: Blow) => Pose
  /** The light that it throws around it, and on the floor. */
  glow?: Glow
  /** How large that is, next to its body: less than 1 for a large one, which has no need of all. */
  spills?: number
  /** What it does now beside its attacks, for the names of its poses and looks. */
  acts?: (foe: Foe) => string
  /** Its parts lie about for longer than those of others. */
  scatters?: number
  /** It falls apart into these colors. */
  splinters: readonly string[]
  /** What a champion has on its head, and is thrown up as it falls. */
  crown?: Glass
}>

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
/** For so long it squints when it was hit, and so far. */
const FLINCH_STEPS = 11
const SQUINT = 0.5
/** For so long it feels a blow in all its limbs, if it has a way to show that. */
const WINCE_STEPS = 20
/** As much of that is seen in an attack, which a blow doesn't always stop. */
const WINCES_BUSY = 0.3
const SMALL_WINCE = 0.55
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
const UP = -Math.PI / 2
/** How much a late part is bent by wind. */
const WIND = 0.034
const MOST_WIND = 0.9
/** The light around every foe of a fight, and on the floor below it. */
const FOUND: Glow = { color: "#a070e0", floor: "#e0b0ff" }
/** For so many steps it flashes as it comes in. */
const ARRIVES = 32
/** How dark it is while it sleeps. */
const SLEEPING_LIGHT = 0.74
/** The red of who winds up, and of who strikes: that hurts by touch, and nothing else. */
export const WARNING = "#ff2f14"
export const STRIKING = "#ff1c0a"
const WARMING_STEPS = 9
/** Whoever begins to wind up ducks by so much first: the eye goes to what moves. */
const DUCKS = 0.15
/** The edge of a foe is red so much sooner than it is as bright as it gets. */
const REDDENS = 2.5
/** So much of the light within it is red then. The rest tells who it is. */
const GLOWS = 0.66
/** And so much on one that no blow stops any more, before it winds up again. */
const SMOULDERS = 0.4
/** How much a foe swells with every breath while it rests. */
const PANTING = 0.035
/** And while it sleeps. */
const DREAMING = 0.05
/** How bright the glow is around what is only light. */
const SHINING = 0.6

const places = ["x", "y", "turn", "wide", "tall", "bend", "curl"] as const
/** The name by which a pose moves all of a foe. */
export const ALL = "all"

/** Whoever sleeps lies there as if worn out, unless it has a look for that. */
const SLEEPING = ["asleep", "rest"]
/** The first of its names that a foe's mood and attack have here. */
const lookOf = <Value>(
  { mood, attack, isAsleep }: Foe,
  from: Readonly<Record<string, Value>>,
): string =>
  (isAsleep ? SLEEPING : [`${mood} ${attack}`, mood]).find(
    (name) => name in from,
  ) ?? "idle"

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

const picturesIn = (parts: readonly FoePart[]): Glass[] =>
  parts.flatMap(({ glass, looks = {} }) => [
    ...(glass ? [glass] : []),
    ...Object.values(looks),
  ])

/** All that glows with danger, and so needs a glow of its own. */
export const glowingOf = ({ parts }: FoeGlass): Glass[] =>
  picturesIn(
    Object.values(parts).filter(({ bends, isInner }) => !bends && !isInner),
  )

/** All that has to be painted before a foe is seen. */
export const picturesOf = ({ parts }: FoeGlass): Glass[] =>
  picturesIn(Object.values(parts))

/** The one that a pose leads on to, after so many others. */
const nameOfKey = (look: string, i: number) => (i > 0 ? `${look} > ${i}` : look)

/** The numbers of every pose, all with the same names. */
const flatten = (glass: FoeGlass) => {
  const all = Object.entries(glass.poses).flatMap(([look, one]) =>
    [one, ...(one.next ?? [])].map(
      ({ pose }, i) => [nameOfKey(look, i), pose] as const,
    ),
  )
  const names = new Set<string>()
  for (const [, pose] of all) {
    for (const [part, place] of Object.entries(pose)) {
      for (const name of Object.keys(place)) names.add(`${part}.${name}`)
    }
  }
  const flat = (pose: Pose) =>
    Object.fromEntries(
      [...names].map((name) => {
        const [part, place] = splitName(name)
        return [name, pose[part]?.[place] ?? 0]
      }),
    )
  return Object.fromEntries(all.map(([name, pose]) => [name, flat(pose)]))
}

/** How high the middle of its eyes is: they close there, and not at its 0, 0. */
const middleOf = ({ blinks, glass, looks }: FoePart): number => {
  const eyes = blinks === true ? (looks?.idle ?? glass) : undefined
  if (!eyes) return 0
  const heights = eyes.flatMap(({ points }) => points.filter((_, i) => i % 2))
  return (Math.min(...heights) + Math.max(...heights)) / 2
}

type Joint = ReturnType<typeof createJoint>

/** A part, and all by which it moves. */
const createJoint = (name: string, part: FoePart, layer: RenderLayer) => {
  const { glass, looks = {}, at = [0, 0], curls, late = 0, points = UP } = part
  const bends = curls ? Array.from({ length: curls }, () => 0) : part.bends
  const view = new Container()
  view.label = name
  view.position.set(at[0], at[1])
  const under = new Container()
  const pictures = new Container()
  view.addChild(pictures)
  const middle = middleOf(part)
  /** How far its eyes are open. */
  const lid = (open: number) => {
    pictures.position.y = middle * (1 - open)
    pictures.scale.y = open
  }
  const ribbon = [0, ...(bends ?? [])].map((_, i) => ({ x: i, y: 0 }))
  let length = 0
  const width = bends && glass ? sizeOf(glass).height : 0
  const thick = curls ? sizeOf(picturesIn([part])[0]) : { width: 0, height: 0 }
  const half = thick.height / 2
  const spine = createSpine(curls ?? 0, thick.width)
  const shown: WarmPart[] = []
  const faces: Record<string, Container> = {}
  const halos: Container[] = []
  /** All that is laid along its spine, and what shows whether it is seen now. */
  const laid: Readonly<{ on: Container; lay: () => void }>[] = []
  const show = (one: Glass, face?: string) => {
    if (curls) {
      const made = createBand(one, spine)
      shown.push(made)
      pictures.addChild(made.view)
      if (face) made.view.label = face
      const halo = createBandHalo(one, spine)
      const place = new Container({ children: [halo.view] })
      laid.push({ on: made.view, lay: made.lay }, { on: place, lay: halo.lay })
      halos.push(place)
      layer.attach(halo.view)
      if (face) faces[face] = place
      view.addChildAt(place, 0)
    } else if (bends) {
      const made = createRibbon(one, ribbon)
      length = made.length
      shown.push(made)
      pictures.addChild(made.view)
    } else {
      const picture = createPart(one)
      shown.push(picture)
      pictures.addChild(picture.view)
      if (face) picture.view.label = face
      if (part.isInner) return
      const halo = createHalo(one)
      const place = new Container({ children: [halo] })
      if (part.light) {
        halo.tint = part.light
        halo.alpha = part.shine ?? SHINING
      } else {
        halos.push(place)
        layer.attach(halo)
      }
      if (face) faces[face] = place
      view.addChildAt(place, 0)
    }
  }
  if (glass) show(glass)
  for (const [face, one] of Object.entries(looks)) show(one, face)

  const stiffness = mix(0.42, 0.05, late)
  const damping = mix(0.7, 0.88, late)
  const swing = createSpring(0, { stiffness, damping })
  const hop = createSpring(0, { stiffness: 0.26, damping: 0.76 })
  const joints = (bends ?? []).map((_, i) =>
    createSpring(0, {
      stiffness: curls ? stiffness : Math.max(0.06, stiffness - i * 0.05),
      damping,
    }),
  )
  const straight: number[] = []
  const read = ({ x, y, turn, wide, tall }: Omit<Place, "bend" | "curl">) => ({
    x,
    y,
    turn,
    wide,
    tall,
    bent: bends
      ? joints.map((joint, i) => (bends[i] ?? 0) + joint.now())
      : straight,
  })
  /** Without any size now, so that there is nothing to do for it. */
  const isGone = () => !!part.isSeldom && !view.visible
  const rest = read({ x: 0, y: 0, turn: 0, wide: 1, tall: 1 })
  const curlAt = (was: typeof rest, now: typeof rest, alpha: number) => {
    const wayOf = (i: number) => mix(was.bent[i], now.bent[i], alpha)
    layBand(spine, wayOf, joints.length, half)
    for (const { on, lay } of laid) if (on.visible) lay()
  }

  return {
    name,
    part,
    view,
    under,
    pictures,
    lid,
    halos,
    isGone,
    was: rest,
    now: rest,
    /** Whether another part is fastened to it. */
    holds: false,
    /** The way that it is turned in the room, with all that it is on. */
    world: 0,
    /** Goes on by a step from the pose that it should have. */
    step(
      place: Partial<Place>,
      { ahead, down }: Pick<Moment, "ahead" | "down">,
      jolt: number,
      onWorld: number,
    ) {
      const { x = 0, y = 0, turn = 0, wide = 0, tall = 0 } = place
      this.was = this.now
      if (part.isSeldom && wide === -1 && this.now.wide === 0) return
      const held = onWorld + turn
      const blow = (way: number) =>
        clamp(
          WIND * late * (Math.sin(way) * ahead - Math.cos(way) * down),
          -MOST_WIND,
          MOST_WIND,
        )
      let turned = turn
      if (curls) {
        // It is laid within what it is on, which turns it as a whole.
        joints.forEach((joint, i) => joint.step(turn + bendAt(i, curls, place)))
        turned = 0
      } else if (bends) {
        let before = held
        joints.forEach((joint, i) => {
          const target = before + blow(bends[i] + before) * (1 + i * 0.3)
          joint.step(target)
          before = joint.now()
        })
        // Its points are in the room's own directions.
        turned = 0
      } else if (late) {
        const way = part.hangs ? -UP : points
        swing.step((part.hangs ? turn : held) + blow(way))
        turned = swing.now() - onWorld
      }
      if (part.hops) {
        hop.kick(-jolt * part.hops)
        hop.step(0)
      }
      this.world = onWorld + turned
      this.now = read({
        x,
        y: y + (part.hops ? hop.now() : 0),
        turn: turned,
        wide: 1 + wide,
        tall: 1 + tall,
      })
    },
    hold() {
      this.was = this.now
    },
    /** The way that it goes where something is fastened to it. */
    worldAt(along?: number) {
      if (!curls || along === undefined) return this.world
      const i = Math.min(curls - 1, Math.floor(along * curls))
      return this.world + joints[i].now()
    },
    mirror() {
      // It goes on as it is bent, the other way round.
      if (curls) return
      swing.set(-swing.now())
      joints.forEach((joint) => joint.set(-joint.now()))
    },
    kick(by: number) {
      swing.kick(by * late)
      joints.forEach((joint, i) =>
        // A thick body is bent by a blow, and doesn't swing as a whole.
        joint.kick(by * late * (curls ? 1 - (2 * i) / curls : 1)),
      )
      hop.kick(-Math.abs(by) * 14 * (part.hops ?? 0))
    },
    /** Where something is that is fastened to it there. */
    seat: (along: number) => seatOn(spine, along),
    /** Straight again, as it is broken up: its glass is then where it was. */
    straighten() {
      if (!curls) return
      const { x, y } = seatOn(spine, 0.5)
      view.position.x += x - thick.width / 2
      view.position.y += y
    },
    draw(
      alpha: number,
      onWorld: number,
      blink: number,
      seat?: Readonly<{ x: number; y: number; turn: number }>,
    ) {
      const { was, now } = this
      if (part.isSeldom) {
        view.visible = was.wide > 0 || now.wide > 0
        if (!view.visible) return
      }
      const x0 = at[0] + mix(was.x, now.x, alpha)
      const y0 = at[1] + mix(was.y, now.y, alpha)
      const [cos, sin] = [Math.cos(seat?.turn ?? 0), Math.sin(seat?.turn ?? 0)]
      view.position.set(
        (seat?.x ?? 0) + x0 * cos - y0 * sin,
        (seat?.y ?? 0) + x0 * sin + y0 * cos,
      )
      if (part.blinks) lid(blink)
      view.rotation = (seat?.turn ?? 0) + mix(was.turn, now.turn, alpha)
      view.scale.set(
        mix(was.wide, now.wide, alpha),
        mix(was.tall, now.tall, alpha),
      )
      if (!bends) return
      if (curls) return curlAt(was, now, alpha)
      let x = 0
      let y = 0
      now.bent.forEach((angle, i) => {
        const way = mix(was.bent[i], angle, alpha) - onWorld
        x += (Math.cos(way) * length) / bends.length
        y += (Math.sin(way) * length) / bends.length
        const point: PointData = ribbon[i + 1]
        point.x = x
        point.y = y
      })
    },
    face(foe: Foe, isHurt: boolean) {
      if (!part.looks) return
      const own = part.wears ? part.wears(foe) : lookOf(foe, looks)
      const look = isHurt && "hurt" in looks ? "hurt" : own
      // Whoever wears nothing there doesn't have it worked out where that would be.
      if (part.wears && !glass) {
        const isSeen = look !== undefined
        pictures.visible = isSeen
        view.visible = isSeen || this.holds
      }
      for (const { view: picture } of shown) {
        if (picture.label in looks) picture.visible = picture.label === look
      }
      for (const [face, place] of Object.entries(faces)) {
        place.visible = face === look
      }
    },
    /** Moves the edges out to what is seen of it. `at` is where it is. */
    reach(edges: Edges, at: Matrix) {
      if (isGone()) return
      if (curls) {
        includeBand(edges, spine, half, at)
        return
      }
      if (bends) {
        const include = part.isBroad ? includeBroad : includeRibbon
        include(edges, ribbon, width / 2, at)
        return
      }
      if (glass) includeGlass(edges, glass, at)
      for (const { view: picture } of shown) {
        const face = looks[picture.label]
        if (face && picture.visible) includeGlass(edges, face, at)
      }
    },
    /** Its last look, before it flies off. */
    fall() {
      if (!part.falls) return
      for (const { view: one } of shown) one.visible = one.label === part.falls
    },
    flash(isFlashing: boolean) {
      for (const picture of shown) picture.flash(isFlashing)
    },
    warm(part: number) {
      for (const picture of shown) picture.warm(part)
    },
    /** The one glass that it is, if it can be broken. */
    brittle: (): Glass | undefined =>
      curls
        ? looks[shown.find(({ view: one }) => one.visible)?.view.label ?? ""]
        : bends || part.light || part.looks
          ? undefined
          : glass,
    /** The same, of one that has a look for each mood: the one that it has now. */
    brittleLook(): Glass | undefined {
      if (bends || part.light || glass) return this.brittle()
      return looks[shown.find(({ view: one }) => one.visible)?.view.label ?? ""]
    },
  }
}

/** The parts of a foe, joined together. */
const joinParts = (glass: FoeGlass) => {
  const glow = new RenderLayer()
  const root = new Container()
  const joints: Joint[] = []
  const known: Record<string, Joint> = {}
  for (const [name, part] of Object.entries(glass.parts)) {
    const joint = createJoint(name, part, glow)
    const on = part.on ? known[part.on] : undefined
    if (on) on.holds = true
    if (!on) root.addChild(joint.view)
    else if (part.isBehind) {
      // Only what has something behind it needs a place for that.
      if (!on.under.parent)
        on.view.addChildAt(on.under, on.view.getChildIndex(on.pictures))
      on.under.addChild(joint.view)
    } else on.view.addChild(joint.view)
    joints.push(joint)
    known[name] = joint
  }
  return { root, glow, joints, known }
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
  /** A blow has hit it, that goes this way. */
  /** One of many small hits lights it up for a shorter time. */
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
  /** How bright the edge is by which one finds a foe, from 0 to 1. */
  /** It has just hit the hero: it has all of its light, and its edge is red. */
  blame: (isSo: boolean) => void
  edge: (part: number, pool: number) => void
  /** How far it lies open, from 0 to 1: then it stands in a warm light. */
  open: (part: number) => void
  /** Whether it is without its trick now. */
  strip: (isBare: boolean) => void
  draw: (foe: Foe, alpha: number) => void
  /** How far it reaches in the room, as it is drawn, with its light or without. */
  edges: (hasLight: boolean) => Edges
  /** It has fallen: from now on its parts fly about, each by itself. */
  /** It can do no more harm, so nothing of it is red from now on. */
  cool: () => void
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
/** The part and its place, out of a name like "head.turn". All of them come in every step. */
const splits = new Map<string, [string, keyof Place]>()
const splitName = (name: string) => {
  let split = splits.get(name)
  if (!split) {
    split = name.split(".") as [string, keyof Place]
    splits.set(name, split)
  }
  return split
}

export const createFoeFigure = (glass: FoeGlass, seed: number): FoeFigure => {
  const { root, glow, joints, known } = joinParts(glass)
  const { scale = SCALE, gives = 1, stirs, flinches, poses, acts } = glass
  const acting = (foe: Foe) => (acts ? { ...foe, attack: acts(foe) } : foe)
  let spill: ReturnType<typeof createSpill> | null = null
  let pool: ReturnType<typeof createSpill> | null = null
  const view = new Container({ children: [glow, root] })
  const targets = flatten(glass)
  const poser = createPoser<string>(targets.idle)
  const squash = createSquash()
  const flung = createFlung()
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
  let heat = 0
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
  let flinchSteps = 0
  let winceSteps = 0
  let winceBy = 0
  let pushed = -1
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
    const moment = { foe, time, walked, ahead, down, flung: flung.now }
    if (stirs) add(stirs(moment))
    if (flinches && flinches !== true) add(flinches(flung.now))
    if (glass.winces && winceSteps > 0) {
      const left = (winceSteps / WINCE_STEPS) ** 1.5
      const much = winceBy * left * (isBusy(foe) ? WINCES_BUSY : 1)
      add(glass.winces({ foe, much, away: pushed }))
    }
    return pose
  }
  const isBusy = ({ mood }: Foe) => mood === "windup" || mood === "strike"
  const isWincing = (foe: Foe) =>
    !!(glass.winces ?? glass.flinches) && flinchSteps > 0 && !isBusy(foe)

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
    const isDangerous = isRed(foe)
    // Red is danger: it is gone in the step in which a blow breaks an attack off.
    if (!isDangerous) heat = 0
    if (isFrozen) {
      // A blow is felt at once: all stands where it is.
      was = now
      if (isStruck) recoil(foe, isWincing(foe))
      for (const joint of joints) joint.hold()
      return
    }
    isStruck = false
    time += 1
    steps += 1
    flung.step(foe.mood === "windup" || foe.mood === "strike")
    sinceTurn += 1
    flashSteps = Math.max(0, flashSteps - 1)
    fendSteps = Math.max(0, fendSteps - 1)
    flinchSteps = Math.max(0, flinchSteps - 1)
    winceSteps = Math.max(0, winceSteps - 1)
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
    stepJoints(foe, pose, down - wasDown, isWincing(foe))
    if (isDangerous) {
      // A strike is all red from its first step on.
      heat = isWarning ? Math.min(1, heat + 1 / WARMING_STEPS) : 1
    }
    const isDim = foe.mood === "rest" || foe.isAsleep
    dimmed = mix(dimmed, isDim ? 1 : 0, 0.16)
  }

  const wince = (direction: number, by: number) => {
    winceSteps = WINCE_STEPS
    winceBy = by
    pushed = direction * (facing || 1)
    isStruck = true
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

  /** It can do no more harm, so nothing of it is red. */
  const cool = () => {
    for (const joint of joints) {
      joint.warm(0)
      for (const place of joint.halos) place.visible = false
    }
  }

  return {
    view,
    hit(direction, isSmall = false, isFlashing = true, soft = 1) {
      if (isFlashing) flashSteps = isSmall ? SMALL_FLASH_STEPS : FLASH_STEPS
      flinchSteps = FLINCH_STEPS
      if (glass.winces) wince(direction, isSmall ? SMALL_WINCE : 1)
      squash.hit((isSmall ? -0.08 : -0.22) * soft)
      const away = direction * (facing || 1)
      tilt.kick(away * 0.09 * soft)
      flung.hit(isSmall ? away * 0.4 : away)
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
      const isWarning = foe.mood === "windup"
      // It strains more and more until it lets go.
      const strain =
        isWarning && !glass.tells ? Math.min(3, 1 + foe.moodSteps * 0.05) : 0
      view.position.set(x + Math.sin(time * 1.9) * strain, y)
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
      // Who is hit again and again, and stays red, can't be stopped any more.
      const isBent =
        !glass.tells &&
        !kindOf(foe.kind).isBoss &&
        !foe.reign &&
        isBentOnIt(foe)
      const reds = glass.tells ? 0 : heat
      const warmth = Math.max(reds * GLOWS, isBent ? SMOULDERS : 0)
      const isBlinking =
        foe.mood === "idle" &&
        !foe.isAsleep &&
        (sinceBlink < BLINK_STEPS ||
          (isAgain &&
            sinceBlink >= BLINKS_AGAIN &&
            sinceBlink < BLINKS_AGAIN + BLINK_STEPS))
      const hasOwnFace = isWincing(foe) || (!!glass.grimaces && flinchSteps > 0)
      const lids = flinchSteps > 0 && !hasOwnFace ? SQUINT : 1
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
        joint.warm(warmth)
        joint.view.tint = isFending && flashSteps === 0 ? FENDING : 0xffffff
      }
      // It stands on its feet, or on whatever else is lowest.
      if (!glass.hovers?.(foe)) root.y -= Math.max(0, edges(false).bottom - y)
      const shade = Math.round(255 * (isBlamed ? 1 : light))
      root.tint =
        (shade << 16) | (shade << 8) | Math.round(mix(255, shade, 0.7))
      // The same edge turns red as it winds up.
      const edge = foe.isAsleep ? edged * light : edged
      const isStriking = foe.mood === "strike"
      const redness = isBlamed ? 1 : Math.min(1, reds * REDDENS)
      const ownShine = edge > 0 ? edge : reds
      const shine = isBlamed ? 1 : Math.max(ownShine, opened)
      // Who has hit the hero is as hot as the shots, and as the frame around the blow.
      const hot = isBlamed ? EMBER : isStriking ? STRIKING : WARNING
      // What it has just done matters less than that one can strike it now.
      const isLit = opened > 0
      const tint = isLit
        ? OPEN_LIGHT
        : edge > 0 && redness < 1
          ? mixColors(FOE_EDGE, hot, redness)
          : hot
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
        wince(direction, 1)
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
