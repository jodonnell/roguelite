import type { Container } from "pixi.js"
import { chooseClearWay } from "@/src/draw/clear"
import { STAGE_WIDTH } from "@/src/draw/size"
import { film } from "./camera"
import { fightScenes } from "./fights"

/*
 * Measures how well each foe of a fight stands out: `scripts/clear.mjs` opens this page.
 * The picture is as small as a TV is from the sofa. It is taken with the foes and without
 * them, so that one knows which part of it is a foe, and what is right around that.
 */

const WIDTH = 480
const HEIGHT = 270
const SCALE = WIDTH / STAGE_WIDTH
/** In small pixels: what is drawn goes so far over the box that can be hit. */
const OVER = 3
/** And so far around that is what it has to stand out from. */
const AROUND = 12
/** Less than this, of 255 for each color, is no change. */
const CHANGED = 24
/** With less of it in the picture than this, nobody can be asked to find it. */
const LEAST_IN = 0.5
/** The unevenness around it that is hardly noticed. */
const EVEN = 7

const canvas = document.createElement("canvas")
Object.assign(canvas, { width: WIDTH, height: HEIGHT })
const context = canvas.getContext("2d", { willReadFrequently: true })
if (!context) throw new Error("There is nothing to draw on")
context.imageSmoothingQuality = "high"

