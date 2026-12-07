# Release notes

## 2026-12-07-5 — live-try release (every step in the five phases)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `6ff6926c`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-07-4:
- Every Mundane of a version gets its purpose (load and send, place, attack, or a combination). The analysis places
  each of its steps in one of the five phases and knows the fact that ends each step, whatever the number of Mundanes.
- All Mundanes are checked before the start; a Mundane that loads halfway through the attack loads when its turn comes.
- The troops of a run are counted over the whole run: a general in several Mundanes counts once, troops that are not
  lost count once, troops that may be lost are added on top with a 25 % margin (setting on the ADVS page).
- The phase strip shows "step i of N" with the step's name, and the run overview has one row per set.
- Transport of a set is one completed transport (load, move, unload) that the adventure waits on.
