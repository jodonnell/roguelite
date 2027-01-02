import { heroes, type HeroName } from "@/src/sim/heroes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import type { Scene } from "./scenes"
import { inRoom, OF_BOSS, type Press } from "./stage"

/*
 * Each thing the Eiderdowager does, from up close: `npm run film goose-`. Nobody is
 * hurt by it, so that all of it is seen.
 */

const herIn = (run: Run) => run.rooms[run.at].foes[0]

const MOODS: Readonly<Record<string, "rest" | "idle">> = {
  worn: "rest",
  none: "idle",
}

/** She does this, with so many seams burst, and then goes on as she likes. */
const does =
  (attack: string, cracks: number, press?: Press, hero: HeroName = "miller") =>
  (): Scene =>
    inRoom({
      room: "dryingLoft",
      ...OF_BOSS,
      hero,
      column: 18,
      steps: 190,
      stage(run) {
        run.heir = { ...run.heir, quirk: "storyteller" }
        run.stats = { ...heroes[hero].stats }
        run.hero.safeSteps = 1e5
        const mood = MOODS[attack] ?? "windup"
        const x = run.hero.x + 5 * CELL
        // Her low honk comes first.
        const at = {
          x,
          aimY: -1,
          y: run.hero.y,
          safeSteps: 0,
          facing: -1,
        } as const
        Object.assign(herIn(run), { attack, cracks, mood, moodSteps: 0, ...at })
      },
      press,
    })

/** Runs to and fro before her, so that she has to come along. */
const leads: Press = (at, run) => {
  const her = herIn(run)
  // She would rather begin something.
  if (her.mood === "idle" && at < 170) her.moodSteps = at % 16
  return at % 90 < 45 ? { left: true } : { right: true }
}

/** Keeps at her, and beats all the down out of her. */
const beating: Press = (at, run) => {
  const her = herIn(run)
  const isOut = her.attack === "beaten"
  if (at % 12 === 0 && !isOut) hurtFoe(run, her, 16, 1, { kind: "swing" })
  return { attack: at % 24 < 3 && !isOut }
}

/** How she gets about between two attacks. */
const walks = (cracks: number) => does("none", cracks, leads)

export const dowagerFilms: Readonly<Record<string, () => Scene>> = {
  "goose-swoop": does("swoop", 0),
  "goose-pillows": does("pillows", 0),
  "goose-tuck": does("tuck", 0),
  "goose-peck": does("peck", 1),
  "goose-honk": does("honk", 1),
  "goose-leak": does("leak", 2),
  "goose-flop": does("flop", 2),
  "goose-sails": walks(0),
  "goose-waddles": walks(1),
  "goose-hops": walks(2),
  "goose-worn": does("worn", 1),
  "goose-beaten": does("worn", 0, beating),
}
