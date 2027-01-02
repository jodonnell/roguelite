import { createBindings } from "@/src/session/bindings"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createComfort } from "@/src/session/comfort"
import { createCounting } from "@/src/session/counting"
import { createDebugDesk, DEBUG_ROWS, MONSTERS } from "@/src/session/debug"
import { createGame } from "@/src/session/game"
import { type Monster, monsterRows } from "@/src/session/meeting"
import { createMenu } from "@/src/session/menu"
import { createVolume } from "@/src/session/volume"
import { foes } from "@/src/sim/foes"
import { holdersOf } from "@/src/sim/hunter/hunter"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { isInSight } from "@/src/sim/sight"
import { kindOf } from "@/src/sim/stepFoes"
import { writeDown } from "@/src/sim/writeDown"
import { createOldFamily } from "../sim/family"
import { HANDS } from "../tester/hands"
import { fakeStorage } from "./fakeStorage"
import { record } from "./replay/written"

/** A game on the page of all monsters. */
const setup = () => {
  const kept = new Map([["legacy", JSON.stringify(createOldFamily(5))]])
  const storage = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, text: string) => void kept.set(key, text),
  }
  const { recorder, all } = record()
  const game = createGame({ storage, seed: 5, recorder })
  const debug = createDebugDesk(storage)
  const menu = createMenu({
    volume: createVolume(storage),
    comfort: createComfort(storage),
    bindings: createBindings(storage),
    fullScreen: { isOn: false, canBe: true, toggle() {} },
    quit() {},
    setListener() {},
    showRumble() {},
    debug,
    tryOut: game.tryOut,
  })
  const send = vi.fn()
  const counting = createCounting({
    comfort: { isCounted: true },
    storage: fakeStorage(),
    today: () => "2031-04-09",
    send,
  })
  const step = (held: Partial<Buttons> = {}) => {
    const buttons = menu.step({ ...NO_BUTTONS, ...held }, game.screen)
    game.step(buttons)
    counting.step(game, buttons)
  }
  const press = (button: keyof Buttons) => {
    step({ [button]: true })
    step()
  }
  const now = () => {
    if (game.screen.name !== "run") throw new Error(game.screen.name)
    const { run, debug: choice } = game.screen
    return { run, room: run.rooms[run.at], monster: choice?.monster }
  }
  const row = DEBUG_ROWS.findIndex(({ values }) =>
    (values as readonly unknown[]).includes(MONSTERS),
  )
  step()
  press("down")
  for (let i = 0; i < 9 && menu.title !== "options"; i += 1) press("down")
  press("confirm")
  while (menu.option !== "debug") press("up")
  press("confirm")
  menu.pointAtDebug(row, DEBUG_ROWS[row].values.indexOf(MONSTERS))
  press("confirm")
  expect(menu.page).toBe("monsters")
  const meet = (monster: Monster) => {
    menu.pointAtMonster(monster)
    press("confirm")
  }
  return { game, menu, debug, kept, all, send, step, press, now, meet }
}
type Set = ReturnType<typeof setup>

const fellAll = ({ now }: Set) => {
  const { run, room } = now()
  for (const foe of holdersOf(room)) {
    // Some bear a first blow, or split.
    foe.health = 0.1
    foe.safeSteps = 0
    hurtFoe(run, foe, 1e6, 1, { isMighty: true })
  }
}
const all = monsterRows.flat()
const nameOf = ({ kind, isChampion }: Monster) =>
  `${kind}${isChampion ? ", the champion" : ""}`

describe("the page of all monsters", () => {
  it("has every common monster once, and the way through them is round", () => {
    const common = Object.keys(foes).filter((name) =>
      monsterRows.some((row) => row.some(({ kind }) => kind === name)),
    )
    expect(all.filter(({ isChampion }) => !isChampion)).toHaveLength(
      common.length,
    )
    const { debug } = setup()
    const first = debug.meeting.at
    const seen = all.map(() => nameOf(debug.meeting.turn(1)))
    expect(new Set(seen).size).toBe(all.length)
    expect(debug.meeting.at).toEqual(first)
  })

  it("lets the keys get to each of them", () => {
    const { debug } = setup()
    const seen = monsterRows.flatMap((row) => {
      const names = row.map(() => {
        debug.meeting.move(1, 0)
        return nameOf(debug.meeting.at)
      })
      debug.meeting.move(0, 1)
      return names
    })
    expect(new Set(seen).size).toBe(all.length)
  })

  it("gives one, and three at the second press of the same", () => {
    const set = setup()
    const counts = [1, 2, 3].map(() => {
      set.press("confirm")
      const { length } = holdersOf(set.now().room)
      set.press("pause")
      expect(set.menu.page).toBe("monsters")
      return length
    })
    expect(counts).toEqual([1, 3, 1])
  })

  it("has the same chosen after the way back, and back leads on to debug", () => {
    const set = setup()
    set.meet(all[20])
    set.press("map")
    const met = set.now().monster
    set.press("pause")
    expect(set.debug.meeting.at).toMatchObject({
      kind: met?.kind,
      isChampion: met?.isChampion,
    })
    expect(set.menu.page).toBe("monsters")
    set.press("back")
    expect(set.menu.page).toBe("debug")
  })
})

