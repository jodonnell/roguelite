import { FROM, OPEN_STEPS } from "@/src/sim/weapons/ways/suitcase"
import { hold, holdBoth } from "../heroes/moves"
import { suitcaseScene } from "./scenes/suitcase"
import { SUITCASE_LENGTH, suitcases } from "./scenes/suitcaseGlass"
import { snap } from "./swings"
import type { WeaponLook } from "./weapon"

const CLOTH = ["#ffe49a", "#b8fff0", "#d8b0ff"]
const DUST = ["#fff2c4", "#ffd884", "#b8fff0"]
/** It goes down first, with its hero on top. */
const UNDER = 60

const ON_BACK = hold(-30, -72, -3.25)

/** Somebody packed it for all weathers. It wants to get out. */
export const suitcase: WeaponLook = {
  glass: suitcases[0],
  length: SUITCASE_LENGTH,
  stages: {
    of({ hero: { craft } }) {
      if (craft?.of !== "suitcase") return 0
      if (craft.openSteps > OPEN_STEPS * 0.3) return 2
      return craft.fallen >= FROM ? 1 : 0
    },
    all: suitcases.map((glass) => ({ glass, length: SUITCASE_LENGTH })),
  },
  bladeLight: CLOTH,
  isInFront: true,
  swings: [
    {
      windup: {
        lean: -0.14,
        bodyTurn: -0.12,
        ...holdBoth(-22, -96, -2.5),
      },
      cuts: [
        {
          lean: 0.14,
          bodyX: 8,
          bodyTurn: 0.12,
          ...hold(56, -72, 0.02),
          farHandX: 40,
          farHandY: -84,
        },
      ],
      ease: snap,
    },
  ],
  carried: {
    standing: hold(-22, -72, -3.02),
    moving: ON_BACK,
  },
  heldAs({ hero: { craft, isGrounded } }) {
    if (craft?.of !== "suitcase") return null
    const isOpen = craft.openSteps > OPEN_STEPS * 0.3
    if (isGrounded) return isOpen ? holdBoth(20, -82, -0.12) : null
    const isJustOff = craft.openSteps > OPEN_STEPS * 0.55
    if (craft.fallen < FROM && !isJustOff) return ON_BACK
    const y = UNDER - SUITCASE_LENGTH
    return {
      ...hold(6, y, Math.PI / 2),
      farHandX: -2,
      farHandY: y + 8,
      nearLegX: 26,
      nearLegY: -20,
      nearLegTurn: -0.8,
      farLegX: -20,
      farLegY: -18,
      farLegTurn: 0.8,
    }
  },
  scene: suitcaseScene,
  crafts: {
    falls({ x, y }, { glint }) {
      glint({ x, y: y + 10 }, 1.1, "#fff2b0")
    },
    lands({ x, y, force, reach }, { ring, dust, glow, shakeBy }, run) {
      const { x: at } = run.hero
      glow({ x: at, y: y - 20 }, 90 + force * 120, "#ffd884", 14)
      if (force > 0.35) ring({ x: at, y: y - 24 }, reach * 0.6, DUST, 14)
      dust({ x, y }, { count: 5 + force * 10, speed: 5 + force * 8, size: 24 })
      shakeBy(3 + force * 13)
    },
  },
}
