import { Container } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Meeting, Monster } from "@/src/session/meeting"
import { champions } from "@/src/sim/champions"
import { foes } from "@/src/sim/foes"
import { createHints } from "@/src/draw/pages/keys"
import { fitTo, GOLD, say } from "@/src/draw/pages/text"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"

/** What a monster is called, and for a champion of which kind it is. */
export const nameOfMonster = ({ kind, isChampion }: Monster): string => {
  const { name } = foes[kind]
  return isChampion ? `${champions[kind]?.name}, champion of ${name}` : name
}

/** Whom one meets, and the keys for the others: at the foot of the picture, on the stone. */
export const createMeetingSign = () => {
  const middle = STAGE_WIDTH / 2
  const name = say("", middle, STAGE_HEIGHT - 104, { size: 42, color: GOLD })
  const hints = createHints(middle, STAGE_HEIGHT - 48, 28)
  const view = new Container({ children: [name, hints.view] })
  let drawn: Meeting | undefined
  return {
    view,
    draw(monster: Meeting | undefined, device: Device) {
      view.visible = !!monster
      if (!monster) return
      if (monster !== drawn) {
        drawn = monster
        const { count } = monster
        name.text = `${count > 1 ? `${count} × ` : ""}${nameOfMonster(monster)}`
        fitTo(name, STAGE_WIDTH - 200)
      }
      hints.draw(
        [
          ["conjure", "The one before"],
          ["map", "Next"],
          ["back", "All monsters"],
        ],
        device,
      )
    },
  }
}
