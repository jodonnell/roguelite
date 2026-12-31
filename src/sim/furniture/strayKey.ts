import { secretOf } from "@/src/sim/secrets/secret"
import { type FurnitureKind, setState, tell } from "./piece"

const TAKEN_WITHIN = 90

/** A key that nobody has claimed. It comes along with whoever is near it. */
export const strayKey: FurnitureKind = {
  step(piece, run) {
    const { hero, secrets } = run
    if (piece.state !== "" || secrets.key !== null) return
    const away = Math.hypot(
      hero.x - piece.x,
      hero.y - hero.height / 2 - piece.y,
    )
    const laid = secretOf(run, piece)
    if (away > TAKEN_WITHIN || !laid) return
    setState(piece, "taken")
    secrets.key = secrets.laid.indexOf(laid)
    tell(run, piece, "jingles")
  },
}
