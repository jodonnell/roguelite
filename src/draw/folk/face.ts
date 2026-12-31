import { Container } from "pixi.js"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { eyesOf, NIGHT } from "../heroes/faces"
import type { Pose } from "./figure"

type FaceOptions = Readonly<{
  /** How far each eye is from the middle, and how large it is. */
  apart: number
  across: number
  down: number
  /** What it shuts its eyes with. */
  lid: string
}>

/** It blinks so often, for so many steps. */
const BLINKS = 190
const BLINK_STEPS = 7

const line = (points: readonly number[], thick: number): Shape => ({
  points: limb(points, [thick * 0.6, thick, thick * 0.6]),
  colors: [NIGHT],
  light: 0.35,
  outer: 1,
})

/** Eyes that show a mood, around 0, 0, and blink. */
export const createEyes = ({ apart, across, down, lid }: FaceOptions) => {
  const { calm, fierce, tired } = eyesOf({ apart, across, down })
  const both = (make: (x: number) => Glass): Glass =>
    [-apart, apart].flatMap(make)
  const faces = {
    plain: calm,
    cross: fierce,
    sad: tired,
    pleased: both((x) => [
      line(
        [x - across, down * 0.35, x, -down * 0.6, x + across, down * 0.35],
        2.6,
      ),
    ]),
    // Half a lid over each, and a look aside
    sly: [
      ...calm,
      ...both((x) => [
        {
          points: [
            x - across - 1,
            0,
            x - across * 0.8,
            -down * 0.8,
            x,
            -down - 2,
            x + across * 0.8,
            -down * 0.8,
            x + across + 1,
            0,
          ],
          colors: [lid],
          isSharp: true,
          light: 1.1,
          outer: 2.6,
        },
      ]),
    ],
    shut: both((x) => [
      line([x - across, 0, x, down * 0.3, x + across, 0], 2.4),
    ]),
  } satisfies Record<string, Glass>
  type Face = keyof typeof faces
  const parts = Object.entries(faces).map(
    ([name, glass]) => [name as Face, createPart(glass).view] as const,
  )
  const view = new Container({ children: parts.map(([, part]) => part) })
  return {
    view,
    draw({ mood, now, jolt }: Pose) {
      const isBlinking = now % BLINKS < BLINK_STEPS
      const wanted: Face =
        jolt > 0.1
          ? "cross"
          : mood === "gift"
            ? "pleased"
            : isBlinking && mood !== "pleased"
              ? "shut"
              : mood
      for (const [name, part] of parts) part.visible = name === wanted
    },
  }
}

/** A mouth that opens as it talks, around 0, 0. */
export const createMouth = (wide: number, high: number) => {
  const open = createPart([
    {
      points: ellipse(0, 0, wide, high),
      colors: ["#4a1c3c"],
      light: 0.6,
      outer: 2.6,
    },
    {
      points: ellipse(0, high * 0.45, wide * 0.55, high * 0.4),
      colors: ["#ff9a8c"],
      light: 1.2,
      outer: 0,
    },
  ]).view
  const shut = createPart([line([-wide, -1, 0, 2.5, wide, -2], 2)]).view
  const view = new Container({ children: [open, shut] })
  return {
    view,
    draw({ mouth }: Pose) {
      open.visible = mouth > 0.12
      shut.visible = !open.visible
      open.scale.set(1.05 - mouth * 0.2, 0.25 + mouth * 0.75)
    },
  }
}
