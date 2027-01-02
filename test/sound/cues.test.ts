import { beforeEach, describe, expect, it } from "vitest"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createGame, type Game } from "@/src/session/game"
import { CELL } from "@/src/sim/grid"
import { COMES_BACK, WARNS_FOR } from "@/src/sim/candles/backtalker"
import type { FoeName } from "@/src/sim/foes"
import type { GameEvent } from "@/src/sim/events"
import { bellguard } from "@/src/sim/heroes/bellguard"
import { miller } from "@/src/sim/heroes/knacks/miller"
import { upgrades } from "@/src/sim/upgrades"
import { lordDoorIn } from "@/src/sim/lordDoors"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { launch } from "@/src/sim/shots"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { createListener, type Cue, mergeCues } from "@/src/sound/cues"
import { createOldFamily } from "@/test/sim/family"
import { enterBoss } from "@/test/sim/play"
import { shieldTheButtress } from "@/test/sim/standIn"

shieldTheButtress()

let game: Game
let listen: ReturnType<typeof createListener>

beforeEach(() => {
  game = createGame({
    storage: { getItem: () => null, setItem: () => {} },
    seed: 5,
  })
  // The first heir of a family sees less of the pages.
  game.legacy.family.push(...createOldFamily().family)
  // Past the title
  game.step({ ...NO_BUTTONS, confirm: true })
  game.step(NO_BUTTONS)
  listen = createListener(game)
})

/** Plays on with these buttons held, and tells all that is to be heard. */
const play = (steps: number, held: Partial<Buttons> = {}): Cue[] => {
  const buttons = { ...NO_BUTTONS, ...held }
  const cues: Cue[] = []
  for (let i = 0; i < steps; i += 1) {
    game.step(buttons)
    cues.push(...listen(game))
  }
  return cues
}
const press = (button: keyof Buttons): Cue[] => {
  play(60)
  return [...play(1, { [button]: true }), ...play(1)]
}
const typesOf = (cues: readonly Cue[]) => cues.map(({ type }) => type)

const toRun = (): Run => {
  press("confirm")
  press("confirm")
  if (game.screen.name === "gate") press("confirm")
  if (game.screen.name !== "run") throw new Error("There is no run")
  return game.screen.run
}
const hereOf = (run: Run) => run.rooms[run.at]
/** Puts foes in the room, out of reach of the hero. */
const addFoes = (run: Run, count: number, kind: FoeName = "sloshpot") => {
  const { hero } = run
  const room = hereOf(run)
  room.foes = Array.from({ length: count }, (_, i) =>
    createFoe(kind, 900 + i, hero.x + 5 * CELL, hero.y),
  )
  room.lostFoes = count
  room.color = 0
  listen(game)
}

