import { Container, Graphics } from "pixi.js"
import { line, wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { createPart, preloadGlass } from "@/src/draw/glass/part"
import type { Glass } from "@/src/draw/glass/paintPart"
import { box, ellipse } from "@/src/draw/glass/shapes"

type BarLook = Readonly<{
  /** Of one pane. */
  width: number
  height: number
  /** How many panes it has at most. */
  most: number
  colors: readonly string[]
  /** Its shade and its light. */
  glow: Readonly<{ deep: string; high: string }>
}>

type Bar = Readonly<{
  view: Container
  /** Has it painted before all that was wanted until now. */
  prepare: () => void
  /** `count` is how many panes it has now, or parts of one, and `part` how full they are. */
  /** `open` is how much of that could go just now, which shines then. */
  draw: (count: number, part: number, seconds: number, open?: number) => void
}>

/** The more health, the longer, so that each upgrade is seen in it: the last pane is cut. */
export const panesFor = (health: number, most: number) =>
  Math.min(most, 1.2 + health / 16)

const RIM = 9
const LOST = "#ffe9c9"
/** What could go now has the light of a lord that lies open. */
const SHINE = "#ffdc7a"
const SHINE_EDGE = "#fff8dc"
const LEAD = "#120e24"
const GOLD = ["#b08434", "#c89a3c", "#9a7230"]
/** What was lost stays pale for a moment, and then falls quickly. */
const WAIT_SECONDS = 0.35
const FALL_SPEED = 0.7
const GLARE_SECONDS = 0.09

/** How far the gold at its ends reaches. */
const CAP = 23

/** The gold at its right end, round as the head of a bolt, with a stone in it. */
const capOf = (height: number): Glass => {
  const top = -RIM - 2
  const bottom = height + RIM + 2
  const middle = height / 2
  return [
    {
      points: [
        [-2, top],
        [9, top],
        [18, top + 7],
        [CAP, middle - 8],
        [CAP, middle + 8],
        [18, bottom - 7],
        [9, bottom],
        [-2, bottom],
      ].flat(),
      colors: ["#d8a040"],
      light: 0.95,
      outer: 5,
      painted: { deep: "#6a3a24", high: "#ffe9a0", round: 11, depth: 0.7 },
    },
    {
      points: ellipse(10, middle, 6.5, 8, 14),
      colors: ["#4fc4c0"],
      light: 1.15,
      outer: 3,
      painted: { deep: "#1c5a7a", high: "#d8fff0", round: 6 },
    },
  ]
}

/**
 * Panes in a row, lit from the left to where it ends. All that it may ever have
 * are painted as the game begins, so that it is there when a run is.
 */
export const createBar = ({
  width,
  height,
  most,
  colors,
  glow,
}: BarLook): Bar => {
  const long = width * most
  const flat = {
    isSharp: true,
    cut: strips(0, width),
    inner: 3.4,
    points: box(0, 0, long, height),
  }
  // As round as a rod of glass: light along its upper side, and shade along the lower
  const litGlass: Glass = [
    {
      ...flat,
      colors,
      light: 1.12,
      painted: {
        ...glow,
        round: height * 0.45,
        depth: 0.5,
        strokes: [
          wash([0, height * 0.9, long, height * 0.9], height * 0.36, 0.4),
          line([4, height * 0.22, long - 4, height * 0.22], height * 0.13, {
            paint: "light",
            strength: 0.3,
          }),
        ],
      },
    },
  ]
  const groundGlass: Glass = [
    {
      points: box(-RIM, -RIM, long + RIM * 2, height + RIM * 2),
      colors: GOLD,
      isSharp: true,
      light: 0.85,
      cut: strips(0, width * 2.4),
      outer: 3,
    },
    { ...flat, colors: ["#2a2452", "#322a5c", "#241f4a"], light: 0.5 },
  ]
  const endGlass = capOf(height)
  const lit = createPart(litGlass)
  const ground = createPart(groundGlass)
  const end = createPart(endGlass)
  const start = createPart(endGlass)
  start.view.scale.x = -1
  // They are only seen until the glass is painted.
  const rim = RIM + 3
  const night = new Graphics()
  for (const [far, color] of [
    [rim, LEAD],
    [RIM, GOLD[2]],
    [3, LEAD],
    [0, "#1c1a40"],
  ] as const) {
    night.rect(-far, -far, long + far * 2, height + far * 2).fill(color)
  }
  const plain = new Graphics().rect(0, 0, long, height).fill(colors[0])

  const back = new Container({ children: [night, ground.view] })
  const front = new Container({ children: [plain, lit.view] })
  const backMask = new Graphics()
  const frontMask = new Graphics()
  back.mask = backMask
  front.mask = frontMask
  const lost = new Graphics()
  const lead = new Graphics()
  const shine = new Graphics()
  const edge = new Graphics().rect(-2, 0, 4, height).fill("#fff6dc")
  const view = new Container({
    children: [
      back,
      backMask,
      lost,
      front,
      frontMask,
      lead,
      shine,
      edge,
      start.view,
      end.view,
    ],
  })
  let shownCount = 0
  let last = -1
  let before = 0
  let waits = 0
  let glares = 0
  return {
    view,
    prepare: () => preloadGlass([litGlass, groundGlass, endGlass], "next"),
    draw(count, part, seconds, open = 0) {
      const now = Math.max(0, Math.min(1, part))
      const across = count * width
      if (count !== shownCount) {
        shownCount = count
        last = -1
        backMask.clear().rect(-rim, -rim, across + rim, height + rim * 2)
        backMask.fill("#ffffff")
        lead.clear()
        for (let pane = 1; pane < count; pane += 1) {
          lead.rect(pane * width - 1.5, 0, 3, height)
        }
        lead.fill(LEAD)
        end.view.x = across
      }
      if (last < 0) before = now
      else if (now < last - 0.001) {
        waits = WAIT_SECONDS
        glares = GLARE_SECONDS
      }
      last = now
      waits -= seconds
      glares -= seconds
      if (waits <= 0) before -= FALL_SPEED * seconds
      before = Math.max(now, before)
      lit.flash(glares > 0)
      frontMask
        .clear()
        .rect(0, 0, across * now, height)
        .fill("#ffffff")
      lost.clear()
      if (before > now) {
        lost.rect(across * now, 0, across * (before - now), height).fill(LOST)
      }
      shine.clear()
      if (open > 0 && now > 0) {
        const wide = across * Math.min(now, open)
        const from = across * now - wide
        shine.rect(from, 0, wide, height).fill({ color: SHINE, alpha: 0.9 })
        shine.rect(from, -4, wide, height + 8)
        shine.stroke({ color: SHINE_EDGE, width: 4 })
      }
      edge.x = across * now
      edge.visible = now > 0 && now < 0.985
    },
  }
}
