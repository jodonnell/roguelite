import { Container, Graphics } from "pixi.js"
import { mix, smoothFrom } from "@/src/draw/between"
import { BELL, ROOMS, TOP } from "../plates/titles/climb"
import type { PictureTitle } from "./picture"

/** One after the other. In seconds: across a room, up a ladder, at the bell, the night. */
const CROSS = 1.7
const CLIMB = 0.9
const STAY = 7
const NIGHT = 2.6
const FLOOR = CROSS + CLIMB
const ALL = ROOMS.length * FLOOR + STAY + NIGHT
/** The first is in its first room as the page is seen. */
const AHEAD = 0.9
/** So much of the day is left in the sky at night. */
const DUSK = 0.3
const DOOR = ROOMS[0].x - ROOMS[0].half
/** Its feet are this far below the place where it is drawn. */
const FEET = 6
const SIZE = 0.92

/** Who waits in the dark: where their eyes are in each room, and how far apart. */
const EYES: readonly (readonly (readonly [number, number, number])[])[] = [
  [
    [70, 40, 9],
    [150, 62, 7],
  ],
  [
    [-60, 58, 10],
    [90, 34, 7],
    [170, 76, 6],
  ],
  [[40, 52, 15]],
  [
    [-70, 40, 8],
    [60, 66, 9],
  ],
]

const drawEyes = (size: number) => {
  const eyes = new Graphics()
  for (const side of [-1, 1]) {
    const x = side * size * 1.5
    eyes.circle(x, 0, size * 1.7).fill({ color: "#ffa63a", alpha: 0.16 })
    eyes.ellipse(x, 0, size, size * 1.1).fill("#ffb53e")
    eyes.ellipse(x, 0, size * 0.62, size * 0.7).fill("#ffe48a")
    eyes.ellipse(x - size * 0.3, 0, size * 0.24, size * 0.72).fill("#1c0a24")
  }
  return eyes
}

/** Where somebody is that set out so many seconds ago. */
const placeAt = (since: number) => {
  const room = Math.min(ROOMS.length, Math.floor(since / FLOOR))
  const inRoom = since - room * FLOOR
  const from = room === 0 ? DOOR : ROOMS[room - 1].ladder
  const floor = ROOMS[room]?.floor ?? TOP.floor
  const to = ROOMS[room]?.ladder ?? TOP.x - 116
  const part = smoothFrom(0, room < ROOMS.length ? CROSS : 0.7, inRoom)
  const up = ROOMS[room] ? smoothFrom(0, 1, (inRoom - CROSS) / CLIMB) : 0
  const above = ROOMS[room + 1]?.floor ?? TOP.floor
  const isWalking = part > 0 && part < 1
  return {
    room,
    x: mix(from, to, part),
    y: mix(floor, above, up),
    // It trips along, and puts one hand before the other.
    hop: isWalking ? Math.abs(Math.sin(part * Math.PI * 5)) * 7 : 0,
    turn: up > 0 && up < 1 ? Math.sin(up * Math.PI * 6) * 0.07 : 0,
    way: room === ROOMS.length || to > from ? 1 : -1,
  }
}

/** A hero climbs, and there is light where it has been. Night falls, and the next one goes. */
export const climb: PictureTitle = {
  place: { x: 122, y: 858, side: "left", most: 840 },
  create(heroOf) {
    const dark = new Container()
    const eyes = EYES.map((those, i) =>
      those.map(([x, up, size], n) => {
        const view = drawEyes(size)
        view.position.set(ROOMS[i].x + x, ROOMS[i].floor - up)
        dark.addChild(view)
        return { view, room: i, n, open: 0 }
      }),
    ).flat()
    const climber = new Container()
    const view = new Container({ children: [dark, climber] })
    /** Whoever goes after it is painted meanwhile. */
    let next = heroOf(0)
    next.visible = false
    view.addChild(next)
    let turn = -1
    let lit = -1
    let isNight = true
    return {
      view,
      draw({ time, seconds, glow }) {
        const all = time + AHEAD
        const now = Math.floor(all / ALL)
        const since = all - now * ALL
        if (now !== turn) {
          turn = now
          lit = -1
          isNight = false
          for (const child of climber.removeChildren()) {
            child.destroy({ children: true })
          }
          next.y = -FEET * SIZE
          next.visible = true
          climber.addChild(next)
          next = heroOf(turn + 1)
          next.visible = false
          view.addChild(next)
          if (turn === 0) {
            glow.turn("sky", 0.6)
            glow.turn("dawn", DUSK)
            glow.turn("land", 0.7)
            glow.turn("tower", 0.75)
            glow.turn("stars", 1)
            glow.turn("name", 1, { from: { x: 0, y: 400 }, speed: 900 })
          }
        }
        const { room, x, y, hop, turn: tilt, way } = placeAt(since)
        while (lit < room) {
          lit += 1
          const from = { x, y: y - 60 }
          if (lit < ROOMS.length) {
            glow.turn(`room ${lit}`, 1, { from, speed: 420, flash: 0.35 })
            continue
          }
          // The bell is found: it is day, as far as one can see.
          glow.turn("top", 1, { from: BELL, speed: 300, flash: 0.8 })
          glow.turn("dawn", 1, { from: BELL, speed: 300, flash: 0.6 })
          glow.turn("sky", 1, { from: BELL, speed: 420, flash: 0.3 })
          glow.turn("land", 1, { from: BELL, speed: 420 })
          glow.turn("tower", 1, { from: BELL, speed: 420 })
          glow.flash("name", { from: BELL, speed: 420, flash: 0.6 })
        }
        const night = since - (ALL - NIGHT)
        if (night > 0 && !isNight) {
          isNight = true
          const from = { x: 1380, y: 1100 }
          ROOMS.forEach((_, i) =>
            glow.turn(`room ${i}`, 0, { from, speed: 600 }),
          )
          glow.turn("top", 0, { from, speed: 600 })
          glow.turn("sky", 0.6, { from, speed: 900 })
          glow.turn("dawn", DUSK, { from, speed: 900 })
          glow.turn("land", 0.7)
          glow.turn("tower", 0.75, { from, speed: 900 })
        }
        climber.position.set(x, y - hop)
        climber.rotation = tilt
        climber.scale.set(way * SIZE, SIZE)
        climber.alpha = 1 - smoothFrom(0.3, 1.1, night)
        for (const one of eyes) {
          const isDark = isNight ? night > 1.2 : one.room > room
          const step = seconds * (isDark ? 2 : 5)
          one.open = Math.max(
            0,
            Math.min(1, one.open + (isDark ? step : -step)),
          )
          // Each blinks in its own time.
          const own = (time + one.room * 1.7 + one.n * 2.3) % 4.1
          one.view.scale.y = own < 0.16 ? 0.1 : one.open
          one.view.visible = one.open > 0
        }
        const day = lit === ROOMS.length && !isNight ? 1 : 0
        return [
          {
            x,
            y: y - 60,
            reach: 330,
            color: [1, 0.8, 0.45],
            strength: 0.9 * climber.alpha,
          },
          { ...BELL, reach: 900, color: [1, 0.8, 0.5], strength: 0.5 * day },
        ]
      },
    }
  },
}
