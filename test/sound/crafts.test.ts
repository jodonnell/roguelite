import { describe, expect, it } from "vitest"
import { weaponLooks } from "@/src/draw/weapons"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { weaponVoices } from "@/src/sound/weapons"
import { listenIn } from "./listenIn"

const names = Object.keys(weapons) as WeaponName[]

describe.each(names)("the %s", (name) => {
  const { swing, hit, taken, crafts = {} } = weaponVoices[name]

  it("is heard in all that it does", () => {
    const sounds = [
      ...([
        (synth) => swing(synth, { windupSeconds: 0.1 }),
        (synth) => hit(synth, { streak: 0 }),
        taken,
      ] satisfies ((synth: Parameters<typeof taken>[0]) => void)[]),
      ...Object.values(crafts).flatMap((craft) =>
        [0, 1].map(
          (force) => (synth: Parameters<typeof taken>[0]) =>
            craft(synth, force),
        ),
      ),
    ]
    for (const sound of sounds) {
      const { ends, synth } = listenIn()
      sound(synth)
      expect(ends.length).toBeGreaterThan(0)
    }
  })

  it("is seen in all in which it is heard", () => {
    const seen = Object.keys(weaponLooks[name].crafts ?? {})
    expect(Object.keys(crafts).sort()).toEqual(seen.sort())
  })
})
