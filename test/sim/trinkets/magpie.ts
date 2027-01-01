import type { Foe } from "@/src/sim/foes/foe"
import { heroes } from "@/src/sim/heroes"
import type { MagpieKnack } from "@/src/sim/heroes/knacks/magpie"
import type { Run } from "@/src/sim/state"
import type { TrinketName } from "@/src/sim/trinkets"
import { play, runIn } from "../play"
export { foesOf } from "../look"
import { foesOf } from "../look"

/** A hall with a floor of its own, where the magpie stands at `@`. */
export const magpieIn = (floor: string): Run => {
  const wide = floor.length
  const row = `#${".".repeat(wide - 2)}#`
  const wall = "#".repeat(wide)
  const picture = [wall, ...Array<string>(8).fill(row), floor, wall]
  return magpieInRoom(`\n${picture.join("\n")}\n`)
}

export const magpieInRoom = (picture: string): Run =>
  runIn(picture, {
    ringer: { name: "Wren", hero: "magpie", quirk: "storyteller" },
    stats: heroes.magpie.stats,
  })

export const knackOf = ({ hero }: Run): MagpieKnack => {
  if (hero.knack?.of !== "magpie") throw new Error("This is no magpie")
  return hero.knack
}
export const collarOf = (run: Run) =>
  knackOf(run).collar.map(({ trinket }) => trinket)
export const give = (run: Run, ...trinkets: TrinketName[]) =>
  knackOf(run).collar.push(
    ...trinkets.map((trinket) => ({ trinket, thrown: 0 })),
  )

export const foeOf = (run: Run): Foe => foesOf(run)[0]

/** Keeps a foe from doing anything, for as long as a test lasts. */
export const calm = (foe: Foe) => {
  foe.mood = "rest"
  foe.moodSteps = -10_000
  if (foe.kind === "huffkin" || foe.kind === "treble") {
    Object.assign(foe, { attack: "quarrel", isAlone: true })
  }
  if (foe.kind === "eiderdowager") foe.attack = "swoop"
  if (foe.kind !== "tollcrab") return
  // It would drop in from above first.
  Object.assign(foe, { attack: "toll", y: foe.homeY, safeSteps: 0 })
}

/** Presses the button of the knack once, and holds others with it. */
export const pressKnack = (run: Run, keys: Parameters<typeof play>[1] = {}) =>
  play(run, { ...keys, spell: true }, 1)
