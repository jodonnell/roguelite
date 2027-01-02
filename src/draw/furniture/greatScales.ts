import { Container, Graphics } from "pixi.js"
import type { Direction } from "@/src/sim/body"
import {
  flip,
  heftOf,
  himIn,
  PAN_ASIDE,
  PAN_HALF,
  panY,
  TRAVEL,
  sideOf,
  isWorthIt,
} from "@/src/sim/foes/hundredwightHeft"
import { LEAST_FALL } from "@/src/sim/furniture/greatScales"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { along, line, ring, round, spot, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { limb } from "../glass/shapes"
import { INK } from "../look"
import { ounce } from "../ounces"
import type { FurnitureLook } from "./figure"
import { createPlumbLine, RAIL } from "./plumbLine"

const SIDES = [-1, 1] as const
const MIDDLE = SCREEN_WIDTH / 2
/** Where the beam turns. */
const PIVOT = 236
/** So far it is turned when one pan is all the way down. */
const MOST_TURN = Math.asin(TRAVEL / PAN_ASIDE)
const HOOK_AT = 168
/** It comes so far down to whoever wants to hang from it. */
const LOWERED = 56
const BRASS = "#d8922c"
const BRASS_DEEP = "#7a2a50"
const BRASS_HIGH = "#ffe89a"
const IRON = "#3d4488"
const MOON = "#fff2b4"
const GOLD = "#ffcf5a"
const DANGER = "#ff3a1e"
/** How dark all of it is but the pans, while he is there: nothing may outshine him. */
const DIMMED = { brass: 0.62, iron: 0.5 }

const brass = (round = 10) => ({
  deep: BRASS_DEEP,
  high: BRASS_HIGH,
  round,
})

/** A wide dish that has been polished by all that ever lay in it. */
const LIP = [-PAN_HALF, 6, -100, 9, 0, 10, 100, 9, PAN_HALF, 6]
const pan: Glass = [
  {
    points: [
      -PAN_HALF - 8,
      0,
      PAN_HALF + 8,
      0,
      PAN_HALF - 2,
      18,
      150,
      36,
      70,
      48,
      0,
      51,
      -70,
      48,
      -150,
      36,
      -PAN_HALF + 2,
      18,
    ],
    colors: [BRASS],
    light: 0.84,
    outer: 6,
    painted: {
      ...brass(20),
      hatch: 0.12,
      strokes: [
        line(LIP, 4, { paint: "light" }),
        ...along([-150, 25, -70, 35, 0, 38, 70, 35, 150, 25], 11, (x, y, way) =>
          line(
            [
              x - Math.cos(way) * 6,
              y - 5,
              x,
              y + 5,
              x + Math.cos(way) * 6,
              y - 5,
            ],
            2.6,
            { strength: 0.6 },
          ),
        ),
      ],
    },
  },
]
/** The pan as nothing but light. */
const shine: Glass = [
  {
    points: [
      -PAN_HALF - 4,
      -2,
      PAN_HALF + 4,
      -2,
      PAN_HALF - 4,
      9,
      -PAN_HALF + 4,
      9,
    ],
    isSharp: true,
    colors: ["#ffffff"],
    light: 1.6,
    outer: 0,
    painted: { deep: "#ffffff", high: "#ffffff", relief: 0 },
  },
]

const beam: Glass = [
  {
    points: [
      -PAN_ASIDE - 20,
      -4,
      -180,
      -13,
      -70,
      -30,
      0,
      -42,
      70,
      -30,
      180,
      -13,
      PAN_ASIDE + 20,
      -4,
      PAN_ASIDE + 20,
      13,
      170,
      15,
      0,
      26,
      -170,
      15,
      -PAN_ASIDE - 20,
      13,
    ],
    colors: [BRASS, "#e6a83c"],
    light: 0.82,
    outer: 7,
    inner: 3,
    cut: strips(0, 118),
    painted: {
      ...brass(14),
      strokes: [
        line([-230, 2, -90, -8, 0, -14, 90, -8, 230, 2], 4, {
          paint: "light",
        }),
        wash([-230, 12, 0, 20, 230, 12], 7, 0.4),
      ],
    },
  },
  ...SIDES.map((side) => ({
    points: round(side * PAN_ASIDE, 5, 15),
    colors: [IRON],
    outer: 5,
    painted: {
      deep: "#1e1458",
      high: "#b8d0ff",
      strokes: [spot(round(side * PAN_ASIDE, 5, 4), "ink")],
    },
  })),
]

/** It says how hard somebody has come down. */
const pointer: Glass = [
  {
    points: [-6, 0, -3, 92, 0, 112, 3, 92, 6, 0],
    isSharp: true,
    colors: [MOON],
    light: 1.3,
    outer: 4.5,
    painted: { deep: "#d08a5a", high: "#fffbe0", round: 5 },
  },
]
const dial: Glass = [
  {
    points: [
      ...ring(0, 0, 134, 134, 0.42, Math.PI - 0.42),
      ...ring(0, 0, 92, 92, Math.PI - 0.42, 0.42),
    ],
    isSharp: true,
    colors: ["#2f4a9a", "#3a5cb0", "#2f4a9a"],
    light: 0.56,
    outer: 5,
    inner: 2.4,
    cut: (x) => Math.floor((x + 400) / 62),
    painted: {
      deep: "#1c1450",
      high: "#8ac0ff",
      round: 8,
      strokes: along(
        ring(0, 0, 122, 122, 0.5, Math.PI - 0.5),
        13,
        (x, y, _w, i) =>
          line(
            [x, y, x * (i % 3 ? 0.93 : 0.86), y * (i % 3 ? 0.93 : 0.86)],
            i % 3 ? 2.4 : 4,
            { paint: MOON },
          ),
      ),
    },
  },
]
/** The hub that the beam turns on: the moon again, full. */
const hub: Glass = [
  {
    points: round(0, 0, 34),
    colors: [MOON],
    light: 1.25,
    outer: 6,
    painted: {
      deep: "#c88ab0",
      high: "#fffbe0",
      round: 16,
      strokes: [
        line([-14, 7, -5, 12, 4, 7], 2.6, { strength: 0.6 }),
        line([-16, -4, -11, -1, -6, -4], 2.6, { strength: 0.6 }),
        line([2, -4, 7, -1, 12, -4], 2.6, { strength: 0.6 }),
      ],
    },
  },
]

const PILLAR_TO = 780
const pillar: Glass = [
  {
    points: [
      -15,
      0,
      15,
      0,
      17,
      300,
      24,
      470,
      46,
      PILLAR_TO - PIVOT,
      -46,
      PILLAR_TO - PIVOT,
      -24,
      470,
      -17,
      300,
    ],
    colors: [IRON, "#3c4a90"],
    light: 0.46,
    outer: 6,
    inner: 3,
    cut: (_, y) => Math.floor(y / 124),
    painted: {
      deep: "#1c1450",
      high: "#9ab8ff",
      round: 11,
      strokes: [line([-7, 20, -8, 280, -13, 470], 3, { paint: "light" })],
    },
  },
]
/** Under the perch it goes on to the floor, where nobody has ever moved it. */
const foot: Glass = [
  {
    points: limb([0, 0, 0, 90, 0, 178], [30, 26, 46]),
    colors: [IRON],
    light: 0.42,
    outer: 6,
    painted: { deep: "#1c1450", high: "#9ab8ff", round: 13 },
  },
]

const LINK = 26
/** Three chains from the end of the beam to the rim of the pan. */
const drawChains = (g: Graphics, end: { x: number; y: number }, y: number) => {
  g.clear()
  for (const to of [-PAN_HALF + 8, PAN_HALF - 8]) {
    const [right, down] = [to, y - end.y]
    const long = Math.hypot(right, down)
    const [ax, ay] = [right / long, down / long]
    g.moveTo(end.x, end.y).lineTo(end.x + right, y)
    g.stroke({ color: INK, width: 7 })
    for (let at = 6; at < long - 8; at += LINK) {
      g.moveTo(end.x + ax * at, end.y + ay * at)
      g.lineTo(end.x + ax * (at + LINK - 9), end.y + ay * (at + LINK - 9))
    }
    g.stroke({ color: INK, width: 11, cap: "round" })
    for (let at = 6; at < long - 8; at += LINK) {
      g.moveTo(end.x + ax * at, end.y + ay * at)
      g.lineTo(end.x + ax * (at + LINK - 9), end.y + ay * (at + LINK - 9))
    }
    g.stroke({ color: "#c9922e", width: 7, cap: "round" })
    // The hole in each link, by which it holds on to the next.
    for (let at = 8; at < long - 10; at += LINK) {
      g.moveTo(end.x + ax * at, end.y + ay * at)
      g.lineTo(end.x + ax * (at + LINK - 13), end.y + ay * (at + LINK - 13))
    }
    g.stroke({ color: INK, width: 2.4, cap: "round" })
  }
}

const THREAT_HEIGHT = 230
const THREAT_BANDS = 23
/** The air over a pan that he will come down in: the redder, the nearer to it. */
const drawThreat = () => {
  const g = new Graphics()
  const high = THREAT_HEIGHT / THREAT_BANDS
  for (let i = 0; i < THREAT_BANDS; i += 1) {
    const half = PAN_HALF - 6 - i * 3
    const alpha = 0.34 * (1 - i / THREAT_BANDS) ** 1.6
    g.rect(-half, -(i + 1) * high, half * 2, high).fill({
      color: DANGER,
      alpha,
    })
  }
  return g
}

/** The end of the line on which the moon hangs, with nobody on it. */
const drawHook = (g: Graphics, from: number, x: number, low: number) => {
  const at = HOOK_AT + low
  g.moveTo(from, RAIL).lineTo(x, at - 22)
  g.stroke({ color: INK, width: 9 })
  g.moveTo(from, RAIL).lineTo(x, at - 22)
  g.stroke({ color: "#ffe9b8", width: 4 })
  g.circle(from, RAIL, 13).fill(INK).circle(from, RAIL, 8).fill("#e8a838")
  for (const [color, width] of [
    [INK, 14],
    ["#ffc94a", 7],
  ] as const) {
    g.moveTo(x, at - 22).arc(x, at - 6, 16, -Math.PI / 2, 2.6)
    g.stroke({ color, width, cap: "round" })
  }
}

/** The little ones in the other pan, who try to lift him, and never have. */
const TRYING = [
  [-74, 0],
  [-24, 9],
  [30, 4],
  [82, 14],
] as const

/** How strongly the hero would come down now, from 0 to 1. */
const promiseOf = (run: Run, side: Direction, y: number): number => {
  const { hero } = run
  const him = himIn(run)
  if (!him || hero.isGrounded || !isWorthIt(him, side)) return 0
  const aside = Math.abs(hero.x - MIDDLE - side * PAN_ASIDE)
  if (aside > PAN_HALF || hero.y > y) return 0
  const fall = y - Math.min(heftOf(him).top, hero.y)
  return Math.min(1, fall / LEAST_FALL)
}

/** So much of its light a thing keeps: of its blue a little more, as in the dark. */
const shadeOf = (part: number) => {
  const shade = Math.round(255 * part)
  return (shade << 16) | (shade << 8) | Math.round(mix(255, shade, 0.85))
}

/** The pan that he will come down in, as soon as that is seen. */
const threatenedBy = (run: Run): Direction | null => {
  const him = himIn(run)
  if (!him || him.safeSteps > 0) return null
  const { side, isUp, beside } = heftOf(him)
  if (him.attack === "leap" && him.mood === "windup")
    return beside === null ? flip(side) : sideOf(run.hero.x)
  if (him.mood !== "strike" || !isUp || beside !== null) return null
  return ["leap", "hang", "heave"].includes(him.attack) ? side : null
}

export const greatScales: FurnitureLook = {
  glasses: [pan, shine, beam, pointer, dial, hub, pillar, foot, ounce("wide")],
  create(piece) {
    const chains = SIDES.map(() => new Graphics())
    /** Where they were drawn last. */
    const hangs = ["", ""]
    const shines = SIDES.map(() => {
      const light = createPart(shine).view
      light.alpha = 0
      return light
    })
    const threats = SIDES.map(drawThreat)
    const dishes = SIDES.map(
      (_, i) =>
        new Container({
          children: [threats[i], createPart(pan).view, shines[i]],
        }),
    )
    const arm = new Container({ children: [createPart(beam).view] })
    const needle = createPart(pointer).view
    const post = createPart(pillar).view
    const under = createPart(foot).view
    under.position.set(MIDDLE, PILLAR_TO + 4)
    const face = createPart(dial).view
    const boss = createPart(hub).view
    for (const one of [arm, needle, post, face, boss]) {
      one.position.set(MIDDLE, PIVOT)
    }
    const rail = new Graphics()
      .rect(MIDDLE - 730, RAIL - 6, 1460, 12)
      .fill(INK)
      .rect(MIDDLE - 726, RAIL - 3, 1452, 6)
      .fill("#b87a2a")
    const hook = new Graphics()
    const plumbLine = createPlumbLine()
    let hookX = MIDDLE
    let wasHookX = MIDDLE
    /** From 0 to 1, as the hook comes down to his hands. */
    let low = 0
    const crowd = TRYING.map(() => {
      const one = createPart(ounce("wide")).view
      one.scale.set(0.9)
      return one
    })
    const view = new Container({
      children: [
        rail,
        plumbLine.view,
        hook,
        under,
        post,
        face,
        needle,
        ...chains,
        arm,
        boss,
        ...dishes,
        ...crowd,
      ],
    })
    /** From 0 to 1, as he comes and goes. */
    let dim = 1
    /** They tremble for a while after something has come down. */
    let shake = 0
    let time = 0
    let wasTurn = piece.turn
    const glow = [0, 0]
    /** How hard it was, as the needle still tells for a while. */
    let swing = 0
    let speed = 0
    return {
      view,
      step(run) {
        if (run.freeze > 0) return
        time += 1
        shake *= 0.9
        speed += (piece.turn - swing) * 0.12
        speed *= 0.82
        swing += speed
        wasTurn = piece.turn
        wasHookX = hookX
        const him = himIn(run)
        dim = mix(dim, him ? 1 : 0, 0.05)
        const isHanging = him?.attack === "hang" && him.mood !== "rest"
        // It rolls to where he wants it, and back over the middle.
        const wanted = isHanging ? him.x : MIDDLE
        low = mix(low, isHanging ? 1 : 0, 0.12)
        hookX += (wanted - hookX) * (isHanging ? 0.3 : 0.05)
        SIDES.forEach((side, i) => {
          const wanted = promiseOf(run, side, panY(piece, side))
          glow[i] = mix(glow[i], wanted, 0.35)
        })
      },
      told({ what }) {
        if (what === "slams") shake = 1
        if (what === "dips") shake = Math.max(shake, 0.35)
      },
      draw(run, alpha) {
        for (const one of [arm, boss, rail, hook, ...chains]) {
          one.tint = shadeOf(mix(1, DIMMED.brass, dim))
        }
        for (const one of [post, under, face]) {
          one.tint = shadeOf(mix(1, DIMMED.iron, dim))
        }
        const turn = mix(wasTurn, piece.turn, alpha)
        const angle = turn * MOST_TURN
        const tremble = Math.sin((time + alpha) * 1.7) * shake
        arm.rotation = angle + tremble * 0.012
        needle.rotation = -swing * 0.8
        plumbLine.draw(run, alpha)
        // Plumb has taken its place.
        hook.visible = run.ending !== "won" && !plumbLine.isUsed(run)
        hook.clear()
        const x = mix(wasHookX, hookX, alpha)
        const sway = Math.sin((time + alpha) / 23) * 5
        drawHook(hook, x, x + sway, low * LOWERED)
        const threatened = threatenedBy(run)
        SIDES.forEach((side, i) => {
          const y = panY(piece, side)
          const x = MIDDLE + side * PAN_ASIDE
          dishes[i].position.set(x, y)
          dishes[i].rotation = tremble * 0.014 * side
          const reach = PAN_ASIDE * Math.cos(angle)
          const end = {
            x: MIDDLE + side * reach,
            y: PIVOT + side * PAN_ASIDE * Math.sin(angle) + 6,
          }
          const g = chains[i]
          // They have many links, and hang still most of the time.
          const place = `${turn.toFixed(4)} ${y.toFixed(1)}`
          if (hangs[i] !== place)
            drawChains(g, { x: end.x - x, y: end.y }, y + 4)
          hangs[i] = place
          g.x = x
          const isRed = threatened === side
          const beat = 0.75 + Math.sin(time * 0.5) * 0.25
          shines[i].tint = isRed ? DANGER : GOLD
          // Red has to cover the gold of the pan, or it would be a warmer gold.
          shines[i].blendMode = isRed ? "normal" : "add"
          shines[i].alpha = isRed ? beat : glow[i] ** 2
          threats[i].visible = isRed
          threats[i].alpha = beat
        })
        const him = himIn(run)
        const isWaking = him?.attack === "wake" || him?.attack === ""
        crowd.forEach((one, i) => {
          one.visible = isWaking && !!him
          if (!him || !one.visible) return
          const side = flip(heftOf(him).side)
          const [aside, late] = TRYING[i]
          // One after the other they jump as high as they can.
          const beat = ((time + alpha - late * 2) % 62) / 24
          const hop = beat > 0 && beat < 1 ? Math.sin(beat * Math.PI) * 58 : 0
          one.position.set(
            MIDDLE + side * PAN_ASIDE + aside,
            panY(piece, side) - 17 - hop,
          )
          one.scale.set(0.9, 0.9 + (hop ? 0.08 : 0))
        })
      },
    }
  },
}
