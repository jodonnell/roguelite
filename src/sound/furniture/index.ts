import { bells } from "./bells"
import { falls } from "./falls"
import { halls } from "./halls"
import { little } from "./little"
import { lowSecrets } from "./lowSecrets"
import { high } from "./high"
import { oddments } from "./oddments"
import { shy } from "./shy"
import type { Sounds } from "./sounds"
import { wet } from "./wet"
import { works } from "./works"

/**
 * Every "piece word" of the furniture. A new one goes into the file of what it is most
 * like: a test tells which are missing. Those that warn are in `fights.ts`.
 */
export const furnitureSounds: Sounds = {
  ...falls,
  ...bells,
  ...works,
  ...halls,
  ...wet,
  ...shy,
  ...oddments,
  ...lowSecrets,
  ...high,
  ...little,
}
