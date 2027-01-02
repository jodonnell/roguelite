import { isHunter } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"
import { spellLooks } from "../spells"
import type { Light } from "./filter"
import type { Lantern } from "./room"
import { isFought, onWalls } from "../clear"
import { castleLight, heroLight } from "./nightfall"

type Color = Light["color"]
const WARM: Color = [1, 0.72, 0.4]
const LAMP: Color = [1, 0.55, 0.2]
const GREEN_LAMP: Color = [0.3, 0.95, 0.6]
const DANGER: Color = [1, 0.26, 0.14]
const SPELL: Color = [0.8, 1, 0.45]
const GILT: Color = [1, 0.72, 0.26]
const PETAL: Color = [1, 0.42, 0.78]
const SPARK: Color = [1, 0.9, 0.7]

/** There is room for a few lights, and the nearest are seen best. */
const NEAR_LANTERNS = 3

const partsOf = (color: string): Color => {
  const all = parseInt(color.slice(1), 16)
  return [all >> 16, (all >> 8) & 255, all & 255].map(
    (part) => part / 255,
  ) as unknown as Color
}

/** A blow lights the glass up for this many steps. */
const SPARK_STEPS = 12

/** The witch's fireflies as they fly by, and her flowers that are open. */
const gardenLights = ({ hero }: Run): Light[] => {
  if (hero.knack?.of !== "foxglove") return []
  const { swarm, flowers, bolts } = hero.knack
  const flying = swarm
    ? [{ x: swarm.x, y: swarm.y, reach: 150, color: SPELL, strength: 0.35 }]
    : []
  const open = flowers
    .filter(({ isOpen }) => isOpen)
    .map(({ x, y, upX, upY }) => ({
      x: x + upX * 60,
      y: y + upY * 60,
      reach: 110,
      color: PETAL,
      strength: 0.25,
    }))
  const thrown = bolts.map(({ x, y, isFull, fed }) => ({
    x,
    y,
    reach: isFull ? 300 : 150,
    color: fed.length > 0 ? PETAL : SPELL,
    strength: isFull ? 0.9 : 0.4,
  }))
  return [...flying, ...thrown, ...open]
}

/**
 * What throws light now, the most important first: the hero, foes that are about
 * to strike, blows, all that flies, and the lamps of the room.
 */
export const createLights = () => {
  let sparks: { x: number; y: number; steps: number; big: number }[] = []
  return {
    step({ events, freeze }: Run) {
      if (freeze === 0) for (const spark of sparks) spark.steps += 1
      sparks = sparks.filter(({ steps }) => steps < SPARK_STEPS)
      for (const { type, x, y } of events) {
        if (type === "room") sparks = [{ x, y: y - 60, steps: 0, big: 2 }]
        if (type !== "foeHit" && type !== "foeFell") continue
        sparks.push({ x, y, steps: 0, big: type === "foeFell" ? 1.5 : 1 })
      }
    },
    all(
      run: Run,
      lamps: readonly { x: number; y: number; isGreen?: boolean }[],
      lanterns: readonly Lantern[],
      time: number,
      /** What shines from the furniture. */
      furniture: readonly Light[] = [],
      /** What is left of the lamps. */
      dread = 1,
    ): Light[] {
      const { hero, shots, conjured } = run
      const middle = hero.y - hero.height / 2
      const farFrom = ({ x, y }: { x: number; y: number }) =>
        Math.hypot(x - hero.x, y - hero.y)
      const flicker = (i: number) =>
        0.92 + 0.08 * Math.sin(time * (0.2 + i * 0.05) + i * 2)
      const warnings = run.rooms[run.at].foes
        .filter(({ mood }) => mood === "windup")
        .toSorted((a, b) => farFrom(a) - farFrom(b))
        .map(({ x, y, height }) => ({
          x,
          y: y - height / 2,
          reach: 230,
          color: DANGER,
          strength: 0.9,
        }))
      // The gold in its wings shines from far away.
      const hunter = run.rooms[run.at].foes.filter(isHunter).map((foe) => ({
        x: foe.x,
        y: foe.y - foe.height / 2,
        reach: 430,
        color: GILT,
        strength: 1.4,
      }))
      const nearLamps = lamps.toSorted((a, b) => farFrom(a) - farFrom(b))
      // In a fight whoever fights is lit, and not the wall behind.
      const part = isFought(run) ? onWalls() : 1
      const left = castleLight(run) * part
      const others = [
        // A slow computer shows only the first of all these.
        ...warnings.slice(0, 2),
        ...sparks.toReversed().map(({ x, y, steps, big }) => ({
          x,
          y,
          reach: 300 * big,
          color: SPARK,
          strength: 1.3 * (1 - steps / SPARK_STEPS) ** 2,
        })),
        ...hunter,
        ...gardenLights(run),
        ...shots.map(({ x, y, height, look }) => ({
          x,
          y: y - height / 2,
          reach: 240,
          color: look === "firefly" ? SPELL : WARM,
          strength: look === "firefly" ? 1.2 : 0.7,
        })),
        ...conjured.map(({ x, y, height, spell, look, age, reach }) => {
          const isFlare = look === "flare"
          return {
            x,
            y: y - height / 2,
            reach: isFlare ? reach * 1.7 : 280,
            color: spellLooks[spell].light,
            strength: isFlare ? 2 * Math.max(0, 1 - age / 16) : 1,
          }
        }),
        ...furniture,
        ...lanterns
          .toSorted((a, b) => farFrom(a) - farFrom(b))
          .slice(0, NEAR_LANTERNS)
          .map(({ x, y, color }) => ({
            x,
            y,
            reach: 210,
            color: partsOf(color),
            strength: 0.42 * dread,
          })),
        ...nearLamps.map(({ x, y, isGreen }, i) => ({
          x,
          y,
          reach: 300,
          color: isGreen ? GREEN_LAMP : LAMP,
          strength: 0.95 * flicker(i) * dread,
        })),
      ]
      return [
        {
          x: hero.x + hero.facing * 20,
          y: middle - 20,
          reach: 330,
          color: WARM,
          strength: 0.6 * heroLight(run) * part,
        },
        ...others.map((light) => ({
          ...light,
          strength: light.strength * left,
        })),
      ]
    },
  }
}
