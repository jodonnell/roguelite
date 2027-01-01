import type { Foe } from "@/src/sim/foes/foe"
import type { HeroName } from "@/src/sim/heroes"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/*
 * What a bot has learnt by looking, for one that doesn't know the rules of the foes from
 * the start. It learns poses: a foe of a kind, in one of its attacks, as it warns, strikes
 * or rests. All of that is seen on the screen. Whatever it hasn't got the meaning of yet,
 * it takes for a foe that goes on as it is.
 */

/** How somebody learns. */
export type Learner = Readonly<{
  /** Having seen a thing so many times, it gets the meaning of it every second time. */
  lessons: number
  /** The part of the attacks of a lord at which it stays near, though it can't read them. */
  dares: number
  /** Else it stays as far off as this until it sees an opening that it knows, in pixels. */
  staysOff: number
  /** The part of the attacks from behind its back that it doesn't notice. */
  missesBehind: number
  /** So many more mistakes it makes in the first run with a hero, and half in the next. */
  newHands: number
}>

/** What stays with it from one run to the next. */
export type Memory = Readonly<{
  /** How often it has seen each thing. */
  seen: Map<string, number>
  /** How many runs it has made with each hero. */
  runs: Map<HeroName, number>
}>

export const createMemory = (): Memory => ({ seen: new Map(), runs: new Map() })

const add = <Key>(counts: Map<Key, number>, key: Key, more = 1) =>
  counts.set(key, (counts.get(key) ?? 0) + more)

/** It makes another run with this hero. */
export const beginRun = (memory: Memory | undefined, hero: HeroName) => {
  if (memory) add(memory.runs, hero)
}

const isLord = ({ kind }: Foe) => !!kindOf(kind).isBoss
const poseOf = ({ kind, attack, mood }: Foe) => `${kind} ${attack} ${mood}`

/** All poses of a kind, for who has met it often. */
const allOf = (kind: Foe["kind"]) => `${kind} *`

/** It takes more to find out what undoes a lord than what one of its poses means. */
const ATTACKS_A_TRICK = 8

export type Learning = Readonly<{
  /** Sees what there is to see in this step. */
  watch: () => void
  /** Whether it gets what this foe is doing now. */
  reads: (foe: Foe) => boolean
  /** Whether it knows that blows do nothing to it as it is now. */
  knowsGuard: (foe: Foe) => boolean
  /** Whether it knows what undoes this lord: what to send back, strike or stand at. */
  knowsTricks: (foe: Foe | undefined) => boolean
  /** How far it stays off the lords now, or null if it goes for them. */
  staysOff: () => number | null
  isBehind: (foe: Foe) => boolean
  /** So many times as many mistakes as usual it makes with this hero. */
  clumsiness: number
}>

export const createLearning = (
  run: Run,
  learner: Learner,
  { seen, runs }: Memory,
  chance: (part: number) => boolean,
): Learning => {
  /** What each foe does, and since how many changes, and what it makes of that. */
  const now = new Map<number, { pose: string; gets: Map<string, boolean> }>()
  let at = -1
  let isDaring = false
  let lastSwing = 0
  const gets = (foe: Foe, topic: string, each = 1): boolean => {
    const state = now.get(foe.id)
    if (!state) return false
    const known = state.gets.get(topic)
    if (known !== undefined) return known
    const before = seen.get(allOf(foe.kind)) ?? 0
    const times = before + (seen.get(topic) ?? 0) / each
    const isIt = chance(times / (times + learner.lessons))
    state.gets.set(topic, isIt)
    return isIt
  }
  const lordsHere = () => run.rooms[run.at].foes.filter(isLord)
  /** As it truly is now, if it was given as somebody thinks of it. */
  const isMe = ({ id }: Foe) => run.rooms[run.at].foes.find((f) => f.id === id)
  const runsBefore = (runs.get(run.ringer.hero) ?? 1) - 1
  return {
    clumsiness: 1 + learner.newHands * 0.5 ** runsBefore,
    watch() {
      if (run.at !== at) {
        at = run.at
        now.clear()
      }
      for (const event of run.events) {
        if (event.type !== "clang" || run.hero.swings === lastSwing) continue
        lastSwing = run.hero.swings
        const foe = run.rooms[at].foes.find(({ id }) => id === event.foe)
        if (foe) add(seen, `${foe.kind} shut ${foe.mood}`)
      }
      for (const foe of run.rooms[at].foes) {
        const pose = poseOf(foe)
        const state = now.get(foe.id)
        if (state?.pose === pose || !isInSight(foe, run)) continue
        now.set(foe.id, { pose, gets: new Map() })
        // It makes up its mind before it has learnt from this time.
        const isRead = gets(foe, pose)
        add(seen, pose)
        if (foe.mood !== "windup" || !isLord(foe)) continue
        add(seen, `${foe.kind} tricks`)
        isDaring = isRead || chance(learner.dares)
      }
    },
    reads(seenFoe) {
      const foe = isMe(seenFoe)
      return !!foe && gets(foe, poseOf(foe))
    },
    knowsGuard(seenFoe) {
      const foe = isMe(seenFoe)
      return !!foe && gets(foe, `${foe.kind} shut ${foe.mood}`)
    },
    knowsTricks(seenFoe) {
      const foe = seenFoe && isMe(seenFoe)
      if (!foe || !isLord(foe)) return true
      return gets(foe, `${foe.kind} tricks`, ATTACKS_A_TRICK)
    },
    staysOff() {
      const lords = lordsHere()
      if (lords.length === 0 || isDaring) return null
      const isOpen = lords.some(
        (foe) => foe.mood === "rest" && gets(foe, poseOf(foe)),
      )
      return isOpen ? null : learner.staysOff
    },
    isBehind: ({ x }) =>
      (x - run.hero.x) * run.hero.facing < 0 && chance(learner.missesBehind),
  }
}

/** Somebody who has met all of these many times, such as the foes of its first part. */
export const acquainted = (
  kinds: readonly Foe["kind"][],
  /** With whom it has played as often, if with anybody. */
  hero: HeroName | null,
  times: number,
): Memory => {
  const memory = createMemory()
  for (const kind of kinds) memory.seen.set(allOf(kind), times)
  if (hero) memory.runs.set(hero, times)
  return memory
}
