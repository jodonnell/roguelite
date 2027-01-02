import { Container, Graphics } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Game } from "@/src/session/game"
import { openStorage } from "@/src/session/storage"
import { castsOf } from "@/src/sim/conjure"
import { isAtBeginning, roomsSeen } from "@/src/sim/entrance"
import type { GameEvent } from "@/src/sim/events"
import { heroes } from "@/src/sim/heroes"
import { isHuntedHere } from "@/src/sim/hunter/hunter"
import { spells } from "@/src/sim/spells"
import type { Spell } from "@/src/sim/spells/spell"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { createHints, type Deed } from "@/src/draw/pages/keys"
import { INK } from "@/src/draw/look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { turns } from "@/src/draw/turns"
import { boxAt, isClear, type OpenWay, openWays } from "@/src/draw/ways"
import { CELL } from "@/src/sim/grid"
import type { Corner } from "./clear"
import { createHintTimes } from "./hints"
import type { Box } from "./map"

type Coach = Readonly<{
  view: Container
  /** Finds out what was done, and what is of use now. */
  step: (run: Run) => void
  /**
   * `seen` is the corner of the part of the room that is seen, and `health` is how far the
   * bar of the hero and what follows it come in from the left. `map` is where the map begins.
   */
  draw: (
    game: Game,
    device: Device,
    seconds: number,
    seen: Corner,
    between: Readonly<{ health: number; map: number }>,
  ) => void
  /** Nobody has to be told of what was done. */
  learn: (what: string) => void
  /** What it covers of the stage. */
  box: () => Box
}>

/** Something to press, and what it does. */
type Hint = Readonly<{ what: string; deed: Deed; words: string }>

/** Whether a found spell has just been cast. */
const isConjuring = (event: GameEvent) =>
  event.type === "spell" && event.deed === "cast"
/** After so many ways down through a floor, one knows how to take them. */
const DROPS = 3
/** After so many rooms, one would like to see where one is. */
const MANY_ROOMS = 4
/** From so near, a foe is about to be fought. */
const NEAR = 10 * CELL

/** There is stone under a floor, and a line of a storyteller goes below this. */
const LOW = STAGE_HEIGHT - 80
/** Where the keys are shown: the first of these that no way out is behind. */
const PLACES = [
  { x: STAGE_WIDTH / 2, y: 56 },
  { x: STAGE_WIDTH / 2, y: LOW },
  { x: STAGE_WIDTH * 0.24, y: LOW },
  { x: STAGE_WIDTH * 0.76, y: LOW },
]
const REACH = { width: 820, height: 96 }
/** Who has a great deal of health has such a long bar that the keys go below it. */
const BELOW_HEALTH = 88
const FROM_HEALTH = 12
/** Between the health and a wide map, long words are smaller, but no more than this. */
const SMALLEST = 0.7

/** Whether the hero is over a way down, on the platforms or in it. */
const isAtWayDown = ({ hero }: Run, ways: readonly OpenWay[]) =>
  ways.some(
    ({ side, box }) =>
      side === "bottom" &&
      hero.x > box.left &&
      hero.x < box.right &&
      hero.y > box.top - CELL - 2,
  )
const isFoeNear = ({ hero, rooms, at }: Run) =>
  rooms[at].foes.some(({ x, y }) => Math.hypot(x - hero.x, y - hero.y) < NEAR)

/**
 * Shows a key when it is of use, until it was used or was shown often enough. How to
 * walk, jump and fight is seen in windows of the first castle: see `lessons.ts`.
 */
