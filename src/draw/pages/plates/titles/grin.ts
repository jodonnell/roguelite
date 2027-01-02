import { bricks, fan, shards, strips } from "@/src/draw/glass/cuts"
import { box, ellipse, lancet, type Points } from "@/src/draw/glass/shapes"
import { type Plate, turnAt } from "../plate"
import { starAt, within } from "../wall"
import { CAPITAL, cutLetter, lettersOf } from "./name"

/** The windows that it looks out of. */
export const EYES = [
  { x: 604, y: 366 },
  { x: 1316, y: 366 },
] as const
const EYE = 158
/** How far its mouth goes to each side, and the heights of its corners. */
const MOUTH = { x: 960, y: 548, half: 690, hangs: 104, high: 268 }
/** Before it is a meadow, which begins here. */
export const MEADOW = 926

/** The one in the middle is the largest, as the mouth is open farthest there. */
const WORDS = [
  { word: "The", x: 450, size: 176 },
  { word: "Glass", x: 868, size: 246 },
  { word: "Belfry", x: 1378, size: 190 },
]

const GOLD = ["#ffc845", "#f5ae32", "#ffd870", "#e39a35"]
const STONE = ["#3f3a86", "#4a3f8e", "#37468c", "#54408a", "#3a5090"]
const ROOF = ["#b04a86", "#c4588e", "#9a4690"]

/** Its upper lip hangs down in the middle, as that of everybody who grins. */
const lipAt = (x: number) => {
  const part = (x - MOUTH.x) / MOUTH.half
  return MOUTH.y + MOUTH.hangs * (1 - part * part)
}
/** How far open it is there. */
const openAt = (x: number) => {
  const part = Math.abs(x - MOUTH.x) / MOUTH.half
  return MOUTH.high * Math.sqrt(Math.max(0, 1 - part ** 3.4))
}
const mouth = (by: number): Points => {
  const steps = Array.from({ length: 49 }, (_, i) => i / 24 - 1)
  const across = (part: number) => MOUTH.x + part * (MOUTH.half + by)
  const inside = (part: number) => MOUTH.x + part * MOUTH.half
  return [
    ...steps.flatMap((part) => [across(part), lipAt(inside(part)) - by]),
    ...steps
      .toReversed()
      .flatMap((part) => [
        across(part),
        lipAt(inside(part)) + openAt(inside(part)) + by,
      ]),
  ]
}

