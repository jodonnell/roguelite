import { createGlowing } from "../heroes/knacks/glowing"
import type { Glass } from "../glass/paintPart"

/** So many points it has, and they stay thick, or the lead would hide the glass. */
const POINTS = 7
const star = (far: number, near: number) =>
  Array.from({ length: POINTS * 2 }, (_, i) => {
    const turn = (i / POINTS) * Math.PI
    const reach = i % 2 ? near : far
    return [Math.sin(turn) * reach, -Math.cos(turn) * reach]
  }).flat()

/** What eats up a fuse. It is the one thing to be looked at, so it has hardly any lead. */
export const spark: Glass = [
  {
    points: star(30, 17),
    colors: ["#ffcf4a"],
    isSharp: true,
    light: 1,
    outer: 2,
    inner: 0,
  },
  {
    points: star(17, 11),
    colors: ["#fff6d0"],
    isSharp: true,
    light: 1,
    outer: 0,
    inner: 0,
  },
]

export const createSpark = () => createGlowing(spark, "#ffb52e").view
