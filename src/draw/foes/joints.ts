import { clamp } from "@/src/sim/between"
import { Container, type Matrix, type PointData, RenderLayer } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { mix } from "../between"
import { createBandHalo, createHalo } from "../glass/halo"
import { type Glass, sizeOf } from "../glass/paintPart"
import { createBand, createPart, createRibbon, type Part } from "../glass/part"
import { createSpring } from "../spring"
import { bendAt, createSpine, includeBand, layBand, seatOn } from "./band"
import { type Edges, includeBroad, includeGlass, includeRibbon } from "./edges"
import {
  type FoeGlass,
  type FoePart,
  type Moment,
  picturesIn,
  type Place,
} from "./foeGlass"

/*
 * The parts of a foe, joined together: how each of them swings, bends, hops and blinks.
 */

const UP = -Math.PI / 2
/** How much a late part is bent by wind. */
const WIND = 0.034
const MOST_WIND = 0.9
/** How bright the glow is around what is only light. */
const SHINING = 0.6

/** Whoever sleeps lies there as if worn out, unless it has a look for that. */
const SLEEPING = ["asleep", "rest"]
/** The first of its names that a foe's mood and attack have here. */
export const lookOf = <Value>(
  { mood, attack, isAsleep }: Foe,
  from: Readonly<Record<string, Value>>,
): string =>
  (isAsleep ? SLEEPING : [`${mood} ${attack}`, mood]).find(
    (name) => name in from,
  ) ?? "idle"

/** How high the middle of its eyes is: they close there, and not at its 0, 0. */
const middleOf = ({ blinks, glass, looks }: FoePart): number => {
  const eyes = blinks === true ? (looks?.idle ?? glass) : undefined
  if (!eyes) return 0
  const heights = eyes.flatMap(({ points }) => points.filter((_, i) => i % 2))
  return (Math.min(...heights) + Math.max(...heights)) / 2
}

export type Joint = ReturnType<typeof createJoint>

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
  const shown: Part[] = []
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
export const joinParts = (glass: FoeGlass) => {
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
