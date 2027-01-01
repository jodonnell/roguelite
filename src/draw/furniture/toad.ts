import { Container } from "pixi.js"
import {
  HEAD,
  KNEE,
  MOUTH,
  TONGUE_LENGTH,
  WAKE_STEPS,
} from "@/src/sim/furniture/toad"
import { mix } from "../between"
import { shards, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box, limb } from "../glass/shapes"
import { oval } from "../things/shapes"
import { withEyes } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const SKIN = ["#5f8a4a", "#6b9652", "#547c44", "#789f58"]
const PALE = ["#b8b878", "#c4c486", "#aaac6c"]
const VEST = ["#6a5a9c", "#7666a8", "#5e508e"]

/** He looks to the left. All is measured from the middle of his feet. */
const trunk: Glass = [
  // The cushion he was given, once: it is a toadstool by now.
  {
    points: [
      -300, 0, -330, -40, -230, -86, 0, -100, 230, -86, 330, -40, 300, 0,
    ],
    colors: ["#8a6a98", "#7a5c8a", "#9676a4"],
    light: 0.5,
    outer: 7,
    cut: (x) => Math.floor((x + 400) / 62),
  },
  {
    points: [
      -210, -70, -250, -180, -230, -300, -120, -390, 80, -400, 220, -330, 292,
      -190, 280, -60, 120, -40, -100, -40,
    ],
    colors: SKIN,
    light: 0.52,
    outer: 8,
    cut: shards(92, 5),
  },
  // His best waistcoat, for the day
  {
    points: [
      -190, -70, -226, -180, -196, -286, -90, -330, 40, -290, 70, -170, 40, -60,
      -80, -44,
    ],
    colors: PALE,
    light: 0.54,
    outer: 6,
    cut: strips(Math.PI / 2, 44),
  },
  {
    points: [
      70, -350, 190, -310, 250, -190, 236, -70, 60, -52, 20, -160, 8, -290,
    ],
    colors: VEST,
    light: 0.52,
    outer: 6,
    cut: strips(0.25, 46),
  },
  ...[-250, -190, -130].map((y, i): Shape => ({
    points: oval(36 - i * 2, y, 11),
    colors: ["#e0b04a"],
    light: 0.72,
    outer: 4,
  })),
  // The leg that he has crossed over the other for ninety years
  {
    points: [
      200,
      -40,
      230,
      -150,
      130,
      -190,
      0,
      -160,
      -160,
      -150,
      KNEE.from + 26,
      -168,
      KNEE.from + 4,
      -130,
      KNEE.from + 40,
      -96,
      -220,
      -72,
      -60,
      -50,
      60,
      -20,
    ],
    colors: SKIN,
    light: 0.56,
    outer: 7,
    cut: shards(76, 2),
  },
  {
    points: [
      KNEE.from + 26,
      -112,
      KNEE.from + 10,
      -60,
      KNEE.from - 6,
      -18,
      KNEE.from - 22,
      0,
      KNEE.from + 110,
      0,
      KNEE.from + 84,
      -30,
      KNEE.from + 90,
      -100,
    ],
    colors: SKIN,
    light: 0.54,
    outer: 7,
    cut: (_, y) => Math.floor(y / 34),
  },
  {
    points: box(KNEE.from + 6, -KNEE.high + 13, KNEE.to - KNEE.from - 12, 20),
    colors: SKIN,
    isSharp: true,
    light: 0.6,
    outer: 5,
    cut: strips(0, 52),
  },
  lip(KNEE.from, KNEE.to, -KNEE.high + 1),
  // Moss, where he hasn't moved
  {
    points: [
      150, -372, 196, -350, 240, -316, 262, -270, 226, -290, 186, -318, 150,
      -340,
    ],
    colors: ["#8aa84c", "#98b458"],
    light: 0.62,
    outer: 4.5,
    cut: (x) => Math.floor(x / 26),
  },
]
const throat: Glass = [
  {
    points: [
      -196, -8, -120, -44, 0, -44, 96, -8, 84, 40, 0, 76, -110, 74, -186, 40,
    ],
    colors: PALE,
    light: 0.6,
    outer: 6,
    cut: strips(0, 48),
  },
]
const head: Glass = [
  {
    points: [
      -HEAD.to + 10,
      -HEAD.high + 18,
      0,
      -HEAD.high + 14,
      HEAD.to - 6,
      -HEAD.high + 18,
      246,
      -440,
      240,
      -360,
      150,
      -300,
      -60,
      -296,
      -200,
      -314,
      -258,
      -350,
      -262,
      -400,
    ],
    colors: SKIN,
    light: 0.58,
    outer: 8,
    cut: shards(84, 8),
  },
  // A mouth that goes all the way round, and droops
  {
    points: limb(
      [
        MOUTH.aside - 18,
        -MOUTH.high - 4,
        -170,
        -350,
        -40,
        -340,
        90,
        -352,
        170,
        -376,
        206,
        -356,
      ],
      [4, 6, 7, 6, 5, 2],
    ),
    colors: ["#2a2440"],
    isSharp: true,
    light: 0.3,
    outer: 3,
  },
  ...[-1, 1].map((side): Shape => ({
    points: oval(-222 + side * 9, -412, 5, 7),
    colors: ["#2a3a30"],
    light: 0.3,
    outer: 2,
  })),
  lip(HEAD.from, HEAD.to, -HEAD.high + 1),
]
/** His jaw, open. It hangs from the line of his mouth, at 0. */
const maw: Glass = [
  {
    points: [
      -200, -14, -100, 4, 30, 10, 130, -2, 116, 54, 30, 104, -90, 110, -186, 70,
    ],
    colors: PALE,
    light: 0.6,
    outer: 7,
    cut: strips(0, 54),
  },
  {
    points: [
      -192, -14, -100, 4, 30, 10, 122, -2, 100, 36, 20, 74, -86, 80, -172, 48,
    ],
    colors: ["#3a2448", "#442a54"],
    light: 0.34,
    outer: 4,
    cut: strips(0.2, 60),
  },
  {
    points: [-190, 10, -90, 26, 10, 44, -20, 66, -90, 70, -166, 46],
    colors: ["#a85ca8", "#b86ab4"],
    light: 0.62,
    outer: 4,
    cut: strips(0, 74),
  },
]
const EYES = [
  { x: -118, y: -446, size: 48 },
  { x: 40, y: -446, size: 54 },
]
const eyeball = (size: number): Glass => [
  {
    points: oval(0, 0, size + 9, size + 9, 16),
    colors: SKIN,
    light: 0.62,
    outer: 7,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  {
    points: oval(0, 0, size - 6, size - 6, 16),
    colors: ["#f0dc9a", "#e8d08a"],
    light: 0.86,
    outer: 5,
    cut: (_, y) => (y < 0 ? 0 : 1),
  },
]
const pupil: Glass = [
  { points: oval(0, 0, 21, 11), colors: ["#1e1838"], light: 0.28, outer: 3 },
  { points: oval(-7, -4, 4), colors: ["#ffffff"], light: 1, outer: 0 },
]
/** Hung from its upper edge, so that it can be let down. */
const lid = (size: number): Glass => [
  {
    points: [
      -size,
      size,
      -size * 0.92,
      size * 0.5,
      -size * 0.6,
      size * 0.1,
      0,
      0,
      size * 0.6,
      size * 0.1,
      size * 0.92,
      size * 0.5,
      size,
      size,
    ],
    colors: SKIN,
    isSharp: true,
    light: 0.6,
    outer: 5,
    cut: strips(0, 30),
  },
]
const balls = EYES.map(({ size }) => eyeball(size))
const lidsOf = EYES.map(({ size }) => lid(size - 2))

/** His arm, with the ticket. The hand is at 0. */
const arm: Glass = [
  {
    points: [150, -104, 176, -70, 60, 18, 8, 22, -10, 4, 40, -20],
    colors: SKIN,
    light: 0.6,
    outer: 6,
    cut: (x) => Math.floor(x / 44),
  },
]
const ticket: Glass = [
  {
    points: [-52, -86, 48, -94, 56, -4, -46, 4],
    colors: ["#f2e8c8", "#e8dcb8"],
    isSharp: true,
    light: 0.8,
    outer: 5,
    cut: (_, y) => (y < -74 ? 0 : 1),
  },
  // 90
  {
    points: limb(
      [
        -6, -48, -18, -34, -32, -44, -28, -62, -12, -64, -6, -50, -10, -26, -22,
        -12,
      ],
      [5],
    ),
    colors: ["#4a3a78"],
    isSharp: true,
    light: 0.5,
    outer: 1,
  },
  {
    points: limb(
      [26, -68, 12, -56, 14, -24, 28, -14, 41, -28, 39, -58, 26, -68],
      [5],
    ),
    colors: ["#4a3a78"],
    isSharp: true,
    light: 0.5,
    outer: 1,
  },
]
const crown: Glass = [
  {
    points: [-52, 0, -60, -52, -30, -26, -6, -62, 18, -28, 48, -56, 46, 0],
    colors: ["#d8b04c", "#e4be5c"],
    isSharp: true,
    light: 0.72,
    outer: 5,
    cut: (x) => Math.floor((x + 60) / 27),
  },
]

const PINK = ["#b86ab4", "#c87cc0", "#a85ca8"]
const LONG = TONGUE_LENGTH
/** From his mouth at 0 to the left. */
const tongue: Glass = [
  {
    points: [0, 8, -LONG + 30, 8, -LONG + 30, 36, 0, 42],
    colors: PINK,
    isSharp: true,
    light: 0.76,
    outer: 6,
    cut: strips(0, 74),
  },
  lip(-LONG, 0),
]
const bareTongue: Glass = [
  {
    points: [0, -20, -LONG, -13, -LONG, 13, 0, 20],
    colors: PINK,
    isSharp: true,
    light: 0.8,
    outer: 6,
    cut: strips(0, 74),
  },
]
const tip: Glass = [
  {
    points: [6, -20, -20, -28, -44, -8, -40, 20, -14, 30, 8, 18],
    colors: ["#d890cc", "#c87cc0"],
    light: 0.86,
    outer: 6,
    cut: (x) => (x < -18 ? 0 : 1),
  },
]

const isWaking = ({ state }: Readonly<{ state: string }>) =>
  state === "wakes" || state === "called"

export const toad: FurnitureLook = withEyes({
  glasses: [
    trunk,
    head,
    throat,
    maw,
    ...balls,
    ...lidsOf,
    pupil,
    arm,
    ticket,
    crown,
    tongue,
    bareTongue,
    tip,
  ],
  create(piece) {
    const body = createPart(trunk).view
    const face = new Container()
    const chin = createPart(throat).view
    chin.position.set(-60, -308)
    const jaw = createPart(maw).view
    jaw.position.set(-60, -350)
    const eyes = EYES.map(({ x, y, size }, i) => {
      const seen = createPart(pupil).view
      const cover = createPart(lidsOf[i]).view
      const eye = new Container({
        children: [createPart(balls[i]).view, seen, cover],
      })
      eye.position.set(x, y)
      cover.y = -size
      return { eye, seen, cover, size, y }
    })
    const hat = createPart(crown).view
    hat.position.set(140, -HEAD.high + 4)
    hat.rotation = 0.2
    face.addChild(
      hat,
      createPart(head).view,
      jaw,
      ...eyes.map(({ eye }) => eye),
    )
    const hand = new Container({
      children: [createPart(ticket).view, createPart(arm).view],
    })
    hand.position.set(-176, -196)
    const walk = createPart(tongue).view
    const lick = createPart(bareTongue).view
    const end = createPart(tip).view
    const out = new Container({ children: [walk, lick, end] })
    out.position.set(MOUTH.aside, -MOUTH.high)
    const view = new Container({ children: [body, chin, face, out, hand] })
    view.position.set(piece.x, piece.y)
    let open = 0
    let gulp = 0
    let gape = 0
    let hope = 0
    let ate = false
    return {
      view,
      step(run) {
        // The bell for service: that may be his number.
        const bell = run.rooms[run.at].pieces.find(
          ({ kind }) => kind === "deskBell",
        )
        if (bell && Math.abs(bell.turn) > 0.3) hope = 1
        hope *= 0.988
        const isUp = piece.state !== ""
        if (piece.state === "licks") ate = true
        else if (ate) {
          ate = false
          gulp = 1
        }
        open += ((isUp ? 1 : 0) - open) * (isUp ? 0.2 : 0.04)
        const isOut = isUp && !isWaking(piece)
        gape += ((isOut ? 1 : 0) - gape) * (isOut ? 0.5 : 0.16)
        gulp = Math.max(0, gulp - 0.016)
      },
      draw(run, alpha) {
        const time = run.step + alpha
        const { hero } = run
        const breath = Math.sin(time / 46)
        const swells = isWaking(piece)
          ? Math.min(1, piece.steps / WAKE_STEPS)
          : 0
        chin.scale.set(
          1 + swells * 0.24 + gulp * 0.12,
          1 + breath * 0.04 + swells * 1.1 + Math.sin(gulp * 12) * gulp * 0.4,
        )
        face.y = breath * 1.5
        body.scale.y = 1 + breath * 0.004
        hand.rotation = Math.sin(time / 61) * 0.03 - Math.max(open, hope) * 0.16
        jaw.visible = gape > 0.03
        jaw.scale.y = gape
        // It is with their eyes that toads swallow.
        const press = Math.sin(Math.min(1, gulp * 1.4) * Math.PI)
        eyes.forEach(({ eye, seen, cover, size, y }) => {
          eye.y = y + press * 16
          const dx = hero.x - piece.x
          const dy = hero.y - 60 - (piece.y - 446)
          const far = Math.hypot(dx, dy) || 1
          seen.position.set((dx / far) * size * 0.4, (dy / far) * size * 0.36)
          const isBlinking = time % 260 < 9
          const isShut = isBlinking || press > 0.45
          cover.scale.y = isShut
            ? 1.86
            : 0.84 - Math.max(open, Math.min(1, hope * 2)) * 0.7
        })
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        out.visible = turn > 0.01
        const isLicking = piece.state === "licks"
        walk.visible = !isLicking
        lick.visible = isLicking
        const long = isLicking ? Math.hypot(piece.vx, piece.vy) : LONG
        out.rotation = isLicking ? Math.atan2(-piece.vy, -piece.vx) : 0
        walk.scale.x = turn
        lick.scale.x = (turn * long) / LONG
        end.position.set(-turn * long + 14, isLicking ? 0 : 22)
      },
    }
  },
})
