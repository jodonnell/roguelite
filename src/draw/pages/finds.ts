import { Container, type Text } from "pixi.js"
import { SET_COLORS } from "@/src/draw/gear/colors"
import { badgeOf } from "@/src/draw/gear/index"
import { findLooks } from "@/src/draw/finds/index"
import { THEME_COLORS } from "@/src/draw/finds/colors"
import { createPart } from "@/src/draw/glass/part"
import { type FindName, findOf } from "@/src/sim/finds"
import { themes } from "@/src/sim/finds/themes"
import type { Run } from "@/src/sim/state"
import {
  FOUND_HEAD,
  FOUND_ROW,
  FOUND_ROWS,
  FOUND_WORDS,
  placeOfFound,
} from "./plates/found"
import { setsAtWork } from "./howTo"
import { CREAM, fitTo, GOLD, PALE, say } from "./text"

const PICTURE = 0.52
/** The words get smaller until they fit, but no smaller than this. */
const SIZES = [24, 23, 22, 21, 20, 19, 18]
const WRAP = FOUND_ROW.width - FOUND_WORDS - 16
const MOST_HIGH = FOUND_ROW.height - 20
const BETWEEN = 3
/** So many find room in one row, by their names. */
const MOST_SHARED = 3
const WORDS_X = FOUND_HEAD.x - FOUND_ROW.width / 2 + FOUND_WORDS

type FindsList = Readonly<{
  view: Container
  /** How brightly each of its rows is lit. */
  lights: readonly number[]
}>

const pictureOf = (run: Run, name: FindName) => {
  const picture = createPart(findLooks[name].emblem).view
  if (findOf(name).isOut?.(run)) picture.tint = "#6a68a0"
  return picture
}

const headingOf = (run: Run, name: FindName, size: number, wide: number) => {
  const { name: title, count, isOut } = findOf(name)
  const left = count?.(run) ?? 0
  const text = left > 0 ? `${title}: ${left}` : title
  const color = isOut?.(run) ? PALE : GOLD
  const label = fitTo(say(text, 0, 0, { size, color, isBare: true }), wide)
  label.anchor.set(0, 0)
  return label
}

/** One that has a row for itself, and says what it does. */
const createRow = (
  picture: Container,
  label: Text,
  does: string,
  row: number,
) => {
  const { x, y } = placeOfFound(row)
  picture.position.set(x, y)
  picture.scale.set(PICTURE)
  const bodyOf = (size: number) => {
    const body = say(does, 0, 0, {
      size,
      color: CREAM,
      wrap: WRAP,
      isBare: true,
    })
    body.style.align = "left"
    body.anchor.set(0, 0)
    return body
  }
  let body = bodyOf(SIZES[0])
  for (const size of SIZES.slice(1)) {
    if (label.height + BETWEEN + body.height <= MOST_HIGH) break
    body.destroy()
    body = bodyOf(size)
  }
  const top = y - (label.height + BETWEEN + body.height) / 2
  label.position.set(WORDS_X, top)
  body.position.set(WORDS_X, top + label.height + BETWEEN)
  return [picture, label, body]
}

/** Some that share a row: only their pictures and names. */
const createShared = (run: Run, names: readonly FindName[], row: number) => {
  const { x, y } = placeOfFound(row)
  const high = (FOUND_ROW.height - 20) / names.length
  const size = Math.min(PICTURE, high / 180)
  return names.flatMap((name, i) => {
    const middle = y + (i - (names.length - 1) / 2) * high
    const picture = pictureOf(run, name)
    picture.position.set(x, middle)
    picture.scale.set(size)
    const label = headingOf(run, name, Math.min(28, high * 0.6), WRAP)
    label.anchor.set(0, 0.5)
    label.position.set(WORDS_X, middle)
    return [picture, label]
  })
}

const createFindRow = (run: Run, name: FindName, row: number) => {
  const { does, theme } = findOf(name)
  const kind = say(themes[theme].name, WORDS_X + WRAP, 0, {
    size: 21,
    color: THEME_COLORS[theme],
    isBare: true,
  })
  kind.anchor.set(1, 0)
  const label = headingOf(run, name, 28, WRAP - kind.width - 14)
  const parts = createRow(pictureOf(run, name), label, does, row)
  kind.y = label.y + 5
  return [...parts, kind]
}
const createSetRow = (
  { set, name, does }: ReturnType<typeof setsAtWork>[number],
  row: number,
) => {
  const [, color] = SET_COLORS[set]
  const label = fitTo(say(name, 0, 0, { size: 28, color, isBare: true }), WRAP)
  label.anchor.set(0, 0)
  return createRow(createPart(badgeOf(set)).view, label, does, row)
}

/** If there are more than there are rows, the oldest share some: they are known best. */
const rowsOf = (
  has: readonly FindName[],
  most: number,
): (readonly FindName[])[] => {
  const over = Math.max(0, has.length - most)
  const sharing = Math.min(most, Math.ceil(over / (MOST_SHARED - 1)))
  const shared = over + sharing
  return [
    ...Array.from({ length: sharing }, (_, row) =>
      has.slice(
        Math.round((row * shared) / sharing),
        Math.round(((row + 1) * shared) / sharing),
      ),
    ),
    ...has.slice(shared).map((name) => [name]),
  ]
}

/** What each find and each set does for a hero. Null if it has none. */
export const createFindsList = (run: Run): FindsList | null => {
  const { has } = run.finds
  const working = setsAtWork(run)
  if (has.length + working.length === 0) return null
  const rows = rowsOf(has, FOUND_ROWS - working.length)
  const head = say("What you have", FOUND_HEAD.x, FOUND_HEAD.y, {
    size: 34,
    isBare: true,
  })
  const view = new Container({
    children: [
      head,
      ...rows.flatMap((names, row) =>
        names.length > 1
          ? createShared(run, names, row)
          : createFindRow(run, names[0], row),
      ),
      ...working.flatMap((set, i) => createSetRow(set, rows.length + i)),
    ],
  })
  return {
    view,
    lights: Array.from({ length: FOUND_ROWS }, (_, row) => {
      if (row >= rows.length + working.length) return 0
      const names = rows[row] ?? []
      const isOut = ({ isOut: is }: ReturnType<typeof findOf>) => is?.(run)
      const isSpent = names.length > 0 && names.map(findOf).every(isOut)
      return isSpent ? 0.4 : 0.9
    }),
  }
}
