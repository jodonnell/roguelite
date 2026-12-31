import { SCREEN_HEIGHT, SCREEN_WIDTH } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { spellLooks } from "../spells"
import type { Light } from "./filter"
import { castleLight, heroLight } from "./nightfall"

type Color = Light["color"]
const WARM: Color = [1, 0.72, 0.4]
const LAMP: Color = [1, 0.55, 0.2]
const DANGER: Color = [1, 0.26, 0.14]
const SPELL: Color = [0.8, 1, 0.45]
const PETAL: Color = [0.75, 0.4, 1]
const SPARK: Color = [1, 0.9, 0.7]

/** A blow lights the glass up for this many steps. */
const SPARK_STEPS = 12

/** The witch's fireflies as they fly by, and her flowers that are open. */
const gardenLights = ({ hero }: Run): Light[] => {
  if (hero.knack?.of !== "foxglove") return []
  const { swarm, flowers, bolts } = hero.knack
  const flying = swarm
    ? [{ x: swarm.x, y: swarm.y, reach: 250, color: SPELL, strength: 0.9 }]
    : []
  const open = flowers
    .filter(({ isOpen }) => isOpen)
    .map(({ x, y, upX, upY }) => ({
      x: x + upX * 60,
      y: y + upY * 60,
      reach: 170,
      color: PETAL,
      strength: 0.6,
    }))
  const thrown = bolts.map(({ x, y, isFull, fed }) => ({
    x,
    y,
    reach: isFull ? 380 : 210,
    color: fed.length > 0 ? PETAL : SPELL,
    strength: isFull ? 1.2 : 0.7,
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
      lamps: readonly { x: number; y: number }[],
      time: number,
      /** The corner of the screen that they are for. */
      corner: { x: number; y: number },
      /** What shines from the furniture. */
      furniture: readonly Light[] = [],
    ): Light[] {
      const { hero, shots, conjured } = run
      const middle = hero.y - hero.height / 2
      const flicker = (i: number) =>
        0.92 + 0.08 * Math.sin(time * (0.2 + i * 0.05) + i * 2)
      const warnings = run.rooms[run.at].foes
        .filter(({ mood }) => mood === "windup")
        .map(({ x, y, height }) => ({
          x,
          y: y - height / 2,
          reach: 230,
          color: DANGER,
          strength: 0.9,
        }))
      const nearLamps = lamps.toSorted(
        (a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x),
      )
      const left = castleLight(run)
      const others: Light[] = [
        ...sparks.toReversed().map(({ x, y, steps, big }) => ({
          x,
          y,
          reach: 300 * big,
          color: SPARK,
          strength: 1.3 * (1 - steps / SPARK_STEPS) ** 2,
        })),
        ...warnings.slice(0, 2),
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
        ...nearLamps.map(({ x, y }, i) => ({
          x,
          y,
          reach: 300,
          color: LAMP,
          strength: 0.95 * flicker(i),
        })),
      ]
      const thrown: Light[] = [
        {
          x: hero.x + hero.facing * 20,
          y: middle - 20,
          reach: 330,
          color: WARM,
          strength: 0.6 * heroLight(run),
        },
        ...others.map((light) => ({
          ...light,
          strength: light.strength * left,
        })),
      ]
      // There is room for a few only, so those that don't get here don't count.
      return thrown
        .map((light) => ({
          ...light,
          x: light.x - corner.x,
          y: light.y - corner.y,
        }))
        .filter(
          ({ x, y, reach }) =>
            x > -reach &&
            x < SCREEN_WIDTH + reach &&
            y > -reach &&
            y < SCREEN_HEIGHT + reach,
        )
    },
  }
}
