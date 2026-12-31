import { EYE_LIGHT } from "@/src/draw/glass/gaze"
import { bricks, fan, shards } from "@/src/draw/glass/cuts"
import { arch, box, ellipse, limb } from "@/src/draw/glass/shapes"
import { emblemOf } from "@/src/draw/upgrades"
import { GO_PLACE, placeOfFeather, TAIL } from "@/src/session/feathers"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { FEATHERS } from "@/src/sim/upgrades/upgrade"
import { cutHenDoors } from "./henDoors"
import { type On, type Plate, turnAt } from "./plate"
import { cutFrame, cutPanel, cutWall, within } from "./wall"

/** How large the eye of a feather is, and the ring of its levels. */
const EYE = 50
const RING = 63
const EMBLEM_SCALE = 0.94

const VANE = [
  -196, -7, -120, -18, -64, -46, 0, -70, 48, -52, 92, 0, 48, 52, 0, 70, -64, 46,
  -120, 18, -196, 7,
]
/** Barbs that lie at a slant on both sides of the quill. */
const barbs = (x: number, y: number) =>
  (y < 0 ? 100 : 0) + Math.floor((x - Math.abs(y) * 0.8) / 34) + 20

/** Small feathers that lie over each other like the tiles of a roof. */
const scales = (wide: number, high: number) => (x: number, y: number) => {
  const last = Math.ceil(y / high) + 1
  for (let row = last; row > last - 4; row -= 1) {
    const shift = row & 1 ? wide / 2 : 0
    const column = Math.round((x - shift) / wide)
    const far = Math.hypot(
      x - shift - column * wide,
      (y - (row - 1) * high) * 1.05,
    )
    if (y >= (row - 1) * high && far < wide * 0.58) {
      return (row + 20) * 60 + column + 30
    }
  }
  return (Math.floor(y / high) + 20) * 60 + Math.round(x / wide) + 30
}

/** A piece of a ring, from one part of the way round to another. */
const arcOf = (x: number, y: number, from: number, to: number) => {
  const count = Math.max(3, Math.ceil((to - from) * 32))
  const at = (part: number, size: number) => {
    const turn = part * Math.PI * 2 - Math.PI / 2
    return [x + Math.cos(turn) * size, y + Math.sin(turn) * size]
  }
  const parts = Array.from(
    { length: count + 1 },
    (_, i) => from + ((to - from) * i) / count,
  )
  return [
    ...parts.flatMap((part) => at(part, RING)),
    ...parts.toReversed().flatMap((part) => at(part, EYE)),
  ]
}

/** A feather that no upgrade has yet: closed, and without an eye. */
const cutBud = (on: On, feather: number) => {
  const { x, y, angle } = placeOfFeather(feather)
  const { points, cut } = turnAt(x, y, angle)
  on("buds")(points(VANE.map((value, i) => value * (i % 2 ? 0.7 : 0.92))), {
    colors: ["#3f5cae", "#4c50a8", "#3a6aa8"],
    light: 0.54,
    unlit: 0.36,
    cut: cut(barbs),
    isSoft: true,
    inner: 2.2,
    lead: 5,
  })
}

const cutVane = (on: On, name: UpgradeName) => {
  const { feather } = upgrades[name]
  const { feather: colors } = emblemOf(name)
  const { x, y, angle } = placeOfFeather(feather)
  const { points, cut } = turnAt(x, y, angle)
  on(`${name} vane`)(points(VANE), {
    colors,
    light: 0.9,
    unlit: 0.42,
    cut: cut(barbs),
    isSoft: true,
    inner: 2.4,
    lead: 6,
  })
}

/** Its picture, in a ring that has a piece for each level. */
const cutEye = (on: On, name: UpgradeName) => {
  const { feather, levels } = upgrades[name]
  const { draw } = emblemOf(name)
  const { x, y } = placeOfFeather(feather)
  for (let level = 0; level < levels; level += 1) {
    on(`${name} ${level}`)(arcOf(x, y, level / levels, (level + 1) / levels), {
      colors: ["#ffd24a"],
      light: 1.2,
      unlit: 0.17,
      lead: 5,
      even: 0.6,
    })
  }
  on(`${name} eye`)(ellipse(x, y, EYE), {
    colors: ["#2a2f7a", "#33388a"],
    light: 0.6,
    unlit: 0.5,
    cut: fan(x, y, 9),
    inner: 1.8,
  })
  const cutEmblem = on(`${name} emblem`, { x, y, scale: EMBLEM_SCALE })
  draw((shape, glass) => cutEmblem(shape, { unlit: 0.55, ...glass }))
}

