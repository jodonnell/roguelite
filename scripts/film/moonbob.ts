import { CELL } from "@/src/sim/grid"
import { crown } from "@/src/sim/champions/crown"
import { inRoom, type Scene } from "./stage"

/** One that is woken, swings there and back, and is hit as it hangs there dizzy. */
const swings = (isChampion: boolean) =>
  inRoom({
    room: "chimneyRow",
    part: 3,
    column: 41,
    floor: 12,
    stage(run) {
      run.heir = { ...run.heir, quirk: "storyteller" }
      // It hangs there by itself.
      const room = run.rooms[run.at]
      room.foes = room.foes
        .filter(({ kind }) => kind === "moonbob")
        .map((foe) => (isChampion ? crown(foe) : foe))
      run.hero.facing = -1
      run.hero.safeSteps = 9999
    },
    press(at, run) {
      const [moon] = run.rooms[run.at].foes
      if (!moon) return {}
      const way = run.hero.x - moon.x
      const isWorn = moon.mood === "rest"
      return {
        left: isWorn && way > 1.6 * CELL,
        jump: isWorn && way < 2.6 * CELL && at % 40 < 14,
        attack: isWorn && way < 2.6 * CELL && at % 20 > 16,
      }
    },
    steps: 340,
    skips: 30,
  })

/** What it does in its sleep, while nobody comes near. */
const sleeps = () =>
  inRoom({
    room: "chimneyRow",
    part: 3,
    column: 46,
    floor: 12,
    stage(run) {
      run.heir = { ...run.heir, quirk: "storyteller" }
      const room = run.rooms[run.at]
      room.foes = room.foes.filter(({ kind }) => kind === "moonbob")
      run.hero.facing = -1
    },
    steps: 700,
  })

export const moonbobFilms: Readonly<Record<string, () => Scene>> = {
  "moonbob-sleeps": sleeps,
  "moonbob-swings": () => swings(false),
  "moonbob-crowned": () => swings(true),
}
