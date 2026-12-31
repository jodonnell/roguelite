import { EYE_LIGHT } from "@/src/draw/glass/gaze"
import { Container } from "pixi.js"
import { BELL, liftOf } from "@/src/sim/furniture/doorstop"
import { fan, shards, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { withEyes } from "./dimmed"
import type { FurnitureLook } from "./figure"

const FUR = ["#d8924e", "#e0a35e", "#c67e44", "#d48c4c"]
const CREAM = ["#f0d29c", "#e8c488", "#f5dcae"]
const PLUM = ["#7a5a8c", "#6a5490", "#8a6496"]
const DARK = ["#1b1238"]
const BRASS = ["#ffcf4a", "#e8a838"]
const soft = { isSoft: true, lead: 7, inner: 3 } as const

/** The middle of its body on the floor is at 0, 0. */
const body = cutGlass((cut) => {
  cut(
    [
      -590, 0, -620, -120, -580, -240, -470, -300, -300, -304, -200, -340, 0,
      -358, 180, -356, 300, -330, 372, -200, 350, 0,
    ],
    { ...soft, colors: FUR, light: 0.62, cut: shards(120, 4) },
  )
  cut(
    [
      -270, -312, -160, -344, 0, -356, 70, -330, 20, -240, -100, -200, -230,
      -230,
    ],
    { ...soft, colors: PLUM, light: 0.62, cut: shards(110, 9) },
  )
  cut(
    [
      -590, -8, -610, -130, -550, -230, -430, -262, -310, -210, -270, -100,
      -300, 0,
    ],
    {
      ...soft,
      colors: FUR,
      light: 0.68,
      cut: fan(-440, -110, 7, [70, 150]),
    },
  )
  cut([-420, 0, -420, -44, -370, -66, -230, -60, -180, -34, -184, 0], {
    ...soft,
    colors: CREAM,
    light: 0.68,
    cut: strips(0, 62),
  })
  cut([-250, 0, -220, -80, -90, -112, 70, -104, 190, -64, 210, 0], {
    ...soft,
    colors: CREAM,
    light: 0.62,
    cut: strips(0.25, 90),
  })
  // The collar, with a tag that is a doorstop
  cut(limb([236, -336, 300, -250, 318, -150], [17, 19, 17]), {
    colors: ["#2f9a94", "#3fb0a4"],
    light: 0.85,
    cut: strips(1.2, 40),
    lead: 6,
  })
})
const paws = cutGlass((cut) => {
  for (const x of [74, 0]) {
    cut(
      [
        x + 250,
        0,
        x + 250,
        -58,
        x + 320,
        -88,
        x + 540,
        -88,
        x + 622,
        -60,
        x + 616,
        0,
      ],
      {
        ...soft,
        colors: CREAM,
        light: x ? 0.72 : 0.86,
        cut: strips(0, 74),
      },
    )
  }
})
const WAG = [34, 40, 40, 32, 18]
/** It turns about its root, at its left bottom. */
const tail = cutGlass((cut) =>
  cut(limb([-560, -40, -660, -40, -704, -84, -660, -122, -580, -112], WAG), {
    ...soft,
    colors: CREAM,
    light: 0.68,
    cut: strips(0.4, 56),
  }),
)

/** The head turns about its nape. */
const NAPE = { x: 236, y: -150 }
const head = cutGlass((cut) => {
  cut(
    [
      -40, 74, -66, -10, -30, -78, 60, -96, 170, -88, 230, -46, 340, -24, 420,
      -8, 440, 38, 396, 72, 200, 86, 60, 88,
    ],
    { ...soft, colors: FUR, light: 0.72, cut: fan(80, 10, 9, [80, 160]) },
  )
  cut([200, -34, 340, -26, 432, -8, 444, 40, 396, 74, 230, 86, 178, 40], {
    ...soft,
    colors: CREAM,
    light: 0.76,
    cut: strips(0.15, 80),
  })
  cut(ellipse(422, -10, 34, 25), {
    colors: ["#4a3a78"],
    light: 0.62,
    lead: 6,
  })
  cut(ellipse(424, -20, 13, 6), { colors: ["#cfc4f4"], light: 0.9, lead: 1 })
  cut(ellipse(156, -26, 46, 42), { colors: PLUM, light: 0.8 })
  cut(limb([226, 66, 330, 56, 424, 38], [3, 5, 3]), {
    colors: DARK,
    light: 0.3,
    lead: 2,
  })
})
const brow = cutGlass((cut) =>
  cut(limb([110, -72, 154, -88, 200, -70], [7, 13, 7]), {
    ...soft,
    colors: CREAM,
    light: 1,
    lead: 5,
  }),
)
const shut = cutGlass((cut) =>
  cut(limb([126, -22, 158, -8, 192, -22], [3, 6, 3]), {
    colors: DARK,
    light: 0.3,
    lead: 2,
  }),
)
const open = cutGlass((cut) => {
  cut(ellipse(160, -28, 27, 27), { colors: [EYE_LIGHT], light: 1.3 })
  cut(ellipse(170, -28, 13, 15), { colors: DARK, light: 0.4, lead: 2 })
  cut(ellipse(175, -35, 5, 5, 10), {
    colors: ["#ffffff"],
    light: 1.4,
    lead: 0.5,
  })
})
/** It hangs from 0, 0. */
const ear = cutGlass((cut) =>
  cut(
    [-30, -16, 20, -26, 48, 0, 34, 70, -6, 150, -50, 186, -84, 160, -76, 80],
    { ...soft, colors: PLUM, light: 0.68, cut: strips(1.2, 52) },
  ),
)
/** What the neck is made of, as long as the head is up. */
const neck = cutGlass((cut) =>
  cut([-120, 30, -92, -330, 70, -330, 118, 30], {
    ...soft,
    colors: FUR,
    light: 0.64,
    cut: shards(100, 6),
  }),
)
/** The doorbell hangs from 0, 0. */
const pull = cutGlass((cut) => {
  cut(box(-3, 0, 6, 88), {
    colors: ["#c9963a"],
    light: 0.68,
    lead: 3,
    cut: strips(Math.PI / 2, 22),
  })
  cut([-8, 84, 8, 84, 14, 112, 26, 132, -26, 132, -14, 112], {
    colors: BRASS,
    light: 1.15,
    cut: strips(0, 17),
  })
  cut(ellipse(0, 141, 9, 9, 14), { colors: BRASS, light: 1.2, lead: 4 })
})
const bracket = cutGlass((cut) => {
  cut(limb([44, 26, 40, -8, 0, -10], [6, 6, 6]), {
    colors: ["#b07a3a", "#9a6a36"],
    light: 0.62,
    lead: 4,
  })
  cut(ellipse(44, 28, 13, 13, 14), { colors: BRASS, light: 0.9, lead: 4 })
})

export const doorstop: FurnitureLook = withEyes({
  glasses: [body, paws, tail, head, brow, shut, open, ear, neck, pull, bracket],
  create(piece) {
    const part = (glass: typeof body) => createPart(glass).view
    const parts = {
      tail: part(tail),
      body: part(body),
      neck: part(neck),
      paws: part(paws),
      pull: part(pull),
      bracket: part(bracket),
      eyeShut: part(shut),
      eyeOpen: part(open),
      brow: part(brow),
      ear: part(ear),
    }
    const face = new Container({
      children: [
        part(head),
        parts.eyeShut,
        parts.eyeOpen,
        parts.brow,
        parts.ear,
      ],
    })
    parts.ear.position.set(20, -64)
    parts.tail.pivot.set(-570, -40)
    parts.tail.position.set(-570, -40)
    parts.pull.position.set(BELL.x, -BELL.high)
    parts.bracket.position.set(BELL.x, -BELL.high)
    parts.neck.position.set(262, -110)
    const view = new Container({
      x: piece.x,
      y: piece.y,
      children: [
        parts.tail,
        parts.neck,
        parts.body,
        parts.paws,
        face,
        parts.bracket,
        parts.pull,
      ],
    })
    let time = 0
    /** How glad it is, and how long somebody has been near its head. */
    let joy = 0
    let swing = 0
    let speed = 0
    let huff = 0

    return {
      view,
      trembling: [parts.pull, parts.bracket],
      step({ hero }) {
        time += 1
        const { x } = piece
        const isNear = Math.abs(hero.x - (x + 420)) < 330
        joy += ((isNear || piece.state !== "" ? 1 : 0) - joy) * 0.02
        speed = (speed - swing * 0.03) * 0.965
        swing += speed
        huff *= 0.9
      },
      told({ what }) {
        if (what === "ring") speed += 0.09
        else huff = 1
      },
      draw() {
        const lift = liftOf(piece)
        const breath = Math.sin(time / 38)
        parts.body.scale.y = 1 + 0.007 * breath - huff * 0.02
        parts.tail.rotation =
          joy * 0.16 * Math.sin(time / 5) - 0.03 - 0.02 * breath
        // It rises, and leans back a little, as a proud dog does.
        const up = lift * 230
        face.position.set(NAPE.x, NAPE.y - up - breath * (1 - lift))
        parts.neck.scale.y = 0.2 + lift * 0.76
        parts.ear.rotation = -0.06 * lift + 0.05 * breath * joy + huff * 0.1
        const isAwake = piece.state !== "" && piece.state !== "lowers"
        const blinks = time % 170 < 6
        parts.eyeOpen.visible = isAwake && !blinks
        parts.eyeShut.visible = !parts.eyeOpen.visible
        parts.brow.y = isAwake ? -10 : 0
        parts.pull.rotation = swing
      },
    }
  },
})
