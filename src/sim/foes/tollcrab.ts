import { createPiece } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { pick } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import {
  FOE_GRAVITY,
  type Foe,
  type FoeKind,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"
import { opensFor } from "./opening"
import { ATTACKS, thud } from "./tollcrabAttacks"
import { clawsOf } from "./tollcrabClaws"
import { goHome } from "./tollcrabGuest"
import { announce, remember, takeBack, thrownIn } from "./tollcrabIdeas"
import { bonk, type Mind, mindOf } from "./tollcrabMind"

/** How it is after each crack. */
type Phase = Readonly<{
  /** It cracks into this one with so much of its health left. */
  from: number
  /** Its times are this much of what they are at first. */
  pace: number
  /** All hurts so many times as much. */
  fury: number
  /** Each is shown alone and in this order, before it does as it likes. */
  attacks: readonly string[]
  /** For so long it moves about before the next. */
  idle: number
  /** For so much longer it does nothing before it begins with that. */
  breath: number
  /** How it moves between two attacks. */
  move: (foe: Foe, run: Run) => void
}>

const HEALTH = 1450
/** After it has come down it stays still for so long. */
const ENTRANCE_STEPS = 64
/** So long it lies there after what is no attack of its own. */
const LIES: Readonly<Record<string, number>> = {
  trip: 58,
  stars: 46,
  /**
   * After whatever it has done it is out of breath. That is always as long, also once it
   * has cracked, so that one learns it.
   */
  tired: 44,
}
/** After a crack it does nothing for so long, and for the breath of its phase. */
const CRACK_STEPS = 35
/** In one go it loses no more than this part of its health, and shuts. */
const MOST_AT_ONCE = 0.1
/** What part of a blow gets at it as it takes aim. */
const PEEPS_OUT = 0.5
const BEHIND_CLAWS = 0.6
/** The last crack leaves it with nothing to hide in. */
const BARE = 2

const CREEP_SPEED = 2.4
const SIDLE_SPEED = 4
const NEAREST = 5 * CELL
const FARTHEST = 8 * CELL

/** It sidles off to where no weapon gets. */
const sidle = (foe: Foe, run: Run) => {
  turnToHero(foe, run)
  const distance = Math.abs(wayToHero(foe, run).x)
  const way = distance < NEAREST ? -1 : distance > FARTHEST ? 1 : 0
  foe.vx = way * foe.facing * SIDLE_SPEED
}

const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    fury: 1,
    attacks: ["clapper", "scuttle", "toll", "peal"],
    idle: 22,
    breath: 0,
    /** It creeps nearer. */
    move(foe, run) {
      turnToHero(foe, run)
      foe.vx = foe.facing * CREEP_SPEED
    },
  },
  {
    from: 0.68,
    pace: 0.74,
    fury: 1.1,
    attacks: ["hang", "toll", "clapper", "scuttle", "peal"],
    idle: 13,
    breath: 35,
    move: sidle,
  },
  {
    from: 0.34,
    pace: 0.62,
    fury: 1.25,
    attacks: ["nip", "pull", "pounce"],
    idle: 9,
    breath: 45,
    move: sidle,
  },
]

/** What it does instead, until it is bare. What is new comes first. */
const WITH_IDEA: Readonly<
  Record<NonNullable<Mind["idea"]>, readonly (readonly string[])[]>
> = {
  guest: [
    ["guest", "clapper", "scuttle", "peal"],
    ["hang", "guest", "clapper", "scuttle", "peal"],
  ],
  echo: [
    ["toll", "scuttle", "toll", "clapper", "peal"],
    ["hang", "toll", "clapper", "scuttle", "peal"],
  ],
}

/** What it does after a peal: all of it can end on a shard. */
const TREADS = ["scuttle", "hang"]

/** The blows that it has taken still count in these. */
const GOES_ON = ["drop", "fetch"]

const paceOf = ({ cracks }: Foe) => PHASES[cracks].pace
const furyOf = ({ cracks }: Foe) => PHASES[cracks].fury

