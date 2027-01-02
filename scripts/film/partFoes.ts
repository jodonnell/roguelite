import { CELL } from "@/src/sim/grid"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/* Foes that only one part of the castle has: the Quiet Floor, and the last one. */

/** Compasses swing their leg at a hero, and maybe at a friend of theirs. */
const circle = (press: Press, { health = 34, hasFriend = false } = {}) =>
  inRoom({
    stage(run) {
      alone(run)
      put(run, "circumspect", { away: 7, health }).facing = -1
      run.heir = { ...run.heir, quirk: "storyteller" }
      run.hero.safeSteps = 9999
      if (hasFriend) put(run, "candleback", { away: 1, health: 40 })
    },
    press,
    steps: 310,
  })

/** A ledge that isn't to be there for long. */
const ledge = (press: Press) =>
  inRoom({
    room: "writingMachine",
    part: 4,
    column: 16,
    floor: 10,
    stage(run) {
      alone(run)
      const foe = put(run, "rubric", { away: 6, health: 38 })
      foe.y = foe.wasY = 14 * CELL
      foe.x = foe.wasX = 23 * CELL
      run.hero.x = 20 * CELL
      // It isn't to fall asleep there.
      run.heir = { ...run.heir, quirk: "storyteller" }
    },
    press,
    steps: 330,
  })

export const partFoeFilms: Readonly<Record<string, () => Scene>> = {
  /** Two of the Quiet Floor: a jump that a candleback pays for, and then silence. */
  hushpuppet: () =>
    inRoom({
      room: "lowGallery",
      floor: 17,
      column: 57,
      stage(run) {
        alone(run)
        put(run, "hushpuppet", { away: 6, health: 28 })
        const near = put(run, "candleback", { away: 1.5, health: 40 })
        Object.assign(near, { stunSteps: 175, facing: -1 })
      },
      press: (at) => ({
        attack: at >= 150 && at < 153,
        left: at >= 156 && at < 190,
        right: at >= 290 && at < 326,
      }),
      steps: 400,
    }),
  /** One runs into its light in time, and an omnibus doesn't. */
  lumbago: () =>
    inRoom({
      room: "lowGallery",
      floor: 17,
      column: 57,
      stage(run) {
        alone(run)
        put(run, "lumbago", { away: 7, health: 40 }).facing = -1
        const slow = put(run, "omnibus", { away: -3, health: 60 })
        slow.stunSteps = 400
      },
      press: (at) => ({
        right: at >= 165 && at < 214,
        attack: at > 262 && at < 265,
      }),
      steps: 330,
    }),
  /** Compasses, from their first stride on, with a hero who goes in to their foot. */
  "circumspect-swing": () =>
    circle(
      (_, { rooms, at, hero }) => {
        const [foe] = rooms[at].foes
        const isFar = foe.x - hero.x > 1.6 * CELL
        return { right: foe.mood === "windup" && foe.moodSteps > 46 && isFar }
      },
      { health: 90 },
    ),
  /** The foes that only the last part has: one goes in to it, and one stays where it is. */
  "circumspect-in": () =>
    circle((at, { rooms, at: here, hero }) => {
      const [foe] = rooms[here].foes
      const isRaised = foe?.mood === "windup" && foe.moodSteps > 50
      const isNear = !!foe && foe.x - hero.x < 2.2 * CELL
      const isOpen = foe?.mood === "rest" || (isRaised && at < 130)
      return {
        right: !!foe && foe.mood !== "idle" && !isNear && at > 70,
        attack: isNear && isOpen && at % 24 < 3,
      }
    }),
  "circumspect-friend": () => circle(() => ({}), { hasFriend: true }),
  /** It comes up to the ledge, and rubs it out: the hero runs off it, or jumps over. */
  "rubric-drop": () => ledge(() => ({})),
  "rubric-over": () =>
    ledge((at, { rooms, at: here, hero }) => {
      const [foe] = rooms[here].foes
      if (!foe) return {}
      const far = hero.x - foe.x
      const isDown = foe.attack === "flat"
      return {
        jump: foe.mood === "strike" && Math.abs(far) < 250,
        left: isDown && (far > 90 || foe.moodSteps < 6),
        attack: isDown && foe.moodSteps > 8 && at % 24 < 3,
      }
    }),
}
