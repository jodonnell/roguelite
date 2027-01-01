# Every run begins in the front hall

One small room, always the same. The front door falls shut behind the heir, evening light lies on the floor, and there is one
lit way on into the dark. Nobody fights there and nothing has to be searched. One can move from the first step on.
- **What the family has been through:** a hat on a hook for each heir that didn't come back, the last still swinging. A pane
  over the door lights up for each lord beaten. The jar on the shelf fills with the gold at home. What the last heir left
  (a jar, or a chest after a win) stands on the way.
- **It counts as no room** for the clock, bonuses, the map's count, secrets, the hunter and the lucky one. On the map it is a
  small front door. The first lesson, walking, is in it. A new hero tries itself out in the room behind it, as before.
- **Further in:** each other part begins in an entrance of its own too, now with one way on. These are the old rooms.
- **The porch and the scullery,** where runs began before, are treasure rooms now, with a chest. The scullery got three foes.

Nobody has felt this. To see it: `docs/shots/entrance/` (`entrance.mp4`, 15 s), or `npm run film "entrance first"`.

## To know

- At a full run it takes about 2 seconds, not 3 to 5. I left it: a longer room would only be in the way at the 50th run.
- Bots, 64 first heirs on each side: 47% get to the first lord, 58% before, and lose 0.88 of their health, 0.83 before. That is
  within chance. Their castle is the same but for the hall. Worth another look if first heirs seem to fare worse.
- The secret of the last part, "Sign here", is there in 73% of castles, 85% before: the entrance is no place for it any more.
- The knocking wall may still be in the front hall. Its secret is about where one begins.
- All 19 browser tests pass. In `e2e/playRun.ts` the bot now wins a room with waves before it opens the door of a lord.

## Changed in what others share

- `hunter/stepHunter.ts`: the hunter also waits for the lucky chase to end if one runs into its room. A test found that.
- `castle.ts` (an entrance has one way on), `run.ts`, `parts.ts`, `leftBehind.ts`, `view.ts` (one layer), `hud/map.ts`,
  `sound/events/pages.ts` (the door is heard to shut), and a line each where rooms are counted or secrets are laid.

## Proposals

- **Go home through the same door.** After the last lord, or by a way home, one walks back through the hall, the door opens
  on the evening, and the hat is taken off its hook. It isn't small: it needs an ending of its own, so I didn't begin it.

## For AGENTS.md

- Under "A room": "An entrance is of the kind `start`: one way on at a side, nobody in it, and it counts as no room. Ask
  `src/sim/entrance.ts`. Part 0 always begins in `frontHall`; what is drawn over that is in `src/draw/entrance/`."
- On a cloud VM, browser tests need `executablePath: "/opt/pw-browsers/chromium"`: the one Playwright wants isn't there.
