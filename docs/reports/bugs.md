# Bugs

Hunted where two things meet, with bots in the rules and in a browser. Only bots have played this. Promises and hats went out of
the game meanwhile, so nothing here is about them.

## Mended

| What was wrong | How it comes about | Held by |
| --- | --- | --- |
| The hunter took the purse of a hero who got up again. At the next fall all the gold got home. | The hunter fells a hero with the quirk "Chairwoman Comes Along" | `hunter/hoard.test.ts` |
| The Chairwoman didn't come when a candle dealt the last blow. | That quirk, and for example the candle "The Short Wick", which bites in the dark | `quirks/greatAunt.test.ts` |
| The lucky one never said a word over a hero it had felled. | Fall to the lucky one | `lucky/chase.test.ts` |
| On the page of the hen, what a quirk does was written into its name. | A hero with one of six long quirks, such as "Late Shadow", or with many a pair of two | nothing: looks get no test |

The tests are in `test/sim/`. Each failed before its mend.

## Checks that stay

`test/tester/twoAtOnce.test.ts` plays families of several runs, with mishaps. It now also checks that

- after each run all gold is at home, with the hunter or with the lucky one (`after.ts`);
- whoever has a bar is there, and every lord that is there has one (`bars.ts`). With the old rule for the hunter's bar it fails.

The testers also took the gold of letters in the air for gold from nowhere. That was their fault, not the game's.

## Searched, and nothing found

- Some 100 long runs of the rules, half of them with mishaps, and 12 families that were closed and gone on with mid run.
- Every lord against every hero with each class weapon: 1148 fights. The hunter between the parts: 4186 parts.
- The real drawing in a browser: about 100 runs. Also 126 rough acts: graphics card lost, page hidden, window without focus,
  pad pulled out, resized. No error, and it never stopped drawing. So I couldn't bring about a page that stands still.
- Time at GitHub: the tests take 2 to 4.5 minutes in each part, the browser 1.5 to 2.5. The limit is 10.

## Left for you to decide

- The guests of one of the secrets come once in each part, though the notes in the code say once in each run.
- A beaten hunter's hoard is empty, also if the run then can't be gone on with, as when the storage is full. A test wants it so.
- Coins of the lucky one that a thief snatches aren't marked as its own, so a few may be counted twice. Read in the code, not seen.
- With larger words, the boxes around two names on the page of the heroes overlap a little.
