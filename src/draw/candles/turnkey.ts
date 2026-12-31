import { Container } from "pixi.js"
import { keysOf } from "@/src/sim/candles/keys"
import { type LordDoor, lordDoorIn, sillOf } from "@/src/sim/lordDoors"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, placeOf } from "../between"
import { disc, eyes, NIGHT, NO_LEAD } from "../foes/pieces"
import { line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { DOOR_HEIGHT, FRAME } from "../lordDoors/gate"
import { withHalo } from "../shots/shotView"

/*
 * The keys of the Turnkey, over whoever has them and on their way through the air, and
 * the two locks on the door of the boss, which have no wish to be woken.
 */

const BRIGHT = "#4fe6dc"
const PALE = "#d6fff4"
const shade = { deep: "#2f9ab8", high: "#ffffff", round: 6 }

/** It hangs from its bow, which is a clover with three holes. 0, 0 is its middle. */
const doorKey: Glass = [
  {
    points: [
      -5, -10, 5, -10, 6, 14, 22, 15, 23, 23, 15, 25, 6, 24, 6, 30, 18, 31, 19,
      40, 6, 41, 0, 45, -6, 40,
    ],
    colors: [BRIGHT, "#8af4e6"],
    light: 1.45,
    outer: 3.4,
    cut: (_, y) => (y > 8 ? 0 : 1),
    painted: shade,
  },
  ...[
    [-13, -20],
    [13, -20],
    [0, -37],
  ].flatMap(([x, y]) => [
    disc(x, y, 14, 14, x === 0 ? PALE : BRIGHT, {
      light: 1.45,
      outer: 3.4,
      painted: shade,
    }),
    disc(x, y, 5, 5, NIGHT, { light: 0.4, outer: 1 }),
  ]),
  disc(0, -22, 7, 7, PALE, { light: 1.5, outer: 3 }),
]

/** What it leaves behind in the air. */
const spark: Glass = [
  {
    points: [0, -17, 5, -5, 17, 0, 5, 5, 0, 17, -5, 5, -17, 0, -5, -5],
    colors: [PALE],
    isSharp: true,
    light: 1.7,
    outer: NO_LEAD,
  },
]

const LOCK_EYES = {
  at: [
    [-20, -4],
    [20, -4],
  ],
  size: 14,
  isHarmless: true,
} as const
const shackle: Glass = [
  {
    points: limb(
      [-26, 0, -27, -34, -16, -56, 0, -63, 16, -56, 27, -34, 26, 0],
      [9, 9, 9, 9, 9, 9, 9],
    ),
    colors: ["#cfe4f4", "#9fb8dc"],
    light: 0.95,
    outer: 5,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: { deep: "#38407c", high: "#ffffff", round: 7 },
  },
]
const lockBody: Glass = [
  {
    points: [
      -46, -30, -30, -40, 30, -40, 46, -30, 50, 4, 40, 36, 18, 50, -18, 50, -40,
      36, -50, 4,
    ],
    colors: ["#2fb4bc", BRIGHT, "#2fb4bc"],
    light: 1.1,
    outer: 6,
    cut: (x) => (x < -30 ? 0 : x < 30 ? 1 : 2),
    painted: {
      deep: "#0f4a78",
      high: "#f2fff8",
      hatch: 0.1,
      round: 20,
      strokes: [
        line([-34, -28, 0, -33, 34, -28], 4, { paint: PALE }),
        wash([-34, 26, 0, 42, 34, 26], 14, 0.4),
      ],
    },
  },
]
/** The hole for its key is its mouth. */
const hole: Glass = [
  {
    points: [-6, 18, 6, 18, 11, 40, -11, 40],
    colors: [NIGHT],
    isSharp: true,
    light: 0.4,
    outer: 2,
  },
  disc(0, 17, 10, 9, NIGHT, { light: 0.4, outer: 2 }),
]
const link: Glass = [
  {
    points: ellipse(0, 0, 17, 10, 16),
    colors: ["#9fb8dc"],
    light: 0.85,
    outer: 4.5,
    painted: { deep: "#38407c", high: "#ffffff", round: 5 },
  },
  disc(0, 0, 8, 3, NIGHT, { light: 0.4, outer: 1.5 }),
]
const LOOKS = ["tired", "wide", "shut"] as const
const looks = LOOKS.map((look) => eyes(LOCK_EYES, look))

/** Where each hangs, as the door is painted. */
const HANGS = [
  { x: -46, y: -286, turn: -0.09 },
  { x: 46, y: -186, turn: 0.08 },
] as const
const LINKS = 5
/** They hold on for so long when the door is shaken. */
const RATTLES = 34
const FALLS = 34
/** A key hovers so far over whoever has it. */
const OVER = 60

const createLock = ({ x, y, turn }: (typeof HANGS)[number]) => {
  const chain = Array.from({ length: LINKS }, (_, i) => {
    const one = createPart(link).view
    // It sags from one side of the frame to the other, behind the lock.
    const part = i / (LINKS - 1) - 0.5
    one.position.set(part * 178, y - 62 - (0.25 - part * part) * -70)
    one.rotation = -part * 0.8
    return one
  })
  const bow = createPart(shackle).view
  const faces = looks.map((look) => createPart(look).view)
  const lock = new Container({
    children: [bow, createPart(lockBody).view, createPart(hole).view, ...faces],
  })
  bow.y = -34
  const view = new Container({ children: [...chain, lock] })
  return {
    view,
    /** `opened` is how far it has fallen, from 0 to 1. */
    draw(opened: number, shaken: number, time: number, isAwake: boolean) {
      const rattle =
        shaken > 0 ? Math.sin(shaken * 1.7) * (shaken / RATTLES) : 0
      const sway = Math.sin(time / 40 + x) * 0.025
      lock.position.set(x + rattle * 7, y + opened * opened * 180)
      lock.rotation =
        turn + sway + rattle * 0.24 + opened * (x < 0 ? -0.9 : 0.9)
      bow.rotation = opened > 0 ? 0.5 : 0
      const now = opened > 0 ? 2 : shaken > 0 || isAwake ? 1 : 0
      faces.forEach((face, i) => {
        face.visible = i === now
      })
      view.alpha = 1 - clamp01((opened - 0.55) / 0.45)
      view.visible = view.alpha > 0
    },
  }
}

const createLocks = (door: LordDoor) => {
  const locks = HANGS.map(createLock)
  const size = (door.rows * CELL) / DOOR_HEIGHT
  const way = door.side === "left" ? 1 : -1
  const view = new Container({ children: locks.map((one) => one.view) })
  view.scale.set(size)
  view.position.set(
    sillOf(door) + way * (FRAME.width / 2) * size,
    door.box.bottom,
  )
  return { view, locks }
}

/** The locks on the door of the boss, if it is in this room. */
export const createLocksView = () => {
  preloadGlass([shackle, lockBody, hole, link, ...looks])
  const view = new Container()
  let shown: LordDoor | null = null
  let made: ReturnType<typeof createLocks> | null = null
  let shaken = 0
  let wasAt = -1
  let opened = HANGS.map(() => 0)
  const isOpen = (run: Run, i: number) => {
    const keys = keysOf(run)
    const found = keys.filter(({ isFound }) => isFound).length
    return i < found || i >= keys.length || lordDoorIn(run)?.state !== "shut"
  }
  return {
    view,
    step(run: Run) {
      const { at } = run
      opened = opened.map((part, i) =>
        isOpen(run, i) ? Math.min(1, part + 1 / FALLS) : 0,
      )
      // What was opened from afar has fallen before the hero comes back.
      if (wasAt !== at) opened = opened.map((part) => Math.ceil(part))
      wasAt = at
      shaken = Math.max(0, shaken - 1)
      const isShaken = run.events.some(
        (event) =>
          event.type === "candle" &&
          event.candle === "turnkey" &&
          event.what === "rattles",
      )
      if (isShaken) shaken = RATTLES
    },
    draw(run: Run) {
      const keys = keysOf(run)
      const door = lordDoorIn(run)
      const isThere = keys.length > 0 && door?.to === run.castle.boss
      if (!isThere || shown !== door) {
        for (const old of view.removeChildren()) old.destroy({ children: true })
        shown = isThere ? door : null
        made = shown && createLocks(shown)
        if (made) view.addChild(made.view)
      }
      if (!made || !door) return
      const isNear = Math.abs(run.hero.x - sillOf(door)) < 6 * CELL
      made.locks.forEach((lock, i) => {
        lock.draw(opened[i], shaken, run.step, isNear)
      })
    },
  }
}

const TRAIL = 5

/** The keys of this room, over all who might have them. */
export const createKeysView = () => {
  preloadGlass([doorKey, spark])
  const keys = [0, 1].map(() => {
    const trail = Array.from({ length: TRAIL }, () => createPart(spark).view)
    const key = withHalo(doorKey, BRIGHT)
    const view = new Container({ children: [...trail, key] })
    return { view, trail, key }
  })
  return {
    view: new Container({ children: keys.map(({ view }) => view) }),
    draw(run: Run, alpha: number) {
      keys.forEach(({ view, trail, key: picture }, i) => {
        const key = keysOf(run)[i]
        const foes = run.rooms[run.at].foes
        const wearer = foes.find(({ id }) => id === key?.by)
        view.visible =
          key?.room === run.at && !key.isFound && !!(key.flight ?? wearer)
        if (!view.visible) return
        const { flight } = key
        for (const one of trail) one.visible = !!flight
        if (flight) {
          const part = run.freeze > 0 ? 0 : alpha
          const x = mix(flight.wasX, flight.x, part)
          const y = mix(flight.wasY, flight.y, part)
          const way = flight.x < flight.wasX ? -1 : 1
          const turn = (flight.steps + part) * 0.23 * way
          picture.position.set(x, y)
          picture.rotation = turn
          picture.scale.set(1.3)
          trail.forEach((one, back) => {
            const behind = (back + 1) * 1.5
            one.position.set(
              x - (flight.x - flight.wasX) * behind,
              y - (flight.y - flight.wasY) * behind,
            )
            one.rotation = turn - behind * 0.23 * way
            one.scale.set(1 - back / (TRAIL + 1))
            one.alpha = 0.7 * (1 - back / TRAIL)
          })
        } else if (wearer) {
          const at = placeOf(wearer, alpha)
          const bob = Math.sin(run.step / 14 + i * 2)
          picture.position.set(at.x, at.y - wearer.height - OVER + bob * 5)
          picture.rotation = Math.sin(run.step / 22) * 0.16
          picture.scale.set(1.15)
        }
      })
    },
  }
}
