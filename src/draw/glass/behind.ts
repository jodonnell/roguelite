import type { Cutter, Glass } from "./sheet"

/*
 * What is behind the hero has to be told from what holds it at a glance: it is
 * darker, has less color and thinner lead.
 */

/** What is as bright as this may be a board that one stands on, and keeps more. */
const BOARD = 0.5
const DARKER = { board: 0.86, rest: 0.8 }
const GRAYER = 0.38
const THINNER = 0.72

/** The same color with less of it, and a little blue as all is that is far. */
const grayed = (color: string) => {
  const parts = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16))
  const gray = parts[0] * 0.3 + parts[1] * 0.55 + parts[2] * 0.15
  const all = [gray * 0.88, gray * 0.96, Math.min(255, gray * 1.25)]
  return `#${parts
    .map((part, i) => Math.round(part + (all[i] - part) * GRAYER))
    .map((part) => part.toString(16).padStart(2, "0"))
    .join("")}`
}

const setBack = (glass: Glass): Glass => {
  const { colors, light = 0.5, lead = 5, inner = 2.6, shines } = glass
  // What is lit from behind is a window, or a lamp.
  if (shines) return glass
  const darker = (value: number) =>
    value * (value < BOARD ? DARKER.rest : DARKER.board)
  return {
    ...glass,
    colors: colors.map(grayed),
    light:
      typeof light === "number"
        ? darker(light)
        : (x, y) => light(x, y) * DARKER.rest,
    lead: lead * THINNER,
    inner: inner * THINNER,
  }
}

/** Cuts everything as something that is behind. */
export const behind =
  (cut: Cutter): Cutter =>
  (points, glass) =>
    cut(points, setBack(glass))
