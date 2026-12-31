import { type Container, Matrix } from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import { madeOf } from "@/src/sim/foes/madeOf"
import { type Glass, sizeOf } from "../../glass/paintPart"
import { createPart } from "../../glass/part"
import type { Loose } from "../comeApart"
import { breaks } from "./index"
import { crack } from "./shards"

type Whole = Readonly<{ name: string; view: Container; glass?: Glass }>

type Blow = Readonly<{
  kind?: FoeName
  height: number
  force: number
  /** So many others lie about already. The more, the fewer pieces. */
  crowd: number
  colors: readonly string[]
  isFlashing: boolean
}>

/** Foes are drawn at this size, and what falls out of them too. */
const SIZE = 0.7
/** What is smaller than this stays whole. */
const LEAST = 34
/** A harder blow than this breaks it once more. */
const HARD = 0.4
/** From so many on, those that fall have no small bits any more. */
const CROWD = 14
/** As large as this, it is neither a large nor a small foe. */
const MIDDLING = 80

const chance = (from: number, to: number) => from + Math.random() * (to - from)

export const scrapPictures: readonly Glass[] = [
  ...new Set(
    Object.values(breaks).flatMap(({ scraps }) =>
      scraps.map(({ glass }) => glass),
    ),
  ),
]

const areas = new WeakMap<Glass, number>()
const areaOf = (glass: Glass) => {
  const known = areas.get(glass)
  if (known !== undefined) return known
  const { width, height } = sizeOf(glass)
  const area = Math.min(width, height) < LEAST ? 0 : width * height
  areas.set(glass, area)
  return area
}

/** Breaks a foe into its pieces, as what it is made of does. They still are where they were. */
export const breakUp = (
  parts: readonly Whole[],
  { kind, height, force, crowd, colors, isFlashing }: Blow,
) => {
  const way = breaks[kind ? madeOf(kind) : "glass"]
  const { cut, most = 1, body, stands = 0, scraps, isAlwaysSo } = way
  const large = parts
    .flatMap(({ name, glass }) =>
      glass && areaOf(glass) > 0 ? [{ name, area: areaOf(glass) }] : [],
    )
    .toSorted((a, b) => b.area - a.area)
    .slice(0, most)
    .map(({ name }) => name)
  const glaring: ((isFlashing: boolean) => void)[] = []

  const pieces = parts.flatMap(({ name, view, glass }): Loose[] => {
    const isLarge = large.includes(name)
    const how = { name, stands, ...(isLarge && body && { manner: body }) }
    if (!isLarge || !cut || !glass) return [{ ...how, view }]
    const [across, down] = cut
    const shards = crack(glass, [
      across + (force > HARD && !isAlwaysSo ? 1 : 0),
      down,
    ])
    if (shards.length < 2) return [{ ...how, view }]
    view.updateLocalTransform()
    const { localTransform } = view
    const loose = shards.map(({ view: shard, x, y, flash }) => {
      shard.setFromMatrix(
        localTransform.clone().append(new Matrix(1, 0, 0, 1, x, y)),
      )
      flash(isFlashing)
      glaring.push(flash)
      return { ...how, view: shard, isBright: true }
    })
    view.removeFromParent()
    return loose
  })

  const isAlone = 1 / (1 + crowd / 4)
  const grown = Math.sqrt(Math.max(40, height) / MIDDLING)
  const bits = scraps.flatMap(({ glass, manner, count, size = 1, ...more }) => {
    const { colors: chosen = colors.map((_, i) => i) } = more
    const many = crowd >= CROWD ? 0 : count * isAlone * (0.75 + force * 1.1)
    return Array.from(
      { length: count === 1 ? 1 : Math.round(many * Math.min(1.6, grown)) },
      (_, i): Loose => {
        const { view } = createPart(glass)
        const isOne = count === 1
        const big = SIZE * size * grown * (isOne ? 1 : chance(0.65, 1.2))
        view.scale.set(big)
        view.position.set(
          isOne ? 0 : chance(-0.35, 0.35) * height,
          -height * (isOne ? 0.4 : chance(0.25, 0.75)),
        )
        view.rotation = isOne ? 0 : chance(-3, 3)
        // Nobody sees it before the foe has come open.
        view.visible = false
        const color = chosen[i % chosen.length]
        const own =
          typeof color === "string" ? color : colors[color % colors.length]
        const tint = Number.parseInt(own.slice(1), 16)
        return { name: "scrap", view, manner, tint, stands, isBright: true }
      },
    )
  })
  return {
    pieces: [...bits, ...pieces],
    coolDown() {
      for (const flash of glaring) flash(false)
    },
  }
}
