import { Container, Graphics } from "pixi.js"
import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { wayThrough } from "@/src/sim/hunter/flight"
import { holdersOf } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"
import { MAP_CORNER, OWN_CORNER } from "../danger/edges"
import { foeGlasses } from "../foes/index"
import { createFoeFigure, type FoeFigure } from "../foes/figure"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../size"
import type { Corner } from "./clear"
import { LEAD, mapColors } from "./mapColors"

/*
 * While no foe of a fight is in the picture, a small pane at its edge points the way to
 * the nearest one, and shows who it is. It is cut like a room on the map.
 */

/** So many steps nobody is in the picture before it comes: a second and a half. */
const WAITS = 90
/** How soon it comes, goes and turns: in a second. */
const PACE = { comes: 4, goes: 9, turns: 7 }
const ROUND = 54
const TIP = 86
const RIM = 4
/** So far its middle stays from the edge of the picture. */
const IN = TIP + 14
/** And so far from the hero, whom it would hide. */
const OFF = 200
/** From corner to corner a monster is made as large as this, and so fits into the round. */
const FITS = 104

type Place = Readonly<{ x: number; y: number }>

const middleOf = ({ x, y, height }: Foe | Run["hero"]): Place => ({
  x,
  y: y - height / 2,
})

const isInPicture = ({ x, y, width, height }: Foe, seen: Corner) =>
  x + width / 2 > seen.x &&
  x - width / 2 < seen.x + STAGE_WIDTH / seen.scale &&
  y > seen.y &&
  y - height < seen.y + STAGE_HEIGHT / seen.scale

/** The nearest foe of the room, if none of them is in the picture. */
export const missedIn = (run: Run, seen: Corner): Foe | null => {
  const foes = holdersOf(run.rooms[run.at])
  if (foes.some((foe) => isInPicture(foe, seen))) return null
  const { hero } = run
  const farOf = ({ x, y }: Foe) => Math.hypot(x - hero.x, y - hero.y)
  return foes.toSorted((a, b) => farOf(a) - farOf(b))[0] ?? null
}

/** The way that the hero has to go to get there, around walls. */
export const angleTo = (run: Run, foe: Foe): number => {
  const from = middleOf(run.hero)
  const to = middleOf(foe)
  const { next } = wayThrough(run.rooms[run.at].grid, from, to)
  const isStuck = Math.hypot(next.x - from.x, next.y - from.y) < 1
  const at = isStuck ? to : next
  return Math.atan2(at.y - from.y, at.x - from.x)
}

const isFree = ({ x, y }: Place) =>
  [OWN_CORNER, MAP_CORNER].every(
    ({ left, right, bottom }) =>
      x < left - IN || x > right + IN || y > bottom + IN,
  )

/** Where the picture ends in that direction, on the stage, clear of what is in its corners. */
export const edgeTowards = (
  run: Run,
  angle: number,
  { x, y, scale }: Corner,
): Place => {
  const from = middleOf(run.hero)
  const at = (far: number) => ({
    x: clamp(
      (from.x - x) * scale + Math.cos(angle) * far,
      IN,
      STAGE_WIDTH - IN,
    ),
    y: clamp(
      (from.y - y) * scale + Math.sin(angle) * far,
      IN,
      STAGE_HEIGHT - IN,
    ),
  })
  const isWithin = (far: number) => {
    const place = at(far)
    const isOnRay =
      Math.abs((from.x - x) * scale + Math.cos(angle) * far - place.x) < 1 &&
      Math.abs((from.y - y) * scale + Math.sin(angle) * far - place.y) < 1
    return isOnRay && isFree(place)
  }
  let far = OFF
  while (isWithin(far + 10)) far += 10
  return at(far)
}

/** A drop with its tip to the right. */
const drop = (g: Graphics, more: number, color: number | string) => {
  const round = ROUND + more
  const open = Math.acos(ROUND / TIP)
  return g
    .moveTo(TIP + more * 1.5, 0)
    .arc(0, 0, round, open, 2 * Math.PI - open)
    .closePath()
    .fill(color)
}

/** Whoever it is, as it stands there, small, with its middle at 0, 0. */
const portraitOf = (foe: Foe): FoeFigure => {
  const still: Foe = {
    ...foe,
    x: 0,
    y: 0,
    wasX: 0,
    wasY: 0,
    tilt: 0,
    waited: 0,
    facing: 1,
    mood: "idle",
    isGrounded: true,
  }
  const figure = createFoeFigure(foeGlasses[foe.kind], 1)
  figure.step(still, false)
  figure.draw(still, 1)
  const { left, right, top, bottom } = figure.edges(false)
  figure.view.pivot.set((left + right) / 2, (top + bottom) / 2)
  figure.view.scale.set(FITS / Math.hypot(right - left, bottom - top))
  return figure
}

export const createLastOne = () => {
  const pane = new Graphics()
  const view = new Container<Container>({ children: [pane] })
  view.visible = false
  view.alpha = 0
  let painted = -1
  /** Since when nobody is in the picture, and in which room that was. */
  let missed: { since: number; room: number } | null = null
  let angle = 0
  let kind = ""
  let figure: FoeFigure | null = null

  const show = (foe: Foe) => {
    if (kind === foe.kind) return
    kind = foe.kind
    figure?.destroy()
    figure = portraitOf(foe)
    view.addChild(figure.view)
  }

  return {
    view,
    draw(run: Run, seconds: number, seen: Corner) {
      const foe = missedIn(run, seen)
      if (!foe) missed = null
      else if (missed?.room !== run.at || missed.since > run.step)
        missed = { since: run.step, room: run.at }
      const isOn = !!foe && !!missed && run.step - missed.since > WAITS
      const pace = isOn ? PACE.comes : PACE.goes
      view.alpha +=
        ((isOn ? 1 : 0) - view.alpha) * (1 - Math.exp(-seconds * pace))
      if (!isOn) {
        view.visible = view.visible && view.alpha > 0.02
        return
      }
      const wanted = angleTo(run, foe)
      const turn = Math.atan2(
        Math.sin(wanted - angle),
        Math.cos(wanted - angle),
      )
      angle += view.visible
        ? turn * (1 - Math.exp(-seconds * PACE.turns))
        : turn
      view.visible = true
      if (painted !== run.part) {
        painted = run.part
        const { bright, empty } = mapColors(run.part)
        pane.clear()
        drop(pane, RIM * 2, LEAD)
        drop(pane, RIM, bright)
        drop(pane, 0, empty)
      }
      show(foe)
      pane.rotation = angle
      const at = edgeTowards(run, angle, seen)
      view.position.set(at.x, at.y)
    },
  }
}
