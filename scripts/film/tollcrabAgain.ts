import type { Foe } from "@/src/sim/foes/foe"
import { echoIn, type Idea, thrownIn } from "@/src/sim/foes/tollcrabIdeas"
import type { HeroName } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { walkIn } from "../../test/bot/unhurt"
import { haveIdea } from "../../test/sim/foes/tollcrabMeets"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

type Hands = (run: Run, crab: Foe, at: number) => Partial<Input>

/** Walks to a place, and stands there. */
const goTo = ({ hero }: Run, x: number): Partial<Input> => ({
  left: hero.x > x + 12,
  right: hero.x < x - 12,
})
const taps = (at: number) => at % 26 < 3
const isWaveNear = ({ shots, hero }: Run) =>
  shots.some(
    ({ x, vx, look }) =>
      look === "wave" &&
      (hero.x - x) * vx > 0 &&
      Math.abs(x - hero.x) < 11 * Math.abs(vx),
  )

/** Runs under the bell as it flies, and at the crab that has nothing on. */
const guest: Hands = (run, crab, at) => {
  const away = 470
  if (!crab.mind?.isOut) {
    const isDone = crab.attack !== "guest" && crab.attack !== ""
    return isDone ? {} : goTo(run, crab.x - away)
  }
  const isNear = Math.abs(crab.x - run.hero.x) < 190
  if (thrownIn(run)?.state !== "lies" || crab.mood !== "strike") {
    return {
      ...goTo(run, crab.x - 165),
      attack: isNear && taps(at),
      jump: isWaveNear(run),
    }
  }
  return { attack: isNear && taps(at) }
}

/** Jumps the first toll and its answer, and strikes the little bell in a later one. */
const echo: Hands = (run, crab, at) => {
  const little = echoIn(run)
  if (!little || crab.attack === "") return goTo(run, 560)
  if (crab.turns < 2) {
    return {
      ...goTo(run, 560),
      jump:
        isWaveNear(run) ||
        (crab.attack === "scuttle" && crab.mood === "strike"),
    }
  }
  const place = little.x - 110
  const isThere = Math.abs(run.hero.x - place) < 30
  const isRunAt = crab.attack === "scuttle" && crab.mood === "strike"
  return {
    ...goTo(run, place),
    ...(isThere && { left: false, right: at % 26 === 0 }),
    attack: isThere && little.state === "hums" && taps(at),
    jump:
      (isThere && isWaveNear(run)) ||
      (isRunAt && Math.abs(crab.x - run.hero.x) < 520),
  }
}

const meets = (
  idea: Idea,
  hero: HeroName,
  hands: Hands,
  steps: number,
): Scene => {
  const run = walkIn("tollcrab", hero, 3)
  haveIdea(run, idea)
  const [crab] = run.rooms[run.at].foes
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps,
    step: (_, at) => stepRun(run, { ...NO_INPUT, ...hands(run, crab, at) }),
  }
}

/** The Tollcrab, before a family that has beaten it twice. */
export const tollcrabFilms: Readonly<Record<string, () => Scene>> = {
  "tollcrab-guest": () => meets("guest", "bellguard", guest, 480),
  "tollcrab-echo": () => meets("echo", "miller", echo, 980),
}
