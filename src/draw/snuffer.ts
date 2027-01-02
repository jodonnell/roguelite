import { Container, Graphics, type PointData } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { CONE } from "@/src/sim/foes/insomniarchAttacks"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { mix } from "./between"
import { bodyOf, type Held, POLE, SIZE } from "./foes/insomniarchBody"
import { GRIP } from "./foes/insomniarchGlass"
import { line, round, spot, wash } from "./glass/brush"
import { createHalo } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, createRibbon, preloadGlass } from "./glass/part"
import { limb, soften } from "./glass/shapes"

const LIGHT = "#ffcf6a"
/** On a dark wall, light is paler than it was. */
const STREAK = "#ff9a1c"
const { half, high } = CONE

/** What one puts out candles with, if they are as large as people. From its rim up. */
const cone: Glass = [
  {
    points: soften([
      -half,
      0,
      -half + 6,
      -18,
      -40,
      -66,
      -20,
      -116,
      -9,
      -high,
      9,
      -high,
      20,
      -116,
      40,
      -66,
      half - 6,
      -18,
      half,
      0,
      0,
      9,
    ]),
    colors: ["#e8a038", "#f6c050"],
    light: 1.28,
    cut: (_, y) => (y > -26 ? 1 : 0),
    outer: 7,
    inner: 3.6,
    painted: {
      deep: "#8a2f5c",
      high: "#fff6c0",
      round: 22,
      hatch: 0.1,
      strokes: [
        line([-34, -60, 0, -52, 34, -60], 3.4),
        line([26, -96, 40, -56, 52, -30], 6, { paint: "light" }),
        wash([-54, -8, 0, 2, 54, -8], 9, 0.4),
        // A moth is engraved on it, as they come to candles too.
        spot(
          [
            0, -84, 15, -96, 18, -80, 4, -74, 0, -70, -4, -74, -18, -80, -15,
            -96,
          ],
          "ink",
          { strength: 0.6 },
        ),
      ],
    },
  },
  {
    points: round(0, -high - 6, 12),
    colors: ["#ffe08a"],
    light: 1.4,
    outer: 5,
    painted: { deep: "#8a2f5c", high: "#fffbe0", round: 6 },
  },
]

const WOOD = { deep: "#3a1c78", high: "#eddcff", round: 5 }
const LONG = POLE * SIZE
/** The pole, from the snuffer to the crook. It bends, so it lies along the x axis. */
const pole: Glass = [
  {
    points: limb([0, 0, LONG * 0.5, 0, LONG, 0], [6, 7, 7.5]),
    colors: ["#9a6ad0", "#b48be6"],
    light: 1.3,
    outer: 5.5,
    inner: 2.6,
    cut: (x, y) => Math.floor((x + y * 1.6) / 30) % 2,
    painted: WOOD,
  },
  ...[16, LONG * 0.36, LONG - 14].map((x) => ({
    points: limb([x - 9, 0, x + 9, 0], [9.5]),
    colors: ["#f0b040"],
    light: 1.35,
    outer: 4,
    painted: { deep: "#8a3a5c", high: "#fff4b8", round: 5 },
  })),
]
/**
 * What shepherds have at the end of a pole, for sheep that would go somewhere else. It is at
 * the end of a pole that comes from above, and curls to the right.
 */
const curl: Glass = [
  {
    points: limb(
      [
        0, -44, 1, -18, 10, 6, 32, 16, 56, 7, 66, -16, 57, -38, 38, -43, 27,
        -31,
      ],
      [8, 9.5, 11.5, 13, 12.5, 11.5, 9.5, 7, 3],
    ),
    colors: ["#f0b040", "#ffd070"],
    light: 1.35,
    outer: 6,
    inner: 3,
    cut: (x, y) => (x > 30 !== y > -8 ? 1 : 0),
    painted: {
      deep: "#8a2f5c",
      high: "#fff6c0",
      round: 8,
      strokes: [
        line([6, -14, 14, 2, 32, 9, 50, 2], 3.4, { paint: "light" }),
        line([-8, -30, 8, -26], 2.4),
        line([-8, -36, 8, -32], 2.4),
      ],
    },
  },
]
const CURL = { x: 30, y: 4 }

const himIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind, vigil }) => kind === "insomniarch" && vigil)

const isHis = ({ rooms }: Run) =>
  rooms.some(({ foes }) => foes.some(({ kind }) => kind === "insomniarch"))

