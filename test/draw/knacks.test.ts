import { bellguard, tollsOf } from "@/src/draw/heroes/bellguard"
import { anatomyOf } from "@/src/draw/heroes/figure"
import {
  aimOf,
  type HeroNumber,
  LONG_AGO,
  MOVES,
  standingAs,
} from "@/src/draw/heroes/moves"
import { createPoser } from "@/src/draw/pose"
import {
  type BellguardKnack,
  RING_WITHIN,
} from "@/src/sim/heroes/knacks/bellguard"
import { launch } from "@/src/sim/shots"
import { play, runIn } from "@/test/sim/play"

const FLOOR = `
################
#..............#
#..............#
#..............#
#..............#
#......@.......#
################
`
const moves = { ...MOVES, ...bellguard.moves }

describe("the bellguard's bell", () => {
  it("is down over all of him for as long as it can ring", () => {
    const run = runIn(FLOOR)
    const poser = createPoser<HeroNumber>(standingAs(moves))
    const { neck } = anatomyOf(bellguard)
    const rim = () => {
      const { bodyY, helmY } = poser(aimOf(run, LONG_AGO, moves))
      return -(neck.y + bodyY + helmY)
    }
    const worn = rim()
    play(run, { spell: true }, 2)
    rim()
    play(run, { spell: true }, 1)
    expect(rim()).toBeLessThan(worn / 3)
  })

  it("hides his eyes only when it was knocked over them", () => {
    const run = runIn(FLOOR)
    expect(bellguard.isBlind?.(run)).toBe(false)
    play(run, { spell: true }, RING_WITHIN)
    expect(bellguard.isBlind?.(run)).toBe(false)
    const at = { x: run.hero.x, y: run.hero.y - 40, vx: 1, vy: 0 }
    launch(run, { look: "blot", size: 30, damage: 1, gravity: 0, ...at })
    play(run, { spell: true }, 1)
    expect(bellguard.isBlind?.(run)).toBe(true)
  })

  it("lets the sword glow until the blow that its tolls went into is over", () => {
    const run = runIn(FLOOR)
    const knack = run.hero.knack as BellguardKnack
    play(run, { attack: true }, 1)
    knack.mighty = {
      key: `swing ${run.hero.swings}`,
      from: 0,
      tolls: 2,
      hasRung: true,
    }
    expect(tollsOf(run)).toBe(2)
    play(run, {}, 60)
    expect(tollsOf(run)).toBe(0)
  })
})