describe("what is heard of a run", () => {
  it("hears a jump once, and the landing", () => {
    toRun()
    play(60)
    // A small one, as there may be a door over it.
    const cues = typesOf([...play(3, { jump: true }), ...play(87)])
    expect(cues.filter((type) => type === "jump")).toHaveLength(1)
    expect(cues).toContain("land")
  })

  it("hears how far the hero fell", () => {
    const run = toRun()
    const fallFrom = (cells: number) => {
      play(60)
      run.hero.y -= cells * CELL
      const cue = play(60).find(({ type }) => type === "land")
      return cue && "fall" in cue ? cue.fall : NaN
    }
    expect(fallFrom(0.5)).toBeLessThan(fallFrom(2))
  })

  it("hears one foot after the other while the hero runs, and none in the air", () => {
    const run = toRun()
    play(60)
    const feet = play(40, { right: true }).flatMap((cue) =>
      cue.type === "footstep" ? [cue.isLeft] : [],
    )
    expect(feet.length).toBeGreaterThan(1)
    feet.slice(1).forEach((isLeft, i) => expect(isLeft).toBe(!feet[i]))
    play(60)
    expect(typesOf(play(20))).not.toContain("footstep")
    run.hero.y -= 2 * CELL
    expect(typesOf(play(4, { right: true }))).not.toContain("footstep")
  })

  it("hears a knock when the hero can't go down through a floor", () => {
    const run = toRun()
    // Onto stone, as there may be a floor under it that it could go down through.
    const { grid } = hereOf(run)
    const row = grid.findLastIndex((cells) => cells[1] === "empty")
    Object.assign(run.hero, { x: 2 * CELL, y: (row + 1) * CELL })
    play(60)
    expect(typesOf(play(2, { jump: true }))).not.toContain("noWayDown")
    play(120)
    expect(typesOf(play(2, { jump: true, down: true }))).toContain("noWayDown")
  })

  it("hears nothing again while the run is paused", () => {
    const run = toRun()
    play(60)
    game.step({ ...NO_BUTTONS, jump: true })
    expect(run.events).not.toEqual([])
    game.step({ ...NO_BUTTONS, pause: true })
    expect(typesOf(listen(game))).toEqual(["paused"])
    expect(play(30)).toEqual([])
  })

  it("hears each wind-up of a foe once, before its strike", () => {
    const run = toRun()
    addFoes(run, 1)
    run.hero.safeSteps = 10_000
    const cues = typesOf(play(140))
    expect(cues.filter((type) => type === "foeWindup")).toHaveLength(1)
    expect(cues.indexOf("foeStrike")).toBeGreaterThan(cues.indexOf("foeWindup"))
  })

  it("hears two foes get ready for one thing after the other", () => {
    const run = toRun()
    addFoes(run, 1, "biter")
    const [book] = hereOf(run).foes
    book.bond = { pair: "torch", mate: -1, isLead: true, beat: 1 }
    const wind = (beat: number) => {
      if (book.bond) book.bond.beat = beat
      Object.assign(book, { attack: "torch", mood: "windup", moodSteps: 0 })
      return listen(game).filter((cue) => cue.type === "foeWindup")
    }
    expect(wind(1)).toMatchObject([{ attack: "torch", turn: 1 }])
    book.moodSteps = 30
    expect(typesOf(listen(game))).not.toContain("foeWindup")
    expect(wind(2)).toMatchObject([{ attack: "torch", turn: 2 }])
  })

  it("hears a blow that is about to come back once, before it does", () => {
    const run = toRun()
    const box = { left: 0, right: 1, top: 0, bottom: 1 }
    const age = COMES_BACK - WARNS_FOR - 5
    run.candles.echoes.push({ x: 0, y: 0, facing: 1, damage: 1, age, box })
    const heard = Array.from({ length: WARNS_FOR }, () => {
      run.candles.echoes[0].age += 1
      return listen(game)
    })
    expect(heard.flat().filter((cue) => cue.type === "candle")).toMatchObject([
      { candle: "backtalker", what: "warns" },
    ])
  })

  it("knows how much the boss hurries in its wind-up", () => {
    const run = toRun()
    enterBoss(run, "bellChamber")
    listen(game)
    const [boss] = hereOf(run).foes
    boss.cracks = 1
    boss.mood = "windup"
    const cues = listen(game)
    const warning = cues.find((cue) => cue.type === "foeWindup")
    expect(warning?.pace).toBeLessThan(1)
  })

  it("hears each new puddle of wax once", () => {
    const run = toRun()
    listen(game)
    const waxHeard = () =>
      typesOf(listen(game)).filter((type) => type === "wax")
    const spill = (x: number) => {
      const still = { gravity: 0, vx: 0, vy: 0 }
      launch(run, { look: "puddle", size: 1, damage: 0, x, y: 0, ...still })
      return waxHeard()
    }
    expect(spill(CELL)).toEqual(["wax"])
    expect(spill(2 * CELL)).toEqual(["wax"])
    expect(waxHeard()).toEqual([])
  })

  it("hears once that something begins to come down", () => {
    const run = toRun()
    hereOf(run).foes = []
    listen(game)
    const { x, y } = run.hero
    const flight = { gravity: 0.3, vx: 0, vy: -2 }
    launch(run, { look: "blot", size: 9, damage: 1, x, y: y - 200, ...flight })
    const heard = Array.from({ length: 30 }, () => {
      stepRun(run, NO_INPUT)
      return typesOf(listen(game))
    })
    expect(heard.flat().filter((type) => type === "whistle")).toHaveLength(1)
  })

  it("knows whose guard a blow has met", () => {
    const run = toRun()
    addFoes(run, 2)
    const buttress = createFoe("buttress", 950, run.hero.x, run.hero.y)
    hereOf(run).foes.push(buttress)
    listen(game)
    hurtFoe(run, buttress, 10, buttress.facing < 0 ? 1 : -1)
    expect(listen(game)).toContainEqual(
      expect.objectContaining({ type: "clang", foe: "buttress" }),
    )
  })

  it("tells a foe that a wall has stopped from one that stops", () => {
    for (const hitWall of [true, false]) {
      const run = toRun()
      addFoes(run, 1, "buttress")
      const [foe] = hereOf(run).foes
      Object.assign(foe, { mood: "strike", hitWall })
      listen(game)
      Object.assign(foe, { mood: "rest", hitWall: false })
      const cues = listen(game)
      const rest = { type: "foeRest", foe: "buttress", hasRammed: hitWall }
      expect(cues).toContainEqual(expect.objectContaining(rest))
      run.ending = "fallen"
      play(600)
      press("confirm")
      // To fall that soon is something for the chronicle.
      if (game.screen.name === "chronicle") press("confirm")
    }
  })

  it("hears a foe that waits now and then, and not while all is still", () => {
    const run = toRun()
    addFoes(run, 1, "moonbob")
    const [foe] = hereOf(run).foes
    let heard = 0
    const waitFor = (steps: number) => {
      for (let i = 0; i < steps; i += 1) {
        foe.moodSteps += 1
        const cues = listen(game)
        const idle = cues.filter(({ type }) => type === "foeIdle")
        // Nothing moves in the freeze after a blow.
        const again = typesOf(listen(game))
        expect(again).not.toContain("foeIdle")
        heard += idle.length
      }
    }
    waitFor(5 * STEPS_PER_SECOND)
    expect(heard).toBeGreaterThan(1)
    expect(heard).toBeLessThan(STEPS_PER_SECOND)
  })

  it("hears a leaf crackle only until it tears", () => {
    const run = toRun()
    const heard = (...types: ("rustle" | "tear")[]) => {
      run.events = types.map((type) => ({ type, x: CELL, y: CELL, length: 3 }))
      return listen(game)
    }
    // A slam goes through it at once.
    const slammed = typesOf(heard("rustle", "tear"))
    expect(slammed).toContain("tear")
    expect(slammed).not.toContain("rustle")
    const [rustle] = heard("rustle")
    expect(rustle.type).toBe("rustle")
    const { voices } = rustle as Extract<Cue, { type: "rustle" }>
    const torn = heard("tear")
    expect(torn).toContainEqual({ type: "hush", side: 0, voices })
    expect(typesOf(torn)).toContain("tear")
  })

  it("knows whether a ring has warded anybody", () => {
    const run = toRun()
    const ringAmong = (count: number) => {
      addFoes(run, count, "dingle")
      run.events = [{ type: "ring", x: 0, y: 0 }]
      return listen(game).find(({ type }) => type === "ring")
    }
    expect(ringAmong(2)).toMatchObject({ hasWarded: true })
    expect(ringAmong(1)).toMatchObject({ hasWarded: false })
  })

  it("hears no new beat of a foe that a blow has set back", () => {
    const run = toRun()
    addFoes(run, 1, "overdue")
    const [thief] = hereOf(run).foes
    Object.assign(thief, { purse: 20, moodSteps: 10 })
    listen(game)
    hurtFoe(run, thief, 1, 1)
    expect(typesOf(listen(game))).not.toContain("foeIdle")
  })

  it("hears gold won back only from a foe that had taken some", () => {
    const run = toRun()
    addFoes(run, 2, "overdue")
    const [thief, honest] = hereOf(run).foes
    thief.purse = 20
    listen(game)
    const fell = (foe: typeof thief) => {
      hurtFoe(run, foe, 1000, 1)
      const cues = listen(game)
      run.events = []
      return typesOf(cues)
    }
    expect(fell(honest)).not.toContain("goldBack")
    expect(fell(thief)).toContain("goldBack")
    expect(typesOf(listen(game))).not.toContain("goldBack")
  })

  it("does not take a foe that is left behind for one that fell", () => {
    const run = toRun()
    addFoes(run, 1, "overdue")
    hereOf(run).foes[0].purse = 20
    listen(game)
    enterBoss(run, "bellChamber")
    expect(typesOf(listen(game))).not.toContain("goldBack")
  })

  describe("a foe that is broken off", () => {
    /** Whose voices are hushed in this step. */
    const hushed = () =>
      listen(game).flatMap((cue) => (cue.type === "hush" ? [cue.voices] : []))
    const withMood = (kind: FoeName, mood: Foe["mood"]) => {
      const run = toRun()
      addFoes(run, 2, kind)
      const [foe] = hereOf(run).foes
      foe.mood = mood
      listen(game)
      return { run, foe }
    }

    it("is hushed by a blow in its wind-up, and the others are not", () => {
      const { run, foe } = withMood("dingle", "windup")
      hurtFoe(run, foe, 1, 1)
      expect(foe.mood).toBe("idle")
      expect(hushed()).toEqual([[foe.id]])
      expect(hushed()).toEqual([])
    })

    it("is hushed when it falls", () => {
      const { run, foe } = withMood("moonbob", "rest")
      hurtFoe(run, foe, 1000, 1)
      expect(hushed()).toEqual([[foe.id]])
    })

    it("is not hushed when its wind-up ends as it should", () => {
      const { foe } = withMood("dingle", "windup")
      foe.mood = "strike"
      expect(hushed()).toEqual([])
    })

    it("is hushed when another attack comes in between", () => {
      const { run, foe } = withMood("tollcrab", "windup")
      foe.attack = "toll"
      const cues = typesOf(listen(game))
      expect(cues).toContain("foeWindup")
      expect(cues.indexOf("hush")).toBe(0)
      // It cracks, and is dazed by that.
      Object.assign(foe, { attack: "crack", mood: "rest", cracks: 2 })
      const crack = { type: "crack", x: 0, y: 0 } as unknown as GameEvent
      run.events = [crack]
      const then = listen(game)
      expect(typesOf(then)).toContain("hush")
      expect(then).toContainEqual(
        expect.objectContaining({ type: "crack", cracks: 2 }),
      )
    })

    it("stops snoring before its warning is heard", () => {
      const { foe } = withMood("moonbob", "idle")
      foe.mood = "windup"
      const cues = listen(game)
      const types = typesOf(cues)
      expect(types).toContain("hush")
      expect(types.indexOf("hush")).toBeLessThan(types.indexOf("foeWindup"))
    })

    it("is left behind with all the others in the last room", () => {
      const { run } = withMood("moonbob", "rest")
      enterBoss(run, "bellChamber")
      expect(hushed()).toEqual(["all"])
    })

    it("is not heard on the pages after the run", () => {
      const { run } = withMood("moonbob", "rest")
      run.ending = "fallen"
      const cues = play(600)
      expect(game.screen.name).not.toBe("run")
      expect(cues).toContainEqual(
        expect.objectContaining({ type: "hush", voices: "all" }),
      )
    })
  })

  describe("a weapon that was found", () => {
    /** As the rules on claude/bellguard will have it. */
    const wield = (run: Run, weapon: string, stats = {}) =>
      Object.assign(run, {
        weapon,
        // Some heroes hold back every swing, or have a stroke of their own.
        heir: { ...run.heir, hero: "bellguard" },
        stats: { ...bellguard.stats, ...stats },
      })
    const happen = (run: Run, ...events: object[]) => {
      run.events = events.map(
        (event) => ({ x: 0, y: 0, ...event }) as GameEvent,
      )
      return listen(game)
    }
    const hit = { type: "foeHit", foe: 900, damage: 3 }

    it("is known by its swings and its hits, but not by a firefly's", () => {
      const run = toRun()
      addFoes(run, 1)
      wield(run, "ladle")
      const cues = happen(run, { type: "swing", direction: 1 }, hit)
      for (const type of ["swing", "foeHit"]) {
        const heard = expect.objectContaining({ type, weapon: "ladle" })
        expect(cues).toContainEqual(heard)
      }
      expect(
        happen(run, hit, { type: "burst", shot: "firefly" }),
      ).toContainEqual(
        expect.objectContaining({ type: "foeHit", weapon: null }),
      )
    })

    it("is heard to swing only when it is let go", () => {
      const run = toRun()
      wield(run, "clapper", { chargeSteps: 50 })
      const { hero, stats } = run
      const swings = (moveSteps: number, ...events: object[]) => {
        Object.assign(hero, { move: "swing", moveSteps })
        const types = typesOf(happen(run, ...events))
        return types.filter((type) => type === "swing").length
      }
      expect(swings(0, { type: "swing", direction: 1 })).toBe(0)
      expect(swings(stats.windup - 1)).toBe(0)
      expect(swings(stats.windup)).toBe(1)
      expect(swings(stats.windup + 1)).toBe(0)
    })
  })

  it("knows which foe was hit, even if it fell", () => {
    const run = toRun()
    addFoes(run, 2)
    hurtFoe(run, hereOf(run).foes[0], 1000, 1)
    const cues = listen(game)
    expect(cues.find(({ type }) => type === "foeHit")).toMatchObject({
      foe: "sloshpot",
    })
  })

  it("knows whose own weapon has hit, and not when it was something else", () => {
    const run = toRun()
    addFoes(run, 1)
    const hit = { type: "foeHit", foe: 900, damage: 5, direction: 1 } as const
    const heardOf = (move: Run["hero"]["move"]) => {
      run.hero.move = move
      run.events = [{ ...hit, kind: "swing", x: 0, y: 0 } as GameEvent]
      return listen(game).find(({ type }) => type === "foeHit")
    }
    expect(heardOf("swing")).toMatchObject({ hero: run.heir.hero })
    expect(heardOf("free")).toMatchObject({ hero: null })
  })

  it("tells a peck from a blow, however much harm a hero does", () => {
    const run = toRun()
    addFoes(run, 1)
    const heftOf = (part: number, more: object = {}) => {
      const damage = run.stats.damage * part
      const hit = { type: "foeHit", foe: 900, damage, direction: 1, ...more }
      run.events = [{ ...hit, x: 0, y: 0 } as GameEvent]
      const cue = listen(game).find(({ type }) => type === "foeHit")
      return cue?.type === "foeHit" ? cue.heft : NaN
    }
    for (const damage of [5, 50]) {
      run.stats = { ...run.stats, damage }
      expect(heftOf(0.1)).toBeLessThan(heftOf(1))
      expect(heftOf(1)).toBeLessThan(heftOf(3))
      expect(heftOf(1, { isLight: true })).toBeLessThan(heftOf(1))
      expect(heftOf(1, { isCrit: true })).toBe(1)
    }
  })

  it("tells color that grows from a room that is clear", () => {
    const run = toRun()
    addFoes(run, 2)
    hurtFoe(run, hereOf(run).foes[0], 1000, 1)
    const first = typesOf(listen(game))
    expect(first).toContain("colorGrew")
    expect(first).not.toContain("roomCleared")
    hurtFoe(run, hereOf(run).foes[0], 1000, 1)
    expect(typesOf(listen(game))).toContain("roomCleared")
  })

  it("hears the boss when the hero comes in, and the bell when it wins", () => {
    const run = toRun()
    enterBoss(run, "bellChamber")
    expect(typesOf(listen(game))).toContain("bossWoke")
    const [boss] = hereOf(run).foes
    // As if it had landed
    boss.safeSteps = 0
    boss.mood = "rest"
    hurtFoe(run, boss, 10_000, 1)
    expect(typesOf(listen(game))).toContain("won")
    expect(typesOf(play(30))).not.toContain("won")
  })

  it("hears who is hurt, and that the hero fell", () => {
    const run = toRun()
    run.heir = { ...run.heir, hero: "bellguard" }
    run.hero.safeSteps = 0
    hurtHero(run, 10_000, 0)
    const cues = listen(game)
    expect(cues).toContainEqual(
      expect.objectContaining({ type: "heroHurt", hero: "bellguard" }),
    )
    expect(typesOf(cues)).toContain("heroFell")
  })

  describe("a knack that comes back", () => {
    /** With the millstone-bearer, who runs out of flour. */
    const toMiller = () => {
      const run = toRun()
      run.heir = { ...run.heir, hero: "miller" }
      const knack = miller.create(run.stats)
      run.hero.knack = knack
      hereOf(run).foes = []
      play(2)
      return knack
    }

    it("is heard once, when it can be used again", () => {
      const knack = toMiller()
      expect(typesOf(play(10))).not.toContain("knackReady")
      knack.handfuls = 0
      play(STEPS_PER_SECOND)
      knack.handfuls = 2
      const cues = typesOf(play(STEPS_PER_SECOND))
      expect(cues.filter((type) => type === "knackReady")).toHaveLength(1)
    })

    it("is not heard if it was hardly gone", () => {
      const knack = toMiller()
      knack.handfuls = 0
      play(2)
      knack.handfuls = 2
      expect(typesOf(play(10))).not.toContain("knackReady")
    })
  })

  it("counts the coins in a row, until there is a pause", () => {
    const run = toRun()
    play(60)
    const rowOfCoin = () => {
      run.events = [{ type: "coin", x: 0, y: 0, value: 1 }]
      return listen(game)[0]
    }
    expect(rowOfCoin()).toMatchObject({ row: 0 })
    expect(rowOfCoin()).toMatchObject({ row: 1 })
    play(120)
    expect(rowOfCoin()).toMatchObject({ row: 0 })
  })

  it("hears on which side it is", () => {
    const run = toRun()
    const sideAt = (x: number) => {
      run.events = [{ type: "land", x, y: 0 }]
      return listen(game)[0].side
    }
    expect(sideAt(0)).toBe(-1)
    const { grid } = run.rooms[run.at]
    expect(sideAt(grid[0].length * CELL)).toBe(1)
  })
})

