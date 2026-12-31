import { Container, Graphics } from "pixi.js"
import { wayOf } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"

/*
 * The ways that weren't taken yet have an arrow on the map at any time, and the room
 * where the hero is has a large one at each of its exits, so that these are seen at a
 * glance. After a while without anything new, the way to the nearest of those that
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
  /** The rooms that the map shows. */
  show: (run: Run, known: readonly number[]) => void
  draw: (run: Run, seconds: number) => void
}>

const LEAD = "#120e24"
const PALE = "#fff6dc"
/** The exits of the room where the hero is: to a new one, and to one it knows. */
const HERE = { new: "#8dfff0", known: "#27a7ad" }
const HERE_SIZE = 1.3
const ARROW = [-6, -8, 8, 0, -6, 8]
/** How long a pulse takes. It comes and goes as slowly as a breath. */
const PULSE_SECONDS = 2.2

/** Arrows between the panes of a map, which are this large and this far apart. */
export const createArrows = (
  cell: Size,
  step: Readonly<{ x: number; y: number }>,
  isAsked: boolean,
): Arrows => {
  const all = new Container()
  // A ring goes out from it, dark at its edge so that it is seen on gold as well.
  const ring = new Graphics()
  const next = new Graphics()
  const pulse = new Container({ children: [ring, next], alpha: 0 })
  const view = new Container({ children: [all, pulse] })
  const waits = createWaiting(isAsked)
  let time = 0

  /** Halfway between a room and what is behind one of its exits. */
  const placeOf = (run: Run, { room, exit }: Way) => {
    const { column, row } = run.castle.rooms[room]
    const { side, screen } = run.rooms[room].doors[exit]
    const [right, down] = wayOf(side)
    return {
      x: (column + screen.column + right / 2) * step.x + cell.width / 2,
      y: (row + screen.row + down / 2) * step.y + cell.height / 2,
      rotation: Math.atan2(down, right),
    }
  }
  const drawArrow = (g: Graphics, color: string) =>
    g
      .poly(ARROW)
      .fill(color)
      .stroke({ color: LEAD, width: 4, join: "round", alignment: 0 })
  drawArrow(next, HERE.new)

  return {
    view,
    show(run, known) {
      for (const arrow of all.removeChildren()) arrow.destroy()
      for (const way of waysLeft(run)) {
        if (!known.includes(way.room) || way.room === run.at) continue
        all.addChild(drawArrow(new Graphics(placeOf(run, way)), PALE))
      }
      for (const way of waysOf(run, run.at)) {
        const color = isLeft(run, way) ? HERE.new : HERE.known
        const arrow = new Graphics({ ...placeOf(run, way), scale: HERE_SIZE })
        all.addChild(drawArrow(arrow, color))
      }
    },
    draw(run, seconds) {
      const exit = waits(run, seconds) ? wayToOne(run) : null
      const isOn = exit !== null
      if (isOn) Object.assign(pulse, placeOf(run, { room: run.at, exit }))
      time = pulse.alpha > 0 || isOn ? time + seconds : 0
      const part = (time / PULSE_SECONDS) % 1
      const wave = (1 - Math.cos(part * 2 * Math.PI)) / 2
      next.scale.set(HERE_SIZE + 0.45 * wave)
      next.x = 5 * wave
      ring.clear()
      if (pulse.alpha > 0) {
        const reach = 9 + 17 * part
        const alpha = 1 - part
        ring.circle(0, 0, reach).stroke({ color: LEAD, width: 7, alpha })
        ring.circle(0, 0, reach).stroke({ color: PALE, width: 3.5, alpha })
      }
      const to = isOn ? 1 : 0
      pulse.alpha += (to - pulse.alpha) * Math.min(1, seconds * 4)
      if (Math.abs(pulse.alpha - to) < 0.01) pulse.alpha = to
    },
  }
}
