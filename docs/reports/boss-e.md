# The Stenotaph

A gravestone that is a clerk. He writes down all that is done in his hall, and a second and a half later an echo of ink does it all
again. His stone lets hardly any blow through but one that he has written down himself. So nobody beats him by hitting him: you
hit where he is going to be, and step out of the way of yourself.

He is meant to be the last lord of the whole game. The castle is somebody who couldn't sleep, and he is why: he reads out
loud, all night, everything that was ever done in it. Its two eyes hang in the tall windows and follow you through the fight. When it is over, somebody
writes about him for once ("Here stands the Stenotaph. He listened."), all nine heroes come to stand by him with daisies, and the
castle shuts its eyes.

In `docs/shots/boss-e/`: `wrote.jpg` (caught by your echo), `bellows.jpg` (he reads out Huffkin), `mine.jpg` (struck by the
Tollcrab he read out), `end.jpg`, and `fight.mp4`, 14 seconds from the first page, the last one and the end.

## Ten ideas

1. A house that walks away through the hall, and that you climb.
2. **A clerk who takes what you do and gives it back.** Chosen.
3. A tiny showman whose lamp throws giant shadows that hit.
4. A chest of drawers that is the whole room.
5. A thief who climbs away up a tower while sand rises.
6. A ball with a fuse that both bat to and fro.
7. A weak little king behind portraits that mustn't break.
8. A weaver who unpicks the floor.
9. A clock hand that sweeps the room, and a weather-house couple who never meet.
10. A tablecloth that is pulled away with all that stands on it.

The second is the most fun: what comes back is your own hero's blow, so each of the nine fights it in another way, and mashing
fills the hall with blows that hit the masher. It wasn't the easiest: every blow, throw and knack has to be written down.

## The four pages

| Page    | What is new                                             | What pays the most                                                         |
| ------- | ------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1, 100% | Your blows come back where you struck them              | Strike, lure him there, and catch him in his wind-up                       |
| 2, 76%  | They come back mirrored about the fold of the book      | Strike on the empty side                                                   |
| 3, 52%  | His own attacks are written down too, and hurt him most | Stay near while he strikes, then leave him standing in it                  |
| 4, 27%  | He reads out the lords before him                       | Have him where Huffkin runs, the Eiderdowager drops or the Tollcrab swings |

His attacks: the stamp (leave the outline), the cross (step out of it), the blots (stand between), the rule (jump it). A word
that catches him makes him rock for 48 steps, longer in the middle of an attack. Then he is wary for a while, and talking on
only makes that longer. With each turned page the castle lets a honey cake fall.

## What was measured

`npm run balance bosses recordHall`, 40 fights in each row, so 15% more or less can be chance.

| who plays | gold spent | tollcrab | pair | Eiderdowager | Stenotaph | seconds of a won fight with him |
| --------- | ---------- | -------- | ---- | ------------ | --------- | ------------------------------- |
| decent    | 0          | 23%      | 55%  | 63%          | 55%       | 68                              |
| decent    | 700        | 43%      | 68%  | 63%          | 60%       | 63                              |
| decent    | 2500       | 63%      | 80%  | 80%          | 70%       | 60                              |
| decent    | 8000       | 88%      | 98%  | 98%          | 85%       | 50                              |
| mashing   | 0          | 0%       | 0%   | 0%           | 3%        | 130                             |
| mashing   | 700        | 0%       | 0%   | 0%           | 8%        | 102                             |
| mashing   | 2500       | 5%       | 3%   | 5%           | 18%       | 92                              |
| mashing   | 8000       | 25%      | 20%  | 33%          | 25%       | 93                              |

The task asked for 35 to 55 seconds. As the last of the game he was then allowed 60 to 80, and that is what the pages are for.
`stenotaphBot.test.ts` holds that the careful bot can win with each of the nine heroes, with upgrades for 8000 gold, and that
each loses its four fights if it only mashes, without upgrades. I have no proof that all nine can win without any.

## Weak

- **Mashing isn't shut out.** It wins more often than at the others up to 2500 gold, nearly always with the beekeeper or the
  doorward: bees and a door go on while the player doesn't think. It takes 90 seconds and more, and the cakes
  carry it. I tried eight other sets of numbers. Those that stopped it (no cakes but one, or a longer wariness) cost the decent
  player half of the wins or more. So he stays as he is, and it is open.
- Angler, foxglove and miller win the least with a decent player, beekeeper and doorward the most.
- No person has played him. Whether one understands in ten seconds that the echo is what hurts him, only a person can say.
- Close to him it gets crowded: hero, echo, words and his own attack lie over each other. What isn't due yet is faint now, but it
  is the hardest place to read.
- The ghost of the Tollcrab is still rather brown for ink, and passes over an eye of the castle.
- The camera leaves the end soon after the castle has shut its eyes.

## For whoever builds the way there (claude/descent)

- `recordHall` has to come last. At the moment it is drawn by the seed, as the other halls are.
- Let the camera stay longer at this end: `BACK_FROM` in `src/draw/castle.ts`.
- An earlier end could hint at him: somebody reads the whole day out again, all night.
- The Hundredwight of claude/boss-d wasn't in main yet. As a fourth old lord it is one entry in `olds` (`stenotaphOld.ts`) and one in
  `LORDS` (`src/draw/oldLords.ts`).

## Changed outside of this job

- `foe.ts`, `hurt.ts`: `isStone`, for a foe whose stone also stands up to mighty blows and knacks, which go through any guard.
- `foe.ts`, `stepFoes.ts`, `hits.ts`: small hooks for him, that do nothing for others.
- `src/draw/glass/`: a room may say `isEven`, and then its window hangs right in the middle.
- Two deeds, "Off the Record" and the folly "Your Words, Not Mine".
- `scripts/balance.mjs` and `scripts/sounds/book.ts` know him. `levels.ts` has how loud his warnings are.
- `test/bot/`: the bots see words of ink coming.

## For AGENTS.md

- **A foe:** "`isStone` is for one whose guard no mighty blow and no knack may break."
- **A foe:** "One with several attacks is listed with them in `test/sound/warnings.test.ts` and `scripts/sounds/book.ts`, and gets its loudness from
  `npm run sounds warnings`."
- **A boss**, which has no entry yet: its hall is in `BOSS_WINDOWS` (`castle.ts` in `src/draw/glass/`) and in `BOSSES` (`scripts/balance.mjs`).
- **Tests:** a cloud VM may have an older browser than Playwright asks for. Then run the browser tests with a config that sets
  `launchOptions.executablePath` to `/opt/pw-browsers/chromium`.