describe("the light that runs through the castle after a win", () => {
  it("goes door by door, comes to every room, and ends when it is all lit", () => {
    const run = toRun()
    const { rooms, boss } = run.castle
    enterBoss(run, "bellChamber")
    listen(game)
    const [lord] = run.rooms[boss].foes
    Object.assign(lord, { mood: "rest", safeSteps: 0 })
    hurtFoe(run, lord, 10_000, 1)
    // No light comes to a room behind a room that nobody has found.
    const dark = run.rooms.filter(
      ({ isVisited, fallen, lostFoes }, room) =>
        rooms[room].exits.length > 0 &&
        (!isVisited || fallen.length < lostFoes),
    )
    const heard = Array.from({ length: 1000 }).flatMap(() =>
      game.screen.name === "run" ? play(1) : [],
    )
    const lit = heard.flatMap((cue) => (cue.type === "castleLit" ? cue : []))
    expect(lit.length).toBeGreaterThan(1)
    expect(lit.length).toBeLessThanOrEqual(rooms.length)
    // One door fewer to go each time, until there is none.
    expect(lit.map(({ left }) => left)).toEqual(
      lit.map((_, i) => lit.length - 1 - i),
    )
    expect(lit.at(-1)?.part).toBe(1)
    const all = lit.reduce((sum, cue) => sum + cue.lit, 0)
    expect(all).toBe(dark.length)
  })
})

