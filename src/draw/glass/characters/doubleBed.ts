import { fan } from "../cuts"
import { ellipse, starOf } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

const TIMBER = ["#5c4650", "#665058", "#523e4a"]
const PALE = ["#8a7884", "#968490"]
const PAPER = ["#4e4468", "#584c72", "#463c60"]
const SKY = ["#3a48a4", "#4250ac", "#323e92", "#4c50a8"]
const MOON = { x: 5.2, y: 11.2 }

/** The hatch in the gable, with the moon in it. */
const hatch = (cut: Cutter, x: number, y: number) => {
  cut(ellipse(at(x), at(y), at(2.5)), {
    colors: PALE,
    light: 0.46,
    cut: fan(at(x), at(y), 14),
    lead: 6,
  })
  cut(ellipse(at(x), at(y), at(2.1)), {
    colors: ["#5a78a8", "#6484b0", "#506c9c", "#7a98bc"],
    light: 0.62,
    unlit: 0.6,
    shines: true,
    cut: fan(at(x + 0.7), at(y - 0.4), 9, [at(0.9), at(1.6)]),
    lead: 5,
  })
  cut(ellipse(at(x + 0.6), at(y - 0.4), at(0.75)), {
    colors: ["#e8d8a4"],
    light: 0.72,
    shines: true,
    lead: 4,
  })
}

const STARS = [
  [10.4, 9.6, 30],
  [12.6, 5.4, 22],
  [13.4, 13.4, 24],
  [16.4, 8.2, 36],
  [18, 15, 20],
  [21.4, 5.8, 24],
  [22.4, 11.4, 32],
  [25, 8.8, 20],
  [4.2, 16, 20],
  [9, 15.8, 26],
]
/** Somebody has painted the night on the gable, for who can't see the hatch from here. */
const nightSky = (cut: Cutter) => {
  for (const [x, y, size] of STARS) {
    cut(starOf(at(x), at(y), size, size * 0.42, 5), {
      colors: ["#e0b868", "#e8c478"],
      light: 0.6,
      unlit: 0.5,
      shines: true,
      lead: 4,
    })
  }
}

/** A canopy over both who sleep here: one side of it is for each. */
const canopy = (cut: Cutter) => {
  const cloth = {
    light: glow(16, 25, 11, 0.2, 0.42),
    unlit: 0.5,
    shines: true,
    isSoft: true,
    lead: 6,
  }
  for (const [side, colors] of [
    [-1, ["#2a7488", "#328092", "#22687e"]],
    [1, ["#a0507c", "#ac5a84", "#904672"]],
  ] as const) {
    const fall = (...points: number[]) =>
      cells(...points.map((v, i) => (i % 2 ? v : 16 + side * v)))
    cut(
      fall(
        0,
        20,
        7,
        20,
        8,
        24,
        8.4,
        28,
        9.4,
        32,
        6.2,
        32,
        6.4,
        27.6,
        4.6,
        24,
        1.4,
        21.8,
        0,
        21.4,
      ),
      { ...cloth, colors, cut: fan(at(16 + side * 1), at(18.4), 34) },
    )
    cut(ellipse(at(16 + side * 7.4), at(27.7), at(1.15), 15), {
      colors: ["#e0b060"],
      light: 0.58,
      unlit: 0.26,
      shines: true,
      lead: 4,
    })
  }
  cut(ellipse(at(16), at(21), at(1.3), at(1.1)), {
    colors: ["#e8c478", "#dcb468"],
    light: 0.62,
    shines: true,
    cut: fan(at(16), at(21), 9),
    lead: 5,
  })
}

/** Whoever slept here was not alone: two pairs of slippers, far apart. */
const slippers = (cut: Cutter, x: number, y: number, color: string) => {
  for (const by of [0, 1]) {
    cut(
      cells(
        x + by,
        y,
        x + by + 0.1,
        y - 0.4,
        x + by + 0.5,
        y - 0.34,
        x + by + 0.9,
        y,
      ),
      {
        colors: [color],
        light: 0.56,
        isSoft: true,
        lead: 4,
      },
    )
  }
}

const wardrobe = (cut: Cutter, x: number, y: number) => {
  slab(cut, [x, y - 5.6, x + 3.6, y], {
    colors: TIMBER,
    light: 0.44,
    cut: upright(108),
    lead: 6,
  })
  slab(cut, [x - 0.2, y - 6, x + 3.8, y - 5.5], { colors: PALE, light: 0.44 })
  for (const side of [1.55, 2.05]) {
    cut(ellipse(at(x + side), at(y - 2.8), 6, 9, 10), {
      colors: ["#c8a060"],
      light: 0.56,
      lead: 3,
    })
  }
}

export const doubleBed: Character = {
  hues: {
    wall: PAPER,
    column: ["#847492", "#8e7e9a"],
    niche: ["#665a80", "#70648a"],
    deep: ["#2c2442", "#342a4a"],
  },
  stone: ["#4a3a50", "#544258", "#403248", "#5c4a5e"],
  window: null,
  windowsAt: [],
  shine: { x: at(MOON.x), y: at(MOON.y) },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  boards: ["#a08878", "#ac9484", "#947c6e"],
  back(cut) {
    slab(cut, [1, 1, 31, 18], {
      colors: SKY,
      light: glow(MOON.x, MOON.y, 15, 0.3, 0.62),
      unlit: 0.62,
      cut: fan(at(MOON.x), at(MOON.y), 24, [at(5), at(10), at(16), at(22)]),
      inner: 2.2,
    })
    nightSky(cut)
    slab(cut, [1, 20, 31, 33], {
      colors: ["#74486c", "#7e5074", "#684064"],
      light: glow(26, 26, 12, 0.34, 0.54),
      unlit: 0.62,
      cut: upright(120),
      inner: 2.2,
    })
    canopy(cut)
    // The rafters, and the beam that the kite is caught on
    for (const side of [-1, 1]) {
      const x = (far: number) => 16 + side * far
      beam(cut, [x(15), 7.5, x(1.6), 0.9], 13, { colors: TIMBER, light: 0.42 })
      beam(cut, [x(11.8), 6, x(11.8), 19], 10, {
        colors: TIMBER,
        light: 0.4,
        cut: level(200),
      })
    }
    slab(cut, [7.4, 2.6, 24.6, 3.1], {
      colors: TIMBER,
      light: 0.46,
      cut: upright(180),
    })
    hatch(cut, MOON.x, MOON.y)
    wardrobe(cut, 26.6, 17)
    // The way down, from ledge to ledge
    for (const x of [25.4, 28.8, 3.6]) {
      beam(cut, [x, x < 10 ? 22 : 20, x, 33], 8, {
        colors: TIMBER,
        light: 0.42,
        cut: level(170),
      })
    }
    slab(cut, [10, 20, 10.4, 21.4], { colors: TIMBER })
    for (const x of range(3, 29, 6.5)) {
      cut(ellipse(at(x), at(32), 20, 26, 12), {
        colors: ["#6e5c76"],
        light: 0.5,
        cut: fan(at(x), at(32), 5),
        lead: 3,
      })
    }
    slippers(cut, 6.2, 33, "#7a9ab0")
    slippers(cut, 24.2, 33, "#b08a9c")
  },
}