const cutHen = (on: On) => {
  const { x, y } = TAIL
  const cut = on("hen", { x, y, scale: 1 })
  const down = {
    colors: ["#d8c4a4", "#e8d6b8", "#c8ae8c"],
    light: 0.84,
    unlit: 0.5,
  }
  for (const side of [-1, 1]) {
    cut(limb([side * 34, 130, side * 38, 216], [8, 7]), {
      colors: ["#f5a53a"],
      light: 0.95,
      unlit: 0.5,
      cut: bricks(4000, 26),
    })
    for (const toe of [-26, 0, 26]) {
      cut(limb([side * 38, 210, side * 38 + toe, 228], [7, 5]), {
        colors: ["#f5a53a"],
        light: 0.95,
        unlit: 0.5,
        lead: 4,
      })
    }
  }
  cut(
    [
      0, -146, 46, -130, 62, -84, 74, -36, 116, 20, 122, 84, 78, 142, 0, 160,
      -78, 142, -122, 84, -116, 20, -74, -36, -62, -84, -46, -130,
    ],
    {
      ...down,
      cut: scales(50, 34),
      isSoft: true,
      lead: 8,
    },
  )
  for (const side of [-1, 1]) {
    const wing = [68, -16, 124, 20, 142, 76, 118, 122, 84, 92, 62, 40]
    cut(
      wing.map((value, i) => (i % 2 ? value : value * side)),
      {
        colors: ["#b0825c", "#c09468", "#a0724e"],
        light: 0.82,
        unlit: 0.5,
        cut: (px, py) =>
          Math.floor((py + 40 - Math.abs(Math.abs(px) - 96) * 0.6) / 32),
        isSoft: true,
        lead: 6,
      },
    )
  }
  // A comb like a crown that has slipped
  cut(
    [-34, -132, -40, -166, -20, -152, -6, -182, 10, -154, 30, -170, 32, -132],
    {
      colors: ["#d8684a", "#e8835a"],
      light: 1,
      unlit: 0.5,
      cut: (px) => Math.floor((px + 40) / 24),
    },
  )
  for (const side of [-1, 1]) {
    cut(ellipse(side * 25, -100, 17, 20, 20), {
      colors: [EYE_LIGHT],
      light: 1.15,
      unlit: 0.6,
      lead: 5,
    })
    cut(ellipse(side * 21, -97, 7, 9, 12), {
      colors: ["#1a1030"],
      light: 0.3,
      unlit: 1,
      lead: 2,
    })
  }
  cut([-15, -60, 0, -70, 15, -60, 12, -34, 0, -28, -12, -34], {
    colors: ["#d8684a"],
    light: 0.95,
    unlit: 0.5,
    isSoft: true,
    lead: 5,
  })
  cut([-17, -76, 0, -87, 17, -76, 0, -54], {
    colors: ["#ffb52e", "#ffc85a"],
    light: 1.1,
    unlit: 0.55,
    cut: (_, py) => (py < -74 ? 0 : 1),
    lead: 5,
  })
}

/** The hen of the house, plain as she is, and the tail that the family buys her. */
export const upgradesPlate: Plate = {
  sun: { x: 700, y: -700 },
  draw(on) {
    cutWall(on)
    const outline = arch(700, 1034, 1332, 1004)
    cutFrame(on, "frame", arch(700, 1062, 1388, 1060))
    const inside = within(on, outline)
    inside("sky")(outline, {
      colors: ["#243a94", "#2c3e9c", "#3a3694", "#22488e"],
      light: 0.78,
      unlit: 0.34,
      cut: fan(TAIL.x, TAIL.y, 11, [1, 330, 500, 660]),
      lead: 5,
    })
    const land = inside("land")
    land(
      [
        0, 1040, 0, 930, 180, 918, 420, 942, 700, 932, 980, 944, 1220, 918,
        1400, 930, 1400, 1040,
      ],
      {
        colors: ["#2f8a62", "#3f9a5a", "#4aa652", "#2f7a6a"],
        light: 0.56,
        unlit: 0.45,
        cut: shards(84, 6),
        isSoft: true,
      },
    )
    const taken = new Map(
      (Object.keys(upgrades) as UpgradeName[]).map((name) => [
        upgrades[name].feather,
        name,
      ]),
    )
    // The inner feathers lie over the outer ones.
    for (let feather = FEATHERS - 1; feather >= 0; feather -= 1) {
      const name = taken.get(feather)
      if (name) cutVane(inside, name)
      else cutBud(inside, feather)
    }
    // No quill may cross a picture, however many feathers there are.
    for (const name of taken.values()) cutEye(inside, name)
    cutHen(inside)

    cutHenDoors(on)
    cutPanel(on, "panel", arch(1640, 806, 440, 664))
    const { x, y } = GO_PLACE
    const door = [
      x - 220,
      y + 90,
      x - 220,
      y - 48,
      x - 130,
      y - 82,
      x,
      y - 98,
      x + 130,
      y - 82,
      x + 220,
      y - 48,
      x + 220,
      y + 90,
    ]
    cutFrame(
      on,
      "door",
      door.map((value, i) =>
        i % 2 ? y + (value - y) * 1.17 : x + (value - x) * 1.08,
      ),
    )
    on("door")(door, {
      colors: ["#e88a2e", "#f59f3e", "#d8702e", "#ffb450"],
      light: 0.8,
      unlit: 0.36,
      cut: fan(x, y + 130, 22, [150]),
    })
    on("door")(box(x - 220, y + 78, 440, 12), {
      colors: ["#ffd564", "#ffc23e"],
      light: 1,
      unlit: 0.6,
      cut: (px) => Math.floor(px / 62),
      lead: 4,
    })
  },
}