/** Each color as the eye sees it: how light it is, and two numbers for the hue. */
const toLab = (data: Uint8ClampedArray) => {
  const all = new Float32Array((data.length / 4) * 3)
  const even = (value: number) =>
    value > 0.04045 ? ((value + 0.055) / 1.055) ** 2.4 : value / 12.92
  const root = (value: number) =>
    value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116
  for (let i = 0; i < data.length / 4; i += 1) {
    const [r, g, b] = [0, 1, 2].map((k) => even(data[i * 4 + k] / 255))
    const x = root((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505)
    const y = root(0.2126 * r + 0.7152 * g + 0.0722 * b)
    const z = root((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089)
    all.set([116 * y - 16, 500 * (x - y), 200 * (y - z)], i * 3)
  }
  return all
}

const now = { film: null as Awaited<ReturnType<typeof film>> | null }
const partsOf = (stage: Container, names: readonly string[]) =>
  names.flatMap((name) => stage.getChildrenByLabel(name, true))

const takePicture = (without: readonly Container[] = []) => {
  if (!now.film) throw new Error("There is no film")
  const { app } = now.film
  for (const one of without) one.renderable = false
  app.render()
  for (const one of without) one.renderable = true
  context.drawImage(app.canvas, 0, 0, WIDTH, HEIGHT)
  return context.getImageData(0, 0, WIDTH, HEIGHT).data
}

type Box = Readonly<{ x: number; y: number; wide: number; high: number }>
type Pixels = Uint8ClampedArray

const farApart = (one: Pixels, other: Pixels, i: number) =>
  Math.abs(one[i * 4] - other[i * 4]) +
  Math.abs(one[i * 4 + 1] - other[i * 4 + 1]) +
  Math.abs(one[i * 4 + 2] - other[i * 4 + 2])

/** What an area comes to: its colors, and how uneven its light is. */
const sum = (lab: Float32Array, pixels: readonly number[]) => {
  const mean = [0, 0, 0]
  for (const i of pixels)
    for (let k = 0; k < 3; k += 1) mean[k] += lab[i * 3 + k] / pixels.length
  let spread = 0
  for (const i of pixels) spread += (lab[i * 3] - mean[0]) ** 2
  return { mean, uneven: Math.sqrt(spread / pixels.length) }
}

/** How much a pixel catches the eye: bright ones do, and those of a strong color. */
const catches = (lab: Float32Array, i: number) =>
  lab[i * 3] + Math.hypot(lab[i * 3 + 1], lab[i * 3 + 2]) * 0.6

/** The part of the picture that catches the eye at least as much as this does. */
const rivals = (strikes: Float32Array, one: number) => {
  let count = 0
  for (const other of strikes) if (other >= one) count += 1
  return count / strikes.length
}

/** How somebody stands out in the picture `all`, which is `bare` without them. */
const judge = (
  { x, y, wide, high }: Box,
  all: Pixels,
  bare: Pixels,
  lab: Float32Array,
  strikes: Float32Array,
) => {
  const body: number[] = []
  const ring: number[] = []
  const reach = OVER + AROUND
  const far = (at: number, middle: number, size: number) =>
    Math.abs(at + 0.5 - middle) - size / 2
  for (
    let v = Math.floor(y - high / 2 - reach);
    v < y + high / 2 + reach;
    v++
  ) {
    if (v < 0 || v >= HEIGHT) continue
    for (
      let u = Math.floor(x - wide / 2 - reach);
      u < x + wide / 2 + reach;
      u++
    ) {
      if (u < 0 || u >= WIDTH) continue
      const i = v * WIDTH + u
      const out = Math.max(far(u, x, wide), far(v, y, high))
      const isOther = farApart(all, bare, i) > CHANGED
      if (isOther && out < OVER) body.push(i)
      else if (!isOther) ring.push(i)
    }
  }
  const part = body.length / (wide * high)
  if (body.length < 4 || ring.length < 4) return { part, clear: 0 }
  const [own, around] = [sum(lab, body), sum(lab, ring)]
  const light = own.mean[0] - around.mean[0]
  const color = Math.hypot(
    own.mean[1] - around.mean[1],
    own.mean[2] - around.mean[2],
  )
  return {
    part,
    light,
    color,
    uneven: around.uneven,
    behind: around.mean[0],
    rivals: rivals(
      strikes,
      body.reduce((total, i) => total + catches(lab, i), 0) / body.length,
    ),
    clear: Math.hypot(light, color) / (EVEN + around.uneven),
  }
}

/** One step of a fight, in each of these ways of showing foes. */
const look = (ways: readonly string[]) => {
  if (!now.film) throw new Error("There is no film")
  const { app, game, draw } = now.film
  const { screen } = game
  if (screen.name !== "run") return []
  const { run } = screen
  const { foes } = run.rooms[run.at]
  const [layer] = partsOf(app.stage, ["foes"])
  const places = (one: {
    x: number
    y: number
    width: number
    height: number
  }): Box => {
    const at = layer.toGlobal({ x: one.x, y: one.y - one.height / 2 })
    const to = layer.toGlobal({ x: one.x + one.width, y: one.y })
    const size = (to.x - at.x) / one.width
    const small = WIDTH / app.screen.width
    return {
      x: at.x * small,
      y: at.y * small,
      wide: one.width * size * small,
      high: one.height * size * small,
    }
  }
  const partIn = ({ x, y, wide, high }: Box) => {
    const along = (at: number, size: number, most: number) =>
      Math.max(0, Math.min(at + size / 2, most) - Math.max(at - size / 2, 0)) /
      size
    return along(x, wide, WIDTH) * along(y, high, HEIGHT)
  }
  return ways.flatMap((way) => {
    chooseClearWay(way)
    draw()
    const all = takePicture()
    const lab = toLab(all)
    const noFoes = takePicture(partsOf(app.stage, ["foes", "foes over"]))
    const noSparks = takePicture(partsOf(app.stage, ["sparks"]))
    // All that is neither a foe nor the hero.
    const bare = takePicture(partsOf(app.stage, ["foes", "foes over", "hero"]))
    const rest = toLab(bare)
    const strikes = new Float32Array(WIDTH * HEIGHT).map((_, i) =>
      catches(rest, i),
    )
    const hero = { way, who: "the hero", mood: run.hero.move ?? "" }
    const heroBox = places(run.hero)
    const seen = foes.map((foe) => {
      const box = places(foe)
      const isIn = partIn(box) >= LEAST_IN
      const who = { way, who: foe.kind, id: foe.id, mood: foe.mood as string }
      if (!isIn) {
        // So far from the middle, in screens.
        const away = Math.max(
          Math.abs(box.x / WIDTH - 0.5),
          Math.abs(box.y / HEIGHT - 0.5),
        )
        return { ...who, isIn, away }
      }
      let covered = 0
      let count = 0
      for (
        let v = Math.ceil(box.y - box.high / 2);
        v < box.y + box.high / 2;
        v++
      )
        for (
          let u = Math.ceil(box.x - box.wide / 2);
          u < box.x + box.wide / 2;
          u++
        ) {
          if (u < 0 || v < 0 || u >= WIDTH || v >= HEIGHT) continue
          count += 1
          if (farApart(all, noSparks, v * WIDTH + u) > CHANGED * 3) covered += 1
        }
      return {
        ...who,
        isIn,
        covered: covered / Math.max(1, count),
        moving: Math.hypot(foe.x - foe.wasX, foe.y - foe.wasY) * SCALE,
        ...judge(box, all, noFoes, lab, strikes),
      }
    })
    return [
      {
        ...hero,
        isIn: true,
        ...judge(heroBox, noFoes, bare, toLab(noFoes), strikes),
      },
      ...seen,
    ]
  })
}

const middle = (list: readonly number[]) =>
  [...list].sort((a, b) => a - b)[list.length >> 1]

/**
 * What a frame costs in each way, on the step that is shown: the milliseconds of its
 * script, those until the picture is there, and how often it asks for something to be drawn.
 */
const cost = (ways: readonly string[], times: number) => {
  if (!now.film) return []
  const { app, draw, game } = now.film
  const gl = app.canvas.getContext("webgl2")
  if (!gl) return []
  const real = gl.drawElements.bind(gl)
  let draws = 0
  gl.drawElements = (...all) => {
    draws += 1
    real(...all)
  }
  const pixel = new Uint8Array(4)
  const all = ways.map((way) => ({
    way,
    script: [] as number[],
    whole: [] as number[],
    draws: 0,
  }))
  // In turns, so that whatever else the computer does falls on all of them.
  for (let i = 0; i < times; i += 1) {
    for (const one of all) {
      chooseClearWay(one.way)
      draws = 0
      const from = performance.now()
      draw()
      one.script.push(performance.now() - from)
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      one.whole.push(performance.now() - from)
      one.draws = draws
    }
  }
  const { screen } = game
  const foes =
    screen.name === "run" ? screen.run.rooms[screen.run.at].foes.length : 0
  return all.map(({ way, script, whole, draws: asked }) => ({
    way,
    foes,
    "script, ms": middle(script).toFixed(2),
    "until it is there, ms": middle(whole).toFixed(1),
    draws: asked,
  }))
}

/** As small as it is on a phone, or in the corner of one's eye, and as blurred. */
const GLANCE = { width: 320, height: 180, blur: 1 }
const LABEL = 14
/** It is shown larger on the sheet, where that shows nothing more. */
const LARGER = 2
/** So many of its pixels apart are the marks along its edges, to tell a place by. */
const MARKS = 40
/** What gives way to somebody behind it takes a few frames to do so. */
const FRAMES = 4

/**
 * One moment as it is seen in one look, and who is really there: for `--glance`.
 * Those that are hidden behind others count too.
 */
const glance = async (way: string) => {
  if (!now.film) throw new Error("There is no film")
  const { app, game, draw, settle } = now.film
  const { screen } = game
  if (screen.name !== "run") return null
  chooseClearWay(way)
  await settle()
  for (let i = 0; i < FRAMES; i += 1) draw()
  const { width, height, blur } = GLANCE
  const small = document.createElement("canvas")
  Object.assign(small, { width, height })
  const paper = small.getContext("2d")
  if (!paper) return null
  paper.imageSmoothingQuality = "high"
  paper.filter = `blur(${blur}px)`
  paper.drawImage(app.canvas, 0, 0, width, height)
  const [layer] = partsOf(app.stage, ["foes"])
  const { run } = screen
  const size = width / app.screen.width
  const there = run.rooms[run.at].foes.flatMap((foe) => {
    const at = layer.toGlobal({ x: foe.x, y: foe.y - foe.height / 2 })
    const [x, y] = [Math.round(at.x * size), Math.round(at.y * size)]
    const isIn = x > 4 && y > 4 && x < width - 4 && y < height - 4
    return isIn ? [{ kind: foe.kind, mood: foe.mood, x, y }] : []
  })
  return { picture: small.toDataURL("image/png"), there }
}

/** Lays such moments side by side, with nothing but a number. */
const sheetOf = async (pictures: readonly string[], across: number) => {
  const [width, height] = [GLANCE.width * LARGER, GLANCE.height * LARGER]
  const paper = document.createElement("canvas")
  paper.width = across * width
  paper.height = Math.ceil(pictures.length / across) * (height + LABEL)
  const pen = paper.getContext("2d")
  if (!pen) return ""
  pen.fillStyle = "#fff"
  pen.font = `${LABEL - 3}px sans-serif`
  for (const [i, src] of pictures.entries()) {
    const image = Object.assign(new Image(), { src })
    await image.decode()
    const x = (i % across) * width
    const y = Math.floor(i / across) * (height + LABEL)
    pen.drawImage(image, x, y + LABEL, width, height)
    for (let mark = MARKS; mark < GLANCE.width; mark += MARKS) {
      pen.fillText(String(mark), x + mark * LARGER - 8, y + LABEL - 3)
      if (mark < GLANCE.height)
        pen.fillText(String(mark), x + 2, y + LABEL + mark * LARGER + 4)
    }
    pen.fillText(String(i + 1), x + 3, y + LABEL - 3)
  }
  return paper.toDataURL("image/jpeg", 0.93)
}

Object.assign(globalThis, {
  cost,
  glance,
  sheetOf,
  goOn: (steps: number) => now.film?.goOn(steps),
  names: Object.keys(fightScenes),
  begin: async (name: string) => {
    // With all that any way needs, as it has longer for that in the game.
    chooseClearWay("b")
    now.film = await film({ ...fightScenes[name](), paints: 12000 }, false)
    now.film.holdStill()
    return now.film.steps
  },
  /** Goes on by so many steps, and looks. Ends when nobody is left to be found. */
  look: async (steps: number, ways: readonly string[]) => {
    now.film?.goOn(steps)
    await now.film?.settle()
    return look(ways)
  },
  picture: async (way: string) => {
    if (!now.film) return ""
    chooseClearWay(way)
    await now.film.settle()
    now.film.draw()
    now.film.app.render()
    return now.film.app.canvas.toDataURL("image/jpeg", 0.92)
  },
})
