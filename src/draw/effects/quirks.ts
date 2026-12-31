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
} satisfies Partial<Shows>