/** Its bell flies up on its rope, and stays there. */
const loseHouse = (foe: Foe, run: Run) => {
  const room = run.rooms[run.at]
  const others = [...room.foes, ...room.props, ...room.pieces]
  const id = Math.max(...others.map((one) => one.id)) + 1
  const middle = (room.grid[0].length * CELL) / 2
  const house = createPiece("ownHouse", id, middle, foe.homeY)
  // It may be out there just now.
  const { x, y } = thrownIn(run) ?? foe
  takeBack(foe, run)
  Object.assign(house, { x, y, wasX: x, wasY: y, state: "rises" })
  // A new list, as whoever draws them looks for that.
  room.pieces = [...room.pieces, house]
}

/** It cracks further, and is dazed by it, whatever it was about to do. */
const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.attack = "crack"
  foe.turns = 0
  mindOf(foe).opened = foe.health
  setMood(foe, "rest")
  // Everybody gets to breathe.
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
  if (foe.cracks === BARE) loseHouse(foe, run)
}

/** It has done what it wanted, and lies there panting. */
const tire = (foe: Foe) => {
  mindOf(foe).did = foe.attack
  foe.attack = "tired"
  foe.vx = 0
  setMood(foe, "rest")
}

/** It gets up, and knows again what it did last. */
const getUp = (foe: Foe) => {
  if (foe.attack === "tired") foe.attack = mindOf(foe).did ?? foe.attack
  setMood(foe, "idle")
}

/** Comes down from the ceiling, and lets itself be looked at. */
const enter = (foe: Foe, run: Run) => {
  foe.vx = 0
  if (!foe.isGrounded) {
    foe.moodSteps = 0
    // Nothing can hurt it or hold it up until it has landed.
    foe.safeSteps = 1
  } else if (foe.moodSteps === 1) {
    thud(foe, run)
    announce(foe, run)
  }
}

/** For how long it lies there, and how much it still takes before it shuts. */
const restOf = (foe: Foe) => {
  const { attack, cracks } = foe
  const lost = mindOf(foe).opened - foe.health
  return {
    steps:
      ATTACKS[attack]?.restSteps ??
      LIES[attack] ??
      CRACK_STEPS + PHASES[cracks].breath,
    most: cracks < BARE ? MOST_AT_ONCE * HEALTH - lost : undefined,
  }
}

/** What it can do now, with what it has thought of. */
const attacksOf = (foe: Foe): readonly string[] => {
  const { attacks } = PHASES[foe.cracks]
  const { idea } = mindOf(foe)
  if (!idea || foe.cracks === BARE) return attacks
  return WITH_IDEA[idea][foe.cracks]
}

/** What it does next: at first one after the other, then what it likes. */
const choose = (foe: Foe, run: Run): string => {
  const attacks = attacksOf(foe)
  const { attack: last, turns } = foe
  const fresh = opened(foe, run, attacks)
  if (turns < fresh.length) return fresh[turns]
  const isLast = (name: string) =>
    name === last ||
    `${name}Again` === last ||
    (name === "hang" && last === "drop") ||
    (name === "guest" && last === "fetch") ||
    (name === "scuttle" && (last === "rebound" || last === "trip"))
  const after = last === "peal" ? TREADS : attacks
  return pick(
    run,
    attacks.filter((name) => after.includes(name) && !isLast(name)),
  )
}

/** Whether the hero is over its bell, and not beside it. */
const isOver = ({ x, y, width, height }: Foe, hero: Run["hero"]) =>
  Math.abs(hero.x - x) < width / 2 && hero.y < y - height * 0.6

/**
 * The boss: an old crab that lives in a cracked bell. Nothing gets at it in there, so
 * one has to wait until it is out of breath, as it is after each attack. Or it is made to
 * come to grief by its own doing: each attack has an answer that costs it health, and
 * leaves it lying open at once. It looks out a little in each wind-up. It cracks twice as
 * it is beaten. After the first, what goes out comes back. After the second it is out
 * of its house, and that hangs in the room.
 */