/** The castle has a face, and the letters of its name are its teeth. */
export const grinTitle: Plate = {
  sun: { x: 960, y: -900 },
  draw(on) {
    const sky = on("sky")
    sky(box(0, 0, 1920, 1080), {
      colors: ["#22307e", "#2a2c78", "#1f3f86", "#3d3f9e", "#4a3f9a"],
      light: 0.62,
      unlit: 0.3,
      cut: fan(960, 620, 26, [760, 930, 1090]),
      lead: 6,
    })
    for (const [x, y, size] of [
      [70, 190, 14],
      [168, 66, 10],
      [1846, 236, 13],
      [1778, 74, 11],
      [1872, 560, 10],
      [52, 520, 10],
      [640, 50, 10],
      [1290, 44, 12],
    ]) {
      sky(starAt(x, y, size), { colors: ["#fff3c4"], light: 1.1, lead: 4 })
    }

    const face = on("face")
    const stone = {
      colors: STONE,
      light: 0.72,
      unlit: 0.3,
      lead: 8,
      inner: 2.8,
    }
    const roof = { colors: ROOF, light: 0.9, unlit: 0.26, lead: 7 }
    // Two towers are its ears, each a little off.
    for (const [x, top, turn] of [
      [226, 300, -0.05],
      [1694, 270, 0.06],
    ]) {
      const { points, cut } = turnAt(x, 1000, turn)
      face(points(box(-112, top - 1000, 224, 1000 - top + 60)), {
        ...stone,
        cut: cut(bricks(84, 58, x)),
      })
      face(points([-146, top - 992, 0, top - 1256, 146, top - 992]), {
        ...roof,
        cut: cut(bricks(4000, 46)),
      })
      on("eyes")(points(lancet(0, top - 860, 58, 96)), {
        colors: ["#ffcf5a", "#ffe28a"],
        light: 1.1,
        unlit: 0.24,
        cut: cut((px) => (px < 0 ? 0 : 1)),
      })
    }
    // A little belfry sits on it as a hat does.
    face(box(872, 44, 176, 110), { ...stone, cut: bricks(4000, 40) })
    face([838, 50, 960, -84, 1082, 50], { ...roof, cut: bricks(4000, 40) })
    on("eyes")(lancet(960, 142, 92, 88), {
      colors: ["#ffb04a", "#ffc25a"],
      light: 0.9,
      unlit: 0.2,
      cut: strips(0, 31),
    })
    face(
      [
        928, 132, 938, 116, 942, 92, 952, 78, 968, 78, 978, 92, 982, 116, 992,
        132,
      ],
      { colors: ["#4aaed0"], light: 0.9, unlit: 0.3, lead: 4 },
    )
    for (let i = 0; i < 9; i += 1) {
      if (i === 4) continue
      face(box(330 + i * 145 - 20, 110, 88, 70), stone)
    }
    face(box(300, 150, 1320, 900), { ...stone, cut: bricks(122, 74, 5) })

    // The hollows of its eyes, and the windows in them
    for (const [i, { x, y }] of EYES.entries()) {
      on("lip")(ellipse(x, y, EYE + 30, EYE + 30, 48), {
        colors: GOLD,
        light: 0.74,
        unlit: 0.3,
        cut: fan(x, y, 20),
        lead: 8,
      })
      const inside = within(on, ellipse(x, y, EYE, EYE, 48))
      inside("eyes")(ellipse(x, y, EYE, EYE, 48), {
        colors: ["#f59a3e", "#ffb04a", "#f0865a"],
        light: 0.95,
        unlit: 0.12,
        cut: fan(x, y, 16),
        shines: true,
        lead: 8,
      })
      inside("eyes")(ellipse(x, y, 112, 112, 40), {
        colors: ["#ffd870", "#ffe9a0", "#ffc845"],
        light: 1.2,
        unlit: 0.12,
        cut: fan(x, y, 12, [1]),
        shines: true,
      })
      // A brow of slates: one is up, as it knows something.
      const { points, cut } = turnAt(x, y - 118, i ? -0.13 : 0.16)
      face(points([-216, 30, -140, -84, 140, -84, 216, 30]), {
        ...roof,
        cut: cut(bricks(62, 31, 3 + i)),
        lead: 8,
      })
      on("lip")(points(box(-222, 26, 444, 17)), {
        colors: GOLD,
        light: 0.9,
        unlit: 0.3,
        cut: cut(strips(0, 56)),
        lead: 5,
      })
    }
    // Its nose is a bay with a light in it.
    face([890, 566, 912, 424, 1008, 424, 1030, 566, 960, 606], {
      ...stone,
      cut: bricks(4000, 46),
      colors: ["#54489e", "#5f4f9e"],
    })
    face([888, 428, 960, 344, 1032, 428], { ...roof, cut: bricks(4000, 30) })
    on("eyes")(lancet(960, 532, 46, 80), {
      colors: ["#ffcf5a", "#ffe28a"],
      light: 1,
      unlit: 0.2,
      cut: (x) => (x < 960 ? 0 : 1),
    })

    on("lip")(mouth(26), {
      colors: GOLD,
      light: 0.9,
      unlit: 0.3,
      cut: strips(0, 74),
      lead: 8,
    })
    on("mouth")(mouth(0), {
      colors: ["#4a1e56", "#58245c", "#3e1c58"],
      light: 0.62,
      unlit: 0.34,
      cut: strips(0, 118),
      lead: 8,
      inner: 2.4,
    })
    const name = on("name")
    for (const { word, x, size } of WORDS) {
      for (const letter of lettersOf(word, size)) {
        const at = x + letter.x
        // It stands as upright as the lip above it lets it.
        const turn = Math.atan((lipAt(at + 20) - lipAt(at - 20)) / 40) * 0.8
        const y = lipAt(at) + openAt(at) * 0.5 + size * (CAPITAL / 2 - 0.03)
        const { points } = turnAt(at, y, turn)
        cutLetter(name, points(letter.points), { y, size })
      }
    }

    const meadow = on("meadow")
    meadow(
      [
        -60,
        1140,
        -60,
        930,
        300,
        944,
        700,
        MEADOW,
        960,
        918,
        1240,
        MEADOW,
        1640,
        946,
        1980,
        930,
        1980,
        1140,
      ],
      {
        colors: ["#1f5a62", "#22604f", "#245072", "#2a6a5a"],
        light: 0.5,
        unlit: 0.45,
        cut: shards(128, 11),
        isSoft: true,
        lead: 8,
      },
    )
  },
}
