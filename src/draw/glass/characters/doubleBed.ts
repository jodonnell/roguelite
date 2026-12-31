import { bricks, fan } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

const TIMBER = ["#5c4650", "#665058", "#523e4a"]
const PALE = ["#8a7884", "#968490"]
const PAPER = ["#4e4468", "#584c72", "#463c60"]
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
      colors: PAPER,
      light: glow(MOON.x, MOON.y, 13, 0.34, 0.6),
      unlit: 0.62,
      cut: bricks(300, 66, 2),
      inner: 2.2,
    })
    slab(cut, [1, 20, 31, 33], {
      colors: ["#584a62", "#62526a", "#4e4258"],
      light: glow(26, 26, 12, 0.34, 0.54),
      unlit: 0.62,
      cut: upright(120),
      inner: 2.2,
    })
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
