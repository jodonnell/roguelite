import { HANDS, KICKS_FROM, swingOf } from "@/src/sim/weapons/ways/sloth"
import { hold, holdBoth } from "../heroes/moves"
import { slothScene } from "./scenes/sloth"
import { SLOTH_LENGTH, sloths } from "./scenes/slothGlass"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const WOOL = ["#d0fff0", "#fff0bc", "#5ad0b0"]
const DUST = ["#fff0d0", "#d8c0e8"]
/** Its figure is drawn this large, so that places in the room can be told in it. */
const SCALE = 0.72
/** It is wide awake only when it goes this fast. */
const AWAKE_FROM = KICKS_FROM * 2

/** Somebody knitted it so that they weren't alone up there. */
export const sloth: WeaponLook = {
  glass: sloths[0],
  length: SLOTH_LENGTH,
  stages: {
    of({ hero: { craft } }) {
      if (craft?.of !== "sloth" || !craft.hold) return 0
      return swingOf(craft) > AWAKE_FROM ? 2 : 1
    },
    all: sloths.map((glass) => ({ glass, length: SLOTH_LENGTH })),
  },
  bladeLight: WOOL,
  isInFront: true,
  swings: [
    {
      windup: {
        lean: -0.12,
        bodyTurn: -0.12,
        ...hold(-20, -88, -2.6),
        farHandX: 32,
        farHandY: -80,
      },
      cuts: [
        {
          lean: 0.13,
          bodyX: 8,
          bodyTurn: 0.1,
          ...hold(44, -70, -0.02),
          farHandX: -48,
          farHandY: -76,
        },
      ],
      ease: snap,
    },
  ],
  highSwing: {
    windup: { tall: 0.88, bodyY: 10, ...holdBoth(16, -46, -1.5) },
    cuts: [{ tall: 1.08, bodyY: -6, ...holdBoth(6, -112, -Math.PI / 2) }],
    ease: snap,
  },
  carried: {
    standing: hold(-34, -62, -2.2),
    moving: hold(-34, -62, -2.5),
  },
  heldAs({ hero }) {
    const { craft, facing, x, y } = hero
    if (craft?.of !== "sloth" || !craft.hold) return null
    const {
      hold: at,
      hold: { angle },
    } = craft
    const up = -HANDS / SCALE
    const turn = Math.atan2(at.y - (y - HANDS), (at.x - x) * facing)
    // Its legs trail behind, and go ahead of it as it slows down.
    const trail = -angle * facing * 0.55
    return {
      ...holdBoth(0, up, turn),
      lean: trail * 0.4,
      nearLegX: 20 + trail * 16,
      nearLegY: -12,
      nearLegTurn: -0.35 + trail,
      farLegX: -10 + trail * 16,
      farLegY: -6,
      farLegTurn: 0.25 + trail,
    }
  },
  scene: slothScene,
  crafts: {
    grabs({ x, y }, { burst, glint }) {
      glint({ x, y: y + 12 }, 1, "#d0fff0")
      burst({ x, y }, { count: 5, colors: DUST, speed: 3, vy: 2, size: 13 })
    },
    misses({ x, y }, { burst }) {
      burst({ x, y }, { count: 3, colors: WOOL, speed: 3, vy: 1, size: 13 })
    },
    kicks({ x, y, force }, { ring, burst, shakeBy }) {
      ring({ x, y }, 50 + force * 50, WOOL, 12)
      burst({ x, y }, { count: 6, colors: WOOL, speed: 8, size: 18 })
      shakeBy(3 + force * 5)
    },
    flies({ x, y, force }, { ring }) {
      ring({ x, y }, 40 + force * 50, WOOL, 13)
    },
    drops({ x, y }, { burst }) {
      burst({ x, y }, { count: 3, colors: WOOL, speed: 3, size: 13 })
    },
  },
}