const mixed = (a: number, b: number, part: number) => mix(a, b, part)
const mixSpots = (a: PointData, b: PointData, part: number) => ({
  x: mixed(a.x, b.x, part),
  y: mixed(a.y, b.y, part),
})

/** From the middle of a wall, it is so far to what may lie there. */
const INDOORS = 1.2 * CELL
/** Whatever lies on the floor lies in his hall, and not in its walls. */
const within = (held: Held | null, { rooms, at }: Run): Held | null => {
  if (!held || held.near || held.far) return held
  const right = rooms[at].grid[0].length * CELL - INDOORS
  const long = held.ring.x < held.curl.x ? -high : high
  const end = held.ring.x + long
  const by = Math.max(0, INDOORS - end) + Math.min(0, right - end)
  const moved = ({ x, y }: PointData) => ({ x: x + by, y })
  return { ...held, ring: moved(held.ring), curl: moved(held.curl) }
}

const JOINTS = 8
const GHOSTS = [0.5, 0.32, 0.16]
/** So far the light of the snuffer falls at most. */
const FALLS = 620
const SLICES = 6
const SIDES = [1, 0.84, 0.66, 0.44]

/** From its hands to the curl, as an arrow that has a length and a way. */
const armOf = ({ near, far, curl }: Held) => {
  const from = far ?? near ?? curl
  const [x, y] = [curl.x - from.x, curl.y - from.y]
  return { from, far: Math.hypot(x, y), way: Math.atan2(y, x) }
}
const SWEEPS = 6
/** The brass is so fast as it comes down that it is an arc more than a crook. */
const swings = (shine: Graphics, trail: readonly Held[]) => {
  for (const [i, before] of trail.slice(1).entries()) {
    const [a, b] = [armOf(before), armOf(trail[i])]
    const by = Math.atan2(Math.sin(b.way - a.way), Math.cos(b.way - a.way))
    if (Math.abs(by) < 0.16) continue
    const at = (part: number, inward: number) => {
      const way = a.way + by * part
      const from = mixSpots(a.from, b.from, part)
      const far = mixed(a.far, b.far, part) * inward
      return [from.x + Math.cos(way) * far, from.y + Math.sin(way) * far]
    }
    for (let n = 0; n < SWEEPS; n += 1) {
      const [from, to] = [n / SWEEPS, (n + 1) / SWEEPS]
      // It is thin where it was long ago.
      const age = (part: number) => Math.max(0, (i + 1 - part) / GHOSTS.length)
      const thin = (part: number) => 1 - 0.3 * (1 - age(part))
      shine
        .poly([
          ...at(from, 1.06),
          ...at(to, 1.06),
          ...at(to, thin(to)),
          ...at(from, thin(from)),
        ])
        .fill({ color: STREAK, alpha: 0.7 * (1 - age(from)) })
    }
  }
}