export const tollcrab: FoeKind = {
  name: "Tollcrab",
  mark: "X",
  width: 230,
  height: 190,
  health: HEALTH,
  weight: 40,
  touch: 18,
  gold: 220,
  isBoss: true,
  fallsIn: 11 * CELL,
  pace: paceOf,
  fury: furyOf,
  parts: clawsOf,
  isHarmless: ({ mood, attack }) =>
    mood !== "strike" || !!ATTACKS[attack]?.isHarmless,
  guards(foe, { hero }) {
    const { mood, attack, cracks } = foe
    if (attack === "crack") return true
    if (cracks === BARE || mood === "rest" || foe.mind?.isOut) return false
    // It has to look out to take aim, so whoever dares can hit it then. But over it
    // there is bronze.
    if (mood === "windup") return isOver(foe, hero)
    return mood !== "strike" || attack !== "hang"
  },
  /**
   * As it peeps out in a wind-up, its bell takes half. One that is lifted takes none.
   * Out of its bell, it holds its claws before it until it lies open.
   */
  softness({ mood, attack, cracks, mind }) {
    if (cracks === BARE || mind?.isOut)
      return mood === "rest" ? 1 : BEHIND_CLAWS
    return mood === "windup" && !ATTACKS[attack]?.bears ? PEEPS_OUT : 1
  },
  opening(foe) {
    if (foe.mood !== "rest" || foe.attack === "crack") return null
    const { steps, most } = restOf(foe)
    return opensFor(steps - foe.moodSteps, steps, most)
  },
  act(foe, run) {
    const mind = mindOf(foe)
    if (mind.idea === undefined) remember(foe, run)
    if (foe.health < mind.health) mind.blows += 1
    mind.health = foe.health
    if (foe.moodSteps === 1) {
      if (foe.mood === "rest") mind.opened = foe.health
      // It goes on with the same up there.
      else if (foe.mood === "windup" && !GOES_ON.includes(foe.attack))
        mind.blows = 0
    }
    const next = PHASES.at(foe.cracks + 1)
    if (next && foe.health <= next.from * HEALTH) crack(foe, run)
    const phase = PHASES[foe.cracks]
    const attack = ATTACKS[foe.attack]
    const isLifted =
      foe.mood === "windup" || (foe.mood === "strike" && foe.attack === "hang")
    if (isLifted && attack?.bears && mind.blows >= attack.bears + foe.cracks) {
      bonk(run, foe, "bell")
    }
    // Its shadow goes with the throw that never came.
    if (foe.mood === "rest" && thrownIn(run)?.state === "aims") {
      takeBack(foe, run)
    }
    switch (foe.mood) {
      case "idle": {
        // It has not attacked yet.
        if (!foe.attack) {
          enter(foe, run)
          if (foe.moodSteps < ENTRANCE_STEPS) break
        } else if (mind.isOut) {
          goHome(foe)
          break
        } else phase.move(foe, run)
        // It runs after its chips while they still fly, once it has cracked.
        const idle = foe.attack === "peal" && foe.cracks > 0 ? 1 : phase.idle
        if (foe.moodSteps < idle || !foe.isGrounded) break
        foe.attack = choose(foe, run)
        foe.turns += 1
        setMood(foe, "windup")
        break
      }
      case "windup":
        foe.vx = 0
        if (attack.hangs) foe.vy = -FOE_GRAVITY
        attack.windup?.(foe, run)
        if (foe.moodSteps >= attack.windupSteps * phase.pace) {
          setMood(foe, "strike")
        }
        break
      case "strike":
        if (attack.strike(foe, run)) tire(foe)
        break
      case "rest": {
        foe.vx = 0
        const { steps, most = 0 } = restOf(foe)
        if (foe.moodSteps >= steps || most < 0) getUp(foe)
        break
      }
    }
  },
}
