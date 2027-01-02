import { Container, Graphics } from "pixi.js"
import { airOf, courseOf, SIZES } from "@/src/sim/foes/eiderdowagerCourses"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { INK } from "./look"

type ThreadsView = Readonly<{ view: Container; draw: (run: Run) => void }>

/** Her own thread, as her tassel is made of. */
const GOLD = "#e8a93a"
const STITCH = 26
const GAP = 16
/** All of the way is sewn after this part of the wind-up. */
const SEWN = 0.55
/** Places along the way are this far apart. */
const SPACING = 21

/** So long the wind-up is, at most: what is left of it doesn't matter here. */
const SEWING_STEPS = 60

/** The needle, with its eye behind it. */
const drawNeedle = () =>
  new Graphics()
    .poly([34, 0, -14, -6, -26, 0, -14, 6])
    .fill("#fff6dc")
    .stroke({ color: INK, width: 5, join: "round" })
    .circle(-14, 0, 2.4)
    .fill(INK)

/**
 * The way that the eiderdowager bounces through the hall, as no pose can tell that: a
 * needle sews it into the room, and she unpicks it as she goes. All else she does is
 * seen by her own body.
 */
export const createThreadsView = (): ThreadsView => {
  const thread = new Graphics()
  const needle = drawNeedle()
  const view = new Container({ children: [thread, needle] })

  const drawWay = (foe: Foe, run: Run) => {
    const course = courseOf(foe, airOf(run.rooms[run.at].grid))
    if (!course) return
    const { height } = SIZES[foe.attack]?.striking ?? foe
    const { mood, moodSteps: steps } = foe
    const isSewing = mood === "windup"
    const from = isSewing ? 0 : Math.min(course.length, steps * course.speed)
    const sewn = Math.min(1, steps / (SEWING_STEPS * SEWN))
    const to = isSewing ? course.length * sewn : course.length
    if (to - from < 2) return

    const points: { x: number; y: number }[] = []
    for (let gone = from; gone < to; gone += SPACING)
      points.push(course.at(gone))
    points.push(course.at(to))
    const middle = points.map(({ x, y }) => ({ x, y: y - height / 2 }))

    sew(middle)
    const [before, last] = middle.slice(-2)
    pointNeedle(last, before, isSewing && sewn < 1)
  }

  type Place = Readonly<{ x: number; y: number }>
  const pointNeedle = (at: Place, before: Place, isSeen: boolean) => {
    needle.visible = isSeen
    needle.position.set(at.x, at.y)
    needle.rotation = Math.atan2(at.y - before.y, at.x - before.x)
  }

  /** Running stitches along these places. */
  const sew = (way: readonly Place[]) => {
    const stitches: Place[][] = [[way[0]]]
    let isOn = true
    let left = STITCH
    for (let i = 1; i < way.length; i += 1) {
      let at = way[i - 1]
      const next = way[i]
      for (;;) {
        const far = Math.hypot(next.x - at.x, next.y - at.y)
        if (far < left) {
          left -= far
          if (isOn) stitches.at(-1)?.push(next)
          break
        }
        const part = left / far
        at = {
          x: at.x + (next.x - at.x) * part,
          y: at.y + (next.y - at.y) * part,
        }
        if (isOn) stitches.at(-1)?.push(at)
        else stitches.push([at])
        isOn = !isOn
        left = isOn ? STITCH : GAP
      }
    }
    for (const { color, width } of [
      { color: INK, width: 13 },
      { color: GOLD, width: 7.5 },
      { color: "#fff0c4", width: 2 },
    ]) {
      for (const [first, ...rest] of stitches) {
        thread.moveTo(first.x, first.y)
        for (const { x, y } of rest) thread.lineTo(x, y)
      }
      thread.stroke({ color, width, cap: "round", join: "round" })
    }
  }

  return {
    view,
    draw(run) {
      thread.clear()
      needle.visible = false
      for (const foe of run.rooms[run.at].foes) {
        if (foe.kind !== "eiderdowager" || foe.attack !== "leak") continue
        if (foe.mood === "windup" || foe.mood === "strike") drawWay(foe, run)
      }
    },
  }
}
