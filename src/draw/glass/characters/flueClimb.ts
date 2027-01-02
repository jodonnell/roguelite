import { bricks, fan, shards } from "../cuts"
import { arch, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

const FIRE = { x: 16, y: 49 }
const IRON = ["#3c4668", "#465078", "#343e5c"]
const COPPER = ["#a8623e", "#b87246", "#965238", "#c4824e"]
/** Warm where the fire is, and colder the higher it gets. */
const fromFire = glow(FIRE.x, FIRE.y, 17, 0.32, 0.6)
const fromMoon = glow(16, 0, 13, 0, 0.26)
const inFlue = (x: number, y: number) => fromFire(x, y) + fromMoon(x, y)

/** An iron grate from wall to wall, let into the brick. */
const grate = (cut: Cutter, left: number, right: number, row: number) => {
  slab(cut, [left - 0.35, row + 0.2, right + 0.35, row + 0.55], {
    colors: IRON,
    light: 0.5,
    cut: upright(60),
  })
  for (const x of range(left + 0.5, right - 0.5)) {
    beam(cut, [x, row + 0.5, x, row + 0.95], [7, 4], { colors: IRON })
  }
}

/** The fire is nearly out, and big enough to roast an ox. */
const fire = (cut: Cutter) => {
  cut(arch(at(FIRE.x), at(52), at(13), at(11)), {
    colors: ["#5a2c30", "#6a3430", "#4c2832", "#743c30"],
    light: glow(FIRE.x, 50, 5, 0.3, 0.6),
    unlit: 0.7,
    cut: bricks(96, 52, 4),
    lead: 7,
  })
  cut(arch(at(FIRE.x), at(52), at(10), at(8.4)), {
    colors: ["#2c1c30", "#38202e"],
    light: glow(FIRE.x, 51, 4, 0.3, 0.6),
    cut: shards(90, 3),
    lead: 6,
  })
  const flames = [
    [-3.1, 2, 1],
    [3, 2.3, -1],
    [-1.4, 3.4, -1],
    [1.5, 3.9, 1],
    [0, 2.8, 1],
  ] as const
  for (const [aside, high, lean] of flames) {
    const x = FIRE.x + aside
    const flame = (part: number, colors: readonly string[], light: number) =>
      cut(
        cells(
          x - 1.1 * part,
          52,
          x - 1.2 * part,
          52 - high * 0.36 * part,
          x - 0.2 * lean,
          52 - high * 0.66 * part,
          x + 0.5 * lean * part,
          52 - high * part,
          x + 0.7 * part,
          52 - high * 0.5 * part,
          x + 1.2 * part,
          52 - high * 0.26 * part,
          x + 1.1 * part,
          52,
        ),
        { colors, light, unlit: 0.7, shines: true, isSoft: true, lead: 5 },
      )
    flame(1, ["#c4642c", "#d07a34"], 0.72)
    flame(0.55, ["#ffc85a", "#ffd878"], 1)
  }
}

/** Sparks on their way up. They sleep until the room is won, and wake the whole flue. */
const embers = (cut: Cutter) => {
  for (const i of range(0, 33)) {
    const y = 43 - i * 1.02
    const x = 27 + Math.sin(i * 2.4) * (2.3 - i * 0.03)
    const long = 0.42 - i * 0.007
    cut(cells(x, y - long, x + long * 0.5, y, x, y + long, x - long * 0.5, y), {
      colors: i % 3 ? ["#ff9a3c"] : ["#ffd070"],
      light: 1.1 - i * 0.012,
      unlit: 0.2,
      shines: true,
      lead: 4,
    })
  }
}

const roundWindow = (cut: Cutter) => {
  // A round hole in the bricks, with the evening in it
  cut(ellipse(at(26), at(7.6), at(1.7)), {
    colors: ["#5a86b4", "#6a94bc", "#7a9cc0"],
    light: 0.6,
    unlit: 0.6,
    shines: true,
    cut: fan(at(26), at(7.6), 8, [at(0.6)]),
    lead: 7,
  })
}

export const flueClimb: Character = {
  hues: {
    wall: ["#2e2a48", "#352e4e", "#2a2a4c", "#3c3250"],
    column: ["#5a4a68", "#64506c"],
    niche: ["#463c60", "#504266"],
    deep: ["#221f3a", "#282440"],
  },
  stone: ["#3a2636", "#44293a", "#322438", "#4c2e38"],
  window: null,
  shine: { x: at(FIRE.x), y: at(FIRE.y) },
  sun: { x: at(20), y: -500 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  boards: ["#8690ac", "#929cb6", "#7a84a2"],
  hasRoses: false,
  back(cut) {
    // Bricks of the flue. Those over the fire have never been cold.
    slab(cut, [1, 0, 30, 40], {
      colors: ["#453c66", "#50426a", "#3c3862", "#5a4668", "#664a62"],
      light: inFlue,
      unlit: 0.62,
      cut: bricks(104, 48, 2),
      inner: 2.4,
    })
    slab(cut, [1, 37, 31, 52], {
      colors: ["#4a3048", "#54364a", "#402c48", "#5e3c48"],
      light: glow(FIRE.x, FIRE.y, 12, 0.26, 0.56),
      unlit: 0.62,
      cut: bricks(132, 66, 5),
      inner: 2.4,
    })
    // Soot, in tongues, where the breath of the stove went up
    for (const [x, y, high] of [
      [25.6, 44, 9],
      [28.7, 33, 11],
      [25.6, 15, 8],
      [11, 37, 5],
    ]) {
      cut(cells(x - 1, y, x - 0.8, y - high * 0.6, x, y - high, x + 1, y - 3), {
        colors: ["#211d34", "#262039"],
        light: 0.34,
        unlit: 0.7,
        isSoft: true,
        cut: shards(70, x),
        lead: 3.4,
      })
    }
    // The moon looks down it.
    cut(cells(13.4, 0, 18.6, 0, 20.6, 15, 11.4, 15), {
      colors: ["#5c6a9c", "#5466a0", "#6670a0"],
      light: glow(16, 0, 12, 0.3, 0.7),
      unlit: 0.4,
      shines: true,
      cut: fan(at(16), at(-14), 90, [at(17), at(22), at(26)]),
      lead: 3,
      inner: 2,
    })
    embers(cut)
    fire(cut)
    roundWindow(cut)
    // The pipe that leads away, of rings of copper
    slab(cut, [29.6, 18.8, 32, 22], {
      colors: COPPER,
      light: (_, y) => 0.26 + 0.24 * Math.abs(Math.sin(y / 60)),
      cut: upright(110),
      lead: 6,
    })
    for (const [row, left, right] of [
      [16, 23, 27],
      [19, 26, 30],
      [22, 25, 30],
      [40, 1, 8],
      [43, 4, 10],
      [46, 1, 7],
      [49, 5, 11],
    ])
      grate(cut, left, right, row)
    // Struts under those that hold on to one wall only
    for (const [row, out, wall] of [
      [16, 26.4, 24],
      [19, 26.6, 30],
      [22, 25.6, 30],
      [40, 7, 1],
      [46, 6.4, 1],
    ]) {
      const down = Math.min(1.7, Math.abs(wall - out) * 0.6)
      beam(cut, [out, row + 0.5, wall, row + 0.5 + down], 7, {
        colors: IRON,
        light: 0.46,
      })
    }
    // What holds the two that have no wall, and the chain of the kettle
    beam(cut, [9.6, 41, 9.6, 43.2], 7, { colors: IRON })
    beam(cut, [10.4, 49.4, 10.4, 52], 7, { colors: IRON })
    beam(cut, [20.8, 30, 20.8, 45], 4, { colors: IRON })
    cut(
      cells(19.4, 45, 22.2, 45, 22.6, 46.4, 21.8, 47.4, 19.8, 47.4, 19, 46.4),
      { colors: COPPER, light: 0.5, unlit: 0.7, isSoft: true, cut: level(34) },
    )
  },
}
