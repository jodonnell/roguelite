import { panesFor } from "@/src/draw/hud/bar"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"

test("the bar is longer with each step of health, for every hero", () => {
  const order: UpgradeName[] = ["porridge", "secondBreakfast"]
  for (const hero of Object.keys(heroes) as HeroName[]) {
    const levels: Partial<Record<UpgradeName, number>> = {}
    const long = () =>
      panesFor(
        statsOf({ name: "Wren", hero, quirk: "storyteller" }, levels).health,
        Infinity,
      )
    let last = long()
    for (const name of order) {
      for (let level = 1; level <= upgrades[name].levels; level += 1) {
        levels[name] = level
        // A third of a pane is seen beside what it was.
        expect(long(), `${hero}, ${name} ${level}`).toBeGreaterThan(last + 0.33)
        last = long()
      }
    }
  }
})
