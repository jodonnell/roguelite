import { Container } from "pixi.js"
import {
  affordable,
  costOf,
  goalOf,
  isOpen,
  type Legacy,
} from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { type Atlas, SHADE } from "./atlas"
import { taskOf } from "./needs"
import { CREAM, GOLD, PALE, say, SEA } from "./text"

type Item = Readonly<{
  name: UpgradeName
  over: string
  overColor: string
  under: string
  isDark?: boolean
}>

const names = Object.keys(upgrades) as UpgradeName[]

const PICTURE = 0.31
const PICTURE_ROOM = 80
const APART = 70

/** What there is to look forward to after a run, in at most two things. */
const itemsOf = (legacy: Legacy, opened: readonly UpgradeName[]): Item[] => {
  const items: Item[] = []
  const priceOf = (name: UpgradeName) => costOf(legacy, name) ?? 0
  const ready = affordable(legacy).sort((a, b) => priceOf(b) - priceOf(a))
  const [dearest] = ready
  if (opened.length > 0) {
    const [name] = opened
    const more = opened.length > 1 ? `, and ${opened.length - 1} more` : ""
    const under = `${upgrades[name].name}${more}`
    items.push({ name, over: "New in the tail", overColor: SEA, under })
  } else if (dearest) {
    const more = ready.length > 1 ? `, or ${ready.length - 1} more` : ""
    const under = `${upgrades[dearest].name}${more}`
    const over = "The family can light"
    items.push({ name: dearest, over, overColor: SEA, under })
  }
  const goal = goalOf(legacy)
  if (goal) {
    const { name, missing } = goal
    const over = `${missing} more gold for`
    items.push({ name, over, overColor: GOLD, under: upgrades[name].name })
  }
  const dark = names.find((name) => !isOpen(legacy, name))
  if (!goal && dark) {
    const under = taskOf(legacy, dark)
    const over = "Still in the dark"
    items.push({ name: dark, over, overColor: PALE, under, isDark: true })
  }
  return items
}

const createItem = (
  atlas: Atlas,
  { name, over, overColor, under, isDark }: Item,
) => {
  const view = Object.assign(new Container(), { long: 0 })
  const picture = atlas.put(view, name, PICTURE_ROOM / 2 - 8, 0)
  picture?.scale.set(PICTURE)
  if (picture && isDark) picture.tint = SHADE
  const first = say(over, PICTURE_ROOM, -16, { size: 23, color: overColor })
  const second = say(under, PICTURE_ROOM, 15, { size: 29, color: CREAM })
  for (const text of [first, second]) {
    text.anchor.set(0, 0.5)
    view.addChild(text)
  }
  view.long = PICTURE_ROOM + Math.max(first.width, second.width)
  return view
}

/** A line about what the family can light next, and how much is missing. */
export const createOutlook = (
  atlas: Atlas,
  legacy: Legacy,
  opened: readonly UpgradeName[],
): Container => {
  const items = itemsOf(legacy, opened).map((item) => createItem(atlas, item))
  if (items.length === 0) {
    const all = say("Nothing is left to light but the way", 0, 0, {
      size: 27,
      color: PALE,
    })
    return new Container({ children: [all] })
  }
  const gaps = APART * (items.length - 1)
  let x = -(items.reduce((sum, { long }) => sum + long, gaps) / 2)
  for (const item of items) {
    item.x = x
    x += item.long + APART
  }
  return new Container({ children: items })
}
