import { describe, expect, it } from "vitest"
import type { Input } from "@/src/sim/input"
import { isClear } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { createFoe } from "@/src/sim/stepFoes"
import { CHIME_HIGH, sparkAt } from "@/src/sim/furniture/chime"
import { DRUM, DRUM_BEATS } from "@/src/sim/furniture/sleepyDrum"
import { SHUTTERS } from "@/src/sim/furniture/shyShutters"
import { wayOfKey } from "@/src/sim/secrets/key"
import { partsOf, pieceIn, type Laid } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"
import { castleWith, goTo, keepsakeOf, partOf, standAt, told } from "./hide"

const isSolved = (laid: Laid) => () => laid.isSolved
/** Beside something, looking at it, with the weapon in reach. */
const standBefore = (run: Run, { x, y }: { x: number; y: number }, by = 60) => {
  standAt(run, x - by, y)
  run.hero.facing = 1
}
const strike = (run: Run) => {
  const events = play(run, { attack: true }, 2)
  events.push(...play(run, {}, 60))
  return events
}
const strikeAt = (run: Run, piece: { x: number; y: number }) => {
  standBefore(run, piece)
  return strike(run)
}
const press = (run: Run, keys: Partial<Input>) => {
  play(run, {}, 2)
  return play(run, keys, 2)
}

describe("a wall with a crack in it", () => {
  const before = () => {
    const { run, laid } = castleWith("thinWall")
    goTo(run, laid.room)
    const wall = partOf(run, laid)
    standAt(run, wall.x - wall.vx * CELL, wall.y)
    run.hero.facing = wall.vx > 0 ? 1 : -1
    return { run, laid, wall, way: wall.vx > 0 ? "right" : "left" } as const
  }

  it("holds who only walks against it", () => {
    const { run, laid, wall, way } = before()
    play(run, { [way]: true }, 60)
    expect(laid.isSolved).toBe(false)
    expect((run.hero.x - wall.x) * wall.vx).toBeLessThan(0)
  })

  it("gives way to a dash, and one gets what is in the hollow", () => {
    const { run, laid, way } = before()
    run.stats.dashes = 1
    run.hero.dashes = 1
    play(run, { dash: true, [way]: true }, 14)
    expect(laid.isSolved).toBe(true)
    const held = { [way]: true }
    playUntil(run, () => (run.panes.thinWall ?? 0) > 0, held)
  })

  it("gives way to a single plunge", () => {
    const { run, laid, wall } = before()
    standAt(run, wall.x - wall.vx * 40, wall.y - 0.9 * CELL)
    run.hero.isGrounded = false
    play(run, { down: true, attack: true }, 40)
    expect(laid.isSolved).toBe(true)
  })

  it("gives way to some blows as well, and one gets out of the hollow", () => {
    const { run, laid, wall, way } = before()
    let blows = 0
    while (!laid.isSolved && blows < 9) {
      standAt(run, wall.x - wall.vx * 40, wall.y)
      strike(run)
      blows += 1
    }
    expect(blows).toBeGreaterThan(1)
    expect(blows).toBeLessThan(9)
    play(run, { [way]: true }, 90)
    const isIn = () => (run.hero.x - wall.x) * wall.vx > CELL
    expect(isIn()).toBe(true)
    const back = way === "right" ? "left" : "right"
    playUntil(run, () => (run.hero.x - wall.x) * wall.vx < 0, { [back]: true })
  })
})

describe.each(["sealedDoor", "roomBehind"] as const)(
  "a walled-up door, %s",
  (kind) => {
    it("opens a way to another room, and back", () => {
      const { run, laid } = castleWith(kind)
      const { way } = laid
      if (!way) throw new Error("It leads nowhere")
      const { exits } = run.castle.rooms[laid.room]
      expect(exits.some(({ door }) => door === way.door)).toBe(false)
      goTo(run, laid.room)
      const wall = partOf(run, laid)
      const on = wall.vx > 0 ? "right" : "left"
      const back = wall.vx > 0 ? "left" : "right"
      standAt(run, wall.x - wall.vx * CELL, wall.y)
      play(run, { [on]: true }, 40)
      expect(run.at).toBe(laid.room)
      run.stats.dashes = 1
      run.hero.dashes = 1
      play(run, { dash: true, [on]: true }, 14)
      expect(laid.isSolved).toBe(true)
      run.rooms[way.to].foes = []
      if (run.at !== way.to)
        playUntil(run, () => run.at === way.to, { [on]: true })
      const keepsake = keepsakeOf(run, laid)
      const { hero } = run
      const under = keepsake.y + 82
      standAt(run, keepsake.x, under)
      playUntil(run, () => run.panes[kind] === 1)
      expect(hero.y).toBe(under)
      playUntil(run, () => run.at === laid.room, { [back]: true })
      const { doors } = run.rooms[laid.room]
      expect(run.castle.rooms[laid.room].exits).toHaveLength(doors.length)
    })
  },
)

