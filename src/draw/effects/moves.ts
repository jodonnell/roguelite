import { isRefused } from "@/src/sim/refusal"
import { AIR, GOLD, MOST_SHAKE, STONE, WHITE, bladeLightOf } from "./look"
import type { Shows } from "./show"

/** A bee that stings is this near to whom it stings. */
const STUNG_WITHIN = 30

/** What a hero stirs up as it moves. */
export const moves = {
  jump(event, { burst, dust }, run) {
    dust(event, { count: 4, speed: 3, size: 20 })
    // Gravel of the floor that is solid
    if (isRefused(event, run))
      burst(event, { count: 4, colors: STONE, vy: -3, speed: 3, size: 13 })
  },
  land(event, { dust }) {
    dust(event, { count: 6, speed: 5, size: 22 })
  },
  airJump(event, { burst, dust }) {
    burst(event, {
      count: 5,
      colors: AIR,
      vy: 5,
      speed: 4,
      size: 18,
      life: 18,
    })
    dust(event, { count: 6, speed: 5, vy: 1 })
  },
  dash(event, { dust }) {
    dust(event, { count: 7, vx: -event.direction * 4, speed: 6 })
  },
  bounce(event, { burst, crack, glow, shakeBy }, run) {
    const bladeLight = bladeLightOf(run)
    // On a foe there is the mark of the blow.
    if (!run.events.some(({ type }) => type === "foeHit")) {
      crack(event, {
        way: -Math.PI / 2,
        reach: 74,
        colors: [WHITE, ...bladeLight],
        count: 7,
      })
    }
    glow(event, 110, bladeLight[1], 10)
    burst(event, { count: 5, colors: bladeLight, vy: -7, size: 36 })
    shakeBy(7)
  },
  slam(event, { burst, crack, dust, shakeBy, after }, run) {
    const { x, y } = event
    const bladeLight = bladeLightOf(run)
    dust(event, { count: 10, speed: 10, size: 31 })
    shakeBy(11)
    const { slamReach } = run.stats
    burst(event, {
      count: slamReach > 0 ? 10 : 5,
      colors: bladeLight,
      vy: -7,
      speed: 6,
      size: 22,
    })
    // The ground breaks open just as far as it hurts those who stand on it.
    for (let far = 40; far < slamReach; far += 40) {
      for (const side of [-1, 1]) {
        after(Math.floor(far / 45), () => {
          const from = { x: x + side * far, y: y - 4 }
          crack(from, {
            way: -Math.PI / 2 + side * 0.4,
            reach: 58,
            colors: bladeLight,
            count: 3,
          })
          dust(from, { count: 2, vx: side * 2, vy: -2 })
        })
      }
    }
  },
  // The rest of it is drawn by the knack itself.
  knack({ force, hero, what, x, y }, { shakeBy, marks }, run) {
    shakeBy(force * MOST_SHAKE)
    if (hero !== "beekeeper" || what !== "sting") return
    // Her bees take so little that no blow is told of.
    const stung = run.rooms[run.at].foes.find(
      (foe) =>
        Math.abs(foe.x - x) < foe.width / 2 + STUNG_WITHIN &&
        y < foe.y + STUNG_WITHIN &&
        y > foe.y - foe.height - STUNG_WITHIN,
    )
    marks.show(
      { x, y },
      {
        name: "sting",
        foe: stung?.id ?? -1,
        direction: 1,
        color: GOLD[0],
        size: 0.6,
        freeze: 0,
      },
      stung,
    )
  },
} satisfies Partial<Shows>
