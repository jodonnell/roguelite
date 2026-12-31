import { isTaken } from "@/src/sim/furniture/leftBehind"
import { burns } from "@/src/sim/hidden/leadLamp"
import type { Worn } from "@/src/sim/hidden/lore"
import { isDressed, WORN, wornIn } from "@/src/sim/hidden/nobody"
import { GLOVES, nobody } from "../foes/nobody"
import type { Glass } from "../glass/paintPart"
import type { FurnitureLook } from "./figure"
import { bareOf, createLead } from "./lead"

type Points = readonly number[]
/** The same glass, moved and made larger or smaller. */
const placed = (glass: Glass, x: number, y: number, size: number): Glass =>
  glass.map((pane) => {
    const at = (points: Points) =>
      points.map((n, i) => n * size + (i % 2 ? y : x))
    const { cut, painted } = pane
    return {
      ...pane,
      points: at(pane.points),
      outer: (pane.outer ?? 6) * Math.max(size, 0.72),
      ...(cut && {
        cut: (px: number, py: number) => cut((px - x) / size, (py - y) / size),
      }),
      ...(painted && {
        painted: {
          ...painted,
          strokes: painted.strokes?.map((stroke) => ({
            ...stroke,
            points: at(stroke.points),
          })),
        },
      }),
    }
  })

const glassIn = (part: keyof typeof nobody.parts): Glass =>
  nobody.parts[part].glass ?? []

/** What he wears, as it lies or hangs about. */
const LOOKS: Readonly<Record<Worn, Glass>> = {
  hat: placed(glassIn("hat"), 0, -16, 1),
  coat: [
    ...placed(glassIn("coat"), 0, 18, 0.72),
    ...placed(glassIn("buttons"), 0, 18, 0.72),
    ...placed(glassIn("collar"), 0, 18, 0.72),
  ],
  gloves: [
    ...placed(GLOVES[0], -44, -50, 0.8),
    ...placed(GLOVES[1], 44, -50, 0.8),
  ],
}

/** Whose they are is said quite plainly. */
const LINES: Readonly<Record<Worn, string>> = {
  hat: "This hat belongs to Nobody.",
  coat: "Nobody needs this coat.",
  gloves: "Nobody has lost his gloves.",
}

export const leftBehind: FurnitureLook = {
  glasses: WORN.flatMap((one) => [LOOKS[one], bareOf(LOOKS[one])]),
  create(piece, run) {
    const one = wornIn(run.part) ?? "hat"
    return createLead(piece, {
      glass: LOOKS[one],
      burns,
      isGone: isTaken,
      says(what, now) {
        if (what === "cold") return "The lamp is out. Nobody minds."
        if (what !== "taken") return null
        return isDressed(now)
          ? `${LINES[one]} Now Nobody is dressed, and Nobody is under the bed.`
          : LINES[one]
      },
    })
  },
}