describe("panes that want to be struck in turn", () => {
  const before = () => {
    const { run, laid } = castleWith("inTurn")
    goTo(run, laid.room)
    return { run, laid, all: partsOf(run, laid) }
  }

  it("light up in their order, and then give a pane", () => {
    const { run, laid, all } = before()
    for (const piece of all) {
      expect(laid.isSolved).toBe(false)
      expect(told(strikeAt(run, piece), "chime", "rings")).toBe(true)
    }
    expect(laid.isSolved).toBe(true)
  })

  it("go dark at a wrong one", () => {
    const { run, all } = before()
    strikeAt(run, all[0])
    expect(told(strikeAt(run, all[2]), "chime", "sours")).toBe(true)
    expect(all.map(({ state }) => state).join("")).toBe("")
  })

  it("are visited in that order by a spark, which rests in between", () => {
    const { laid } = before()
    const visits: (number | undefined)[] = []
    for (let step = 0; step < 1000; step += 1) {
      const at = sparkAt(laid, step)?.at
      if (visits.at(-1) !== at || step === 0) visits.push(at)
    }
    expect(visits.slice(0, 6)).toEqual([0, 1, 2, 3, undefined, 0])
    expect(CHIME_HIGH).toBeGreaterThan(CELL)
  })
})

describe("a window that tells of another room", () => {
  it("shows which pot is right, and the others sneeze and sulk", () => {
    const { run, laid } = castleWith("tellingWindow")
    expect(laid.sign?.room).not.toBe(laid.room)
    goTo(run, laid.room)
    const all = partsOf(run, laid)
    const wrong = all.find((_, i) => i !== laid.answer)
    if (!wrong) throw new Error("There is only one")
    expect(told(strikeAt(run, wrong), "urn", "sneezes")).toBe(true)
    // Nor does the right one open while they sulk.
    strikeAt(run, all[laid.answer])
    expect(laid.isSolved).toBe(false)
    playUntil(run, () => all.every(({ state }) => state === ""))
    strikeAt(run, all[laid.answer])
    expect(laid.isSolved).toBe(true)
  })
})

describe("a stray key", () => {
  it("comes along, pulls to its keyhole, and opens it", () => {
    const { run, laid } = castleWith("strayKey")
    const { sign } = laid
    if (!sign) throw new Error("There is no key")
    // Without it, the little door only rattles.
    goTo(run, laid.room)
    const keyhole = partOf(run, laid)
    expect(told(strikeAt(run, keyhole), "keyhole", "rattles")).toBe(true)
    expect(wayOfKey(run)).toBeNull()

    goTo(run, sign.room)
    const key = pieceIn(run, sign.room, sign.piece)
    standAt(run, key?.x ?? 0, (key?.y ?? 0) + run.hero.height / 2)
    play(run, {}, 1)
    expect(run.secrets.key).not.toBeNull()

    // Going where it pulls, one gets there.
    for (let doors = 0; run.at !== laid.room && doors < 20; doors += 1) {
      const way = wayOfKey(run)
      if (!way) throw new Error("It doesn't pull")
      const { exits } = run.castle.rooms[run.at]
      const nearest = run.rooms[run.at].doors
        .map(({ box }, i) => {
          const x = (box.left + box.right) / 2 - run.hero.x
          const y =
            (box.top + box.bottom) / 2 - run.hero.y + run.hero.height / 2
          const far = Math.hypot(x, y)
          return { i, along: (x * way.x + y * way.y) / far }
        })
        .sort((a, b) => b.along - a.along)[0]
      const { to, by } = exits[nearest.i]
      run.rooms[to].foes = []
      goTo(run, to)
      const { box } =
        run.rooms[to].doors[
          run.castle.rooms[to].exits.findIndex(({ door }) => door === by)
        ]
      standAt(run, (box.left + box.right) / 2, box.bottom)
    }
    expect(run.at).toBe(laid.room)
    const way = wayOfKey(run)
    expect(Math.sign(way?.x ?? 0)).toBe(Math.sign(keyhole.x - run.hero.x))
    standAt(run, keyhole.x - CELL, keyhole.y)
    play(run, {}, 1)
    expect(laid.isSolved).toBe(true)
    expect(run.secrets.key).toBeNull()
  })
})

