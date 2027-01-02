import {
  CanvasSource,
  Container,
  Mesh,
  MeshGeometry,
  type PointData,
  Texture,
} from "pixi.js"
import { mix } from "../between"
import { sendSoon } from "./uploads"

/** One line across a streak: at a blade, from its tip to its hilt. */
type Edge = Readonly<{ outer: PointData; inner: PointData }>

export type StreakLook = Readonly<{
  colors: readonly string[]
  /** It thins out towards the outside, 0, or towards its middle, 0.5. */
  taper: number
  /** How much of the way to the inside it is wide, where it is widest. */
  width: number
}>

type Streaks = Readonly<{
  view: Container
  /** The next edges go into a new streak. */
  begin: (look: StreakLook) => void
  /** The streak goes on to here. */
  add: (edge: Edge) => void
  /** The newest one blazes up where it has got to now: that is where the blade has hit. */
  blaze: (much: number) => void
  step: () => void
  /** What came in the last step is seen as far as it has got by now. */
  draw: (alpha: number) => void
  clear: () => void
}>

type Streak = {
  look: StreakLook
  edges: Edge[]
  /** How many of them came in the last step. */
  fresh: number
  /** Steps since the last edge came. */
  age: number
  mesh: Ribbon
  /** Where it blazes, by the number of an edge, and how much. */
  blaze: Readonly<{ at: number; much: number }> | null
}

/** So many edges to both sides of a blaze are a part of it, and so far it sticks out. */
const BLAZE_EDGES = 3.2
const BLAZE_OUT = 0.5

/** A pane goes from one edge to the next but one. */
const EDGES_PER_PANE = 2
/** It hangs whole for a moment, and then runs after the blade and thins out. */
const HOLD_STEPS = 2
const LEAVING_STEPS = 7
const LONGEST = HOLD_STEPS + LEAVING_STEPS
/** More than any swing leaves. */
const MOST_EDGES = 64

/** The strip that all streaks are cut from: so many panes, side by side. */
const PANES = 4
const PANE = 64
/** The glow around the glass, as a part of how high the strip is. */
const MARGIN = 0.2
const LEAD = "#0d0817"

const between = (a: PointData, b: PointData, part: number) => ({
  x: mix(a.x, b.x, part),
  y: mix(a.y, b.y, part),
})

let strip: Texture | null = null

/** Paints the glass of all streaks, once. Without it they are plain. */
export const paintStreaks = () => {
  if (strip) return
  const canvas = document.createElement("canvas")
  canvas.width = PANES * PANE
  canvas.height = 128
  const context = canvas.getContext("2d")
  if (!context) return
  const high = canvas.height
  const top = high * MARGIN
  const deep = high - top * 2
  const glow = context.createLinearGradient(0, 0, 0, high)
  glow.addColorStop(0, "rgba(255, 255, 255, 0)")
  glow.addColorStop(MARGIN, "rgba(255, 255, 255, 0.36)")
  glow.addColorStop(1 - MARGIN, "rgba(255, 255, 255, 0.2)")
  glow.addColorStop(1, "rgba(255, 255, 255, 0)")
  context.fillStyle = glow
  context.fillRect(0, 0, canvas.width, high)
  for (let pane = 0; pane < PANES; pane += 1) {
    const left = pane * PANE
    const seen = [0.96, 0.84, 1, 0.9][pane]
    // Clearer towards the hilt: whoever stands behind it has to be seen.
    const glass = context.createLinearGradient(0, top, 0, top + deep)
    glass.addColorStop(0, `rgba(255, 255, 255, ${seen})`)
    glass.addColorStop(0.45, `rgba(255, 255, 255, ${seen * 0.8})`)
    glass.addColorStop(1, `rgba(236, 234, 248, ${seen * 0.3})`)
    context.clearRect(left, top, PANE, deep)
    context.fillStyle = glass
    context.fillRect(left, top, PANE, deep)
    // One edge of each pane catches the light.
    context.fillStyle = "rgba(255, 255, 255, 0.7)"
    context.fillRect(left + 9, top + 14, 5, deep - 34)
  }
  context.fillStyle = LEAD
  for (let pane = 0; pane <= PANES; pane += 1) {
    context.fillRect(pane * PANE - 3.5, top, 7, deep)
  }
  context.fillRect(0, top - 2, canvas.width, 8)
  context.fillRect(0, top + deep - 6, canvas.width, 8)
  strip = new Texture({
    source: new CanvasSource({
      resource: canvas,
      addressModeU: "repeat",
      autoGenerateMipmaps: true,
      // The first blow after a long rest would wait for it.
      autoGarbageCollect: false,
    }),
  })
  sendSoon([strip.source])
}

