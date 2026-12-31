import type { Run } from "@/src/sim/state"
import { stepFamily } from "./family"

/** What secrets do once all else of a step is done. Their parts step by themselves. */
export const stepSecrets = (run: Run) => stepFamily(run)
