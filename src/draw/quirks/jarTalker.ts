import { EYE_LIGHT } from "@/src/draw/glass/gaze"
import { Container } from "pixi.js"
import { PROPS } from "@/src/sim/props"
import { createBag } from "../bag"
import { disc, NIGHT } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import type { QuirkLook } from "./look"

/** A face that a jar has only while somebody talks with it. */
const face: Glass = [
  disc(-10, -4, 8, 9, EYE_LIGHT, { outer: 3, light: 1.5 }),
  disc(10, -4, 8, 9, EYE_LIGHT, { outer: 3, light: 1.5 }),
]
const pupils: Glass = [
  disc(-10, -3, 3.2, 4.2, NIGHT, { outer: 1, light: 0.3 }),
  disc(10, -3, 3.2, 4.2, NIGHT, { outer: 1, light: 0.3 }),
]
const mouth: Glass = [disc(0, 0, 7, 5, NIGHT, { outer: 2, light: 0.4 })]

const TALKS = {
  jar: [
    "Good evening, jar.",
    "You look well. New glaze?",
    "Is somebody sitting next to you?",
    "How is the shelf?",
    "I knew your lid.",
    "Between us: anything in there?",
    "Round as ever, I see.",
    "I won't tell the others.",
  ],
  chest: [
    "May I call you Trunk?",
    "You seem closed. Want to talk?",
    "What a lovely set of hinges.",
    "Something weighs on you, I can tell.",
    "I never knock on wood. I ask.",
  ],
}
const ANSWERS = [
  "Nobody ever asked.",
  "Take it. It rattles.",
  "Oh, go on, then.",
  "You had me at good evening.",
  "I was only holding it for a friend.",
  "Finally, some conversation.",
  "Don't tell the shelf.",
  "Mind the draught. Goodbye.",
]
const ANSWERS_AFTER = 34

export const jarTalker: QuirkLook = ({ speak, burst, glow }) => {
  const eyes = createPart(face).view
  const looking = createPart(pupils).view
  const talking = createPart(mouth).view
  talking.y = 12
  const before = new Container({ children: [eyes, looking, talking] })
  const bags = {
    jar: createBag(TALKS.jar),
    chest: createBag(TALKS.chest),
    answers: createBag(ANSWERS),
  }
  let big = 0

  return {
    before,
    step({ odd, hero, events, freeze }) {
      for (const event of events) {
        const { x, y } = event
        if (event.type === "chat") {
          speak(bags[event.prop](), () => ({
            x: hero.x - hero.facing * 10,
            y: hero.y - 176,
          }))
        }
        if (event.type !== "given") continue
        speak(bags.answers(), () => ({ x, y: y - 116 }))
        glow(event, 150, "#ffd45a")
        burst(event, {
          count: 16,
          colors: ["#ff9a2e", "#ffd45a", "#fff0c4"],
          vy: -7,
          speed: 6,
          size: 25,
        })
      }
      if (freeze > 0) return
      big = odd.chat?.id == null ? 0 : Math.min(1, big + 0.14)
    },
    draw({ odd, rooms, at, hero }, _, __, time) {
      const prop = rooms[at].props.find(({ id }) => id === odd.chat?.id)
      before.visible = !!prop && big > 0
      if (!prop || !odd.chat) return
      const { height } = PROPS[prop.kind]
      const isAnswering = odd.chat.steps > ANSWERS_AFTER
      const shake = isAnswering ? Math.sin(time * 0.8) * 2 : 0
      before.position.set(prop.x + shake, prop.y - height * 0.5)
      before.scale.set(big)
      looking.x = Math.sign(hero.x - prop.x) * 3
      looking.y = -3
      const isBlinking = time % 90 < 6
      eyes.scale.y = isBlinking ? 0.15 : 1
      looking.visible = !isBlinking
      talking.scale.y = isAnswering
        ? 0.5 + Math.abs(Math.sin(time * 0.3))
        : 0.35
    },
  }
}
