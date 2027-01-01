import { pieceIn, type Laid } from "./secret"
import { isAtBell, ringBell } from "@/src/sim/furniture/foesBell"
import type { Run } from "@/src/sim/state"
import { stepRingers } from "./ringers"
import { stepOwnThing } from "./ownThings"

/** One that fell right under its bell has rung it with its last bump. */
const hearBell = (run: Run, laid: Laid) => {
  const bell = pieceIn(run, laid.room, laid.parts[0])
  const isRung = run.events.some(
    (event) =>
      event.type === "foeFell" &&
      event.kind === laid.foe &&
      !!bell &&
      isAtBell(bell, event),
  )
  if (bell && isRung) ringBell(bell, run)
}

/** What secrets do once all else of a step is done. Their parts step by themselves. */
export const stepSecrets = (run: Run) => {
  for (const laid of run.secrets.laid) {
    if (laid.kind === "foesBell" && laid.room === run.at) hearBell(run, laid)
  }
  stepOwnThing(run)
  stepRingers(run)
}
