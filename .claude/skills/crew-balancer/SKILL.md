---
name: crew-balancer
description: Set up the VM that keeps the numbers of this game fair as new things land. Use when the user says /crew-balancer, asks for this job, or when the crew skill calls it. Starts or wakes a cloud VM, so never unasked.
---

# /crew-balancer

Start or wake the VM of the job `balance` as `.claude/skills/crew/SKILL.md` says, under "To start or wake one", and hand on what
the user wishes. If the crew skill didn't call this, watch as it says too.

## The job

Keep the balance while everything lands. Report: `balance.md`, with one line for each round in a table.

- **Aims:** a decent player first wins with heir 6 to 12. Boss fights take 45 to 75 seconds, and each boss is about as hard. Common foes are
  dangerous rather than tough. There is something to buy after nearly every run, and always something nearly within reach. Each hero can win,
  in its own way.
- Teach the bot of `test/bot/` to use what is new, or its numbers say nothing. Then play again with `npm run balance`, and compare.
- **Mend, with small changes of numbers:** what is always best, what nobody would take, prices that make a run dull, a room or foe that kills far
  more than others.
- Don't flatten: a rare find may feel too strong for one run, and that is the fun of it.
- Say how sure a number is. A win more or less in 14 runs is chance.
- Keep a round to a few minutes, by playing in parallel.