/** The pole of the Insomniarch, with what is at both of its ends, where he holds it. */
export const createSnufferView = () => {
  const view = new Container()
  const shine = new Graphics()
  shine.blendMode = "add"
  const halo = createHalo(cone, 46)
  halo.tint = LIGHT
  const bell = new Container({ children: [halo, createPart(cone).view] })
  const points = Array.from({ length: JOINTS + 1 }, (_, i) => ({ x: i, y: 0 }))
  const rod = createRibbon(pole, points).view
  const hookHalo = createHalo(curl, 40)
  hookHalo.tint = LIGHT
  const hook = new Container({ children: [hookHalo, createPart(curl).view] })
  const ghostsOf = (glass: Glass) =>
    GHOSTS.map((alpha) => {
      const ghost = createPart(glass).view
      ghost.alpha = alpha
      return ghost
    })
  const bells = ghostsOf(cone)
  const hooks = ghostsOf(curl)
  const grips = [0, 1].map(() => {
    const grip = createPart(GRIP).view
    grip.scale.set(SIZE)
    return grip
  })
  view.addChild(shine, ...hooks, ...bells, hook, rod, bell, ...grips)
  view.visible = false
  let now: Held | null = null
  let was: Held | null = null
  const trail: Held[] = []
  let shakes = 0

  const putBell = (
    one: Container,
    held: Held,
    spot: PointData,
    turn: number,
  ) => {
    one.pivot.set(0, -high - 6)
    one.position.set(spot.x, spot.y)
    one.rotation = turn
    one.scale.set(held.cone.wide, held.cone.tall)
  }
  const putHook = (
    one: Container,
    held: Held,
    spot: PointData,
    turn: number,
  ) => {
    one.pivot.set(CURL.x - 30, CURL.y - 20)
    one.position.set(spot.x, spot.y)
    one.rotation = turn * held.facing
    one.scale.set(held.facing, 1)
  }

  return {
    view,
    step(run: Run) {
      const him = himIn(run)
      // As soon as his castle is entered, as it takes a while to paint them.
      if (run.events.some(({ type }) => type === "room") && isHis(run))
        preloadGlass([cone, pole, curl, GRIP])
      const held = him && within(bodyOf(him).held(), run)
      if (!held) {
        now = null
        trail.length = 0
        return
      }
      was = now ?? held
      now = held
      // He has turned round, and isn't drawn in between.
      if (was.facing !== now.facing) was = now
      trail.unshift(held)
      trail.length = Math.min(trail.length, GHOSTS.length + 1)
      shakes *= 0.84
      const hasLanded = run.events.some(
        (event) => event.type === "antic" && event.what === "snuffs",
      )
      if (hasLanded) shakes = 1
    },
    draw(run: Run, alpha: number) {
      const him = himIn(run)
      view.visible = !!him && !!now && !!was
      if (!him || !now || !was) return
      const ring = mixSpots(was.ring, now.ring, alpha)
      const end = mixSpots(was.curl, now.curl, alpha)
      const turn = mixed(was.cone.turn, now.cone.turn, alpha)
      const light = mixed(was.cone.light, now.cone.light, alpha)
      const hookLight = mixed(was.hook.light, now.hook.light, alpha)
      const isFast = him.mood === "strike"

      putBell(bell, now, ring, turn + Math.sin(run.step * 1.6) * shakes * 0.08)
      halo.alpha = 0.22 + light * 0.78
      halo.scale.set(1 + light * 0.1)
      putHook(hook, now, end, now.turn)
      hookHalo.alpha = 0.12 + hookLight * 0.88

      // It bends most in its middle.
      const way = Math.atan2(end.y - ring.y, end.x - ring.x)
      const bow = mixed(was.bow, now.bow, alpha)
      points.forEach((point, i) => {
        const part = i / JOINTS
        const aside = Math.sin(part * Math.PI) * bow
        point.x = mixed(ring.x, end.x, part) - Math.sin(way) * aside
        point.y = mixed(ring.y, end.y, part) + Math.cos(way) * aside
      })

      // What is fast leaves some of its own glass behind it for a moment.
      for (const [i] of GHOSTS.entries()) {
        const before = trail[i + 1]
        const falls = isFast && him.attack === "snuff" && him.moodSteps < 11
        bells[i].visible = falls && !!before
        hooks[i].visible = isFast && him.attack === "crook" && !!before
        if (!before) continue
        // Close to one another, so that they make one streak.
        const after = trail[i]
        putBell(
          bells[i],
          before,
          mixSpots(after.ring, before.ring, 0.5 + i * 0.25),
          before.cone.turn,
        )
        putHook(
          hooks[i],
          before,
          mixSpots(after.curl, before.curl, 0.5 + i * 0.25),
          before.turn,
        )
      }

      shine.clear()
      if (him.attack === "crook") swings(shine, trail)

      for (const [i, grip] of grips.entries()) {
        const [a, b] = i ? [was.near, now.near] : [was.far, now.far]
        grip.visible = !!b
        if (!b) continue
        const at = mixSpots(a ?? b, b, alpha)
        grip.position.set(at.x, at.y)
        grip.rotation = way
        grip.scale.set(SIZE, SIZE * now.facing)
      }

      // A candle has burnt under it for so long that it has some light left. It falls out of
      // it onto whoever is below.
      if (light > 0.02 && him.attack === "snuff") {
        const rim = { x: ring.x, y: ring.y + (high + 6) * now.cone.tall }
        const far = Math.min(FALLS, him.y - rim.y)
        if (far > 4) {
          // Brightest right below it, and soft at its sides.
          for (let down = 0; down < SLICES; down += 1) {
            const [a, b] = [down / SLICES, (down + 1) / SLICES]
            for (const wide of SIDES) {
              const [top, foot] = [a, b].map(
                (part) => half * wide * (0.82 + part * 0.24),
              )
              shine
                .poly([
                  rim.x - top,
                  rim.y - 8 + a * far,
                  rim.x + top,
                  rim.y - 8 + a * far,
                  rim.x + foot,
                  rim.y - 8 + b * far,
                  rim.x - foot,
                  rim.y - 8 + b * far,
                ])
                .fill({ color: LIGHT, alpha: 0.075 * light * (1 - a * 0.75) })
            }
          }
        }
      }
    },
  }
}
