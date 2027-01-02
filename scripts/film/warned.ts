import type { Application } from "pixi.js"
import { chooseClearWay } from "@/src/draw/clear"
import { NO_BUTTONS } from "@/src/session/buttons"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { film } from "./camera"
import { fightScenes } from "./fights"
import { fullFights } from "./full"
import { HEIGHT, labOf, type Pixels, takePicture, WIDTH } from "./tv"

const SCENES = { ...fightScenes, ...fullFights }

/*
 * Measures whether the eye is drawn to a foe as it begins to wind up: `scripts/warned.mjs`
 * opens this page. What moves or changes catches the eye, so the picture right before is
 * laid over one a moment later, both as small as a TV is from the sofa.
 */

/** In small pixels: the picture is asked in squares of this size. */
const SQUARE = 30
/** So little time a player has to have noticed it, in steps. */
export const LATER = 10
/** The camera and the bot begin here, as in `film`. */
const FIRST_STEP = 60
const CELL = 64
/** What is farther from the hero than this is no concern of anybody yet. */
const NEAR = 6 * CELL

const runOf = (scene: ReturnType<(typeof SCENES)[string]>): Run => {
  const { screen } = scene.game
  if (screen.name !== "run") throw new Error("There is no run")
  return screen.run
}

export type Onset = Readonly<{ step: number; id: number; kind: string }>

/** When which foe near the hero begins to wind up, found by playing it unseen. */
const onsetsOf = (name: string, most: number): Onset[] => {
  const scene = SCENES[name]()
  const run = runOf(scene)
  run.step = FIRST_STEP
  const found: Onset[] = []
  const { skips = 0 } = scene
  for (let at = 0; at < 1 + skips + most; at += 1) {
    scene.step(NO_BUTTONS, at)
    for (const foe of run.rooms[run.at].foes) {
      const { id, kind, mood, moodSteps, x, y } = foe
      if (mood !== "windup" || moodSteps !== 0 || kindOf(kind).isBoss) continue
      const away = Math.hypot(x - run.hero.x, y - run.hero.y)
      const step = at - skips
      if (away < NEAR && step > 2) found.push({ step, id, kind })
    }
  }
  return found
}

type Place = Readonly<{ x: number; y: number }>

/**
 * How much each pixel has changed, as the eye sees it. The eye follows the camera, so the
 * first picture is laid where it has gone to meanwhile: `went` is how far.
 */
const changes = (one: Pixels, other: Pixels, went: Place) => {
  const all = new Float32Array(WIDTH * HEIGHT)
  const [right, down] = [Math.round(went.x), Math.round(went.y)]
  for (let v = 0; v < HEIGHT; v += 1)
    for (let u = 0; u < WIDTH; u += 1) {
      const [wasU, wasV] = [u - right, v - down]
      // What has just come into the picture at its edge isn't counted.
      if (wasU < 0 || wasV < 0 || wasU >= WIDTH || wasV >= HEIGHT) continue
      const a = labOf(one, wasV * WIDTH + wasU)
      const b = labOf(other, v * WIDTH + u)
      all[v * WIDTH + u] = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
    }
  return all
}

/** A red that nothing but danger has. */
const isRedAt = (data: Pixels, i: number) => {
  const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]
  return r > 170 && g < r * 0.45 && b < r * 0.45
}

const meanIn = (all: Float32Array, left: number, top: number) => {
  let sum = 0
  for (let v = top; v < top + SQUARE; v += 1)
    for (let u = left; u < left + SQUARE; u += 1) {
      if (u >= 0 && v >= 0 && u < WIDTH && v < HEIGHT) sum += all[v * WIDTH + u]
    }
  return sum / SQUARE ** 2
}

/** Where the corner of the room is in the picture, in small pixels. */
const cornerIn = (app: Application): Place => {
  const layer = app.stage.getChildByLabel("foes", true)
  const at = layer?.toGlobal({ x: 0, y: 0 }) ?? { x: 0, y: 0 }
  const small = WIDTH / app.screen.width
  return { x: at.x * small, y: at.y * small }
}

let now: Awaited<ReturnType<typeof film>> | null = null

Object.assign(globalThis, {
  names: Object.keys(SCENES),
  onsets: onsetsOf,
  begin: async (name: string) => {
    chooseClearWay("usual")
    now = await film({ ...SCENES[name](), paints: 5000 }, false)
    now.holdStill()
  },
  /** What is seen of this one, whose step hasn't come yet. `at` is where the film is. */
  look: async ({ step, id, kind }: Onset, at: number, keeps: boolean) => {
    if (!now || now.game.screen.name !== "run") return null
    const { run } = now.game.screen
    now.goOn(step - 1 - at)
    await now.settle()
    const before = takePicture(now.app)
    const wasAt = cornerIn(now.app)
    const first = now.app.canvas.toDataURL("image/jpeg", 0.9)
    now.goOn(LATER)
    await now.settle()
    const after = takePicture(now.app)
    const foe = run.rooms[run.at].foes.find((one) => one.id === id)
    // A blow has broken it off, so nobody had to notice it.
    if (foe?.mood !== "windup") return { kind, step, isOff: true }
    const layer = now.app.stage.getChildByLabel("foes", true)
    if (!layer) return null
    const placeOf = (one: { x: number; y: number; height: number }) => {
      const place = layer.toGlobal({ x: one.x, y: one.y - one.height / 2 })
      const small = WIDTH / now!.app.screen.width
      return { x: place.x * small, y: place.y * small }
    }
    const spot = placeOf(foe)
    const hero = placeOf(run.hero)
    const isOut =
      spot.x < 0 || spot.y < 0 || spot.x >= WIDTH || spot.y >= HEIGHT
    if (isOut) return { kind, step, isOut }
    const isAt = cornerIn(now.app)
    const went = { x: isAt.x - wasAt.x, y: isAt.y - wasAt.y }
    const all = changes(before, after, went)
    // Its sign stands above it, so what is a little higher counts as well.
    const own = Math.max(
      meanIn(all, Math.round(spot.x - SQUARE / 2), Math.round(spot.y - 24)),
      meanIn(all, Math.round(spot.x - SQUARE / 2), Math.round(spot.y - 15)),
    )
    let rivals = 0
    let most = 0
    for (let top = 0; top < HEIGHT; top += SQUARE)
      for (let left = 0; left < WIDTH; left += SQUARE) {
        const [x, y] = [left + SQUARE / 2, top + SQUARE / 2]
        const isOf = (one: { x: number; y: number }) =>
          Math.abs(one.x - x) < SQUARE && Math.abs(one.y - y) < SQUARE * 1.3
        if (isOf(spot) || isOf(hero)) continue
        const other = meanIn(all, left, top)
        most = Math.max(most, other)
        if (other >= own) rivals += 1
      }
    let red = 0
    let redElsewhere = 0
    for (let i = 0; i < WIDTH * HEIGHT; i += 1) {
      if (!isRedAt(after, i)) continue
      const [u, v] = [i % WIDTH, Math.floor(i / WIDTH)]
      const isIts =
        Math.abs(u - spot.x) < SQUARE && Math.abs(v - (spot.y - 6)) < SQUARE
      if (isIts) red += 1
      else redElsewhere += 1
    }
    return {
      kind,
      step,
      own,
      most,
      rivals,
      red,
      redElsewhere,
      foes: run.rooms[run.at].foes.length,
      ...(keeps && {
        pictures: [first, now.app.canvas.toDataURL("image/jpeg", 0.9)],
      }),
    }
  },
})
