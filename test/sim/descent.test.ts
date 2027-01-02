import { describe, expect, it } from "vitest"
import { castleOf } from "@/src/sim/attractions"
import type { CandleName } from "@/src/sim/candles"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { goDeeper, onward } from "@/src/sim/descent"
import { giveFind } from "@/src/sim/finds/bag"
import { putThing } from "@/src/sim/finds/harm"
import { freshSpell } from "@/src/sim/conjure"
import { craftIn } from "@/src/sim/craft"
import { hurtHero, hurtFoe } from "@/src/sim/hurt"
import { createLore, GIFTS, type Lore } from "@/src/sim/hidden/lore"
import { NEXT_DOOR } from "@/src/sim/hidden/names"
import { LAST_PART, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { statsOf } from "@/src/sim/heirs"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import { boldnessAt } from "@/src/sim/climb"
import { harmOf } from "@/src/sim/help"
import { mettleOf } from "@/src/sim/mettle"
import { comeInto, newRun, play, playUntil } from "./play"

const WREN = { name: "Wren", hero: "bellguard", quirk: "storyteller" } as const

const runAt = (
  part: number,
  {
    candles,
    lore,
    seed = 3,
  }: { candles?: readonly CandleName[]; lore?: Lore; seed?: number } = {},
): Run =>
  startRun({
    random: seedRandom(seed),
    heir: WREN,
    stats: statsOf(WREN, {}),
    color: 0,
    part,
    candles,
    lore,
  })

const lordsIn = (run: Run) =>
  run.rooms[run.at].foes.filter(({ kind }) => kindOf(kind).isBoss)

/** Has every lord of the hall fall, one after the other. */
const fellLords = (run: Run) => {
  for (let i = 0; lordsIn(run).length > 0 && i < 10; i += 1) {
    const [lord] = lordsIn(run)
    lord.safeSteps = 0
    lord.isWarded = false
    lord.heldSteps = 1
    lord.health = 1
    hurtFoe(run, lord, 1000, 1, { isMighty: true })
    run.hero.safeSteps = 1000
    play(run, {}, 5)
  }
}

const beatLord = (run: Run) => {
  comeInto(run, run.castle.boss)
  fellLords(run)
}

/** Walks out of the hall by the way that has opened. */
const walkOn = (run: Run) => {
  playUntil(run, () => run.way?.isOpen ?? false)
  const { way, hero } = run
  if (!way) throw new Error("There is no way on")
  const isRight = way.side === "right"
  Object.assign(hero, {
    x: isRight ? way.box.left - CELL : way.box.right + CELL,
    y: way.box.bottom,
    vx: 0,
    vy: 0,
    isGrounded: true,
  })
  hero.safeSteps = 1000
  playUntil(run, () => run.passing !== null, { [way.side]: true })
}

/** The run that goes on behind the lord of this part. */
const nextOf = (run: Run): Run => {
  beatLord(run)
  walkOn(run)
  playUntil(run, () => onward(run) !== run)
  return onward(run)
}

it("heals nobody on the way to more than all its health", () => {
  const run = runAt(0)
  run.hero.health = run.stats.health - 0.5
  const next = goDeeper(run)
  expect(next.hero.health).toBe(next.stats.health)
})

describe("the fall of a lord on the way", () => {
  it("keeps a hero in sight that falls right before the way", () => {
    for (const seed of [1, 2, 3, 4]) {
      const run = runAt(0, { seed })
      beatLord(run)
      playUntil(run, () => run.way?.isOpen ?? false)
      const { way, hero } = run
      if (!way) throw new Error("There is no way on")
      const { left, right, bottom } = way.box
      const into = way.side === "right" ? 1 : -1
      const x = (left + right) / 2
      Object.assign(hero, { x, y: bottom, vx: 0, vy: 0, safeSteps: 0 })
      hurtHero(run, 1e5, x - into * CELL)
      play(run, {}, 200)
      expect(run.ending).toBe("fallen")
      expect(hero.x).toBeGreaterThanOrEqual(left)
      expect(hero.x).toBeLessThanOrEqual(right)
    }
  })

  it("does not end the run, but opens the way on", () => {
    const run = runAt(0)
    beatLord(run)
    expect(run.ending).toBe(null)
    playUntil(run, () => run.way?.isOpen ?? false)
    const events = play(run, {}, 60)
    expect(run.ending).toBe(null)
    expect(events.some(({ type }) => type === "heroHurt")).toBe(false)
  })

  it("opens the side that one hasn't come in by, and that side too", () => {
    for (let seed = 0; seed < 6; seed += 1) {
      const run = runAt(0, { seed })
      beatLord(run)
      playUntil(run, () => run.way?.isOpen ?? false)
      const { grid, doors } = run.rooms[run.at]
      const middle = (box: { top: number; bottom: number }) =>
        Math.floor((box.top + box.bottom) / 2 / CELL)
      const left = grid[middle(doors[0].box)][0]
      const right = grid[middle(doors[0].box)][SCREEN_WIDTH / CELL - 1]
      expect([left, right]).toEqual(["empty", "empty"])
      expect(run.way?.side).not.toBe(doors[0].side)
    }
  })

  it("leaves a hoard", () => {
    const run = runAt(0)
    beatLord(run)
    const { props } = run.rooms[run.at]
    expect(props.some(({ kind }) => kind === "hoard")).toBe(true)
  })

  it("tells of the way as it opens", () => {
    const run = runAt(0)
    comeInto(run, run.castle.boss)
    fellLords(run)
    const events = playUntil(run, () => run.way?.isOpen ?? false)
    expect(events.filter(({ type }) => type === "wayOpened").length).toBe(1)
  })

  it("lets the hero go back for what it has left", () => {
    const run = runAt(0)
    beatLord(run)
    const [{ door }] = run.castle.rooms[run.at].exits
    const before = run.at
    const { box, side } = run.rooms[run.at].doors[0]
    expect(door).toBeGreaterThanOrEqual(0)
    Object.assign(run.hero, {
      x: side === "left" ? box.right + CELL : box.left - CELL,
      y: box.bottom,
    })
    playUntil(run, () => run.at !== before, { [side]: true })
    expect(run.passing).toBe(null)
  })
})

describe("the fall of the last lord", () => {
  it("wins the run", () => {
    const run = runAt(LAST_PART)
    beatLord(run)
    expect(run.ending).toBe("won")
    expect(run.way).toBe(null)
  })

  it("does so earlier too, if the run is to end there", () => {
    const run = newRun()
    beatLord(run)
    expect(run.ending).toBe("won")
  })
})

describe("the next part", () => {
  it("begins once the hero has walked through", () => {
    const run = runAt(0)
    expect(onward(run)).toBe(run)
    const next = nextOf(run)
    expect(next.part).toBe(1)
    expect(next.at).toBe(next.castle.start)
    const { boss, rooms } = next.castle
    expect(rooms[boss].template).toBe(parts[1].boss)
    expect(next.ending).toBe(null)
    expect(next.passing).toBe(null)
  })

  it("is reached by whoever a candle strikes on the way out", () => {
    const run = runAt(0, { candles: ["backtalker"] })
    beatLord(run)
    walkOn(run)
    const { hero, candles } = run
    Object.assign(hero, { health: 1, safeSteps: 0 })
    expect(candles.at).toBe(run.at)
    // Its light comes last in a step, after the one that led out of the hall.
    hurtHero(run, 50, hero.x, { candle: "backtalker" })
    playUntil(run, () => onward(run) !== run)
    expect(run.ending).toBe(null)
    expect(goDeeper(run).hero.health).toBeGreaterThan(0)
  })

  it("leads on to the last one, and that to the end", () => {
    let run = runAt(0)
    for (let part = 1; part <= LAST_PART; part += 1) {
      run = nextOf(run)
      expect(run.part).toBe(part)
      expect(run.from).toBe(0)
    }
    beatLord(run)
    expect(run.ending).toBe("won")
  })

  it("lets the hero keep all that it has", () => {
    const run = runAt(0)
    run.weapon = "pretzel"
    run.gold = 321
    run.spell = freshSpell("downToTheWick")
    run.pocket = freshSpell("takeItBack")
    giveFind(run, "greedyWishbone")
    run.hero.eggs = 1
    run.gear.worn = {}
    const { knack } = run.hero
    const { heir, stats } = run
    const next = goDeeper(run)
    expect(next.weapon).toBe("pretzel")
    expect(next.gold).toBe(321)
    expect(next.spell).toEqual(run.spell)
    expect(next.pocket).toEqual(run.pocket)
    expect(next.unread).not.toContain("takeItBack")
    expect(next.finds.has).toEqual(["greedyWishbone"])
    expect(next.hero.eggs).toBe(1)
    expect(next.hero.knack).toBe(knack)
    expect(next.heir).toBe(heir)
    expect(next.stats).toBe(stats)
    expect(next.step).toBe(run.step)
    expect(next.began).toBe(run.step)
  })

  it("leaves the weapon as full and as fat as it was", () => {
    const run = runAt(0)
    run.hero.soup = 3
    craftIn(run.hero, "dachshund").size = 2
    craftIn(run.hero, "dachshund").hunger = 5
    const { hero } = goDeeper(run)
    expect(hero.soup).toBe(3)
    expect(craftIn(hero, "dachshund").size).toBe(2)
  })

  it("leaves what flew from the weapon behind", () => {
    const run = runAt(0)
    run.stats.way = "windupKey"
    craftIn(run.hero, "windupKey").whirs.push({ foe: 1 } as never)
    const { hero } = goDeeper(run)
    expect(craftIn(hero, "windupKey").whirs).toEqual([])
  })

  it("has the late guests come along, and nothing else that stood there", () => {
    const run = runAt(0)
    giveFind(run, "guestBook")
    // Far from where the next part begins.
    const [x, y] = [3 * SCREEN_WIDTH, 0]
    putThing(run, { find: "guestBook", kind: "biter", x, y, lasts: 900 })
    putThing(run, { find: "pickledBees", x, y, lasts: 900 })
    const next = goDeeper(run)
    play(next, {}, 1)
    const [guest, ...others] = next.finds.things
    expect(others).toEqual([])
    expect(guest).toMatchObject({ find: "guestBook", kind: "biter" })
    const far = Math.hypot(guest.x - next.hero.x, guest.y - next.hero.y)
    expect(far).toBeLessThan(2 * next.hero.height)
  })

  it("makes the mirror whole that cracked in the last room", () => {
    const run = runAt(0)
    run.spell = { ...freshSpell("takeItBack"), cracks: 2 }
    run.pocket = null
    expect(goDeeper(run).spell).toEqual(freshSpell("takeItBack"))
  })

  it("lets nobody in the next part fly on for who was hit in this one", () => {
    const run = runAt(0)
    run.gear.powers.flights.push({ foe: 1, to: 2, steps: 0, struck: [1] })
    expect(goDeeper(run).gear.powers.flights).toEqual([])
  })

  it("keeps what was found out about hidden rooms, and who came along", () => {
    const lore = createLore()
    lore.brought.push(...GIFTS)
    const run = runAt(0, { lore })
    run.hidden.lore?.seen.push("starRoof")
    const next = goDeeper(run)
    expect(next.hidden.lore?.seen).toEqual(["starRoof"])
    expect(next.hidden.friend).not.toBeNull()
    // Whoever knocks in the first room of all has no second one.
    const knocks = ({ hidden }: Run) =>
      hidden.ways.some(({ kind }) => kind === NEXT_DOOR)
    expect(knocks(next)).toBe(false)
  })

  it("keeps the candles, what they do, and what was done", () => {
    const run = runAt(0, { candles: ["cousinsCandle", "lastWord"] })
    run.candles.cousin.purse = 40
    run.deeds.done.push("asICame")
    const next = goDeeper(run)
    expect(next.candles.lit).toEqual(run.candles.lit)
    expect(next.candles.cousin.purse).toBe(40)
    expect(next.deeds.done).toEqual(["asICame"])
  })

  it("heals some of what is missing, and not all of it", () => {
    const run = runAt(0)
    run.hero.health = 10
    const { health } = goDeeper(run).hero
    expect(health).toBeGreaterThan(run.stats.health / 4)
    expect(health).toBeLessThan(run.stats.health * 0.75)
  })

  it("takes nothing from a hero that is well", () => {
    const run = runAt(0)
    const { hero, stats } = goDeeper(run)
    expect(hero.health).toBe(stats.health)
  })

  it("is another castle each time, and the same one for the same run", () => {
    const templates = (run: Run) =>
      goDeeper(run).castle.rooms.map(({ template }) => template)
    expect(templates(runAt(0))).toEqual(templates(runAt(0)))
    expect(templates(runAt(0))).not.toEqual(templates(runAt(0, { seed: 4 })))
  })

  it("is as whole for the first of a family", () => {
    const run = startRun({
      random: seedRandom(1),
      heir: WREN,
      stats: statsOf(WREN, {}),
      color: 0,
      gone: 0,
    })
    const next = goDeeper(run)
    expect(next.gone).toBe(0)
    expect(next.hasMap).toBe(true)
    expect(next.castle.rooms[next.castle.boss].template).toBe(parts[1].boss)
  })
})

describe("the parts of one run", () => {
  const runs = [1, 2, 3, 4, 5, 6].map((seed) => {
    const first = runAt(0, { seed })
    return { first, second: goDeeper(first) }
  })

  it("hold other things, and are made of other halls", () => {
    for (const { first, second } of runs) {
      const before = castleOf(first)
      expect(second.holds.length).toBeGreaterThan(0)
      for (const name of second.holds) {
        expect(before.attractions).not.toContain(name)
      }
      for (const { template } of second.castle.rooms) {
        expect(before.halls).not.toContain(template)
      }
    }
  })

  it("are all remembered, so that the next heir meets something else", () => {
    for (const { first, second } of runs) {
      const { halls, attractions } = castleOf(second)
      expect(halls).toEqual(expect.arrayContaining([...castleOf(first).halls]))
      expect(attractions).toEqual(
        expect.arrayContaining([...first.holds, ...second.holds]),
      )
    }
  })
})

describe("an heir that sets out further in", () => {
  it("begins there, and has only the rest before it", () => {
    const run = runAt(1)
    expect(run.part).toBe(1)
    expect(run.from).toBe(1)
    expect(nextOf(run).part).toBe(2)
  })

  it("meets bolder foes than who begins at the top", () => {
    // Some castles, as a short one has no far halls, and a wide one no near ones.
    const castlesOf = (part: number) =>
      Array.from({ length: 12 }, (_, seed) => runAt(part, { seed: seed + 1 }))
    const boldest = (part: number) => {
      const all = castlesOf(part).map((run) =>
        Math.max(...run.rooms.map(({ boldness }) => boldness)),
      )
      return all.reduce((sum, one) => sum + one, 0) / all.length
    }
    const first = (part: number) =>
      Math.min(
        ...castlesOf(part).flatMap(({ castle, rooms }) =>
          castle.rooms.flatMap(({ away }, room) =>
            // Nobody is bold in a room of traps.
            away === 1 && rooms[room].traps.length === 0
              ? [rooms[room].boldness]
              : [],
          ),
        ),
      )
    expect(first(1)).toBeGreaterThan(first(0))
    expect(boldest(1)).toBeGreaterThan(boldest(0))
    expect(boldest(LAST_PART)).toBeGreaterThan(boldest(1))
  })

  it("is hit harder by the same blow", () => {
    const lostIn = (part: number) => {
      const run = runAt(part)
      hurtHero(run, 15, 0)
      return run.stats.health - run.hero.health
    }
    expect(lostIn(1)).toBeGreaterThan(lostIn(0))
    expect(lostIn(2)).toBeGreaterThan(lostIn(1))
  })

  it("begins a part gentler than the last has ended, but harder than that began", () => {
    /** What a blow takes in the rooms of a part, from the first to the last. */
    const harms = parts.map((_, part) => {
      const run = runAt(part)
      const harmWith = (away: number) => {
        run.at = run.castle.start
        run.rooms[run.at].boldness = boldnessAt(away, run.castle, part)
        // One that is sturdy enough: no hit takes more than a part of all its health.
        run.stats.health = 1000
        return harmOf(run, 100)
      }
      const last = run.castle.rooms[run.castle.boss].away - 1
      return { first: harmWith(1), last: harmWith(last) }
    })
    harms.slice(1).forEach(({ first, last }, i) => {
      expect(first).toBeGreaterThan(harms[i].first)
      expect(first).toBeLessThan(harms[i].last)
      expect(last).toBeGreaterThan(harms[i].last)
    })
  })

  it("needs more blows for the same foe", () => {
    const leftIn = (part: number) => {
      const run = runAt(part)
      const foe = createFoe("candleback", 900, run.hero.x + 99, run.hero.y)
      run.rooms[run.at].foes = [foe]
      hurtFoe(run, foe, foe.health / 2, 1)
      return foe.health
    }
    expect(leftIn(1)).toBeGreaterThan(leftIn(0))
    expect(leftIn(LAST_PART)).toBeGreaterThan(leftIn(1))
  })

  it("has a stronger lord in each part", () => {
    const inHall = (part: number) => {
      const run = runAt(part)
      run.at = run.castle.boss
      const { harm, toughness } = mettleOf(run)
      return harm * toughness
    }
    const all = parts.map((_, part) => inHall(part))
    expect(all).toEqual(all.toSorted((a, b) => a - b))
    // The first is one that a young family can beat.
    expect(all[0]).toBeLessThan(1)
  })
})
