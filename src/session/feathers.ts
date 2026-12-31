import type { HeroName } from "@/src/sim/heroes"
import { isGrown, type Legacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { heroOf, namesIn, PLUMES } from "@/src/sim/upgrades/tree"
import type { Plume, Upgrade } from "@/src/sim/upgrades/upgrade"

/*
 * Where the upgrades are on their page: each is a feather in the tail of a great hen,
 * and what is for one hero alone is on a chick of hers. Only what has grown is there.
 * All of it is in a land of its own, which is looked at from farther away as it grows.
 */

type Place = Readonly<{ x: number; y: number }>
type Feather = Place & Readonly<{ angle: number }>

/** The hen stands here, and all her feathers point away from it. */
export const TAIL: Place = { x: 700, y: 742 }

const plumes = Object.keys(PLUMES) as Plume[]
/** From one plume to the next. More than half a circle would hang to the ground. */
const APART = (28 * Math.PI) / 180
/** How far out the eyes are, by their place on the plume. */
const FAR = [305, 452, 598, 744, 912, 1080]
/** They don't stand quite in line, as nothing does that grew. */
const ASTRAY = [0, 0.045, -0.04, 0.035, 0, 0]

/** The chicks stand to both sides, in the order in which they hatched. */
const FIRST_CHICK = 250
const NEXT_CHICK = 178
const CHICK_DOWN = 456
/** How high over a chick its feathers are. */
const CHICK_FAR = [156, 304]

/** Where the chick with this number stands, counted from 0. */
export const placeOfChick = (number: number): Place => {
  const side = number % 2 ? -1 : 1
  const out = FIRST_CHICK + NEXT_CHICK * Math.floor(number / 2)
  return { x: TAIL.x + side * out, y: TAIL.y + CHICK_DOWN }
}

/** The heroes whose chicks have hatched, the first to hatch first. */
export const chicksOf = ({ family }: Pick<Legacy, "family">): HeroName[] => [
  ...new Set(family.map(({ hero }) => hero)),
]

/** Where the eye of a feather is, and which way it points. */
export const placeOfFeather = (
  legacy: Pick<Legacy, "family">,
  name: UpgradeName,
): Feather => {
  const { branch }: Upgrade = upgrades[name]
  const place = namesIn(branch).indexOf(name)
  const hero = heroOf(name)
  if (hero) {
    const { x, y } = placeOfChick(Math.max(0, chicksOf(legacy).indexOf(hero)))
    return { x, y: y - CHICK_FAR[place], angle: -Math.PI / 2 }
  }
  const number = plumes.indexOf(branch as Plume) - (plumes.length - 1) / 2
  const angle = -Math.PI / 2 + number * APART + ASTRAY[place]
  return {
    x: TAIL.x + Math.cos(angle) * FAR[place],
    y: TAIL.y + Math.sin(angle) * FAR[place],
    angle,
  }
}

const names = Object.keys(upgrades) as UpgradeName[]

/** All feathers that the hen has grown for this family, and where. */
export const feathersOf = (legacy: Legacy): ReadonlyMap<UpgradeName, Feather> =>
  new Map(
    names
      .filter((name) => isGrown(legacy, name))
      .map((name) => [name, placeOfFeather(legacy, name)] as const),
  )

/** The way into the castle, beside the window. It stays where it is on the page. */
export const GO_PLACE: Place = { x: 1640, y: 944 }

/** The nearest place this way, or the same if there is none. */
export const nextPlace = <Name>(
  places: ReadonlyMap<Name, Place>,
  from: Name,
  right: number,
  down: number,
): Name => {
  const start = places.get(from)
  if (!start) return from
  let best = { to: from, far: Infinity }
  for (const [to, place] of places) {
    const x = place.x - start.x
    const y = place.y - start.y
    const along = x * right + y * down
    const aside = Math.abs(x * down) + Math.abs(y * right)
    // Straight on is better than nearer, but aside.
    const far = along + 2 * aside
    if (to !== from && along > 1 && far < best.far) best = { to, far }
  }
  return best.to
}

/** On the page of the hen, that is a feather or the way into the castle. */
type Chosen = UpgradeName | "go"

/**
 * The next feather this way. Past the last one to the right and below is the way into
 * the castle, and from there it goes back to where one was.
 */
export const nextFeather = (
  legacy: Legacy,
  from: Chosen,
  right: number,
  down: number,
  last: UpgradeName | null,
): Chosen => {
  const places = feathersOf(legacy)
  if (from === "go") {
    if (right > 0 || down > 0) return "go"
    if (last && places.has(last)) return last
    return firstFeather(legacy)
  }
  const next = nextPlace(places, from, right, down)
  return next === from && (right > 0 || down > 0) ? "go" : next
}

/** The one in the middle, from where all others are near. */
const firstFeather = (legacy: Legacy): Chosen => {
  const all = [...feathersOf(legacy)].map(([name, { x, y }]) => ({
    name,
    far: Math.hypot(x - TAIL.x, y - (TAIL.y - FAR[0])),
  }))
  return all.reduce((a, b) => (b.far < a.far ? b : a)).name
}