describe("equal cues of one step", () => {
  const bare = { weapon: null, hero: null, streak: 0 }

  it("are heard once, from the middle of where they are", () => {
    const hit = {
      type: "foeHit",
      foe: "biter",
      damage: 5,
      heft: 0.4,
      ...bare,
    } as const
    const hits = [-1, 0, 0.4].map((side): Cue => ({ ...hit, side }))
    const jump: Cue = { type: "jump", side: 0, x: 0, y: 0 }
    const [one, ...rest] = mergeCues([...hits, jump])
    expect(one).toMatchObject(hit)
    expect(one.side).toBeCloseTo(-0.2)
    expect(rest).toEqual([jump])
  })

  it("are made by all who are in them", () => {
    const warning = { type: "foeWindup", foe: "biter", attack: "" } as const
    const cues = [3, 7].map((id): Cue => {
      return { ...warning, pace: 1, turn: 0, side: 0, voices: [id] }
    })
    expect(mergeCues(cues)).toEqual([{ ...cues[0], voices: [3, 7] }])
  })

  it("stay apart if they are not of the same thing", () => {
    const hit = {
      type: "foeHit",
      side: 0,
      damage: 5,
      heft: 0.4,
      ...bare,
    } as const
    const cues: Cue[] = [
      { ...hit, foe: "biter" },
      { ...hit, foe: "sloshpot" },
    ]
    expect(mergeCues(cues)).toEqual(cues)
  })
})

