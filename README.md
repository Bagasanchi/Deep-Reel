# Deep Reel

Drop the hook past the fish, then catch as many as you can on the way back up. Spend coins on a longer line and a bigger hook. It's an HTML5 game made for Playgama, version 1.0.0.

## What's here

- `release/`: the playable 1.0.0 build, the same files as the archive uploaded to Playgama. Open `release/index.html` through a local web server to play it.
- `games/deep-reel/`: the game's own code and settings (`meta.json`, `playgama-bridge-config.json`).
- `core/`: the shared engine code, page template and Playgama Bridge SDK.
- `tools/build.mjs`: assembles `dist/deep-reel` and `builds/deep-reel-<version>.zip` from the code. It also expects the sound effects in `assets/sfx/`, the music in `out/music-deep-reel.mp3` and the font from npm (`@fontsource`); copies of all of these are in `release/`.
- `tests/`: scripted play-throughs used with `tools/shot.mjs` (needs puppeteer; fix its import paths for your machine).

Credits for music, sound effects and font are in `release/CREDITS.txt`.
