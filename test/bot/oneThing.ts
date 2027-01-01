import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import { foeByMark, kindOf } from "@/src/sim/stepFoes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { isHunter } from "@/src/sim/hunter/hunter"
import type { Run } from "@/src/sim/state"

/*
 * Hands that have found one thing that works, and do nothing else: they never dodge, and
 * never look at what a lord is about to do. No lord may fall to them, or the dullest
 * answer would be the best one.
 */

/** They see where somebody was a quarter of a second ago. */
const SEES_LATE = 15
/** Near enough over it to plunge. */
const OVER = 70
/** Who goes up no faster than this may plunge. Nobody does at once. */
const HIGH_UP = -14
/** Whoever stays away is at least this far off. */
const AWAY = 620
/** So often a key is pressed anew. */
const PRESSES_EVERY = 8

type Place = Readonly<{ x: number; y: number; height: number }>

const towards = (run: Run, x: number, within: number): Partial<Input> => {
  const far = x - run.hero.x
  return { left: far < -within, right: far > within }
}

/**
 * Jumps on it, and plunges, and lets itself be thrown up to do so again: as soon as it
 * can, or from higher up.
 */
const bouncesFrom =
  (top: number) =>
  (run: Run, { x, y, height }: Place): Input => {
    const { hero } = run
    const isOver = Math.abs(x - hero.x) < OVER && hero.y < y - height * 0.5
    const isFalling = !hero.isGrounded && hero.vy > top
    const plunges = isOver && isFalling && hero.move === "free"
    return {
      ...NO_INPUT,
      ...towards(run, x, 12),
      jump: !plunges && (hero.isGrounded ? run.step % 4 < 2 : hero.vy < 0),
      down: plunges,
      attack: plunges && !hero.held.attack,
    }
  }

/** Goes to it, and strikes as fast as it can. */
const strikes = (run: Run, { x }: Place): Input => {
  const isNear = Math.abs(x - run.hero.x) < run.stats.reach + 40
  return {
    ...NO_INPUT,
    ...towards(run, x, run.stats.reach * 0.5),
    attack: isNear && run.step % PRESSES_EVERY === 0,
  }
}

/** Stays as far away as the room lets it, and throws what it has from there. */
const staysAway = (run: Run, { x }: Place): Input => {
  const { hero, step } = run
  const isNear = Math.abs(x - hero.x) < AWAY
  const way = x < hero.x ? 1 : -1
  // It looks at it in between, to throw that way.
  const looks = step % 24 < 3
  return {
    ...NO_INPUT,
    left: looks ? way > 0 : isNear && way < 0,
    right: looks ? way < 0 : isNear && way > 0,
    attack: step % 24 === 4,
    spell: step % 24 === 6,
    conjure: step % 24 === 8,
  }
}

const THINGS = {
  bounces: bouncesFrom(-Infinity),
  bouncesHigh: bouncesFrom(HIGH_UP),
  strikes,
  staysAway,
}
export type OneThing = keyof typeof THINGS
export const oneThings = Object.keys(THINGS) as OneThing[]

/** Hands that do this to the nearest lord in the room, and nothing else. */
export const createOneThing = (run: Run, what: OneThing) => {
  const seen: Place[] = []
  return {
    input(): Input {
      const { hero } = run
      const lords = run.rooms[run.at].foes
        .filter(
          ({ kind, reign }) =>
            kindOf(kind).isBoss || reign || isHunter({ kind }),
        )
        .toSorted((a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x))
      const [lord] = lords
      if (!lord) return NO_INPUT
      seen.push({ x: lord.x, y: lord.y, height: lord.height })
      if (seen.length > SEES_LATE) seen.shift()
      return THINGS[what](run, seen[0])
    },
  }
}

/** The halls of all lords that there are, also of one that no castle tells of. */
export const lordsHalls = (): readonly RoomName[] =>
  (Object.keys(rooms) as RoomName[]).filter((name) =>
    readPicture(rooms[name]).marks.some(({ mark }) => {
      const kind = foeByMark(mark)
      return kind && kindOf(kind).isBoss
    }),
  )
