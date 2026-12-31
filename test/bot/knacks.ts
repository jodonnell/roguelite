import type { KnackState } from "@/src/sim/heroes/knacks"
import { MOST_ON_BOAT } from "@/src/sim/heroes/knacks/angler"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import type { Run } from "@/src/sim/state"

/** For so long a door may stand where nobody is. */
const LEFT_ALONE = 90

/** Whether a decent player would use this knack just now. */
const wants: {
  readonly [Name in KnackState["of"]]?: (
    knack: Extract<KnackState, { of: Name }>,
    run: Run,
  ) => boolean
} = {
  // A foe that is stung is lifted, and flung with the next press. Nobody flies
  // for fun.
  beekeeper: ({ bees }, { rooms, at }) =>
    rooms[at].foes.some(
      (foe) =>
        !isHeavy(foe) &&
        bees.some(({ task, foe: id }) => task === "sting" && id === foe.id),
    ),

  // Whoever is near and light goes on the boat.
  angler: ({ boat }, { hero, rooms, at }) =>
    boat.length < MOST_ON_BOAT - 1 &&
    rooms[at].foes.some(
      (foe) =>
        !isHeavy(foe) &&
        !boat.some((load) => load.look === "foe" && load.foe === foe.id) &&
        Math.abs(foe.y - hero.y) < 100 &&
        (foe.x - hero.x) * hero.facing > 0 &&
        Math.abs(foe.x - hero.x) < 180,
    ),

  // The door is put down in front of a foe, and is come out of when it is wound
  // up, or sooner from under a blow.
  doorward({ door }, { hero, rooms, at }) {
    const near = (x: number, far: number) =>
      rooms[at].foes.some(
        (foe) => Math.abs(foe.x - x) < far && Math.abs(foe.y - hero.y) < 130,
      )
    if (!door) return hero.isGrounded && near(hero.x, 190)
    // Nobody comes to it where it stands now.
    if (door.age > LEFT_ALONE && !near(door.x, 600)) return true
    const isWound = door.turns >= 3 && near(door.x, 150)
    const isInDanger = rooms[at].foes.some(
      ({ mood, x }) => mood === "windup" && Math.abs(x - hero.x) < 160,
    )
    return isWound || (isInDanger && door.turns >= 1)
  },
}

export const wantsKnack = (run: Run): boolean => {
  const { knack } = run.hero
  if (!knack || run.hero.spellRest > 0) return false
  const want = wants[knack.of] as
    ((state: KnackState, now: Run) => boolean) | undefined
  return want?.(knack, run) ?? false
}
