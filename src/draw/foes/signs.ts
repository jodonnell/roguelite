import { fan } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { disc } from "./pieces"

/** How large the ward is painted. It is shown as large as a foe needs it. */
export const WARD_REACH = 90

const ring = (outer: number, inner: number) => [
  ...ellipse(0, 0, outer, outer, 48),
  outer,
  0,
  ...ellipse(0, 0, inner, -inner, 48),
  inner,
  0,
]

/** A ring of light that turns around a foe that is kept from harm. */
export const ward: Glass = [
  {
    points: ring(WARD_REACH + 6, WARD_REACH - 7),
    colors: ["#7af0dc", "#aef8ea", "#5ad8d0"],
    isSharp: true,
    light: 1.4,
    outer: 5,
    cut: fan(0, 0, 20),
  },
  ...[0, 1, 2, 3].map((i) =>
    disc(
      Math.cos((i * Math.PI) / 2) * WARD_REACH,
      Math.sin((i * Math.PI) / 2) * WARD_REACH,
      12,
      12,
      "#ffd04a",
      { light: 1.5, outer: 4 },
    ),
  ),
]

/** The sign over a foe that winds up. It stands on its dot. */
export const warning: Glass = [
  {
    points: [-10, -56, 10, -56, 6, -20, -6, -20],
    colors: ["#ff4b2e"],
    isSharp: true,
    light: 1.6,
    outer: 5,
    cut: (_, y) => (y < -38 ? 0 : 1),
  },
  disc(0, -5, 8, 8, "#ff4b2e", { light: 1.6, outer: 5 }),
]

/** What a boot and the bar through it are cut from. */
const BOOT = ["#ffdf9a", "#f0c070"]
const BAR = "#8fd0ff"

/**
 * The sign beside a lord that lets nobody bounce on it just now: a boot, struck out. It
 * is no danger, so there is nothing red about it. It stands on its sole.
 */
export const noBoots: Glass = [
  {
    points: [
      -24, -72, 8, -72, 9, -38, 24, -32, 40, -20, 42, -5, -24, -5, -26, -38,
    ],
    colors: BOOT,
    light: 1.35,
    outer: 5,
    cut: (_, y) => (y < -58 ? 1 : 0),
  },
  {
    points: limb([-44, -6, 2, -40, 48, -74], [4, 4, 4]),
    colors: [BAR],
    isSharp: true,
    light: 1.6,
    outer: 4,
  },
]
