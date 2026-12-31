import type { TrinketName } from "@/src/sim/trinkets"
import { bell } from "./bell"
import { brass } from "./brass"
import { flame } from "./flame"
import { ink } from "./ink"
import type { TrinketLook } from "./look"
import { moon } from "./moon"
import { ribbon } from "./ribbon"
import { stamp } from "./stamp"

export const trinketLooks: Readonly<Record<TrinketName, TrinketLook>> = {
  bell,
  brass,
  flame,
  ink,
  moon,
  ribbon,
  stamp,
}
