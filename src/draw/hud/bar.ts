import { Container, Graphics } from "pixi.js"
import { strips } from "@/src/draw/glass/cuts"
import { createPart, preloadGlass } from "@/src/draw/glass/part"
import type { Glass } from "@/src/draw/glass/paintPart"
import { box } from "@/src/draw/glass/shapes"

type BarLook = Readonly<{
  /** Of one pane. */
  width: number
  height: number
  /** How many panes it has at most. */
  most: number
  colors: readonly string[]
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

/** The end of the frame. */
const arrowOf = (height: number) => {
  const top = -RIM - 2
  const bottom = height + RIM + 2
  return [0, top, 9, top, 26, height / 2, 9, bottom, 0, bottom]
}

/**
 * Panes in a row, lit from the left to where it ends. All that it may ever have
 * are painted as the game begins, so that it is there when a run is.
 */
export const createBar = ({ width, height, most, colors }: BarLook): Bar => {
  const long = width * most
  const flat = {
    isSharp: true,
    cut: strips(0, width),
    inner: 3.4,
    points: box(0, 0, long, height),
  }
  const litGlass: Glass = [{ ...flat, colors, light: 1.12 }]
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
  const endGlass: Glass = [
    {
      points: arrowOf(height),
      colors: ["#ffcf5a"],
      isSharp: true,
      light: 0.95,
      outer: 5,
    },
  ]
  const lit = createPart(litGlass)
  const ground = createPart(groundGlass)
  const end = createPart(endGlass)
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
  end.view.addChildAt(
    new Graphics()
      .poly(arrowOf(height))
      .fill(GOLD[1])
      .stroke({ color: LEAD, width: 5, join: "round" }),
    0,
  )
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
