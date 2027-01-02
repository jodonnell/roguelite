import { createPiece } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { pick } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"
import { opensFor } from "./opening"
import { ATTACKS, thud } from "./tollcrabAttacks"
import { CLAPS_AT, clawsOf } from "./tollcrabClaws"
import { goHome } from "./tollcrabGuest"
import { announce, remember, takeBack, thrownIn } from "./tollcrabIdeas"
import { bonk, mindOf, STAGGERS } from "./tollcrabMind"

/** What it does one after the other, before it has to catch its breath. */
type Row = readonly string[]

/** How it is after each crack. */
type Phase = Readonly<{
  /** It cracks into this one with so much of its health left. */
  from: number
  /** Its wind-ups take this part of what they take at first. */
  pace: number
  /** At first it shows these, in this order. After that it does as it likes. */
  shows: readonly Row[]
  rows: readonly Row[]
  /** For so long it pants after a row. */
  breath: number
  /** It comes at the hero so fast. */
  speed: number
}>

const HEALTH = 2100
/** After it has come down it stays still for so long. */
const ENTRANCE_STEPS = 64
/** So much of its health, lost to blows in a row, makes it stagger. */
const STAGGERS_AT = 0.11
/** Its bell rings on for so long after a blow, and then that dies away. */
const RINGS_ON = 150
const DIES_AWAY = 1 / 90
/** So many blows from one spot, and it claps its claws together over that. */
const STAYS_FOR = 5
const ONE_SPOT = 1.5 * CELL
/** So many times a blow counts while it reels. */
const REELING = 1.5
/** For so long it reels, by what it is seen to do. */
const REELS: Readonly<Record<string, number>> = {
  stars: 90,
  trip: 110,
  crack: 110,
}
/** The last crack leaves it with nothing to hide in. */
const BARE = 2
/** It is that much lower then. */
const BARE_HEIGHT = 150

/** It comes as near as this, and only then begins. */
const NEAR = 4.5 * CELL
/** Sooner or later it begins from where it is. */
const COMES_FOR = 70
/** Between two attacks of one row there is hardly more than a blink. */
const LINK_STEPS = 12
const STROLL = 1.6

const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    shows: [["toll"], ["scuttle"], ["clapper"], ["peal", "toll"]],
    rows: [
      ["scuttle", "toll"],
      ["clapper", "scuttle"],
      ["toll", "clapper"],
      ["peal", "toll"],
    ],
    breath: 60,
    speed: 4.5,
  },
  {
    from: 0.67,
    pace: 0.9,
    shows: [["swing"], ["hang"], ["scuttle", "toll"]],
    rows: [
      ["swing"],
      ["hang", "toll"],
      ["scuttle", "toll"],
      ["peal", "swing"],
      ["clapper", "hang"],
    ],
    breath: 55,
    speed: 5,
  },
  {
    from: 0.34,
    pace: 0.85,
    shows: [["nip"], ["pull"], ["pounce"]],
    rows: [
      ["nip", "pounce"],
      ["pull", "nip"],
      ["pounce", "nip"],
      ["pull", "pounce"],
    ],
    breath: 50,
    speed: 6,
  },
]

/** What it has thought of comes first, and then among the rest. */
const WITH_IDEA = {
  guest: [["guest"]],
  echo: [["toll"]],
} as const satisfies Record<string, readonly Row[]>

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
  foe.height = BARE_HEIGHT
}

/** It cracks further, and reels from that, whatever it was about to do. */
const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.attack = "crack"
  foe.turns = 0
  foe.vx = 0
  Object.assign(mindOf(foe), { ring: 0, row: [] })
  setMood(foe, "rest")
  // Everybody gets to breathe.
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
  if (foe.cracks === BARE) loseHouse(foe, run)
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

const isReeling = ({ mood, attack }: Foe) =>
  mood === "rest" && STAGGERS.includes(attack)

/** For how long it does nothing now. */
const restOf = ({ attack, cracks }: Foe): number =>
  REELS[attack] ?? (attack === "tired" ? PHASES[cracks].breath : 46)

/** What it does next: at first what is new, then what it likes, but nothing twice. */
const choose = (foe: Foe, run: Run): Row => {
  const { shows, rows } = PHASES[foe.cracks]
  const { idea, did } = mindOf(foe)
  const own = idea && foe.cracks < BARE ? WITH_IDEA[idea] : []
  const first = [...own, ...shows]
  const names = opened(
    foe,
    run,
    first.map(([name]) => name),
  )
  const { turns } = foe
  if (turns < names.length) {
    const name = names[turns]
    return first.find(([one]) => one === name) ?? [name]
  }
  return pick(
    run,
    [...own, ...rows].filter(([name]) => name !== did),
  )
}

