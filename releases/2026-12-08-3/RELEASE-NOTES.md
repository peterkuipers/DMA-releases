# Release notes

## 2026-12-08-3 — live-try release (top-up of maximum losses, updater and watchdog fixes)

**Not a tester pack.** Live try for the author through the in-game updater (source commit `7f8fb23d`, branch
`claude/project-thread-1il0k4`). The README still points testers to 2026-11-27.

Improvements since 2026-12-08-2:
- A general short of his own maximum earlier losses gets them loaded extra in his set, up to his capacity (the troops
  are allocated first); only what does not fit makes a version not playable, naming the general.
- A general who is away when the run is promised is waited for; his extra troops are worked out when he is home,
  just before the load.
- The updater no longer says an installation was interrupted when it actually completed.
- The watchdog can read its protected relaunch line again (a trailing line break broke it).
