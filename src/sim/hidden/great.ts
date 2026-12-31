import type { FurnitureName } from "@/src/sim/furniture"
import type { Toy } from "./lore"

/** What becomes of each toy in the next castle, where it isn't one. */
export const greatThings: Readonly<Record<Toy, FurnitureName>> = {
  button: "greatButton",
  coin: "greatCoin",
  cake: "greatCake",
  door: "greatDoor",
}
