import { type Gem, gem } from "./jewel"
import type { Glass, Shape } from "./paintPart"
import { lit, RAMPS } from "./stones"

/*
 * Eyes that glow out of the dark. They have no whites and no pupils: what they
 * say is in their shape alone.
 */

export type Stare = "calm" | "wide" | "fierce" | "tired" | "shut" | "dazed"

type Eyes = Readonly<{
  /** The middle of each, from left to right. */
  at: readonly (readonly [number, number])[]
  /** Half of how wide and how high they are. */
  across: number
  down: number
  ramp?: Gem["ramp"]
  /** What they burn with when it is about to strike. */
  rage?: Gem["ramp"]
  /** What it looks like at rest: a round eye, one with a lash, or a sly one. */
  calm?: "round" | "lash" | "sly"
}>

/** Of danger only. */
export const RAGE: Gem["ramp"] = ["#a00c08", "#ff2a14", "#ff5a30", "#ffd08a"]

export const stare = (
  { at, across: a, down: b, ramp = RAMPS.amber, rage = ramp, calm }: Eyes,
  mood: Stare,
): Glass =>
  at.flatMap(([x, y], i): Shape | Shape[] => {
    /** Away from the other eye. */
    const out = i === 0 && at.length > 1 ? -1 : 1
    const place = (points: readonly number[]) =>
      points.map((value, j) => (j % 2 ? y + value * b : x + value * a * out))
    const glow = lit(mood === "fierce" ? rage : ramp)
    const lead = { outer: 2 }
    switch (mood) {
      case "calm":
        if (calm === "sly") {
          return gem(
            place([
              -1.05, -0.35, 0, -0.5, 1.15, -0.45, 1.1, 0.25, 0.25, 0.95, -0.75,
              0.6,
            ]),
            glow,
            lead,
          )
        }
        if (calm === "lash") {
          return [
            gem(place([0.55, -0.85, 1.95, -1.3, 1.05, -0.1]), glow, {
              outer: 1,
              isSharp: true,
            }),
            gem(
              place([
                -0.95, 0.05, -0.72, -0.7, 0, -1, 0.75, -0.75, 1, 0.05, 0.75,
                0.7, 0, 1, -0.72, 0.72,
              ]),
              glow,
              lead,
            ),
          ]
        }
        return gem(
          place([
            -1, 0, -0.7, -0.75, 0, -1, 0.7, -0.75, 1, 0, 0.7, 0.75, 0, 1, -0.7,
            0.75,
          ]),
          glow,
          lead,
        )
      case "wide":
        return gem(
          place([
            -1.2, 0, -0.85, -0.85, 0, -1.25, 0.85, -0.85, 1.2, 0, 0.85, 0.85, 0,
            1.25, -0.85, 0.85,
          ]),
          { ...glow, ramp: rage, light: 0.72 },
          lead,
        )
      case "fierce":
        return gem(
          place([-1.25, 0.1, 1.35, -1.15, 1.3, 0.2, 0.6, 0.85, -0.8, 0.8]),
          glow,
          { ...lead, isSharp: true },
        )
      case "tired":
        return gem(
          place([-1, -0.2, 0, 0, 1.1, 0.3, 0.75, 0.85, 0, 1, -0.8, 0.75]),
          { ...glow, light: 0.7 },
          lead,
        )
      case "shut":
        return gem(
          place(
            [
              -1.1, -0.9, 1.1, 0, -1.1, 0.9, -0.95, 0.35, 0, 0, -0.95, -0.35,
            ].map((value, j) => (j % 2 ? value : -value)),
          ),
          glow,
          { ...lead, isSharp: true },
        )
      case "dazed": {
        const cross = [0, 1, 2, 3].flatMap((arm) => {
          const way = Math.PI / 4 + (arm * Math.PI) / 2
          const [right, below] = [Math.cos(way), Math.sin(way)]
          const thin = 0.27
          return [
            right * 1.1 + below * thin,
            below * 1.1 - right * thin,
            right * 1.1 - below * thin,
            below * 1.1 + right * thin,
            (right - below) * thin,
            (below + right) * thin,
          ]
        })
        return gem(
          place(cross),
          { ...glow, light: 0.75 },
          {
            ...lead,
            isSharp: true,
          },
        )
      }
    }
  })
