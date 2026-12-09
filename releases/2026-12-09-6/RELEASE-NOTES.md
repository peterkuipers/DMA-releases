# DMA 2026-12-09-6 (live try)

Improvements:
- Adventure runs: before the next turn is placed, DMA reads in the game which camps of the turn before still stand (also the camps that intercept a general on his way) and attacks them itself first, with a general of that turn or of the next turn whose army wins.
- A run that got stuck because a turn did not free its sector is picked up and finished by DMA after a restart.
- If the game's placement pre-check says no, DMA places the general the way the player does by hand and checks whether he landed.
- Includes 2026-12-09-5 (Transactions page: the whole rule line opens).
