import { bricks, fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const BRASS = ["#d8a044", "#c89038", "#e4b058"]
const WOOD = ["#7a4c60", "#6c4458", "#885668"]
const NOTE = { colors: ["#2a2350"], light: 0.26, lead: 3 } as const

const chair = (cut: Cutter, x: number, tilt: number) => {
  cut(limb([x - 24, 900, x - 22 - tilt, 770, x - 26 - tilt * 1.6, 706], [5]), {
    colors: WOOD,
    light: 0.5,
    lead: 4,
  })
  cut(limb([x + 26, 900, x + 24, 800], [5]), {
    colors: WOOD,
    light: 0.5,
    lead: 4,
  })
  cut(box(x - 32, 788, 66, 17), {
    colors: ["#a05a8a", "#94507e"],
    light: 0.54,
    cut: strips(0, 24),
    lead: 5,
  })
}
const stand = (cut: Cutter, x: number) => {
  cut(limb([x, 900, x, 720], [4]), { colors: BRASS, light: 0.5, lead: 3 })
  cut([x - 46, 640, x + 34, 624, x + 46, 716, x - 34, 730], {
    colors: ["#efe2bc", "#e4d4a8"],
    light: 0.6,
    cut: strips(0.1, 42),
    lead: 5,
  })
  for (const [aside, up] of [
    [-22, 686],
    [2, 672],
    [24, 690],
  ]) {
    cut(ellipse(x + aside, up, 7, 5, 10), NOTE)
    cut(box(x + aside + 4, up - 26, 3, 26), NOTE)
  }
}

/** A stage with chairs that were left in a hurry, and a sun for whoever plays on. */
export const bandRoom: Character = {
  hues: {
    wall: ["#4a3a88", "#524294", "#42347e", "#5a4a9c"],
    column: ["#8a6a9c", "#7e6094"],
    niche: ["#54489a", "#5e52a2"],
    deep: ["#30286a", "#383072"],
  },
  stone: ["#3a3068", "#443874", "#342b60", "#4c407e"],
  window: null,
  hasNave: false,
  hasRoses: false,
  shine: { x: 960, y: 420 },
  sun: { x: 960, y: -560 },
  back(cut) {
    cut(box(60, 60, 1800, 840), {
      colors: ["#33307a", "#3a3682", "#2e2b72", "#413c8a"],
      light: 0.42,
      unlit: 0.62,
      cut: shards(124, 21),
      inner: 2.2,
    })
    // A great shell behind the band, which is all rays
    cut(ellipse(960, 640, 470, 470, 48), {
      colors: BRASS,
      light: 0.5,
      cut: fan(960, 640, 36),
      lead: 7,
    })
    cut(ellipse(960, 640, 446, 446, 48), {
      colors: ["#f0b464", "#e89a5c", "#f4c878", "#d8849c", "#b878b4"],
      light: 0.74,
      unlit: 0.36,
      cut: fan(960, 700, 26, [150, 290]),
      shines: true,
      lead: 6,
    })
    cut(box(60, 780, 1440, 122), {
      colors: ["#40306a", "#4a3872", "#382a60"],
      light: 0.4,
      unlit: 0.62,
      cut: bricks(110, 122, 9),
      inner: 2.4,
    })
    cut(box(60, 768, 1440, 18), {
      colors: BRASS,
      light: 0.46,
      cut: strips(0, 110),
      lead: 5,
    })
    chair(cut, 1130, 0)
    stand(cut, 1052)
    chair(cut, 170, 14)
    stand(cut, 760)
    // A horn on the wall, rolled up twice
    cut(ellipse(1650, 200, 66, 66, 28), {
      colors: BRASS,
      light: 0.56,
      cut: fan(1650, 200, 12),
      lead: 6,
    })
    cut(ellipse(1650, 200, 42, 42, 24), {
      colors: ["#33307a"],
      light: 0.4,
      lead: 5,
    })
    cut(limb([1650, 262, 1730, 256, 1770, 214, 1784, 150], [10, 12, 18, 44]), {
      colors: BRASS,
      light: 0.6,
      cut: strips(0.8, 34),
      lead: 6,
    })
  },
}