describe("a meeting", () => {
  it("leads to the next and the one before with a key each", () => {
    const set = setup()
    set.meet(all[3])
    set.press("map")
    expect(set.now().monster).toMatchObject(all[4])
    set.press("conjure")
    set.press("conjure")
    expect(set.now().monster).toMatchObject(all[2])
  })

  it("is with the hero that was played last", () => {
    const set = setup()
    set.meet(all[0])
    const { hero } = set.game.legacy.family.at(-1) ?? {}
    expect(set.now().run.heir.hero).toBe(hero)
  })

  it("begins anew at once when the hero falls", () => {
    const set = setup()
    set.meet(all[5])
    const { run, monster } = set.now()
    run.ending = "fallen"
    for (let i = 0; i < STEPS_PER_SECOND; i += 1) set.step()
    expect(set.now().run).not.toBe(run)
    expect(set.now().run.ending).toBe(null)
    expect(set.now().monster).toEqual(monster)
  })

  it.each(all.map((one) => [nameOf(one), one] as const))(
    "with %s is one that can be had, and had again after two seconds",
    (_, one) => {
      const set = setup()
      set.meet(one)
      const { run, room } = set.now()
      expect(run.part).toBe(one.part)
      const [foe] = holdersOf(room)
      expect(foe.kind).toBe(one.kind)
      expect(!!foe.reign).toBe(one.isChampion)
      expect(isInSight(foe, run)).toBe(true)
      for (let i = 0; i < 9 && holdersOf(room).length > 0; i += 1) {
        fellAll(set)
        set.step()
      }
      expect(holdersOf(room)).toHaveLength(0)
      for (let i = 0; i < 1.5 * STEPS_PER_SECOND; i += 1) set.step()
      expect(holdersOf(room)).toHaveLength(0)
      for (let i = 0; i < STEPS_PER_SECOND; i += 1) set.step()
      expect(set.now().run).toBe(run)
      expect(holdersOf(room)[0]?.kind).toBe(one.kind)
      expect(!!holdersOf(room)[0]?.reign).toBe(one.isChampion)
    },
  )

  it("brings one back who is felled as soon as it is there again", () => {
    const set = setup()
    set.meet(all[0])
    const { room } = set.now()
    let times = 0
    for (let i = 0; i < 7 * STEPS_PER_SECOND; i += 1) {
      if (holdersOf(room).length > 0) times += 1
      // It is gone before the room has been looked at with it in it.
      room.foes = []
      set.step()
    }
    expect(times).toBeGreaterThan(2)
  })

  it("counts for nothing: no gold, no deed, no save, no replay", () => {
    const set = setup()
    const before = JSON.stringify([...set.kept])
    const family = writeDown(set.game.legacy)
    const hands = HANDS.mashing({ random: 7 })
    for (const one of [all[0], all[1], all[14]]) {
      set.meet(one)
      for (let i = 0; i < 4 * STEPS_PER_SECOND; i += 1) {
        if (i % 200 === 0) fellAll(set)
        const { run, room } = set.now()
        set.step(hands(run))
        if (i % 10 !== 0) continue
        const { deeds, gold } = set.now().run
        expect([gold, deeds.done.length, room.loot.length]).toEqual([0, 0, 0])
      }
      set.press("pause")
    }
    expect(JSON.stringify([...set.kept])).toBe(before)
    expect(writeDown(set.game.legacy)).toBe(family)
    expect(set.all()).toHaveLength(0)
    expect(set.send).not.toHaveBeenCalled()
  })
})

it("fits three of each into its room, apart from each other", () => {
  const set = setup()
  for (const one of all.filter(({ isChampion }) => !isChampion)) {
    set.game.tryOut({
      place: `area ${one.part + 1}`,
      strength: "none",
      hero: "bellguard",
      cannotFall: false,
      monster: { ...one, count: 3 },
    })
    const places = holdersOf(set.now().room).map(({ x }) => x)
    const { width } = kindOf(one.kind)
    const gaps = places.flatMap((x, i) =>
      places.slice(i + 1).map((other) => Math.abs(other - x)),
    )
    expect(Math.min(...gaps), one.kind).toBeGreaterThan(width)
  }
})
