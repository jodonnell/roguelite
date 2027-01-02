import { Container, Graphics } from "pixi.js"
import { INK } from "@/src/draw/look"
import {
  affordable,
  costOf,
  goalOf,
  isGrown,
  isOpen,
  type Legacy,
} from "@/src/sim/legacy"
import { payableFor } from "@/src/session/lead"
import { FIRST_UPGRADE } from "@/src/sim/firstCastle"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { createPicture } from "@/src/draw/upgrades/picture"
import { runsLine, taskOf } from "./needs"
import { CREAM, GOLD, PALE, say, SEA } from "./text"

type Item = Readonly<{
  name: UpgradeName
  over: string
  overColor: string
  under: string
  isDark?: boolean
  /** How much of its price is there, from 0 to 1. */
  part?: number
  /** And how many runs away that is. */
  runs?: string
}>

const names = Object.keys(upgrades) as UpgradeName[]

const PICTURE = 130
const PICTURE_ROOM = 150
const APART = 84
/** So much room there is for all of it. */
const WIDEST = 1060
const BAR = { width: 320, height: 20 }
/** What is still closed is a shadow, but one that can be seen. */
const CLOSED = "#5a5698"

/** Whether nobody of the family has bought anything yet. */
const isFirst = ({ levels }: Legacy) => Object.keys(levels).length === 0

/** What there is to look forward to after a run, in at most two things. */
const itemsOf = (legacy: Legacy, opened: readonly UpgradeName[]): Item[] => {
  const items: Item[] = []
  const priceOf = (name: UpgradeName) => costOf(legacy, name) ?? 0
  if (isFirst(legacy) && affordable(legacy).includes(FIRST_UPGRADE)) {
    // Nobody knows yet what gold is for, so this is all that there is to read.
    const { name, does } = upgrades[FIRST_UPGRADE]
    const over = `Your ${legacy.gold} gold buys ${name}`
    return [{ name: FIRST_UPGRADE, over, overColor: GOLD, under: does }]
  }
  const goal = goalOf(legacy)
  // What the hen will open on. Nobody cares for what is new and too dear before that.
  const last = legacy.family.at(-1)
  const now = last ? payableFor(legacy, last.hero, null) : null
  const fresh = opened.find((name) => name !== goal?.name)
  if (now) {
    const count = affordable(legacy).length - 1
    const under = `${upgrades[now].name}${count > 0 ? `, or ${count} more` : ""}`
    const over = "You can buy now"
    items.push({ name: now, over, overColor: SEA, under })
  } else if (fresh) {
    const over = "New in the tail"
    const under = upgrades[fresh].name
    items.push({ name: fresh, over, overColor: SEA, under })
  }
  if (goal) {
    const { name, missing } = goal
    const runs = runsLine(legacy, missing)
    const over = `${missing} more gold for`
    const part = 1 - missing / priceOf(name)
    const under = upgrades[name].name
    items.push({ name, over, overColor: GOLD, under, part, runs })
  }
  const dark = names.find(
    (name) => isGrown(legacy, name) && !isOpen(legacy, name),
  )
  if (!goal && dark) {
    const under = taskOf(legacy, dark)
    const over = "Still in the dark"
    items.push({ name: dark, over, overColor: PALE, under, isDark: true })
  }
  return items
}

const createItem = ({
  name,
  over,
  overColor,
  under,
  isDark,
  part,
  runs,
}: Item) => {
  const view = Object.assign(new Container(), { long: 0 })
  const picture = createPicture(name, PICTURE)
  picture.x = PICTURE_ROOM / 2 - 12
  if (isDark) picture.tint = CLOSED
  view.addChild(picture)
  const lift = part === undefined ? 0 : -16
  const bare = { isBare: true }
  const first = say(over, PICTURE_ROOM, lift - 22, {
    ...bare,
    size: 30,
    color: overColor,
  })
  const second = say(under, PICTURE_ROOM, lift + 20, {
    ...bare,
    size: 40,
    color: CREAM,
  })
  for (const text of [first, second]) {
    text.anchor.set(0, 0.5)
    view.addChild(text)
  }
  view.long = PICTURE_ROOM + Math.max(first.width, second.width)
  if (part !== undefined) {
    // How near it is
    const { width, height } = BAR
    const y = lift + 54
    const bar = new Graphics().rect(PICTURE_ROOM, y, width, height)
    bar.fill("#120e24").stroke({ color: INK, width: 5 })
    bar.rect(PICTURE_ROOM, y, width * Math.max(0.02, part), height)
    bar.fill(GOLD)
    const away = say(runs ?? "", PICTURE_ROOM + width + 16, y + height / 2, {
      ...bare,
      size: 24,
      color: PALE,
    })
    away.anchor.set(0, 0.5)
    view.addChild(bar, away)
    const long = width + (runs ? 16 + away.width : 0)
    view.long = Math.max(view.long, PICTURE_ROOM + long)
  }
  return view
}

/** A line about what the family can light next, and how much is missing. */
export const createOutlook = (
  legacy: Legacy,
  opened: readonly UpgradeName[],
): Container => {
  const items = itemsOf(legacy, opened).map((item) => createItem(item))
  if (items.length === 0) {
    const all = say("Nothing is left to light but the way", 0, 0, {
      size: 34,
      color: PALE,
      isBare: true,
    })
    return new Container({ children: [all] })
  }
  const gaps = APART * (items.length - 1)
  let x = -(items.reduce((sum, { long }) => sum + long, gaps) / 2)
  for (const item of items) {
    item.x = x
    x += item.long + APART
  }
  const long = items.reduce((sum, item) => sum + item.long, gaps)
  const view = new Container({ children: items })
  view.scale.set(Math.min(1, WIDEST / long))
  return view
}
