import type { Container } from "pixi.js"
import { STAGE_WIDTH } from "@/src/draw/size"
import type { Box } from "@/src/sim/body"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { gameWith } from "../sheets/hands"
import { film } from "./camera"
import {
  type Culprit,
  countShots,
  fights,
  harmsIn,
  type Hit,
  type Played,
} from "./hits"

/*
 * Looks at each hit of a fight, a while before it and as it lands: could one have seen
 * what did it? `scripts/why.mjs` opens this page. The picture is as small as a TV is
 * from the sofa.
 */

const WIDTH = 480
const HEIGHT = 270
const SCALE = WIDTH / STAGE_WIDTH
/** Less than this, of 255 for each color, is no change. */
const CHANGED = 24
/** In small pixels: so far around it is what it has to stand out from. */
const AROUND = 12
/** What is painted goes so far over where it hurts. */
const OVER = 8
const EVEN = 7
/** So many steps before the hit one looks. One needs about 15 to do something. */
export const LOOKS = [30, 15, 6, 1]

const canvas = document.createElement("canvas")
Object.assign(canvas, { width: WIDTH, height: HEIGHT })
const context = canvas.getContext("2d", { willReadFrequently: true })
if (!context) throw new Error("There is nothing to draw on")
context.imageSmoothingQuality = "high"

type Film = Awaited<ReturnType<typeof film>>
type Pixels = Uint8ClampedArray
const now = {
  film: null as Film | null,
  fight: null as Played | null,
  run: null as Run | null,
  at: 0,
  shots: countShots(),
}
const theFilm = () => {
  if (!now.film || !now.run || !now.fight) throw new Error("There is no film")
  return { ...now.film, run: now.run, fight: now.fight }
}

const named = (...names: string[]) =>
  names.flatMap((name) => theFilm().app.stage.getChildrenByLabel(name, true))

const takePicture = (without: readonly Container[] = []): Pixels => {
  const { app } = theFilm()
  for (const one of without) one.renderable = false
  app.render()
  for (const one of without) one.renderable = true
  context.drawImage(app.canvas, 0, 0, WIDTH, HEIGHT)
  return context.getImageData(0, 0, WIDTH, HEIGHT).data
}

const LAYERS: Readonly<Record<Culprit["type"], readonly string[]>> = {
  shot: ["shots"],
  foe: ["foes", "foes over"],
  trap: ["traps"],
  piece: ["furniture"],
  spikes: ["spikes"],
}

const farApart = (one: Pixels, other: Pixels, i: number) =>
  Math.abs(one[i * 4] - other[i * 4]) +
  Math.abs(one[i * 4 + 1] - other[i * 4 + 1]) +
  Math.abs(one[i * 4 + 2] - other[i * 4 + 2])

const even = (value: number) =>
  value > 0.04045 ? ((value + 0.055) / 1.055) ** 2.4 : value / 12.92
const root = (value: number) =>
  value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116
