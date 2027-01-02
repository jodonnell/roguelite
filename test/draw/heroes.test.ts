import { heroLooks } from "@/src/draw/heroes"
import {
  anatomyOf,
  createFigure,
  type HeroGlass,
} from "@/src/draw/heroes/figure"
import {
  aimOf,
  cutOf,
  farHandOf,
  type HeroNumber,
  type HeroPose,
  LONG_AGO,
  MOVES,
  placeOnWeapon,
  standingAs,
} from "@/src/draw/heroes/moves"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPoser } from "@/src/draw/pose"
import { blowStats, swingPhase } from "@/src/sim/hero"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { highReach } from "@/src/sim/strike"
import type { Input } from "@/src/sim/input"
import { play, runIn } from "@/test/sim/play"

const FLOOR = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
.........@......................
################################
################################
`
/** The lead around the glass is about this wide. */
const LEAD = 8
const HIP = 30
const names = Object.keys(heroes) as HeroName[]
/** The beekeeper only points, and never swings. */
const swinging = names.filter((name) => name !== "beekeeper")
/** The war horse kicks at a stand. */
const isOdd = (hero: HeroName) => hero === "warhorse"

/** How far a weapon points ahead: 1 is straight ahead, and -1 behind. */
const aheadOf = ({ lean, bodyTurn, ...pose }: HeroPose, isFar: boolean) =>
  Math.cos(lean + bodyTurn + (isFar ? pose.farWeaponTurn : pose.weaponTurn))

/** Follows a hero with its own times and moves, one step after the other. */
const follow = (hero: HeroName, clock = LONG_AGO) => {
  const glass: HeroGlass = heroLooks[hero]
  const moves = { ...MOVES, ...glass.moves }
  const run = runIn(FLOOR, {
    heir: { name: "Wren", hero, quirk: "storyteller" },
    stats: {
      ...heroes[hero].stats,
      // These only swing once they found something to do it with.
      ...(isOdd(hero) && { ownAttack: null }),
    },
  })
  play(run, {}, 30)
  const poser = createPoser<HeroNumber>(standingAs(moves), [
    "weaponTurn",
    "farWeaponTurn",
  ])
  let pose = standingAs(moves)
  let doing = ""
  return {
    run,
    glass,
    /** How it strikes just now. */
    blow: () => blowStats(run.hero, run.stats),
    phase: () => swingPhase(run.hero, run.stats),
    pose: () => pose,
    doing: () => doing,
    step(keys: Partial<Input> = {}) {
      play(run, keys, 1)
      const aim = aimOf(run, clock, moves)
      doing = aim.key
      pose = poser(aim)
    },
  }
}

describe.each(swinging)("the %s", (name) => {
  it.each(["standing", "running"])(
    "draws back every swing, and is in front for as long as it cuts, %s",
    (how) => {
      const { run, glass, blow, phase, pose, step } = follow(name)
      const keys = { right: how === "running" }
      for (let i = 0; i < 20; i += 1) step(keys)
      for (const swing of [1, 2, 3]) {
        step({ ...keys, attack: true })
        expect(run.hero.swings).toBe(swing)
        while (run.hero.moveSteps < blow().windup - 1) step(keys)
        // It points back, or for a thrust, its tip is drawn back.
        const tip = placeOnWeapon(pose(), HIP, glass.weaponLength)
        const isDrawn = tip.x * anatomyOf(glass).scale < blow().reach * 0.6
        expect(isDrawn || aheadOf(pose(), false) < 0).toBe(true)
        if (glass.farWeapon) expect(aheadOf(pose(), true)).toBeLessThan(0)
        while (phase() !== "active") step(keys)
        let cuts = 0
        for (let now = cutOf(run); now; now = cutOf(run)) {
          const isFar = now.cut % 2 === 1 && glass.farWeapon !== undefined
          expect(aheadOf(pose(), isFar)).toBeGreaterThan(0.6)
          cuts = now.cut + 1
          step(keys)
        }
        expect(cuts).toBe(run.stats.cuts)
        while (phase()) step(keys)
      }
    },
  )

  it("is as far as it hits in the first step of each cut", () => {
    const { run, glass, blow, phase, pose, step } = follow(name)
    const { scale, hip } = anatomyOf(glass)
    for (let i = 0; i < 20; i += 1) step()
    for (let swing = 0; swing < 2; swing += 1) {
      step({ attack: true })
      while (phase() !== "active") step()
      for (let now = cutOf(run); now; now = cutOf(run)) {
        if (now.at === 0) {
          const isFar = now.cut % 2 === 1 && glass.farWeapon !== undefined
          const held = isFar ? farHandOf(pose()) : pose()
          const tip = placeOnWeapon(held, hip, glass.weaponLength)
          // The glass goes on a little after the tip, and the hero in the next step.
          expect.soft(tip.x * scale).toBeGreaterThan(blow().reach * 0.9)
          expect.soft(tip.x * scale).toBeLessThan(blow().reach * 1.2)
        }
        step()
      }
      while (phase()) step()
    }
  })

  it("is as far up as it hits in the first step of each cut upwards", () => {
    const { run, glass, blow, phase, pose, step } = follow(name)
    const { scale, hip } = anatomyOf(glass)
    for (let i = 0; i < 20; i += 1) step()
    step({ attack: true, up: true })
    while (phase() !== "active") step({ up: true })
    const highest = run.hero.height / 2 + highReach(blow())
    for (let now = cutOf(run); now; now = cutOf(run)) {
      if (now.at === 0) {
        const isFar = now.cut % 2 === 1 && glass.farWeapon !== undefined
        const held = isFar ? farHandOf(pose()) : pose()
        const { x, y } = placeOnWeapon(held, hip, glass.weaponLength)
        expect.soft(Math.abs(x * scale)).toBeLessThan(46)
        expect.soft(-y * scale).toBeGreaterThan(highest * 0.9)
        expect.soft(-y * scale).toBeLessThan(highest * 1.1)
      }
      step({ up: true })
    }
  })

  it.each([
    ["bored", { still: 330 }],
    ["proud", { sinceWon: 10 }],
    ["tired", {}],
  ])("strikes as it always does when it is %s", (what, since) => {
    const usual = follow(name)
    const other = follow(name, { ...LONG_AGO, ...since })
    if (what === "tired") other.run.hero.health = 1
    for (let i = 0; i < 20; i += 1) {
      usual.step()
      other.step()
    }
    expect(other.doing()).toBe(what)
    usual.step({ attack: true })
    other.step({ attack: true })
    expect(other.doing()).toBe(usual.doing())
    while (usual.phase() !== "active") {
      usual.step()
      other.step()
    }
    const at = placeOnWeapon(other.pose(), HIP, 100)
    const expected = placeOnWeapon(usual.pose(), HIP, 100)
    // It comes from elsewhere, and yet is nearly there in the first step.
    expect(Math.hypot(at.x - expected.x, at.y - expected.y)).toBeLessThan(20)
  })

  it("falls, and its weapons lie on the ground and not in it", () => {
    const { run, glass, pose, step } = follow(name)
    const { hip } = anatomyOf(glass)
    run.hero.health = 0
    run.ending = "fallen"
    for (let i = 0; i < 100; i += 1) step()
    const heightsOf = (weapon: Glass, held: HeroPose, side: number) =>
      weapon.flatMap(({ points }) =>
        points.flatMap((along, i) =>
          i % 2
            ? []
            : [-placeOnWeapon(held, hip, along, points[i + 1] * side).y],
        ),
      )
    const lowest = [Math.min(...heightsOf(glass.weapon, pose(), 1))]
    if (glass.farWeapon) {
      const far = heightsOf(glass.farWeapon, farHandOf(pose()), -1)
      lowest.push(Math.min(...far))
    }
    for (const low of lowest) {
      expect(low).toBeGreaterThan(-LEAD)
      expect(low).toBeLessThan(LEAD)
    }
  })

  it("reaches about as far as it hits", () => {
    const { run, glass } = follow(name)
    const figure = createFigure(glass)
    const { hero } = run
    const step = (attack: boolean) => {
      play(run, { attack }, 1)
      // The staff of the witch leaves light only when it hits somebody.
      hero.struck = [1]
      figure.step(run)
    }
    // The light of the first swing gets as far as its blade.
    step(true)
    const { reach, windup, active } = blowStats(hero, run.stats)
    while (hero.moveSteps < windup + active - 1) step(false)
    figure.draw(run, 1)
    const { maxX } = figure.view.children[0].getLocalBounds()
    const far = maxX - hero.x
    expect(far).toBeGreaterThan(reach * 0.85)
    // The glow around it counts as well.
    expect(far).toBeLessThan(reach * 1.3)
  })
})