export const createCoach = (): Coach => {
  const hints = createHints(0, 0, 38)
  /** Dark glass, as in a fight one has only a glance for it. */
  const strip = new Graphics()
  const view = new Container({ children: [strip, hints.view], alpha: 0 })
  const times = createHintTimes(openStorage())
  let now: Hint | null = null
  let shown = ""
  let place = PLACES[0]
  let lower = 0
  /** A room was entered, and the best place is looked for again. */
  let isAnew = true
  let isDown = false
  let drops = 0

  /** All that is of use now, with the best of them first. */
  const usefulFor = (run: Run): Hint[] => {
    const { stats, heir, finds, folk, spell, hero, gone } = run
    // The cards say themselves what to press, and so does a talk.
    if (finds.offer || folk.talk || run.ending) return []
    // The name of a champion is there, and nobody reads while a lord is about to strike.
    const { foes } = run.rooms[run.at]
    if (foes.some(({ reign, kind }) => reign || kindOf(kind).isBoss)) return []
    // And so is that of the hunter, and then there is only one thing to do.
    if (isHuntedHere(run)) return []
    if (isDown && hero.isGrounded) {
      return [{ what: "drop", deed: "drop", words: "Go down" }]
    }
    const known = roomsSeen(run)
    // Nobody looks at a map before the room is won.
    const isWon = run.rooms[run.at].foes.length === 0
    if (run.hasMap && known >= MANY_ROOMS && isWon) {
      return [{ what: "map", deed: "map", words: "Hold for the whole map" }]
    }
    // The first castle has its windows.
    if (gone === 0 || !isFoeNear(run)) return []
    // And so has the first room of a hero that is new.
    if (run.isNew && isAtBeginning(run, run.at)) return []
    // Each hero has another, so it is shown for each.
    const { knack, dash = "Dash" } = heroes[heir.hero]
    const useful: Hint[] = []
    // The dash first, as it helps the most, and is the easier one to understand.
    if (stats.dashes > 0) {
      useful.push({ what: `dash ${dash}`, deed: "dash", words: dash })
    }
    const own = knack ?? (stats.fireflies > 0 ? "Send out fireflies" : null)
    if (own) {
      useful.push({ what: `knack ${heir.hero}`, deed: "spell", words: own })
    }
    if (spell && castsOf(run) >= 1) {
      const { name, when }: Spell = spells[spell.name]
      const words = when ? `${name}, ${when}` : name
      useful.push({ what: `spell ${spell.name}`, deed: "conjure", words })
    }
    return useful
  }

  const learn = ({ events, heir, hero }: Run) => {
    const { dash = "Dash" } = heroes[heir.hero]
    for (const event of events) {
      const { type } = event
      if (type === "dash") times.learn(`dash ${dash}`)
      // A blow may tell of itself as a knack does, but isn't on that key.
      const isKnack = type === "knack" && hero.held.spell
      if (type === "cast" || isKnack) times.learn(`knack ${heir.hero}`)
      if (isConjuring(event) && event.type === "spell") {
        times.learn(`spell ${event.spell}`)
      }
    }
    if (drops >= DROPS) times.learn("drop")
  }

  return {
    view,
    learn: times.learn,
    step(run) {
      if (run.step <= 1) times.begin()
      const hasLeft = run.events.some(({ type }) => type === "room")
      if (hasLeft) {
        isAnew = true
        times.leave()
      }
      if (hasLeft && isDown && !run.hero.isGrounded) drops += 1
      isDown = isAtWayDown(run, openWays(run))
      learn(run)
      const useful = usefulFor(run)
      const wordsOf = (what: string) =>
        [...useful, now].find((one) => one?.what === what)?.words
      const next = times.step(
        useful.map(({ what }) => what),
        (what) => {
          const words = wordsOf(what)
          return !!words && turns.ask("coach", "hint", words)
        },
      )
      now = [...useful, now].find((one) => one?.what === next) ?? null
    },
    box: () => boxAt({ x: place.x, y: place.y + lower }, REACH),
    draw({ screen }, device, seconds, seen, { health, map }) {
      if (screen.name !== "run") return
      const wanted = now && JSON.stringify([now, device])
      const ways = openWays(screen.run)
      const isFree = (one: typeof place) =>
        isClear(boxAt(one, REACH), ways, seen)
      const next =
        isFree(place) && !isAnew ? place : (PLACES.find(isFree) ?? place)
      isAnew &&= next !== place
      const isSame = wanted === shown && next === place
      // The old one goes before the new one comes.
      const way = isSame ? 4 : -7
      const alpha = view.alpha + way * seconds
      view.alpha = Math.max(0, Math.min(1, alpha))
      if (isSame || view.alpha > 0 || !now) return
      shown = wanted ?? ""
      hints.draw([[now.deed, now.words]], device)
      const width = hints.view.width + 52
      const right = map - FROM_HEALTH
      const isUnderMap = next === PLACES[0] && next.x + width / 2 > right
      const room = right - health - FROM_HEALTH
      const isTooSmall = isUnderMap && room < width * SMALLEST
      place = (isTooSmall && PLACES.slice(1).find(isFree)) || next
      isAnew = false
      const isBetween = isUnderMap && !isTooSmall
      const size = isBetween ? Math.min(1, room / width) : 1
      const x = isBetween ? right - (width * size) / 2 : place.x
      const isOnHealth = x - (width * size) / 2 < health + FROM_HEALTH - 1
      lower = place === PLACES[0] && isOnHealth ? BELOW_HEALTH : 0
      view.scale.set(size)
      view.position.set(x, place.y + lower)
      strip.clear().roundRect(-width / 2, -35, width, 70, 16)
      strip.fill({ color: INK, alpha: 0.72 })
    },
  }
}
