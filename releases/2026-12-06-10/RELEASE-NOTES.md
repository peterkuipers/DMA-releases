# Release notes

## 2026-12-06-10 — live-try release (phases from the version, travel buffs)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `7060bf21`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-06-9:
- Phase 1 checks the starting position of the chosen version: every general of the Mundane present at home, free and
  loaded. A general that is not there or is in use elsewhere (another run, a quest, a guild member's adventure) is shown
  by name with what holds it; the run waits for it instead of being refused.
- The run overview shows the version's structure turn by turn, the phase (of 5), what runs now and what it waits on.
- The next run may prepare while the previous adventure is finishing; only one of your adventures is started at a time.
- After an adventure is won, loose troops are loaded before the generals go home.
- Travel buffs (Black Vortex, Travel Documents, Observatory charts) are recognised as running; once the game accepts a
  buff the run goes on at once, without waiting.
