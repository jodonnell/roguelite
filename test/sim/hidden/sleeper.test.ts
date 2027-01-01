import { describe, expect, it } from "vitest"
import { createLore, GIFTS, isAwake } from "@/src/sim/hidden/lore"
import type { HiddenName } from "@/src/sim/hidden/names"
import { newRun, play, playUntil } from "../play"
import { goTo, standAt, told } from "../secrets/hide"
import { inside, thing } from "./find"

const PLACES: readonly (readonly [HiddenName, (typeof GIFTS)[number]])[] = [
  ["starRoof", "slippers"],
  ["carpBank", "spectacles"],
  ["thirteenth", "tea"],
]

describe("the sleeper's things", () => {
  it.each(PLACES)("are in the room %s: his %s", (kind, gift) => {
    const { run } = inside(kind, { lore: { hasPaid: true } })
    const { x, y } = thing(run, "gift")
    standAt(run, x, y)
    expect(told(play(run, {}, 3), "gift", "found")).toBe(true)
    expect(run.hidden.lore?.gifts).toEqual([gift])
    // The next ringer doesn't find it a second time.
    const again = inside(kind, { lore: run.hidden.lore! }).run
    const place = thing(again, "gift")
    standAt(again, place.x, place.y)
    expect(told(play(again, {}, 30), "gift", "found")).toBe(false)
  })

  it("has the carp keep its spectacles until it has paid once", () => {
    const { run } = inside("carpBank")
    const { x, y } = thing(run, "gift")
    standAt(run, x, y)
    play(run, {}, 30)
    expect(run.hidden.lore?.gifts).toEqual([])
  })

  it("wake him when all of them are at his bed", () => {
    const { run } = inside("quiltHills", { lore: { gifts: [...GIFTS] } })
    const { x, y } = thing(run, "nightstand")
    standAt(run, x, y)
    expect(run.hidden.friend).toBeNull()
    const events = play(run, {}, 300)
    expect(isAwake(run.hidden.lore!)).toBe(true)
    expect(told(events, "soundSleeper", "wakes")).toBe(true)
    expect(run.hidden.friend).not.toBeNull()
  })

  it("lets him sleep on while one is missing", () => {
    const gifts = GIFTS.slice(0, 2)
    const { run } = inside("quiltHills", { lore: { gifts: [...gifts] } })
    const { x, y } = thing(run, "nightstand")
    standAt(run, x, y)
    play(run, {}, 300)
    expect(run.hidden.lore?.brought).toEqual(gifts)
    expect(run.hidden.friend).toBeNull()
  })
})

describe("who has got up", () => {
  const lore = { ...createLore(), brought: [...GIFTS] }

  it("comes along, and yawns until foes are dazed", () => {
    // Where somebody plain is, and no gate shuts.
    const [{ run, room }] = Array.from({ length: 10 }, (_, seed) => {
      const run = newRun({ seed, lore })
      const room = run.rooms.findIndex(
        ({ siege, foes }, i) =>
          i !== run.castle.boss && !siege && foes[0]?.reign === null,
      )
      return { run, room }
    }).filter(({ room }) => room >= 0)
    const [foe] = run.rooms[room].foes
    goTo(run, room)
    run.rooms[room].foes = [foe]
    const events = playUntil(
      run,
      () => {
        run.hero.safeSteps = 20
        // It stays at his side, whatever it would like to do.
        Object.assign(foe, { x: run.hero.x + 150, y: run.hero.y, health: 1e5 })
        return foe.dazedSteps > 0
      },
      {},
      1200,
    )
    const said = events.flatMap((event) =>
      event.type === "friend" ? [event.what] : [],
    )
    expect(said).toEqual(["inhales", "yawns"])
  })

  it("keeps his mouth shut when nobody is there", () => {
    const run = newRun({ seed: 2, lore })
    const events = play(run, {}, 1500)
    expect(events.some(({ type }) => type === "friend")).toBe(false)
  })
})