describe("what is heard of the pages", () => {
  it("hears a choice, a page that turns, and the way out", () => {
    expect(typesOf(press("right"))).toEqual(["chose"])
    expect(typesOf(press("confirm"))).toEqual(["turnedPage"])
    expect(typesOf(press("confirm"))).toContain("setOut")
  })

  it("doesn't call it too dear while the page takes no presses yet", () => {
    press("confirm")
    if (game.screen.name !== "upgrades") throw new Error("There is no page")
    game.screen.chosen = "porridge"
    play(1)
    expect(play(1, { confirm: true })).toEqual([])
    play(60)
    expect(typesOf(play(1, { confirm: true }))).toEqual(["tooDear"])
  })

  it("knows which heir is looked at, by its place", () => {
    const [cue] = press("right")
    const { screen } = game
    if (screen.name !== "heirs") throw new Error("There are no heirs")
    expect(cue).toMatchObject({ type: "chose", heir: screen.chosen })
  })

  it("hears that a purchase was the last there is of it", () => {
    press("confirm")
    if (game.screen.name !== "upgrades") throw new Error("There is no page")
    game.screen.chosen = "whetstone"
    game.legacy.gold = 100_000
    const heard = Array.from({ length: upgrades.whetstone.levels }).flatMap(
      () => press("confirm"),
    )
    const isFull = heard.map((cue) => cue.type === "bought" && cue.isFull)
    expect(isFull.indexOf(true)).toBe(upgrades.whetstone.levels - 1)
  })

  describe("the light that flies to the window", () => {
    /** The page after a run, as it will be on claude/pages. */
    const summary = (hasLight: boolean) => {
      const run = toRun()
      return { name: "summary" as const, run, hasLight, opened: [] }
    }

    it("is heard to leave, and to come", () => {
      const screen = summary(false)
      expect(typesOf(listen({ ...game, screen }))).toEqual([
        "hush",
        "turnedPage",
        "lightLeft",
      ])
      expect(listen({ ...game, screen })).toEqual([])
      const there = { ...screen, hasLight: true, opened: [] }
      const cues = listen({ ...game, screen: there })
      expect(typesOf(cues)).toEqual(["hush", "lightCame"])
    })
  })

  describe("the great door of a lord", () => {
    /** Alone in the room before the hall of the lord. */
    const beforeDoor = () => {
      const run = toRun()
      const { castle } = run
      run.at = castle.rooms[castle.boss].exits[0].to
      const door = lordDoorIn(run)
      if (!door) throw new Error("There is no great door")
      Object.assign(run.rooms[run.at], { foes: [], siege: null })
      const { left, right, bottom } = door.box
      const x = door.side === "left" ? right + 2 * CELL : left - 2 * CELL
      Object.assign(run.hero, { x, wasX: x, y: bottom, wasY: bottom })
      return { door }
    }

    it("lets the lord be heard again and again, until it opens", () => {
      const { door } = beforeDoor()
      const heard = play(STEPS_PER_SECOND * 10).filter(
        (cue) => cue.type === "throughDoor",
      )
      expect(heard.length).toBeGreaterThan(1)
      expect(heard.map(({ lord }) => lord)).toContain(door.lord)
      expect(heard.map(({ beat }) => beat)).toEqual(heard.map((_, i) => i))
      expect(typesOf(play(10, { up: true }))).toContain("lordDoor")
      expect(typesOf(play(20))).not.toContain("throughDoor")
    })
  })

  it("tells once that no one had so much gold", () => {
    const run = toRun()
    play(1)
    const { family } = game.legacy
    const most = Math.max(...family.map(({ gold }) => gold)) + 9
    family.push({ ...family[0], gold: most })
    run.gold = most
    expect(typesOf(play(1))).not.toContain("record")
    run.gold = most + 1
    expect(typesOf(play(1))).toContain("record")
    run.gold = most + 9
    expect(typesOf(play(1))).not.toContain("record")
  })

  it("tells an upgrade that is bought from one that is too dear", () => {
    press("confirm")
    if (game.screen.name !== "upgrades") throw new Error("There is no page")
    game.screen.chosen = "porridge"
    play(1)
    expect(typesOf(press("confirm"))).toEqual(["tooDear"])
    game.legacy.gold = 10_000
    expect(typesOf(press("confirm"))).toEqual(["bought"])
  })

  it("hears a blueprint become something to wear", () => {
    press("confirm")
    const { gear } = game.legacy
    gear.has.knockerCap = 1
    expect(play(1)).toMatchObject([{ type: "pieceMade", tier: 1 }])
  })
})

describe("the end, in the belfry", () => {
  const belfryIn = (cues: readonly Cue[]) =>
    cues.flatMap((cue) => (cue.type === "belfry" ? [cue.what] : []))
  const win = (): Cue[] => {
    const run = toRun()
    run.ending = "won"
    const cues: Cue[] = []
    for (let i = 0; i < 2000 && game.screen.name === "run"; i += 1) {
      cues.push(...play(1))
    }
    return cues
  }

  it("is heard part by part, and has a note for each who gets a light", () => {
    const cues = win()
    if (game.screen.name !== "belfry") throw new Error("Nobody is up there")
    const { tale } = game.screen
    const heard = belfryIn([...cues, ...play(tale.ends)])
    const parts = heard.filter((what) => what !== "pane")
    expect(parts).toEqual(tale.beats.map(({ what }) => what))
    const lost = tale.told.length + tale.others.length
    expect(lost).toBeGreaterThan(0)
    expect(heard.filter((what) => what === "pane")).toHaveLength(lost)
  })

  it("is hushed as it is hurried on", () => {
    win()
    expect(typesOf(press("confirm"))).toContain("hush")
  })
})
