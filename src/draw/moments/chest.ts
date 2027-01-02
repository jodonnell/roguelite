import type { PointData } from "pixi.js"
import type { PropName } from "@/src/sim/props"
import { chance } from "../between"
import { GOLD, WHITE } from "../effects/look"
import type { Tools } from "../effects/show"
import { sendComet } from "./comet"

/** How great it is to open each of them. */
const GREAT: Readonly<Record<Exclude<PropName, "jar">, number>> = {
  chest: 1,
  trove: 1.35,
  hoard: 1.7,
  trunk: 1,
}
const LID = 26

/**
 * With each blow more light gets out under the lid. With the last one all of it goes
 * up at once, and rings out as gold dust that comes down slowly.
 */
export const showChest = (
  { x, y }: PointData,
  kind: Exclude<PropName, "jar">,
  isBroken: boolean,
  tools: Tools,
) => {
  const { glow, ring, beams, burst, glint, after, shakeBy } = tools
  const great = GREAT[kind]
  const lid = { x, y: y - LID }
  if (!isBroken) {
    glow(lid, 130 * great, GOLD[0], 16)
    burst(lid, { count: 5, colors: GOLD, vy: -7, speed: 3, size: 13 })
    glint({ x: x + chance(-20, 20), y: lid.y }, 0.9, GOLD[1])
    return
  }
  glow(lid, 250 * great, GOLD[0], 26)
  ring(lid, 130 * great, [...GOLD, WHITE], 20)
  beams(lid, 230 * great, GOLD, 34)
  // A fountain of light, which opens as it rises.
  for (const [i, aside] of [-90, -45, 0, 45, 90].entries()) {
    sendComet(tools, {
      from: lid,
      to: {
        x: x + aside * great,
        y: lid.y - (170 - Math.abs(aside) * 0.5) * great,
      },
      steps: 14,
      color: GOLD[i % GOLD.length],
      wait: Math.abs(i - 2) * 2,
      bend: -aside * 0.35,
    })
  }
  burst(lid, {
    count: Math.round(12 * great),
    inFront: 4,
    colors: [...GOLD, WHITE],
    vy: -9,
    speed: 5,
    size: 16,
    gravity: 0.14,
    life: 70,
  })
  for (let i = 0; i < 5; i += 1) {
    const at = { x: x + chance(-60, 60) * great, y: y - chance(50, 150) }
    after(10 + i * 5, () => glint(at, chance(0.6, 1.2), GOLD[1]))
  }
  shakeBy(10 * great)
}