/** A color as the eye sees it: how light it is, and two numbers for the hue. */
const labOf = (data: Pixels, i: number) => {
  const [r, g, b] = [0, 1, 2].map((k) => even(data[i * 4 + k] / 255))
  const x = root((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505)
  const y = root(0.2126 * r + 0.7152 * g + 0.0722 * b)
  const z = root((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)] as const
}
type Lab = ReturnType<typeof labOf>
const catches = ([light, a, b]: Lab) => light + Math.hypot(a, b) * 0.6

const meanOf = (all: readonly Lab[]) =>
  [0, 1, 2].map((k) => all.reduce((sum, one) => sum + one[k], 0) / all.length)

/** A place in the room, in pixels of the small picture. */
const onPicture = ({ left, right, top, bottom }: Box): Box => {
  const { app } = theFilm()
  const [layer] = named("shots")
  const from = layer.toGlobal({ x: left, y: top })
  const to = layer.toGlobal({ x: right, y: bottom })
  const small = WIDTH / app.screen.width
  return {
    left: from.x * small,
    right: to.x * small,
    top: from.y * small,
    bottom: to.y * small,
  }
}

/** How far a small pixel is from a box. */
const outOf = ({ left, right, top, bottom }: Box, u: number, v: number) =>
  Math.hypot(
    Math.max(0, left - u - 0.5, u + 0.5 - right),
    Math.max(0, top - v - 0.5, v + 0.5 - bottom),
  )

/** How well one sees what will hit, or hits now. */
const look = ({ culprit, step }: Hit) => {
  const { run } = theFilm()
  const harms = harmsIn(run, culprit, now.shots.born).map(onPicture)
  const before = step - now.at
  // As it lands it may be gone by the rules, and still be seen.
  const isThere =
    culprit.type !== "shot" ||
    before === 0 ||
    [...now.shots.born].some(
      ([shot, { number }]) =>
        number === culprit.born && run.shots.includes(shot),
    )
  const isIn = harms.some(
    ({ left, right, top, bottom }) =>
      (left + right) / 2 > 0 &&
      (left + right) / 2 < WIDTH &&
      (top + bottom) / 2 > 0 &&
      (top + bottom) / 2 < HEIGHT,
  )
  if (!isThere || !isIn) return { before, isThere, isIn }
  const layers = named(...LAYERS[culprit.type])
  const all = takePicture()
  const without = takePicture(layers)
  const noneOfOurs = takePicture(named("sparks", "hero"))
  const bare = takePicture([...layers, ...named("sparks", "hero")])
  const body: number[] = []
  const ring: number[] = []
  /** What would be seen of it, if nothing of ours was before it. */
  let whole = 0
  const hero = onPicture({
    left: run.hero.x - run.hero.width / 2,
    right: run.hero.x + run.hero.width / 2,
    top: run.hero.y - run.hero.height,
    bottom: run.hero.y,
  })
  let gap = Infinity
  for (let v = 0; v < HEIGHT; v += 1)
    for (let u = 0; u < WIDTH; u += 1) {
      const out = Math.min(...harms.map((box) => outOf(box, u, v)))
      if (out > OVER + AROUND) continue
      const i = v * WIDTH + u
      const isOwn = farApart(noneOfOurs, bare, i) > CHANGED
      if (isOwn) gap = Math.min(gap, outOf(hero, u, v))
      if (isOwn && out < OVER) {
        whole += 1
        if (farApart(all, without, i) > CHANGED) body.push(i)
      } else if (!isOwn) ring.push(i)
    }
  if (body.length < 3 || ring.length < 4)
    return { before, isThere, isIn, size: 0, clear: 0, hidden: 1, gap: null }
  const own = body.map((i) => labOf(all, i))
  const around = ring.map((i) => labOf(all, i))
  const [mine, theirs] = [meanOf(own), meanOf(around)]
  const uneven = Math.sqrt(
    around.reduce((sum, [light]) => sum + (light - theirs[0]) ** 2, 0) /
      around.length,
  )
  const strength = own.reduce((sum, one) => sum + catches(one), 0) / own.length
  let rivals = 0
  let some = 0
  for (let i = 0; i < WIDTH * HEIGHT; i += 7) {
    some += 1
    if (catches(labOf(without, i)) >= strength) rivals += 1
  }
  const brightest = own.map(([light]) => light).sort((a, b) => b - a)
  return {
    before,
    isThere,
    isIn,
    /** As wide as a square of as many pixels, in those of the game. */
    size: Math.sqrt(whole) / SCALE,
    clear:
      own.reduce(
        (sum, one) => sum + Math.hypot(...one.map((c, k) => c - theirs[k])),
        0,
      ) /
      own.length /
      (EVEN + uneven),
    light: mine[0] - theirs[0],
    /** The brightest eighth of it. */
    core: brightest[brightest.length >> 3],
    rivals: rivals / some,
    hidden: 1 - body.length / whole,
    gap: gap === Infinity ? null : gap / SCALE,
  }
}

const goTo = (step: number) => {
  const { goOn } = theFilm()
  while (now.at < step && now.at < theFilm().fight.keys.length) goOn(1)
}

Object.assign(globalThis, {
  /** Goes through a fight again that `playFight` has played before. */
  begin: async (name: string, fight: Played) => {
    const run = fights[name].begin()
    Object.assign(now, { fight, run, at: 0, shots: countShots() })
    now.film = await film(
      {
        game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
        step() {
          const keys = fight.keys[now.at]
          if (!keys) return
          run.hero.health = run.stats.health
          stepRun(run, keys)
          now.at += 1
          now.shots.see(run, now.at)
        },
        steps: fight.keys.length,
        paints: 9000,
      },
      false,
    )
    now.film.holdStill()
  },
  /** All looks at one hit, and how far the picture of it is from the hero as it lands. */
  hit: (which: number, looks: readonly number[] = LOOKS) => {
    const { fight, draw, run } = theFilm()
    const hit = fight.hits[which]
    const seen = []
    for (const before of looks) {
      if (hit.step - before < now.at) continue
      goTo(hit.step - before)
      draw()
      seen.push(look(hit))
    }
    goTo(hit.step)
    const isSame = run.events.some(({ type }) => type === "heroHurt")
    draw()
    const landed = look(hit)
    return { ...hit, isSame, seen, gap: landed?.gap ?? null }
  },
  picture: () => {
    const { app, draw } = theFilm()
    draw()
    return app.canvas.toDataURL("image/jpeg", 0.92)
  },
  goTo,
  /** For clips: goes on by so many steps, and hands over a picture. */
  next: (count: number) => theFilm().next(count),
})
