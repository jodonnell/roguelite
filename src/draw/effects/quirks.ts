import type { Shows } from "./show"

const nothing = () => {}

/** What comes of quirks. Each shows its own, in `src/draw/quirks/`. */
export const quirks = {
  clap: nothing,
  boo: nothing,
  bow: nothing,
  honk: nothing,
  gobble: nothing,
  echo: nothing,
  douse: nothing,
  bolt: nothing,
  tickle: nothing,
  sneeze: nothing,
  doze: nothing,
  wake: nothing,
  sprout: nothing,
  picked: nothing,
  helpedUp: nothing,
  hatOn: nothing,
  hatsOff: nothing,
  beat: nothing,
  ranDown: nothing,
  politeKnock: nothing,
  chat: nothing,
  given: nothing,
  band: nothing,
  caught: nothing,
  unwraps: nothing,
  opened: nothing,
  caseBurst: nothing,
  packed: nothing,
  tramp(event, { dust, shakeBy }) {
    dust(event, { count: 4, speed: 3, size: 17 })
    shakeBy(3)
  },
  quake(event, { dust, shakeBy }) {
    dust(event, { count: 18, speed: 11, size: 30, life: 34 })
    shakeBy(15)
  },
  stoneBroke(event, { burst, dust, shakeBy }) {
    const colors = ["#a59ad0", "#6a5fa8", "#efe6ff"]
    burst(event, {
      count: 15,
      colors,
      speed: 8,
      vy: -4,
      size: 26,
      gravity: 0.5,
    })
    dust({ x: event.x, y: event.y + 30 }, { count: 9, speed: 6, size: 24 })
    shakeBy(11)
  },
} satisfies Partial<Shows>
