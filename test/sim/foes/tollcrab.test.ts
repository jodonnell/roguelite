import { mettleOf } from "@/src/sim/mettle"
import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { isOpen } from "@/src/sim/foes/opening"
import { tollcrab } from "@/src/sim/foes/tollcrab"
import { clawsOf } from "@/src/sim/foes/tollcrabClaws"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { blowStats } from "@/src/sim/hero"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe, touchFoes } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import { launch } from "@/src/sim/shots"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { knackIn } from "../knacks/arena"
import { atBoss as atBossOf, play, playUntil } from "../play"

const bossOf = (run: Run) => run.rooms[run.at].foes[0]

/** A run in which the hero has just walked in on the boss. */
const atBoss = () => atBossOf("bellChamber")
/** The same, once the boss has come down and can be hurt. */
const atLandedBoss = () => {
  const run = atBoss()
  playUntil(run, () => bossOf(run).isGrounded)
  play(run, {}, 1)
  return run
}
/** Lets the boss get on with it, against a hero that nothing hurts. */
const watch = (run: Run, steps: number, each: () => void) => {
  for (let i = 0; i < steps; i += 1) {
    run.hero.safeSteps = 100
    play(run, {}, 1)
    each()
  }
}

describe("the tollcrab", () => {
  it("shuts the doors behind the hero", () => {
    const run = atBoss()
    for (const way of [{ left: true }, { right: true }]) {
      run.hero.safeSteps = 10_000
      play(run, way, 400)
      expect(run.at).toBe(run.castle.boss)
    }
  })

  it("comes down from the ceiling with a thud, before it does anything", () => {
    const run = atBoss()
    const boss = bossOf(run)
    const thuds = (steps: number) =>
      play(run, {}, steps, () => boss.mood !== "idle").filter(
        ({ type }) => type === "thud",
      )
    const top = boss.y
    expect(thuds(10)).toEqual([])
    expect(boss.y).toBeGreaterThan(top)
    expect(boss.isGrounded).toBe(false)
    const x = boss.x
    expect(thuds(1000)).toHaveLength(1)
    expect(boss.isGrounded).toBe(true)
    expect(boss.x).toBe(x)
    expect(boss.mood).toBe("windup")
  })

  it("can't be hurt or held up while it comes down", () => {
    const run = atBoss()
    const boss = bossOf(run)
    const undisturbed = atBoss()
    while (!boss.isGrounded) {
      hurtFoe(run, boss, boss.health, 1)
      play(run, {}, 1)
      play(undisturbed, {}, 1)
      expect(boss.y).toBe(bossOf(undisturbed).y)
    }
    expect(run.ending).toBeNull()
    expect(boss.health).toBe(tollcrab.health)
    play(run, {}, 1)
    // Its bell is open only while it stands.
    boss.mood = "rest"
    hurtFoe(run, boss, 1, 1)
    expect(boss.health).toBeLessThan(tollcrab.health)
  })

  /** The boss begins this in the middle of the room, as it is after so many cracks. */
  const beginIn = (run: Run, attack: string, cracks = 0) => {
    const boss = bossOf(run)
    boss.x = (SCREEN_COLUMNS * CELL) / 2
    boss.cracks = cracks
    setMood(boss, "windup")
    return Object.assign(boss, { attack, vx: 0 })
  }
  /** Goes on until the boss is through with what it does, and tells whether it is open. */
  const seeThrough = (run: Run, keys: Partial<Input> = {}) => {
    const boss = bossOf(run)
    const isOver = () => boss.mood === "idle" || boss.mood === "rest"
    playUntil(run, isOver, keys)
    return boss.mood === "rest"
  }
  const LEFT_WALL = CELL
  const isHurt = ({ hero, stats }: Run) => hero.health < stats.health

  /** All that it begins in so many steps, in turn, if nothing wears it down. */
  const attacksOf = (run: Run, steps: number) => {
    const attacks: string[] = []
    let last = ""
    const { health } = bossOf(run)
    watch(run, steps, () => {
      const { mood, attack } = bossOf(run)
      bossOf(run).health = health
      if (mood === "windup" && last !== "windup") attacks.push(attack)
      last = mood
    })
    return attacks
  }

  it("keeps its bell shut, but looks out in each wind-up, and rests open", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const isHurtIn = (what: Partial<Foe>) => {
      Object.assign(boss, { health: tollcrab.health, ...what })
      hurtFoe(run, boss, 1, 1)
      return boss.health < tollcrab.health
    }
    expect(isHurtIn({ mood: "idle" })).toBe(false)
    expect(isHurtIn({ mood: "windup", attack: "scuttle" })).toBe(true)
    expect(isHurtIn({ mood: "strike", attack: "scuttle" })).toBe(false)
    expect(isHurtIn({ mood: "strike", attack: "toll" })).toBe(false)
    expect(isHurtIn({ mood: "rest", attack: "scuttle" })).toBe(true)
    expect(isHurtIn({ mood: "windup", attack: "toll" })).toBe(true)
    expect(isHurtIn({ mood: "strike", attack: "hang" })).toBe(true)
  })

  it("is only half open as it peeps out to take aim", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const lossIn = (what: Partial<Foe>) => {
      Object.assign(boss, { health: tollcrab.health, ...what })
      hurtFoe(run, boss, 10, 1)
      return tollcrab.health - boss.health
    }
    const whole = lossIn({ mood: "rest", attack: "scuttle" })
    expect(lossIn({ mood: "windup", attack: "scuttle" })).toBeLessThan(whole)
    expect(lossIn({ mood: "windup", attack: "toll" })).toBe(whole)
  })

  it("has bronze over it as it takes aim, whoever bounces up there", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const isHurtFromAbove = (what: Partial<Foe>) => {
      Object.assign(boss, { health: tollcrab.health, ...what })
      Object.assign(run.hero, { x: boss.x, y: boxOf(boss).top })
      hurtFoe(run, boss, 1, 1)
      return boss.health < tollcrab.health
    }
    expect(isHurtFromAbove({ mood: "windup", attack: "scuttle" })).toBe(false)
    expect(isHurtFromAbove({ mood: "windup", attack: "toll" })).toBe(false)
    expect(isHurtFromAbove({ mood: "rest", attack: "toll" })).toBe(true)
    const bare = { mood: "windup", attack: "nip", cracks: 2 } as const
    expect(isHurtFromAbove(bare)).toBe(true)
  })

  it("holds its claws before it once it is bare, until it lies open", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const lostAs = (what: Partial<Foe>) => {
      const health = 100
      Object.assign(boss, { cracks: 2, health, safeSteps: 0, ...what })
      hurtFoe(run, boss, 10, 1)
      return health - boss.health
    }
    const behindClaws = lostAs({ mood: "windup", attack: "pounce" })
    expect(behindClaws).toBeGreaterThan(0)
    expect(lostAs({ mood: "rest", attack: "stars" })).toBeGreaterThan(
      behindClaws,
    )
  })

  it("is never shut for much longer than a second", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    playUntil(run, () => boss.mood === "windup")
    let shut = 0
    watch(run, 6000, () => {
      boss.health = tollcrab.health
      // Its clapper can be hit back while it flies.
      const canHarm =
        !tollcrab.guards?.(boss, run, 1) ||
        run.shots.some(({ look }) => look === "clapper")
      shut = canHarm ? 0 : shut + 1
      expect(shut).toBeLessThanOrEqual(1.5 * STEPS_PER_SECOND)
    })
  })

  it("harms nobody who touches it while it doesn't strike", () => {
    const touch = (mood: Foe["mood"], attack: string) => {
      const run = atLandedBoss()
      const boss = bossOf(run)
      Object.assign(boss, { mood, attack })
      Object.assign(run.hero, { x: boss.x, y: boss.y, safeSteps: 0 })
      touchFoes(run)
      return isHurt(run)
    }
    expect(touch("idle", "")).toBe(false)
    expect(touch("windup", "scuttle")).toBe(false)
    expect(touch("rest", "scuttle")).toBe(false)
    expect(touch("strike", "hang")).toBe(false)
    expect(touch("strike", "scuttle")).toBe(true)
  })

  it("is no longer open once it has lost enough in one go", () => {
    const run = atLandedBoss()
    const boss = letRest(bossOf(run))
    let blows = 0
    while (boss.mood === "rest" && blows < 100) {
      hurtFoe(run, boss, 10, 1)
      blows += 1
      play(run, {}, 8)
    }
    expect(blows).toBeGreaterThan(3)
    expect(boss.health).toBeGreaterThan(tollcrab.health * 0.7)
  })

  it("shows each attack alone before it mixes them", () => {
    const attacks = attacksOf(atLandedBoss(), 6000)
    const all = new Set(attacks)
    expect(all).toEqual(new Set(["clapper", "scuttle", "toll", "peal"]))
    expect(new Set(attacks.slice(0, all.size)).size).toBe(all.size)
    attacks.forEach((attack, i) => expect(attack).not.toBe(attacks[i - 1]))
  })

  it("runs into its shards sooner or later, as it always runs after a peal", () => {
    const attacks = attacksOf(atLandedBoss(), 6000)
    const after = attacks.filter((_, i) => attacks[i - 1] === "peal")
    expect(new Set(after)).toEqual(new Set(["scuttle"]))
  })

  it("cracks twice as it loses its health, and lets the hero breathe", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const cracked: number[] = []
    while (boss.health > tollcrab.health / 50) {
      boss.health -= tollcrab.health / 50
      const before = boss.cracks
      launch(run, WAVE)
      watch(run, 1, () => {
        if (!run.events.some(({ type }) => type === "crack")) return
        cracked.push(boss.health / tollcrab.health)
        expect(boss.cracks).toBe(before + 1)
        expect(boss.mood).toBe("rest")
        expect(run.shots.filter((shot) => !shot.isFriendly)).toEqual([])
        // It can't be hurt meanwhile.
        const { health } = boss
        hurtFoe(run, boss, 1, 1)
        expect(boss.health).toBe(health)
      })
    }
    expect(cracked).toHaveLength(2)
    expect(cracked[0]).toBeGreaterThan(0.5)
    expect(cracked[1]).toBeLessThan(0.5)
  })

  it("knows other attacks after each crack", () => {
    const known = [0, 1, 2].map((cracks) => {
      const run = atLandedBoss()
      Object.assign(bossOf(run), { cracks, attack: "crack", turns: 0 })
      bossOf(run).health = tollcrab.health * [1, 0.6, 0.3][cracks]
      return new Set(attacksOf(run, 6000))
    })
    expect(known[1]).toContain("hang")
    expect(known[1]).toContain("rebound")
    expect(known[2]).toEqual(
      new Set(["nip", "nipAgain", "pounce", "pounceAgain", "pull"]),
    )
  })

  /** The boss does nothing for as long as a test takes. */
  const letRest = (boss: Foe) => {
    setMood(boss, "rest")
    return Object.assign(boss, { attack: "toll", moodSteps: -10_000 })
  }

  describe("out of breath", () => {
    /** All that it does, the last of it where one leads to the next. */
    const ENDS = [
      ["clapper", 0],
      ["scuttle", 0],
      ["toll", 0],
      ["peal", 0],
      ["hang", 1],
      ["scuttle", 1],
      ["nip", 2],
      ["pounce", 2],
      ["pull", 2],
    ] as const

    /** It begins this, and nobody gives it an answer. Then it lies open for so long. */
    const tiredAfter = (attack: string, cracks: number) => {
      const run = atLandedBoss()
      const boss = bossOf(run)
      const begun = tollcrab.health * [1, 0.6, 0.3][cracks]
      while (boss.cracks < cracks) {
        boss.health = tollcrab.health * [1, 0.6, 0.3][boss.cracks + 1]
        watch(run, 1, () => {})
      }
      boss.health = begun
      beginIn(run, attack, cracks)
      run.hero.x = boss.x - 4 * CELL
      let open = 0
      for (let i = 0; i < 900 && boss.attack !== "tired"; i += 1)
        watch(run, 1, () => {})
      while (boss.attack === "tired") {
        expect(isOpen(boss, run)).toBe(true)
        open += 1
        watch(run, 1, () => {})
      }
      expect(boss.health).toBe(begun)
      return { open, next: boss.mood }
    }

    it("lies open after all that it does, and as long each time", () => {
      const all = ENDS.map(([attack, cracks]) => tiredAfter(attack, cracks))
      expect(new Set(all.map(({ next }) => next))).toEqual(new Set(["idle"]))
      expect(new Set(all.map(({ open }) => open)).size).toBe(1)
      expect(all[0].open).toBeGreaterThan(STEPS_PER_SECOND / 2)
    })

    it("knows again what it did before, and does something else", () => {
      const run = atLandedBoss()
      const boss = beginIn(run, "toll")
      boss.turns = 10
      watch(run, 300, () => {
        if (boss.mood !== "idle") return
        expect(boss.attack).not.toBe("tired")
      })
    })
  })

  describe("a scuttle", () => {
    const lureTo = (x: number, cracks = 0) => {
      const run = atLandedBoss()
      const boss = beginIn(run, "scuttle", cracks)
      Object.assign(run.hero, { x, safeSteps: 1000 })
      playUntil(run, () => boss.mood === "strike")
      return { run, boss }
    }

    it("ends in a wall if the hero has lured it there, and it is open", () => {
      const { run, boss } = lureTo(LEFT_WALL + 2 * CELL)
      expect(seeThrough(run)).toBe(true)
      const [claw] = clawsOf(boss)
      expect(claw.box.left).toBeLessThanOrEqual(LEFT_WALL)
      expect(claw.box.right).toBeGreaterThan(LEFT_WALL)
      // There is room to hit it from that side too.
      expect(boxOf(boss).left - LEFT_WALL).toBeGreaterThan(run.hero.width)
    })

    it("only goes a little past a hero in the middle, and is only tired", () => {
      const { run, boss } = lureTo(10 * CELL)
      expect(seeThrough(run)).toBe(true)
      expect(boss.attack).toBe("tired")
      expect(boss.x).toBeLessThan(run.hero.x)
      expect(boss.x).toBeGreaterThan(6 * CELL)
    })

    it("comes back from the wall once it has cracked, and is dizzy then", () => {
      const { run, boss } = lureTo(LEFT_WALL + 2 * CELL, 1)
      playUntil(run, () => boss.attack === "rebound")
      expect(boss.mood).toBe("windup")
      const { x } = boss
      expect(seeThrough(run)).toBe(true)
      expect(boss.x).toBeGreaterThan(x)
    })

    it("turns round for another run once it has cracked, but isn't dizzy", () => {
      const { run, boss } = lureTo(10 * CELL, 1)
      playUntil(run, () => boss.attack === "rebound")
      expect(seeThrough(run)).toBe(true)
      expect(boss.attack).toBe("tired")
    })

    it("can be jumped over, claws and all, by each hero", () => {
      for (const { stats } of Object.values(heroes)) {
        const before = atLandedBoss()
        Object.assign(before, { stats })
        const boss = beginIn(before, "scuttle")
        Object.assign(before.hero, { x: 5 * CELL, health: stats.health })
        playUntil(before, () => boss.mood === "strike")
        const isCleared = () => {
          const run = structuredClone(before)
          play(run, { jump: true, right: true }, 60)
          const crab = run.rooms[run.at].foes.find(({ id }) => id === boss.id)
          return run.hero.health === stats.health && run.hero.x > crab!.x
        }
        // There is more than one right moment.
        let right = 0
        for (let waited = 0; waited < 50 && right <= 3; waited += 1) {
          if (isCleared()) right += 1
          play(before, {}, 1)
        }
        expect(right).toBeGreaterThan(3)
      }
    })

    it("trips over a shard of its own bell, which costs it health", () => {
      const run = atLandedBoss()
      const boss = beginIn(run, "scuttle")
      run.hero.x = 6 * CELL
      run.hero.safeSteps = 1000
      launch(run, { ...SHARD, x: 10 * CELL, y: boss.y })
      expect(seeThrough(run)).toBe(true)
      expect(boss.attack).toBe("trip")
      expect(boss.health).toBeLessThan(tollcrab.health)
      expect(run.shots).toEqual([])
    })
  })

  const SHARD = {
    look: "shard",
    size: 44,
    damage: 10,
    gravity: 0,
    vx: 0,
    vy: 0,
  } as const
  const WAVE = { ...SHARD, look: "wave", x: 5 * CELL, y: 10 * CELL } as const

  it("peals chips that stay in the floor, and that a blow clears away", () => {
    const run = atLandedBoss()
    const boss = beginIn(run, "peal")
    run.hero.x = 8 * CELL
    run.hero.safeSteps = 1000
    const isDown = ({ shots }: Run) =>
      shots.length > 0 && shots.every(({ look }) => look === "shard")
    playUntil(run, isDown)
    letRest(boss)
    const [shard] = run.shots.toSorted((a, b) => a.x - b.x)
    expect(shard.y).toBe(boss.y)
    Object.assign(run.hero, { x: shard.x - 90, facing: 1, vx: 0 })
    const { length } = run.shots
    playUntil(run, ({ shots }) => shots.length < length, { attack: true }, 30)
  })

  describe("its lifted bell", () => {
    it("falls on its own head after a few blows at what is under it", () => {
      const run = atLandedBoss()
      const boss = beginIn(run, "toll")
      for (let i = 0; i < 3; i += 1) {
        expect(boss.mood).toBe("windup")
        play(run, {}, 5)
        hurtFoe(run, boss, 1, 1)
        play(run, {}, 10)
      }
      expect(boss.mood).toBe("rest")
      expect(run.shots).toEqual([])
    })

    it("tolls a wave each way if nobody dares, and is tired then", () => {
      const run = atLandedBoss()
      const boss = beginIn(run, "toll")
      run.hero.safeSteps = 1000
      playUntil(run, ({ shots }) => shots.length > 0)
      const ways = run.shots.map(({ vx }) => Math.sign(vx))
      expect(ways.sort()).toEqual([-1, 1])
      playUntil(run, () => boss.mood !== "strike")
      expect(boss.attack).toBe("tired")
    })
  })

  it("tolls waves that a jump clears", () => {
    const run = atLandedBoss()
    const boss = beginIn(run, "toll")
    playUntil(run, ({ shots }) => shots.length > 0)
    letRest(boss)
    const isClose = ({ hero, shots }: Run) =>
      shots.some(({ x }) => Math.abs(x - hero.x) < 2.5 * CELL)
    playUntil(run, isClose)
    playUntil(run, ({ shots }) => shots.length === 0, { jump: true })
    expect(isHurt(run)).toBe(false)
  })

  it("has the walls send its waves back once, after it has cracked", () => {
    const turnsOf = (cracks: number) => {
      const run = atLandedBoss()
      const boss = beginIn(run, "toll", cracks)
      run.hero.safeSteps = 10_000
      playUntil(run, ({ shots }) => shots.length > 0)
      letRest(boss)
      const [wave] = run.shots
      let turns = 0
      let { vx } = wave
      while (run.shots.includes(wave)) {
        play(run, {}, 1)
        if (wave.vx !== vx) turns += 1
        vx = wave.vx
      }
      return turns
    }
    expect(turnsOf(0)).toBe(0)
    expect(turnsOf(1)).toBe(1)
  })

  describe("its clapper", () => {
    const throwAt = (cracks: number) => {
      const run = atLandedBoss()
      const boss = beginIn(run, "clapper", cracks)
      Object.assign(run.hero, { x: boss.x - 7 * CELL, facing: 1 })
      playUntil(run, ({ shots }) => shots.length > 0)
      return { run, boss }
    }
    /** Hits it as soon as it is there. */
    const hitBack = (run: Run) => {
      const isNear = ({ shots, hero }: Run) =>
        shots.some((s) => !s.isFriendly && Math.abs(s.x - hero.x) < 200)
      playUntil(run, isNear)
      playUntil(run, ({ shots }) => shots.every((s) => s.isFriendly), {
        attack: true,
      })
    }

    it("flies past the hero and comes back, and the crab is only tired by that", () => {
      const { run, boss } = throwAt(0)
      const [thrown] = run.shots
      run.hero.safeSteps = 1000
      let farthest = boss.x
      while (run.shots.includes(thrown)) {
        play(run, {}, 1)
        farthest = Math.min(farthest, thrown.x)
      }
      expect(farthest).toBeLessThan(run.hero.x)
      expect(seeThrough(run)).toBe(true)
      expect(boss.attack).toBe("tired")
    })

    it("rings the bell with the crab in it if the hero hits it back", () => {
      const { run, boss } = throwAt(0)
      hitBack(run)
      expect(seeThrough(run)).toBe(true)
      expect(boss.health).toBeLessThan(tollcrab.health)
      expect(isHurt(run)).toBe(false)
    })

    it("leaves the crab open and puzzled if somebody takes it", () => {
      const { run, boss } = throwAt(0)
      run.shots = []
      expect(seeThrough(run)).toBe(true)
      expect(boss.health).toBe(tollcrab.health)
    })

    /** The hero uses its knack as soon as the clapper is this near. */
    const useKnack = (hero: HeroName, near: number) => {
      const run = atBossOf("bellChamber", {
        heir: { name: "Wren", hero, quirk: "storyteller" },
        stats: heroes[hero].stats,
      })
      playUntil(run, () => bossOf(run).isGrounded)
      play(run, {}, 1)
      const boss = beginIn(run, "clapper")
      Object.assign(run.hero, { x: boss.x - 7 * CELL, facing: 1 })
      playUntil(run, ({ shots }) =>
        shots.some(({ x }) => Math.abs(x - run.hero.x) < near),
      )
      play(run, { spell: true }, 1)
      return { run, isOpen: seeThrough(run) }
    }

    it("is rung back by the bellguard", () => {
      const { run, isOpen } = useKnack("bellguard", 1.5 * CELL)
      expect(isOpen).toBe(true)
      expect(isHurt(run)).toBe(false)
    })

    it("is plucked out of the air by the magpie", () => {
      const { run, isOpen } = useKnack("magpie", 2.5 * CELL)
      expect(isOpen).toBe(true)
      expect(isHurt(run)).toBe(false)
    })

    it("is caught by an open flower of the foxglove", () => {
      const run = atBossOf("bellChamber", {
        heir: { name: "Wren", hero: "foxglove", quirk: "storyteller" },
        stats: heroes.foxglove.stats,
      })
      playUntil(run, () => bossOf(run).isGrounded)
      play(run, {}, 1)
      const boss = beginIn(run, "clapper")
      Object.assign(run.hero, { x: boss.x - 9 * CELL, facing: 1 })
      // It grows between the two.
      const { flowers } = knackIn(run, "foxglove")
      flowers.push({
        id: 1,
        x: boss.x - 5 * CELL,
        y: boss.y,
        upX: 0,
        upY: -1,
        steps: 60,
        isOpen: true,
        foe: null,
        holdSteps: 0,
        holdX: 0,
        holdY: 0,
      })
      playUntil(run, ({ shots }) => shots.length > 0)
      expect(seeThrough(run)).toBe(true)
      expect(isHurt(run)).toBe(false)
    })

    describe.each(Object.keys(heroes) as HeroName[])(
      "against the %s",
      (hero) => {
        it("is thrown again by the crab after it has cracked, and can be hit back again", () => {
          const run = atBossOf("bellChamber", {
            heir: { name: "Wren", hero, quirk: "storyteller" },
            stats: heroes[hero].stats,
          })
          playUntil(run, () => bossOf(run).isGrounded)
          play(run, {}, 1)
          const boss = beginIn(run, "clapper", 1)
          Object.assign(run.hero, { x: boss.x - 7 * CELL, facing: 1 })
          // A tap may be quicker than the weapon is.
          const tapping = atLandedBoss()
          Object.assign(tapping, { stats: run.stats })
          play(tapping, { attack: true }, 1)
          const { windup } = blowStats(tapping.hero, run.stats)
          /** Swings so that the blow meets it, and lets go of the key in between. */
          const swing = () => {
            const reached = run.shots.some(
              (s) =>
                !s.isFriendly &&
                Math.abs(s.x - run.hero.x) < 2 * CELL + windup * Math.abs(s.vx),
            )
            play(run, { attack: reached && !run.hero.held.attack }, 1)
          }
          const seen = new Set<string>()
          for (let i = 0; i < 300 && boss.mood !== "rest"; i++) {
            swing()
            seen.add(`${boss.mood} ${boss.attack}`)
          }
          // It warns before it throws again.
          expect([...seen]).toContain("windup clapperAgain")
          expect(boss.attack).toBe("clapperAgain")
          expect(boss.mood).toBe("rest")
          expect(isHurt(run)).toBe(false)
        })
      },
    )
  })

  describe("up on its rope", () => {
    const hangOver = (x: number) => {
      const run = atLandedBoss()
      const floor = bossOf(run).y
      const boss = beginIn(run, "hang", 1)
      run.hero.x = x
      playUntil(run, () => boss.attack === "drop")
      return { run, boss, floor }
    }

    it("follows the hero, warns again, and drops where it hung", () => {
      const { run, boss, floor } = hangOver(8 * CELL)
      expect(boss.mood).toBe("windup")
      expect(boss.y).toBeLessThan(floor - run.hero.height)
      expect(Math.abs(boss.x - run.hero.x)).toBeLessThan(boss.width / 2)
      // There is time to walk out from under it, even for a slow hero.
      const { x } = boss
      playUntil(run, () => boss.mood !== "windup" && boss.isGrounded, {
        right: true,
      })
      expect(boss.x).toBe(x)
      expect(isHurt(run)).toBe(false)
      expect(seeThrough(run)).toBe(true)
      expect(boss.attack).toBe("tired")
    })

    it("lands on its back if there is a shard under it", () => {
      const { run, boss, floor } = hangOver(8 * CELL)
      run.hero.safeSteps = 1000
      launch(run, { ...SHARD, x: boss.x, y: floor })
      expect(seeThrough(run)).toBe(true)
      expect(boss.attack).toBe("trip")
    })

    it("falls down after a few blows from under it", () => {
      const { run, boss, floor } = hangOver(8 * CELL)
      for (let i = 0; i < 4; i += 1) {
        hurtFoe(run, boss, 1, 1)
        play(run, {}, 6)
      }
      expect(boss.mood).toBe("rest")
      playUntil(run, () => boss.isGrounded)
      expect(boss.y).toBe(floor)
      expect(isHurt(run)).toBe(false)
    })

    it("falls down if it cracks up there", () => {
      const { run, boss, floor } = hangOver(8 * CELL)
      boss.health = tollcrab.health * 0.1
      watch(run, 60, () => {})
      expect(boss.attack).toBe("crack")
      expect(boss.y).toBe(floor)
    })
  })

  describe("without its house", () => {
    const outside = () => {
      const run = atLandedBoss()
      const boss = bossOf(run)
      boss.cracks = 1
      boss.health = tollcrab.health * 0.3
      watch(run, 1, () => {})
      expect(boss.cracks).toBe(2)
      playUntil(run, () => boss.mood === "idle", {}, 400)
      run.hero.safeSteps = 0
      return { run, boss, house: run.rooms[run.at].pieces[0] }
    }

    it("has nothing to hide in, and can be hurt at any time", () => {
      const { run, boss } = outside()
      for (const mood of ["idle", "windup", "strike", "rest"] as const) {
        Object.assign(boss, { mood, attack: "nip" })
        const { health } = boss
        hurtFoe(run, boss, 1, 1)
        expect(boss.health).toBeLessThan(health)
      }
    })

    it("leaves it hanging in the middle of the room, where it hurts nobody", () => {
      const { run, boss, house } = outside()
      letRest(boss)
      expect(house.kind).toBe("ownHouse")
      expect(house.x).toBeCloseTo((SCREEN_COLUMNS * CELL) / 2)
      Object.assign(run.hero, { x: house.x, y: boss.y })
      play(run, {}, 30)
      expect(isHurt(run)).toBe(false)
    })

    it("pulls at the rope, and its house swings through the room", () => {
      const { run, boss, house } = outside()
      boss.x = 8 * CELL
      setMood(boss, "windup")
      boss.attack = "pull"
      const xs: number[] = []
      watch(run, 300, () => xs.push(house.x))
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(8 * CELL)
      // And it hangs still again in the end.
      letRest(boss)
      watch(run, 900, () => {})
      expect(house.state).toBe("hangs")
    })

    it("is hit by its own house if the hero sends that its way", () => {
      const { run, boss, house } = outside()
      const { hero } = run
      letRest(boss)
      boss.x = house.x + 8 * CELL
      const { health } = boss
      Object.assign(run.hero, { x: house.x - 130, y: boss.y, facing: 1 })
      // As it hangs there it is too heavy to send off.
      play(run, { attack: true }, 12)
      expect(house.state).toBe("hangs")
      play(run, {}, 40)
      hero.safeSteps = 1000
      Object.assign(house, { state: "swings", turn: 0, spin: 0.02 })
      Object.assign(run.hero, { x: house.x - 200, y: boss.y, facing: 1 })
      play(run, { attack: true }, 12)
      expect(house.state).toBe("sent")
      playUntil(run, () => boss.health < health)
      expect(boss.mood).toBe("rest")
      expect(isHurt(run)).toBe(false)
    })
  })

  it("isn't thrown about or stopped by blows", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    boss.mood = "windup"
    boss.attack = "peal"
    hurtFoe(run, boss, 1, 1)
    expect(boss.mood).toBe("windup")
  })

  /** The claw that is farthest out, on the side that it faces or behind. */
  const clawOf = (boss: Foe, way: 1 | -1) => {
    const claws = clawsOf(boss).map(({ box, hurts }) => ({
      ...box,
      hurts,
      x: (box.left + box.right) / 2,
    }))
    const [claw] = claws.sort((a, b) => (b.x - a.x) * boss.facing * way)
    return claw
  }
  /** The boss as it is in this mood, in the middle of the room. */
  const poseIn = (run: Run, mood: Foe["mood"], attack: string, steps = 30) => {
    const boss = bossOf(run)
    boss.x = (SCREEN_COLUMNS * CELL) / 2
    return Object.assign(boss, { mood, attack, moodSteps: steps, vx: 0 })
  }
  /** Puts the hero where a claw is, but clear of the body. */
  const putAt = (run: Run, claw: ReturnType<typeof clawOf>) => {
    const boss = bossOf(run)
    const { hero } = run
    const isRight = claw.x > boss.x
    const edge = isRight ? claw.right : claw.left
    const x = edge + (isRight ? 1 : -1) * (hero.width / 2 - 10)
    Object.assign(hero, { x, y: boss.y, vx: 0, vy: 0, safeSteps: 0 })
    expect(overlaps(boxOf(hero), boxOf(boss))).toBe(false)
  }

  it("has claws that reach out beside its body, one on each side", () => {
    const boss = poseIn(atLandedBoss(), "idle", "")
    const body = boxOf(boss)
    expect(clawsOf(boss)).toHaveLength(2)
    expect(clawOf(boss, 1).left).toBeLessThan(body.left)
    expect(clawOf(boss, -1).right).toBeGreaterThan(body.right)
  })

  it("hurts with a claw in a strike, and with none that only hangs there", () => {
    const touch = (mood: Foe["mood"], attack: string) => {
      const run = atLandedBoss()
      const boss = poseIn(run, mood, attack, 10)
      putAt(run, clawOf(boss, 1))
      touchFoes(run)
      return run.stats.health - run.hero.health
    }
    expect(touch("strike", "scuttle")).toBeGreaterThan(0)
    expect(touch("idle", "")).toBe(0)
    expect(touch("windup", "scuttle")).toBe(0)
    expect(touch("rest", "scuttle")).toBe(0)
  })

  it("is hurt by a blow at a claw that is stretched out", () => {
    const run = atLandedBoss()
    const boss = poseIn(run, "rest", "scuttle", 1)
    const claw = clawOf(boss, 1)
    const { hero, stats } = run
    // The body is out of reach from here, and the claw isn't.
    const x = claw.left - stats.reach + 20
    Object.assign(hero, { x, y: boss.y, facing: 1 })
    expect(x + stats.reach).toBeLessThan(boxOf(boss).left)
    playUntil(run, () => boss.health < tollcrab.health, { attack: true }, 30)
  })

  it("takes a blow that meets its body and a claw only once", () => {
    const run = atLandedBoss()
    const boss = poseIn(run, "rest", "scuttle", 1)
    const { hero, stats } = run
    Object.assign(hero, { x: boxOf(boss).left - 30, y: boss.y, facing: 1 })
    hero.safeSteps = 100
    const events = play(run, { attack: true }, 25)
    expect(events.filter(({ type }) => type === "foeHit")).toHaveLength(1)
    const { toughness } = mettleOf(run)
    expect(boss.health).toBeCloseTo(tollcrab.health - stats.damage / toughness)
  })

  it("has not lost the castle while there is another", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    const other = createFoe("tollcrab", 99, boss.x, boss.y)
    run.rooms[run.at].foes.push(other)
    boss.mood = "rest"
    hurtFoe(run, boss, 10_000, 1)
    expect(run.ending).toBeNull()
    letRest(other)
    playUntil(run, () => other.safeSteps === 0 && other.isGrounded)
    letRest(other)
    hurtFoe(run, other, 10_000, 1)
    expect(run.ending).toBe("won")
  })

  it("wins the run when it falls, and its gold comes to the hero", () => {
    const run = atLandedBoss()
    const boss = bossOf(run)
    boss.mood = "rest"
    hurtFoe(run, boss, boss.health, 1)
    expect(run.ending).toBe("won")
    playUntil(run, () => run.rooms[run.at].loot.length === 0)
    expect(run.gold).toBeGreaterThan(0)
  })
})
