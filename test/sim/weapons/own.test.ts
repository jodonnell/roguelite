import { describe, expect, it } from "vitest"
import { drawHeirs } from "@/src/sim/heirs"
import { statsOf } from "@/test/sim/grown"
import type { HeroName } from "@/src/sim/heroes"
import { seedRandom } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { play, runIn } from "@/test/sim/play"
import { standIn } from "@/test/sim/standIn"

/*
 * How it feels to fight with what each hero sets out with. These numbers were
 * played and approved, so here they are held fast: change one only on purpose.
 */
const FELT = {
  bellguard: {
    hits: [6, 10],
    steps: 25,
    frozen: 5,
    thrown: 11.18,
    reach: 231,
    plunge: 12,
    bounce: -18,
  },
  // So near she only pushes. What her light does is in `styles/foxglove.test.ts`.
  foxglove: {
    hits: [4, 6.4],
    steps: 21,
    frozen: 5,
    thrown: 20.124000000000002,
    reach: 392,
    plunge: 6.399999999999636,
    bounce: -18,
  },
  grandmother: {
    hits: [5, 18],
    steps: 23,
    frozen: 5,
    thrown: 10.062000000000001,
    reach: 361,
    plunge: 14.399999999999636,
    bounce: -20,
  },
  magpie: {
    hits: [3, 1.7, 7, 1.7],
    steps: 15,
    frozen: 4,
    thrown: 0,
    reach: 184,
    plunge: 12.239999999999782,
    bounce: -19,
  },
  // The key is only tapped here, which is his shove. The blow of 20 is in
  // `styles/miller.test.ts`, as he has to hold his stone back for it.
  miller: {
    hits: [6, 7],
    steps: 26,
    frozen: 4,
    thrown: 28.508999999999997,
    reach: 200,
    plunge: 20,
    bounce: -16,
  },
}

/** The grandmother's rapier is only worth something at its tip. */
const BEST_AT: Partial<Record<HeroName, number>> = { grandmother: 260 }

const ROOM = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#..@.........................#
##############################
`

const setOut = (hero: HeroName): Run => {
  const heir = { ...drawHeirs({ random: seedRandom(1) })[0], hero }
  const stats = statsOf({ ...heir, quirk: "storyteller" }, {})
  return runIn(ROOM.replace("@.", "@c"), { heir, stats })
}
/** A foe that keeps still, and that no blow fells or moves for long. */
const still = (run: Run, ahead: number) => {
  const foe = standIn(run.rooms[run.at].foes[0])
  foe.x = run.hero.x + ahead
  foe.health = 10_000
  foe.mood = "rest"
  foe.moodSteps = -10_000
  run.hero.safeSteps = 10_000
  return foe
}

/** Each step that hits and how hard, and when it is over. */
const swing = (hero: HeroName, ahead = BEST_AT[hero] ?? 90) => {
  const run = setOut(hero)
  still(run, ahead)
  const hits: number[] = []
  let steps = 0
  let frozen = 0
  let thrown = 0
  do {
    const [event] = play(run, { attack: steps === 0 }, 1).filter(
      ({ type }) => type === "foeHit",
    )
    steps += 1
    if (run.freeze > 0) frozen += 1
    if (event?.type !== "foeHit") continue
    hits.push(steps, event.damage)
    thrown = run.rooms[run.at].foes[0].vx
  } while (run.hero.move !== "free")
  return { hits, steps, frozen, thrown }
}

/** How far away the middle of a foe can be, and still be hit. */
const farthest = (hero: HeroName) => {
  const isHit = (far: number) => swing(hero, far).hits.length > 0
  let far = 60
  // In long strides first, and then by a pixel at a time.
  for (const stride of [16, 1]) while (isHit(far + stride)) far += stride
  return far
}

const plunge = (hero: HeroName) => {
  const run = setOut(hero)
  const foe = still(run, 0)
  run.hero.y -= 300
  run.hero.isGrounded = false
  play(run, { down: true, attack: true }, 60, () =>
    run.events.some(({ type }) => type === "bounce"),
  )
  return { damage: 10_000 - foe.health, bounce: run.hero.vy }
}

describe("the weapon that a hero sets out with", () => {
  it.each(Object.keys(FELT) as (keyof typeof FELT)[])(
    "feels as it did when it was approved: the %s's",
    (hero) => {
      const { damage, bounce } = plunge(hero)
      expect({
        ...swing(hero),
        reach: farthest(hero),
        plunge: damage,
        bounce,
      }).toEqual(FELT[hero])
    },
  )
})
