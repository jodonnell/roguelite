# Controls

Keys, gamepads and options. Pictures are in `docs/shots/controls/`: `options.jpg`, `keys.jpg` (a swap,
with the signs of another gamepad), `bookmark.jpg` (a third gamepad), `eyes.jpg` (a fight as four
kinds of eyes see it) and `options.mp4`.

**No real gamepad was tried.** All of it was tested with a made-up one in the browser.

## What there is

- **Gamepads** can be plugged in and pulled out at any moment; pulled out, the run pauses. Stick (dead zone of a half,
  let go at a third) and cross both walk. Signs are those of the gamepad in use: letters with colors, shapes, or
  letters the other way round. What was pressed last decides whether keys or buttons are shown.
- **Rumble** is short, for hits, plunges and being hurt. The strongest of a step wins.
- **Keys and buttons**: three keys and three buttons for each action. One that is taken swaps places, or says why it
  can't; the last one of an action can't be taken. Esc, Enter, the arrows, the stick and the menu button always work on
  pages, so nobody is locked out. One row brings all back. Keys go by their place, and show what is on the player's own.
- **Options**, from the title and the bookmark: all sound, music, sounds, shaking, flashes, words, numbers, whole screen,
  rumble, keys, how much a hit takes, how fast foes are. They work at once and are kept in the browser.
- **The easier way** can be changed at any moment of a run. Hits take a half or a quarter, foes and their shots go at 0.8
  or 0.6. The hero is as fast as ever, and has more time to answer a wind-up. Tests hold the usual way fast.
- **Nothing large flashes more than three times a second** (`src/draw/flashes.ts`). What comes sooner only glows. The hero
  that is safe after a blow fades slowly and doesn't flicker. With fewer flashes, foes don't turn white.
- **Color**: signs, halos, wind-ups and shots are told by shape and brightness. Only the spikes were lost to eyes that
  don't see red, so they have pale tips.

## From the key to the picture

What was drawn lay by chance up to a whole frame behind the newest step. On screens that show a frame, two, three or
four for each step, a step is now shown in the frame it is run in. Worked out with 400 keys pressed at random moments,
until the picture shows the whole first step, without the time of the browser and the screen themselves:

| screen | before, mean | after, mean | before, 95 of 100 | after |
| -----: | -----------: | ----------: | ----------------: | ----: |
|  60 Hz |        24 ms |        8 ms |             33 ms | 16 ms |
| 120 Hz |        25 ms |       17 ms |             32 ms | 24 ms |
| 144 Hz |        25 ms |       25 ms |             34 ms | 34 ms |

To keep time, the game runs up to 3 in 100 faster or slower, as the screen does. Presses faster than a step are no
longer lost. Movement and what is buffered are as they were.

## What is weak

- Which signs a gamepad gets is guessed from its name. An unknown one gets letters.
- Browsers without the standard order of buttons (some old gamepads) need their buttons set by hand.
- At 75 and 144 Hz nothing is won, as steps and frames don't meet.
- A browser fills the screen only after a key or a click, so a gamepad gets a line that says so.
- Slower foes skip steps, so at 0.6 their movement is a little less smooth.
- With fewer flashes a hit is shown by splinters, number and shaking alone.
- The options have twelve rows. That is as many as fit.
- How often anything flashes is tested by the rule and not by measuring pictures.

## What a person should try

- With a real gamepad of each kind: are the signs right, is the dead zone, do the triggers dash at once, does it work
  over a cable and without one? Is the rumble short enough, and can hits and being hurt be told apart?
- Pull it out in a fight, and plug it in again. Change to the keys and back.
- A keyboard with Z and Y, or A and Q, changed over: does the key page show what is on the keys?
- Do foes at 0.8 and 0.6 still feel like the same foes?
- Zoom the page, and move the window to a sharper screen.
- Whole screen: does Esc pause there, and does holding it leave?

## Sounds that are wanted

Rows and choices all use the plain "chose" for now. Worth their own: **waiting for a key** (a soft, held glass tone),
**a key that is set** (two notes up, a small click as of a pane put in place), **one that can't be set** (a dull tap),
**all as it was** (four quick panes, falling back in place).

## Outside of my job

- `src/sim/`: `help.ts` is new, with a line or two in `hurt.ts`, `stepFoes.ts`, `stepShots.ts`, `run.ts` and `state.ts`.
- `src/session/`: `buttons.ts` is written anew; `fixedStep.ts` keeps time; `volume.ts` and `src/sound/output.ts` have
  sounds of their own. `comfort.ts` is that of the sparks, with more rows.
- `src/draw/`: `words.ts` and `pages/text.ts` resize words, `stage.ts` stays sharp when zoomed, `screens.ts` knows pages
  that lie over others, `pages/title.ts` and `pages/pause.ts` lead to the options. `effects.ts`, `foes.ts`,
  `foes/figure.ts`, `heroes/figure.ts`, `sparks/` heed the options, and `glass/room.ts` has the tips of the spikes.

## For the others

- **A new action** needs a line in `FIRST` in `src/session/bindings.ts`, one in `NAMES` in `src/draw/pages/bindings.ts` and
  one in `DEEDS` in `src/draw/pages/keys.ts`. The spell that is conjured needs that: I suggest F and O, and LB and LT.
- **What flashes** and is large asks `flashes.ask()` first.
- **Words** made with `words` or `say` grow by themselves. What lays them out can use `whenSized`.

## What I chose

- Dash is C first, then L, then Left Shift, as pressing Shift five times brings up a question from Windows.
- Yes and no go by the place of the button, not by its letter, so they are the same under the thumb on all gamepads.
- B is amber and not red, as red means danger.
- If the computer asks for less motion, the game starts with no shaking and fewer flashes.