describe("a bell with a foe's likeness", () => {
  const before = () => {
    const { run, laid } = castleWith("foesBell")
    goTo(run, laid.room)
    const bell = partOf(run, laid)
    if (!laid.foe) throw new Error("It is for nobody")
    return { run, laid, bell, foe: laid.foe }
  }

  it("only clonks when a hero strikes it", () => {
    const { run, laid, bell } = before()
    expect(told(strikeAt(run, bell), "foesBell", "clonks")).toBe(true)
    expect(laid.isSolved).toBe(false)
  })

  it("rings when its foe is struck before it", () => {
    const { run, laid, bell, foe } = before()
    const near = createFoe(foe, 500, bell.x, bell.y)
    near.health = 1000
    run.rooms[run.at].foes = [near]
    play(run, {}, 1)
    expect(laid.isSolved).toBe(false)
    Object.assign(near, { x: bell.x, mood: "rest", moodSteps: -1000 })
    standBefore(run, bell, 90)
    playUntil(run, isSolved(laid), { attack: true }, 30)
  })

  it("rings too if that foe falls there", () => {
    const { run, laid, bell, foe } = before()
    const near = createFoe(foe, 500, bell.x, bell.y)
    near.health = 1
    run.rooms[run.at].foes = [near]
    standBefore(run, bell, 90)
    playUntil(run, isSolved(laid), { attack: true }, 60)
  })

  it("calls another one, without a coin on it, once the last has fallen", () => {
    const { run, bell, foe } = before()
    const room = run.rooms[run.at]
    for (let i = 0; i < 3; i += 1) {
      expect(room.foes).toEqual([])
      strikeAt(run, bell)
      play(run, {}, 30)
    }
    expect(room.foes.map(({ kind, isCopy }) => [kind, isCopy])).toEqual([
      [foe, true],
    ])
    const [called] = room.foes
    called.health = 1000
    expect(isClear(called, room.grid)).toBe(true)
    // It isn't rung by whoever has just come.
    expect(Math.abs(called.x - bell.x)).toBeGreaterThan(2 * CELL)
    called.health = 1000
    for (let i = 0; i < 3; i += 1) strikeAt(run, bell)
    expect(room.foes).toHaveLength(1)
  })

  it("doesn't ring for anybody else", () => {
    const { run, laid, bell, foe } = before()
    const other = foe === "candleback" ? "sloshpot" : "candleback"
    const near = createFoe(other, 500, bell.x, bell.y)
    near.health = 1000
    run.rooms[run.at].foes = [near]
    standBefore(run, bell, 90)
    play(run, { attack: true }, 30)
    expect(laid.isSolved).toBe(false)
  })
})

describe("a shy window", () => {
  const before = () => {
    const { run, laid } = castleWith("shyShutters")
    goTo(run, laid.room)
    const window = partOf(run, laid)
    standBefore(run, window, CELL)
    return { run, laid, window }
  }

  it("stays shut as long as one looks at it", () => {
    const { run, laid, window } = before()
    play(run, {}, 600)
    expect(window.turn).toBe(0)
    expect(laid.isSolved).toBe(false)
  })

  it("opens for one who stands with the back to it", () => {
    const { run, laid } = before()
    run.hero.facing = -1
    playUntil(run, isSolved(laid))
  })

  it("slams shut when one turns round too soon", () => {
    const { run, laid, window } = before()
    run.hero.facing = -1
    playUntil(run, () => window.turn > 0.7)
    run.hero.facing = 1
    expect(told(play(run, {}, 20), "shyShutters", "slams")).toBe(true)
    expect(window.turn).toBe(0)
    expect(laid.isSolved).toBe(false)
  })

  it("peeps out at who is far away, and doesn't dare to open in a fight", () => {
    const { run, laid, window } = before()
    const foe = createFoe("candleback", 500, 200, 200)
    run.rooms[run.at].foes = [foe]
    run.hero.facing = -1
    run.hero.safeSteps = 1e6
    play(run, {}, 300)
    expect(laid.isSolved).toBe(false)
    run.hero.x = window.x + 40 * CELL
    run.hero.isGrounded = false
    play(run, {}, 1)
    expect(SHUTTERS.high).toBeGreaterThan(SHUTTERS.tall)
  })
})

