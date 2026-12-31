import { bookAhead } from "./bookAhead"
import { catBooks } from "./catBooks"
import { leak } from "./leak"
import type { LowSecret } from "./low"
import type { LowName } from "./names"
import { soot } from "./soot"
import { strayPage } from "./strayPage"
import { supper } from "./supper"

export const lowSecrets: Readonly<Record<LowName, LowSecret>> = {
  leak,
  supper,
  soot,
  strayPage,
  catBooks,
  bookAhead,
}
