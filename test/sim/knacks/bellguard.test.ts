import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import {
  type BellguardKnack,
  RING_WITHIN,
} from "@/src/sim/heroes/knacks/bellguard"
import { foes } from "@/src/sim/foes"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { launch, type ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { play, playUntil, runIn } from "../play"
import { wield } from "../weapons/wield"

const HALL = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#........@.c.................#
##############################
`
const EMPTY = HALL.replace("c", ".")
/** Somebody is there, but far away. */
const FIGHT = HALL.replace("@.c...........", "@............c")

const bellOf = (run: Run) => run.hero.knack as BellguardKnack
const foeOf = (run: Run): Foe => run.rooms[run.at].foes[0]
const whatOf = (events: Run["events"]) =>
  events.flatMap((event) => (event.type === "knack" ? [event.what] : []))

/** In a hall where the foe does nothing by itself. */
const inHall = (picture = HALL) => {
  const run = runIn(picture, { stats: heroes.bellguard.stats })
  for (const foe of run.rooms[run.at].foes) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}
/** Something flies at the hero, and gets there in the next step. */
const shoot = (run: Run, look: ShotLook = "blot", vx = -10) => {
  const { x, y } = run.hero
  const at = { x: x - vx, y: y - 40, vx, vy: 0 }
  launch(run, { look, size: 30, damage: 9, gravity: 0, ...at })
  return run.shots.at(-1)!
}
/** Ducks, and catches a blow with the ring. */
const ring = (run: Run) => {
  playUntil(run, () => run.freeze === 0)
  shoot(run)
  return play(run, { spell: true }, 1)
}
const isWorn = (run: Run) => bellOf(run).bell === "worn"

describe("the bell", () => {
  it("covers him at once, and comes up again when the key is let go", () => {
    const run = inHall(EMPTY)
    play(run, { spell: true }, 1)
    expect(bellOf(run).bell).toBe("down")
    playUntil(run, isWorn, {}, 30)
    expect(run.hero.move).toBe("free")
  })

  it("can't be hidden in for long", () => {
    const run = inHall(EMPTY)
    play(run, { spell: true }, 1)
    playUntil(run, isWorn, { spell: true }, 90)
    play(run, { spell: true }, 60)
    expect(isWorn(run)).toBe(true)
  })

  it("rings when a blow is caught at the last moment, and frees him at once", () => {
    const run = inHall(EMPTY)
    const { health } = run.hero
    const events = ring(run)
    expect(whatOf(events)).toContain("ring")
    expect(run.hero.health).toBe(health)
    expect(run.hero.move).toBe("free")
    playUntil(run, () => run.freeze === 0)
    play(run, { spell: true }, 1)
    expect(bellOf(run).bell).toBe("down")
  })

  it("rings until the moment is over, and is then knocked over his eyes", () => {
    const after = (steps: number) => {
      const run = inHall(EMPTY)
      const { health } = run.hero
      play(run, { spell: true }, steps)
      shoot(run)
      const events = play(run, { spell: true }, 1)
      expect(run.hero.health).toBe(health)
      return whatOf(events)
    }
    expect(after(RING_WITHIN - 1)).toContain("ring")
    expect(after(RING_WITHIN)).toContain("knocked")
  })

  it("leaves him stumbling when it is over his eyes: slow, and with no sword", () => {
    const run = inHall(EMPTY)
    play(run, { spell: true }, RING_WITHIN)
    shoot(run)
    play(run, { spell: true }, 1)
    playUntil(run, () => run.freeze === 0)
    play(run, { attack: true, right: true }, 20)
    expect(run.hero.swings).toBe(0)
    expect(Math.abs(run.hero.vx)).toBeLessThan(run.stats.speed / 2)
    playUntil(run, isWorn, {}, 90)
    expect(run.hero.move).toBe("free")
  })

  it("gives back the safe steps that he had when he went in", () => {
    const run = inHall(EMPTY)
    hurtHero(run, 1, 0)
    playUntil(run, ({ hero }) => hero.move === "free")
    const { safeSteps } = run.hero
    play(run, { spell: true }, 1)
    playUntil(run, isWorn)
    expect(run.hero.safeSteps).toBeGreaterThan(0)
    expect(run.hero.safeSteps).toBeLessThan(safeSteps)
  })
})

describe("the ring", () => {
  it("stuns what is near, and breaks off what it was about to do", () => {
    const run = inHall()
    const foe = foeOf(run)
    setMood(foe, "windup")
    ring(run)
    expect(foe.stunSteps).toBeGreaterThan(0)
    expect(foe.mood).toBe("idle")
  })

  it("keeps what is near stunned while it is hit", () => {
    const run = inHall()
    ring(run)
    const foe = foeOf(run)
    foe.health = 1000
    const { stunSteps } = foe
    hurtFoe(run, foe, 1, 1)
    expect(foe.stunSteps).toBe(stunSteps)
  })

  it("lets nobody hurt him who is still stunned by it", () => {
    const run = inHall()
    ring(run)
    const foe = foeOf(run)
    playUntil(run, () => run.hero.safeSteps === 0, {}, 60)
    const { health } = run.hero
    expect(foe.stunSteps).toBeGreaterThan(1)
    foe.x = run.hero.x
    play(run, {}, 1)
    expect(run.hero.health).toBe(health)
    playUntil(run, () => run.hero.health < health, {}, 90)
  })

  it("leaves alone what is far away", () => {
    const run = inHall()
    foeOf(run).x = run.hero.x + 12 * CELL
    ring(run)
    expect(foeOf(run).stunSteps).toBe(0)
  })

  it("stops the boss in the middle of a strike", () => {
    const run = inHall(HALL.replace("c", "X"))
    const boss = foeOf(run)
    boss.x = run.hero.x + (boss.width + run.hero.width) / 2 - 5
    // It has come down already.
    boss.y = run.hero.y
    boss.safeSteps = 0
    boss.attack = "scuttle"
    setMood(boss, "strike")
    expect(whatOf(play(run, { spell: true }, 1))).toContain("ring")
    expect(boss.mood).toBe("rest")
  })

  it.each([
    "blot",
    "chip",
    "wave",
    "groan",
    "squeal",
    "puff",
    "quaver",
  ] as const)("turns back a %s", (look) => {
    const run = inHall()
    const foe = foeOf(run)
    foe.x = run.hero.x + 4 * CELL
    const { health } = foe
    const shot = shoot(run, look)
    play(run, { spell: true }, 1)
    expect(shot.isFriendly).toBe(true)
    playUntil(run, () => foe.health < health, {}, 60)
  })

  it("sends one back at once that still hangs there", () => {
    const run = inHall()
    foeOf(run).x = run.hero.x + 6 * CELL
    const hanging = shoot(run, "quaver", 0)
    hanging.x += 2 * CELL
    hanging.waits = 500
    ring(run)
    expect(hanging.isFriendly).toBe(true)
    const { x } = hanging
    playUntil(run, () => hanging.x > x, {}, 20)
  })

  it("sends shots back harder than they came", () => {
    const run = inHall()
    const shot = shoot(run)
    const { damage } = shot
    play(run, { spell: true }, 1)
    expect(shot.damage).toBeGreaterThan(damage)
  })

  it("turns shots at what is behind him, if nothing is before him", () => {
    const run = inHall()
    foeOf(run).x = run.hero.x - 4 * CELL
    const shot = shoot(run)
    play(run, { spell: true }, 1)
    expect(shot.vx).toBeLessThan(0)
  })

  it("puts burning wax out", () => {
    const run = inHall(EMPTY)
    shoot(run, "puddle", 0)
    play(run, { spell: true }, 1)
    expect(run.shots).toHaveLength(0)
  })

  it("silences the sound of another bell", () => {
    const run = inHall(EMPTY)
    shoot(run, "knell", 0).goesOn = true
    play(run, { spell: true }, 1)
    expect(run.shots).toHaveLength(0)
  })

  it("sends a flung bell back, which then goes no farther than its owner", () => {
    const run = inHall()
    const foe = foeOf(run)
    foe.x = run.hero.x + 4 * CELL
    foe.health = 1000
    const shot = shoot(run, "bell")
    Object.assign(shot, { drift: 1, goesOn: true, lasts: 100 })
    play(run, { spell: true }, 1)
    expect(shot.vx).toBeGreaterThan(0)
    playUntil(run, () => run.shots.length === 0, {}, 60)
    expect(foe.health).toBe(1000 - shot.damage)
  })

  it("shatters jars and wards, but no chest", () => {
    const run = inHall(HALL.replace("@.c", "@oc$"))
    foeOf(run).isWarded = true
    ring(run)
    expect(foeOf(run).isWarded).toBe(false)
    expect(run.rooms[run.at].props.map(({ kind }) => kind)).toEqual(["chest"])
  })

  it("gives him back his dash", () => {
    const run = inHall(EMPTY)
    run.stats.dashes = 1
    playUntil(run, ({ hero }) => !hero.isGrounded, { jump: true })
    play(run, { dash: true }, 1)
    expect(run.hero.dashes).toBe(0)
    ring(run)
    expect(run.hero).toMatchObject({ dashes: 1, dashRest: 0 })
  })
})

describe("what he rings by moving", () => {
  it("rings by running into a foe, which charges him as well", () => {
    const run = inHall()
    const foe = foeOf(run)
    foe.x = run.hero.x + (foe.width + run.hero.width) / 2 + 10
    play(run, { right: true }, 2)
    const events = play(run, { right: true, spell: true }, RING_WITHIN)
    expect(whatOf(events)).toContain("ring")
    expect(bellOf(run).tolls).toBe(1)
  })

  it("doesn't ring by a foe that is stunned already", () => {
    const run = inHall()
    const foe = foeOf(run)
    foe.x = run.hero.x + 10
    foe.stunSteps = 100
    const events = play(run, { spell: true }, RING_WITHIN + 5)
    expect(whatOf(events)).not.toContain("ring")
    expect(whatOf(events)).not.toContain("knocked")
  })

  it("slides on in the bell out of a dash", () => {
    const slid = (dash: boolean) => {
      const run = inHall(EMPTY)
      run.stats.dashes = 1
      play(run, { right: true, dash }, 5)
      const { x } = run.hero
      play(run, { spell: true, right: true }, RING_WITHIN)
      return run.hero.x - x
    }
    expect(slid(true)).toBeGreaterThan(2 * slid(false))
  })

  /** Out of a dash he slides in the bell, into a foe that comes to stand before him. */
  const slideAt = (mood: "idle" | "strike", mark = "c") => {
    const run = inHall(HALL.replace("c", mark))
    const foe = foeOf(run)
    foe.x = 25 * CELL
    foe.y = run.hero.y
    foe.safeSteps = 0
    run.stats.dashes = 1
    run.hero.dashes = 1
    play(run, { right: true, dash: true }, 1)
    play(run, { right: true, spell: true }, 1)
    play(run, { spell: true }, RING_WITHIN)
    setMood(foe, mood)
    foe.x = run.hero.x + (foe.width + run.hero.width) / 2 - 2
    return { run, foe, events: play(run, { spell: true }, 2) }
  }

  it("bowls over what it slides into, and slides on", () => {
    const { run, foe, events } = slideAt("idle")
    expect(whatOf(events)).toContain("bowled")
    expect(bellOf(run).bell).toBe("down")
    expect(run.hero.vx).toBeGreaterThan(0)
    expect(foe.vx).toBeGreaterThan(run.hero.vx)
    expect(foe.stunSteps).toBeGreaterThan(0)
    expect(foe.health).toBe(foes[foe.kind].health)
  })

  it("bowls over nobody who strikes just then, nor anyone as heavy as the boss", () => {
    expect(whatOf(slideAt("strike").events)).toContain("knocked")
    const { foe, events } = slideAt("idle", "X")
    expect(whatOf(events)).not.toContain("bowled")
    expect(foe.stunSteps).toBe(0)
  })

  it("is thrown up again by what rings under him, also by spikes", () => {
    const run = inHall(EMPTY.replace("@..........", "@^^^^^^^^^^"))
    playUntil(run, ({ hero }) => hero.y < 6 * CELL, { jump: true })
    playUntil(run, ({ hero }) => hero.vy > 0, { jump: true, right: true })
    playUntil(run, ({ hero }) => hero.y > 6.8 * CELL, { right: true })
    const { health } = run.hero
    expect(whatOf(play(run, { spell: true }, 6))).toContain("ring")
    expect(run.hero.vy).toBeLessThan(0)
    expect(run.hero.health).toBe(health)
    expect(bellOf(run).tolls).toBe(0)
  })

  it("tolls when the bell comes down from high up, which stuns what stands near", () => {
    const run = inHall()
    run.hero.y -= 4 * CELL
    run.hero.isGrounded = false
    const events = playUntil(run, ({ hero }) => hero.isGrounded, {
      spell: true,
    })
    expect(whatOf(events)).toContain("dong")
    expect(foeOf(run).stunSteps).toBeGreaterThan(0)
  })
})

/** His next blow is the third, which is the one that spends the light. */
const charged = (run: Run, tolls: number) => {
  Object.assign(bellOf(run), { tolls, tollSteps: 100 })
  Object.assign(run.hero, { chain: 2, chainLeft: 10 })
}

describe("the charged sword", () => {
  const struck = (tolls: number, picture = HALL) => {
    const run = inHall(picture)
    const foe = foeOf(run)
    foe.health = 1000
    charged(run, tolls)
    const events = play(run, { attack: true }, 1)
    events.push(...play(run, {}, 30))
    return { run, foe, taken: 1000 - foe.health, events }
  }

  it("is charged by a caught blow, and more by each, up to three", () => {
    const run = inHall(EMPTY)
    for (const tolls of [1, 2, 3, 3]) {
      ring(run)
      expect(bellOf(run).tolls).toBe(tolls)
    }
  })

  it("strikes harder the more it is charged, once", () => {
    const [plain, one, two] = [0, 1, 2].map((tolls) => struck(tolls))
    expect(one.taken).toBeGreaterThan(plain.taken)
    expect(two.taken).toBeGreaterThan(one.taken)
    expect(bellOf(one.run).tolls).toBe(0)
  })

  it("goes through a guard", () => {
    const picture = HALL.replace("c", "g")
    const guarded = (tolls: number) => {
      const run = inHall(picture)
      const foe = foeOf(run)
      foe.facing = -1
      foe.mood = "idle"
      const { health } = foe
      Object.assign(bellOf(run), { tolls, tollSteps: 100 })
      hurtFoe(run, foe, 1, 1, { kind: "swing" })
      return health - foe.health
    }
    expect(guarded(0)).toBe(0)
    expect(guarded(1)).toBeGreaterThan(0)
  })

  it("hits all that one swing meets as hard", () => {
    const run = inHall(HALL.replace("@.c.", "@.cc"))
    const foes = run.rooms[run.at].foes
    for (const foe of foes) foe.health = 1000
    charged(run, 1)
    play(run, { attack: true }, 1)
    play(run, {}, 30)
    expect(foes[0].health).toBeLessThan(1000)
    expect(foes[0].health).toBe(foes[1].health)
  })

  it("rings where it lands from the second on, and in all of the room at the third", () => {
    const rung = (tolls: number, away: number) => {
      const run = inHall(HALL.replace("@.c...", "@.c..c"))
      const [near, far] = run.rooms[run.at].foes
      near.health = 1000
      far.x = near.x + away
      charged(run, tolls)
      play(run, { attack: true }, 1)
      playUntil(run, () => near.health < 1000, {}, 30)
      return far.stunSteps > 0
    }
    expect(rung(1, 2.5 * CELL)).toBe(false)
    expect(rung(2, 2.5 * CELL)).toBe(true)
    expect(rung(2, 14 * CELL)).toBe(false)
    expect(rung(3, 14 * CELL)).toBe(true)
  })

  it("loses its charge when he is hurt, when the bell is knocked, and in time", () => {
    const lit = (picture = EMPTY) => {
      const run = inHall(picture)
      ring(run)
      playUntil(run, ({ hero }) => hero.safeSteps === 0)
      expect(bellOf(run).tolls).toBe(1)
      return run
    }
    const hurt = lit()
    hurtHero(hurt, 1, 0)
    expect(bellOf(hurt).tolls).toBe(0)

    const knocked = lit()
    play(knocked, { spell: true }, RING_WITHIN)
    shoot(knocked)
    play(knocked, { spell: true }, 1)
    expect(bellOf(knocked).tolls).toBe(0)

    playUntil(lit(FIGHT), (run) => bellOf(run).tolls === 0)
  })
})

describe("the bell with a weapon that was found", () => {
  const COMMON = HALL.replace("@.c", "@c.")
  /** What the foe loses in so many steps of holding attack. */
  const lost = (weapon: WeaponName, tolls: number, steps = 90) => {
    const run = wield(weapon, COMMON)
    const foe = foeOf(run)
    foe.health = 10_000
    Object.assign(bellOf(run), { tolls, tollSteps: 1000 })
    // It is the third blow that counts, whatever he strikes it with.
    Object.assign(run.hero, { chain: 2, chainLeft: 1000 })
    const held = run.stats.chargeSteps + 5
    for (let i = 0; i < steps; i += 1) {
      foe.vx = 0
      play(run, { attack: run.stats.repeats || i < held }, 1)
    }
    return { taken: 10_000 - foe.health, left: bellOf(run).tolls }
  }

  it.each(Object.keys(weapons) as WeaponName[])(
    "charges the %s as well as his sword",
    (weapon) => {
      const plain = lost(weapon, 0)
      const charged = lost(weapon, 3)
      expect(plain.taken).toBeGreaterThan(0)
      expect(charged.taken).toBeGreaterThan(plain.taken)
      expect(charged.left).toBe(0)
    },
  )

  it("lasts for as many pecks as there are in the time of a blow", () => {
    const run = wield("woodpecker", COMMON)
    const foe = foeOf(run)
    foe.health = 10_000
    const peck = () => {
      const { health } = foe
      hurtFoe(run, foe, 1, 1, { kind: "swing" })
      return health - foe.health
    }
    Object.assign(bellOf(run), { tolls: 1, tollSteps: 1000 })
    const first = peck()
    run.hero.swings += 1
    run.step += 7
    expect(peck()).toBe(first)
    run.hero.swings += 1
    run.step += 100
    expect(peck()).toBeLessThan(first)
  })
})