const createRibbon = () => {
  const positions = new Float32Array(MOST_EDGES * 4)
  const uvs = new Float32Array(MOST_EDGES * 4)
  const indices = new Uint32Array((MOST_EDGES - 1) * 6)
  for (let i = 0; i < MOST_EDGES; i += 1) {
    const along = i / EDGES_PER_PANE / PANES
    uvs.set([along, 0, along, 1], i * 4)
    if (i === MOST_EDGES - 1) break
    const at = i * 2
    indices.set([at, at + 1, at + 2, at + 1, at + 3, at + 2], i * 6)
  }
  const geometry = new MeshGeometry({ positions, uvs, indices })
  // By itself, Pixi would make a program for it, and that as the first blow falls.
  geometry.batchMode = "batch"
  const view = new Mesh({ geometry, texture: strip ?? Texture.WHITE })
  view.visible = false
  return { view, geometry, positions }
}
type Ribbon = ReturnType<typeof createRibbon>

/** Panes of light that a blade leaves behind. */
export const createStreaks = (): Streaks => {
  const spare = [createRibbon(), createRibbon(), createRibbon()]
  const view = new Container({ children: spare.map((ribbon) => ribbon.view) })
  let streaks: Streak[] = []

  const rest = (ribbon: Ribbon) => {
    ribbon.view.visible = false
    spare.push(ribbon)
  }

  const drawStreak = (
    { look, edges, fresh, age, mesh, blaze }: Streak,
    alpha: number,
  ) => {
    const { positions, geometry } = mesh
    const now = age === 0 ? 0 : age - 1 + alpha
    const leaving = Math.max(0, Math.min(1, (now - HOLD_STEPS) / LEAVING_STEPS))
    const last = edges.length - 1 - Math.floor(fresh * (1 - alpha))
    // Its start runs after its end, and all of it thins out.
    const gone = leaving ** 1.4 * last
    mesh.view.visible = last - gone > 0.5
    if (!mesh.view.visible) return
    for (let i = 0; i < MOST_EDGES; i += 1) {
      const at = Math.max(gone, Math.min(last, i))
      const { outer, inner } = edges[Math.round(at)]
      const part = (at - gone) / Math.max(1, last - gone)
      const wide = look.width * part ** 0.7 * (1 - 0.65 * leaving)
      const from = look.taper * (1 - wide)
      const more = (wide * MARGIN) / (1 - 2 * MARGIN)
      const a = between(outer, inner, from - more)
      const b = between(outer, inner, from + wide + more)
      if (blaze && blaze.much > 0) {
        const near = Math.exp(-(((at - blaze.at) / BLAZE_EDGES) ** 2))
        const out = -near * blaze.much * BLAZE_OUT * (1 - leaving)
        Object.assign(a, between(outer, inner, from - more + out))
      }
      const to = i * 4
      positions[to] = a.x
      positions[to + 1] = a.y
      positions[to + 2] = b.x
      positions[to + 3] = b.y
    }
    geometry.attributes.aPosition.buffer.update()
  }

  return {
    view,
    begin(look) {
      let mesh = spare.pop()
      if (!mesh) {
        const oldest = streaks.shift()
        mesh = oldest?.mesh ?? createRibbon()
      }
      mesh.view.tint = look.colors[0]
      streaks.push({ look, edges: [], fresh: 0, age: 0, mesh, blaze: null })
    },
    blaze(much) {
      const streak = streaks.at(-1)
      if (!streak || streak.age > 0) return
      streak.blaze = { at: streak.edges.length - 1, much }
    },
    add(edge) {
      const streak = streaks.at(-1)
      if (!streak || streak.edges.length === MOST_EDGES) return
      streak.edges.push(edge)
      streak.fresh += 1
      streak.age = 0
    },
    step() {
      for (const streak of streaks) {
        streak.age += 1
        streak.fresh = 0
      }
      streaks = streaks.filter(({ age, mesh }) => {
        if (age <= LONGEST) return true
        rest(mesh)
        return false
      })
    },
    draw(alpha) {
      for (const streak of streaks) {
        if (streak.edges.length > 1) drawStreak(streak, alpha)
      }
    },
    clear() {
      for (const { mesh } of streaks) rest(mesh)
      streaks = []
    },
  }
}