describe("a drum that is asleep", () => {
  const before = () => {
    const { run, laid } = castleWith("sleepyDrum")
    goTo(run, laid.room)
    const drum = partOf(run, laid)
    return { run, laid, drum }
  }
  /** Lets the hero come down on it in a plunge. */
  const dropOn = (run: Run, drum: { x: number; y: number }) => {
    const { hero } = run
    standAt(run, drum.x, drum.y - DRUM.height - 2 * CELL)
    hero.isGrounded = false
  }

  it("wakes after some bounces in a row", () => {
    const { run, laid, drum } = before()
    dropOn(run, drum)
    for (let i = 0; i < DRUM_BEATS; i += 1) {
      expect(laid.isSolved).toBe(false)
      const { length } = drum
      press(run, { down: true, attack: true })
      playUntil(run, () => drum.length > length, {}, 60)
      // Up again, by the bounce alone.
      playUntil(run, () => run.hero.vy >= 0, {}, 60)
    }
    expect(laid.isSolved).toBe(true)
  })

  it("forgets them when the hero lands, and doesn't care for a swing", () => {
    const { run, laid, drum } = before()
    dropOn(run, drum)
    press(run, { down: true, attack: true })
    playUntil(run, () => drum.length === 1, {}, 60)
    playUntil(run, () => run.hero.isGrounded)
    play(run, {}, 2)
    expect(drum.length).toBe(0)
    for (let i = 0; i < 5; i += 1) strikeAt(run, drum)
    expect(laid.isSolved).toBe(false)
  })
})

describe("pinwheels", () => {
  const before = () => {
    const { run, laid } = castleWith("pinwheels")
    goTo(run, laid.room)
    return { run, laid, all: partsOf(run, laid) }
  }

  it("have to turn all at once", () => {
    const { run, laid, all } = before()
    strikeAt(run, all[0])
    expect(all[0].spin).toBeGreaterThan(0)
    playUntil(run, () => all[0].spin === 0)
    strikeAt(run, all[1])
    strikeAt(run, all[2])
    expect(laid.isSolved).toBe(false)
    strikeAt(run, all[0])
    expect(laid.isSolved).toBe(true)
  })

  it("turn in the wind of a dash", () => {
    const { run, all } = before()
    standAt(run, all[0].x - CELL, all[0].y)
    run.stats.dashes = 1
    run.hero.dashes = 1
    play(run, { dash: true, right: true }, 8)
    expect(all[0].spin).toBeGreaterThan(0)
  })
})

describe("a polite knight", () => {
  const before = () => {
    const { run, laid } = castleWith("politeKnight")
    goTo(run, laid.room)
    const knight = partOf(run, laid)
    standBefore(run, knight, 2 * CELL)
    return { run, laid, knight }
  }

  it("bows, waits, and gives a pane to who bows back", () => {
    const { run, laid, knight } = before()
    play(run, {}, 300)
    expect(knight.turn).toBeGreaterThan(0)
    expect(laid.isSolved).toBe(false)
    playUntil(run, isSolved(laid), { down: true })
  })

  it("doesn't bow while more foes are to come", () => {
    const run = newRun()
    for (let seed = 1; !run.rooms[run.at].siege; seed += 1) {
      const { run: other, laid } = castleWith("politeKnight", seed)
      const { siege } = other.rooms[laid.room]
      goTo(other, laid.room)
      if (!siege?.waves.length) continue
      other.rooms[laid.room].siege = siege
      Object.assign(run, other)
    }
    const knight = run.rooms[run.at].pieces.find(
      ({ kind }) => kind === "politeKnight",
    )
    if (!knight) throw new Error("There is no knight")
    standBefore(run, knight, 2 * CELL)
    play(run, {}, 20)
    expect(run.rooms[run.at].foes).toEqual([])
    expect(knight.turn).toBe(0)
  })

  it("takes the bow of a well-mannered heir for its own", () => {
    const { run, laid } = before()
    run.heir = { ...run.heir, quirk: "wellMannered" }
    const foe = createFoe("candleback", 500, run.hero.x + 70, run.hero.y)
    run.rooms[run.at].foes = [foe]
    play(run, {}, 1)
    hurtFoe(run, foe, 1e6, 1)
    run.odd.bow = { isDue: true, steps: 0 }
    playUntil(run, isSolved(laid), {}, 120)
  })

  it("is offended by a blow, and gets over it", () => {
    const { run, laid, knight } = before()
    expect(told(strikeAt(run, knight), "politeKnight", "huffs")).toBe(true)
    standBefore(run, knight, 2 * CELL)
    play(run, { down: true }, 60)
    expect(laid.isSolved).toBe(false)
    playUntil(run, isSolved(laid), { down: true })
  })
})

describe("three moths in the empty air", () => {
  it("sit on a shelf that is reached with a basic jump", () => {
    const { run, laid } = castleWith("mothShelf")
    goTo(run, laid.room)
    const shelf = partOf(run, laid)
    standAt(run, shelf.x, shelf.y + 3 * CELL)
    playUntil(run, isSolved(laid), { jump: true }, 90)
    expect(run.hero.y).toBe(shelf.y)
    expect(keepsakeOf(run, laid).state).not.toBe("")
    playUntil(run, () => run.panes.mothShelf === 1)
  })
})
