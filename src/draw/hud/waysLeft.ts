import { Container, Graphics } from "pixi.js"
import { type Door, wayOf } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { LEAD, mapColors } from "./mapColors"

/*
 * On the map, the room where the hero is has an arrow at each of its exits, and nothing
 * else has one, so that these are seen at a glance: bright to where nobody has been. After a while without anything new, the way to the nearest of those that
 * weren't taken pulses softly.
 */

/** An exit of a room, by its number among them. */
type Way = Readonly<{ room: number; exit: number }>

const isLeft = ({ castle, rooms }: Run, { room, exit }: Way) =>
  rooms[room].isVisited && !rooms[castle.rooms[room].exits[exit].to].isVisited

const waysOf = ({ castle }: Run, room: number): Way[] =>
  castle.rooms[room].exits.map((_, exit) => ({ room, exit }))

/** The ways from rooms that were seen to others. */
export const waysLeft = (run: Run): Way[] =>
  run.rooms.flatMap((_, room) =>
    waysOf(run, room).filter((way) => isLeft(run, way)),
  )

/** By which exit of this room one gets to the nearest of them, if there is one. */
export const wayToOne = (run: Run): number | null => {
  const from = new Map<number, number | null>([[run.at, null]])
  for (const [room, first] of from) {
    const ways = waysOf(run, room)
    const left = ways.find((way) => isLeft(run, way))
    if (left) return first ?? left.exit
    for (const { exit } of ways) {
      const { to } = run.castle.rooms[room].exits[exit]
      if (!from.has(to)) from.set(to, first ?? exit)
    }
  }
  return null
}

/** So many seconds of peace without a new room are a while. */
const WAIT = 20
/** Where nothing is left but to go back, it is clear sooner that help is wanted. */
const WAIT_AT_END = 5

/**
 * Tells in each frame whether somebody may be looking for the way on by now. Whoever
 * opens the large map asks for it.
 */
export const createWaiting = (isAsked = false) => {
  let waited = 0
  let seen = ""
  return (run: Run, seconds: number): boolean => {
    const { foes, siege } = run.rooms[run.at]
    const now = run.rooms.map(({ isVisited }) => Number(isVisited)).join("")
    if (seen !== now) waited = 0
    seen = now
    if (run.ending || foes.length > 0 || siege?.state === "shut") return false
    waited += seconds
    const left = waysLeft(run)
    if (left.length === 0) return false
    const isHere = left.some(({ room }) => room === run.at)
    return isAsked || waited > (isHere ? WAIT : WAIT_AT_END)
  }
}

type Size = Readonly<{ width: number; height: number }>
type Arrows = Readonly<{
  view: Container
  show: (run: Run) => void
  draw: (run: Run, seconds: number) => void
}>

const ARROW = [-8, -12, 9, 0, -8, 12]
/** How long a pulse takes. It comes and goes as slowly as a breath. */
const PULSE_SECONDS = 2.2

/** Arrows between the panes of a map, which are this large and this far apart. */
export const createArrows = (
  cell: Size,
  step: Readonly<{ x: number; y: number }>,
  isAsked: boolean,
): Arrows => {
  const all = new Container()
  const next = new Graphics()
  const pulse = new Container({ children: [next], alpha: 0 })
  const view = new Container({ children: [all, pulse] })
  const waits = createWaiting(isAsked)
  let time = 0

  /** Halfway between the room of the hero and what is behind one of its exits. */
  const placeOf = ({ castle, at }: Run, { side, screen }: Door) => {
    const { column, row } = castle.rooms[at]
    const [right, down] = wayOf(side)
    return {
      x: (column + screen.column + right / 2) * step.x + cell.width / 2,
      y: (row + screen.row + down / 2) * step.y + cell.height / 2,
      rotation: Math.atan2(down, right),
    }
  }
  const drawArrow = (g: Graphics, color: number) =>
    g
      .poly(ARROW)
      .fill(color)
      .stroke({ color: LEAD, width: 4, join: "round", alignment: 0 })

  return {
    view,
    show(run) {
      const { bright, deep } = mapColors(run.part)
      for (const arrow of all.removeChildren()) arrow.destroy()
      const add = (door: Door, color: number) =>
        all.addChild(drawArrow(new Graphics(placeOf(run, door)), color))
      const { doors } = run.rooms[run.at]
      for (const way of waysOf(run, run.at)) {
        add(doors[way.exit], isLeft(run, way) ? bright : deep)
      }
      // Behind a boss that has fallen, the next part begins.
      if (run.way?.isOpen && run.at === run.castle.boss) add(run.way, bright)
      drawArrow(next.clear(), bright)
    },
    draw(run, seconds) {
      const exit = waits(run, seconds) ? wayToOne(run) : null
      const isOn = exit !== null
      if (isOn)
        Object.assign(pulse, placeOf(run, run.rooms[run.at].doors[exit]))
      time = pulse.alpha > 0 || isOn ? time + seconds : 0
      const part = (time / PULSE_SECONDS) % 1
      const wave = (1 - Math.cos(part * 2 * Math.PI)) / 2
      next.scale.set(1 + 0.2 * wave)
      const to = isOn ? 1 : 0
      pulse.alpha += (to - pulse.alpha) * Math.min(1, seconds * 4)
      if (Math.abs(pulse.alpha - to) < 0.01) pulse.alpha = to
    },
  }
}
