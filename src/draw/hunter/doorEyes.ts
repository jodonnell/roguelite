import { Container, Graphics, type PointData } from "pixi.js"
import { clamp } from "@/src/sim/between"
import { isHuntedHere, sightOf } from "@/src/sim/hunter/hunter"
import { nearingOf } from "@/src/sim/hunter/nearing"
import type { Run } from "@/src/sim/state"
import { eyesIn } from "../foes/vespergiltGlass"
import { createPart } from "../glass/part"
import type { Corner } from "../hud/clear"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../size"

/*
 * Two eyes in the dark tell all that one has to know of the hunter while it isn't to be
 * seen itself: they are there as long as it hunts, on the side from which it comes, and
 * the larger the nearer it is. Once the hero is out of its room they close, and when
 * they are shut it has lost the trail.
 */

const FADES = 0.08
const DARK = { reach: 96, color: "#0c0618" }
/** How large they are, far away and as it is about to come. */
const SIZES = [0.9, 1.6] as const
/** From so far away, and nearer, they are as large as they get. */
const FAR = 2200
/** So far from the edges, where nothing of the display is. */
const EDGE = { side: 120, top: 430, bottom: 210 }
/** So much of it sticks in before it is seen itself. */
const HIDDEN = 30
/** They are heavy from here on, and nearly shut from there. */
const TIRED = 0.66
const SHUT = 0.24
const LEAST_OPEN = 0.3
/** Shut, they are still to be seen well: that it has lost the trail is good news. */
const SHUT_SIZE = 0.75

type Aim = PointData & Readonly<{ near: number }>

/** Where it is, or the door by which it will come, and how near that is. */
const aimOf = (run: Run): Aim | null => {
  if (run.ending || run.hunter?.mood !== "hunts") return null
  if (isHuntedHere(run)) {
    const { x, y, height } = run.hunter.foe
    const far = Math.hypot(x - run.hero.x, y - run.hero.y)
    return { x, y: y - height / 2, near: 1 - Math.min(1, far / FAR) }
  }
  const nearing = nearingOf(run)
  if (!nearing || nearing.door === null) return null
  const { left, right, top, bottom } = run.rooms[run.at].doors[nearing.door].box
  const y = Math.min((top + bottom) / 2, top + STAGE_HEIGHT)
  return { x: (left + right) / 2, y, near: nearing.near }
}

/** A pair of eyes for each look, of which one is seen at a time. */
const createEyes = () => {
  const dark = new Graphics()
  for (const part of [1, 0.8, 0.6, 0.42]) {
    dark
      .circle(0, 0, DARK.reach * part)
      .fill({ color: DARK.color, alpha: 0.42 })
  }
  const looks = [
    createPart(eyesIn("angry", "#4a0610")).view,
    createPart(eyesIn("tired", "#4a0610")).view,
    createPart(eyesIn("shut")).view,
  ]
  const eyes = new Container({ children: looks })
  const view = new Container({ children: [dark, eyes], visible: false })
  view.alpha = 0
  return {
    view,
    /** How wide open they are, from 0 to 1, and which way they look. */
    look(open: number, way: number, step: number) {
      const at = open > TIRED ? 0 : open > SHUT ? 1 : 2
      looks.forEach((one, i) => {
        one.visible = i === at
      })
      eyes.position.set(way * 5, Math.sin(step / 34) * 5)
      const isBlinking = at === 0 && step % 210 < 7
      const opened = LEAST_OPEN + (1 - LEAST_OPEN) * open
      if (isBlinking) eyes.scale.y = 0.1
      else eyes.scale.y = at === 2 ? SHUT_SIZE : opened
    },
  }
}

/** `seenOf` tells the corner of what is seen of the room. */
export const createDoorEyesView = (seenOf: () => Corner) => {
  const inDoor = createEyes()
  const atEdge = createEyes()
  let at = -1
  let size: number = SIZES[0]
  const fade = (one: Container, isSeen: boolean) => {
    one.alpha += ((isSeen ? 1 : 0) - one.alpha) * FADES
    one.visible = one.alpha > 0.02
  }
  return {
    /** In the dark behind a door. */
    view: inDoor.view,
    /** At the edge of the screen, before all else in the room. */
    over: atEdge.view,
    step(run: Run) {
      if (at !== run.at) inDoor.view.alpha = atEdge.view.alpha = 0
      at = run.at
      const aim = aimOf(run)
      const seen = seenOf()
      const right = seen.x + STAGE_WIDTH / seen.scale
      const bottom = seen.y + STAGE_HEIGHT / seen.scale
      const isInView =
        !!aim &&
        aim.x > seen.x - HIDDEN &&
        aim.x < right + HIDDEN &&
        aim.y > seen.y - HIDDEN &&
        aim.y < bottom + HIDDEN
      fade(inDoor.view, isInView && !isHuntedHere(run))
      fade(atEdge.view, !!aim && !isInView)
      const open = sightOf(run)
      for (const one of [inDoor, atEdge]) {
        const way = Math.sign(run.hero.x - one.view.x)
        one.look(open, way, run.step)
      }
      if (!aim) return
      const [least, most] = SIZES
      size += (least + (most - least) * aim.near - size) * FADES
      inDoor.view.scale.set(size)
      atEdge.view.scale.set(size)
      if (!isHuntedHere(run)) inDoor.view.position.set(aim.x, aim.y)
      atEdge.view.position.set(
        clamp(aim.x, seen.x + EDGE.side, right - EDGE.side),
        clamp(aim.y, seen.y + EDGE.top, bottom - EDGE.bottom),
      )
    },
  }
}
