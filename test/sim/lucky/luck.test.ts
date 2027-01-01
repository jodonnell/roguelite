import { describe, expect, it } from "vitest"
import type { Feller } from "@/src/sim/feller"
import { type FoeName, foes } from "@/src/sim/foes"
import { createLegacy, endRun } from "@/src/sim/legacy"
import { MOST_HATS, NO_LUCK } from "@/src/sim/lucky/luck"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun } from "../play"
import { luckWith, luckyOf } from "./chases"

const byFoe = (kind: FoeName, isLucky?: true): Feller => ({
  type: "foe",
  kind,
  isChampion: false,
  ...(isLucky && { isLucky }),
})

/** What comes of a run in which an heir with this much on it was felled. */
const luckOnceFelled = (run: Run, felledBy: Feller | null, gold = 300) => {
  Object.assign(run, { ending: "fallen", felledBy, gold })
  const legacy = createLegacy(1)
  endRun(legacy, run)
  return legacy.luck
}

describe("who has the hat of the last heir", () => {
  it("is the foe that felled it, with half of its gold", () => {
    const luck = luckOnceFelled(newRun(), byFoe("biter"))
    expect(luck).toMatchObject({ kind: "biter", gold: 150, isClaim: false })
    expect(luck.hats.map(({ hero }) => hero)).toEqual(["bellguard"])
  })

  it("has one more hat with each heir that it fells, up to the most", () => {
    let luck = luckWith("biter")
    for (let hats = 2; hats <= MOST_HATS + 1; hats += 1) {
      const before = luck
      luck = luckOnceFelled(newRun({ luck }), byFoe("biter", true))
      expect(luck.hats).toHaveLength(Math.min(hats, MOST_HATS))
      expect(luck.gold).toBeGreaterThan(before.gold)
    }
  })

  it("is another of its kind, with one hat, if that felled the next", () => {
    const run = newRun({ luck: luckWith("biter") })
    expect(luckOnceFelled(run, byFoe("biter")).hats).toHaveLength(1)
  })

  it.each([
    { type: "spikes" },
    { type: "trap", kind: "gudgeon" },
    null,
  ] as (Feller | null)[])(
    "is whoever stood nearest and claims it, if it was %o",
    (felledBy) => {
      const run = newRun()
      const { x, y } = run.hero
      run.rooms[run.at].foes = [
        createFoe("pewter", 1, x + 400, y),
        createFoe("biter", 2, x + 200, y),
      ]
      expect(luckOnceFelled(run, felledBy)).toMatchObject({
        kind: "biter",
        isClaim: true,
      })
    },
  )

  it("is nobody if none stood by", () => {
    const run = newRun()
    run.rooms[run.at].foes = []
    expect(luckOnceFelled(run, { type: "spikes" })).toEqual(NO_LUCK)
  })

  it("is who it was before, if a lord did it", () => {
    const lords = (Object.keys(foes) as FoeName[]).filter(
      (kind) => foes[kind].isBoss,
    )
    const luck = luckWith("biter")
    for (const lord of lords) {
      expect(luckOnceFelled(newRun({ luck }), byFoe(lord))).toEqual(luck)
    }
  })

  it("is nobody if the hunter did it, as that has all", () => {
    const run = newRun({ luck: luckWith("biter") })
    expect(luckOnceFelled(run, byFoe("vespergilt"))).toEqual(NO_LUCK)
  })

  it("stays who it is while the heirs come home without it", () => {
    const luck = luckWith("biter")
    const run = newRun({ luck })
    run.ending = "home"
    const legacy = createLegacy(1)
    endRun(legacy, run)
    expect(legacy.luck).toEqual(luck)
  })

  it("is nobody once it is beaten, and the family knows who did that", () => {
    const run = newRun({ luck: luckWith("biter") })
    luckyOf(run).mood = "beaten"
    run.ending = "home"
    const legacy = createLegacy(1)
    endRun(legacy, run)
    expect(legacy.luck).toEqual(NO_LUCK)
    expect(legacy.family[0].hatBack).toEqual({ name: "Ada", from: "biter" })
  })
})