/** Whoever has struck it again and again from one spot, and is there yet. */
const isStoodBy = (foe: Foe, run: Run) =>
  mindOf(foe).stays >= STAYS_FOR && Math.abs(wayToHero(foe, run).x) < CLAPS_AT

const begin = (foe: Foe, run: Run) => {
  const mind = mindOf(foe)
  if (isStoodBy(foe, run)) {
    mind.stays = 0
    foe.attack = "clap"
    return setMood(foe, "windup")
  }
  if (mind.row.length === 0) {
    mind.row = choose(foe, run)
    foe.turns += 1
  }
  const [next, ...row] = mind.row
  Object.assign(mind, { row, did: next })
  foe.attack = next
  setMood(foe, "windup")
}

/** It comes at the hero, and walks about before it, but never stands there. */
const come = (foe: Foe, run: Run) => {
  turnToHero(foe, run)
  const far = Math.abs(wayToHero(foe, run).x)
  const { speed } = PHASES[foe.cracks]
  foe.vx = foe.facing * (far > NEAR ? speed : far > NEAR / 2 ? STROLL : -STROLL)
  return far <= NEAR
}

/** It is through with an attack. It goes on with its row, or has to breathe. */
const finish = (foe: Foe) => {
  foe.vx = 0
  if (mindOf(foe).row.length > 0) return setMood(foe, "idle")
  foe.attack = "tired"
  setMood(foe, "rest")
}

/** Nothing stops that one, or whoever strikes the fastest would never meet it. */
const isClapping = ({ attack, mood }: Foe) =>
  attack === "clap" && (mood === "windup" || mood === "strike")

/** It feels each blow in its bell. Enough of them in a row, and it staggers. */
const feel = (foe: Foe, run: Run) => {
  const mind = mindOf(foe)
  const lost = mind.health - foe.health
  mind.health = foe.health
  mind.since += 1
  if (Math.abs(run.hero.x - mind.spot) > ONE_SPOT) {
    Object.assign(mind, { spot: run.hero.x, stays: 0 })
  }
  if (lost <= 0) {
    if (mind.since > RINGS_ON) mind.ring = Math.max(0, mind.ring - DIES_AWAY)
    return
  }
  mind.since = 0
  mind.stays += 1
  mind.way = run.hero.x < foe.x ? 1 : -1
  if (isReeling(foe)) return
  mind.ring = Math.min(1, mind.ring + lost / (STAGGERS_AT * HEALTH))
}

/**
 * The boss: an old crab that lives in a cracked bell. Each blow at it counts in full,
 * always. It does a few things in a row, and then has to catch its breath. Blows in a
 * row ring its bell higher and higher until it staggers, and so do a wall that it runs
 * into, its own clapper, its own splinters, and its own house: then a blow counts for
 * more. It cracks twice. After the first it swings through the hall on its rope, and
 * after the second it is out of its house, which hangs in the room for both of them.
 */
export const tollcrab: FoeKind = {
  name: "Tollcrab",
  mark: "X",
  width: 230,
  height: 190,
  health: HEALTH,
  weight: 40,
  touch: 10,
  gold: 220,
  isBoss: true,
  fallsIn: 11 * CELL,
  pace: ({ cracks }) => PHASES[cracks].pace,
  parts: clawsOf,
  isHarmless: ({ mood, attack }) =>
    mood !== "strike" || !!ATTACKS[attack]?.isHarmless,
  softness: (foe) => (isReeling(foe) ? REELING : 1),
  opening(foe) {
    if (!isReeling(foe)) return null
    const steps = restOf(foe)
    return opensFor(steps - foe.moodSteps, steps)
  },
  act(foe, run) {
    const mind = mindOf(foe)
    if (mind.idea === undefined) remember(foe, run)
    feel(foe, run)
    const isOn = isClapping(foe)
    if (mind.ring >= 1 && !isOn) bonk(run, foe, mind.isOut ? "outside" : "bell")
    const next = PHASES.at(foe.cracks + 1)
    if (next && !isOn && foe.health <= next.from * HEALTH) crack(foe, run)
    const attack = ATTACKS[foe.attack]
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
        }
        const isNear = come(foe, run)
        if (!foe.isGrounded || foe.moodSteps < LINK_STEPS) break
        const isBound = mind.row.length > 0
        if (isBound || isNear || foe.moodSteps > COMES_FOR) begin(foe, run)
        break
      }
      case "windup":
        foe.vx = 0
        attack.windup?.(foe, run)
        if (foe.moodSteps >= attack.windupSteps * PHASES[foe.cracks].pace) {
          setMood(foe, "strike")
        }
        break
      case "strike":
        if (attack.strike(foe, run)) finish(foe)
        break
      case "rest":
        foe.vx = 0
        if (attack?.waits) {
          if (attack.waits(foe, run)) finish(foe)
        } else if (foe.moodSteps >= restOf(foe)) setMood(foe, "idle")
        break
    }
  },
}
