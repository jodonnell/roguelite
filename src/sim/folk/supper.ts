import type { Run } from "@/src/sim/state"
import { giveWards } from "./boons"
import type { Guest, Line } from "./folk"
import { folkOf } from "./index"
import { memoryOf } from "./memory"
import { say } from "./say"

/** What the folk are doing when all of them sit at one table. */
export const AT_SUPPER = "supper"

/** What the last one says that is listened to, and what it is good for. */
const TOAST: readonly Line[] = [
  "To #last, and to all of the others. And to you, #ringer. That chair is yours.",
  {
    text: "To your health. The next three blows won't touch it.",
    mood: "gift",
  },
]
const TOAST_WARDS = 3

/** What somebody says at the table. Whoever is the last of them gives a toast. */
export const sayAtSupper = (run: Run, guest: Guest): Line[] => {
  memoryOf(run, guest.name).suppers += 1
  guest.did = AT_SUPPER
  const { supper } = folkOf(guest.name)
  if (!run.folk.guests.every(({ did }) => did === AT_SUPPER)) return [supper]
  giveWards(run, TOAST_WARDS)
  say(run, guest, "keepsake")
  return [supper, ...TOAST]
}
