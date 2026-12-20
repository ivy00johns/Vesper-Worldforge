# Changelog

## Unreleased

### Fixed

- Guided play finds the desktop router on 31415 and the server on 3001. Vesper prints an available game address after binding.
- Generated games now receive time based on frame count, so exact periodic events fire across live edits.
- The forge shows elapsed time, supports cancellation and distinguishes provider, quota and validation errors.

### Added

- Start a FreeLLMAPI session with `npm run freellmapi`. The launcher checks the unified key, lets the router select a provider and keeps the pasted key in memory.
- Added an illustrated setup guide and separate README paths for offline and live play.

### Changed

- Grouped the game, runtime, local server and original lab under src. Setup, tests and benchmarks now have separate directories.
- Added a reproducible offline build through `npm run build`. The player download and startup commands are unchanged.

## Worldforge v60

### Added

- Five linked chambers, six procedural trial families and three saved AI creations.
- Live arcade code changes, generated sculpture puzzles and an offline player.
- Blueprint exchange, a world editor and a FreeLLMAPI setup guide.

### Fixed

- Short action taps between simulation steps now register.
- The saved arcade games use the campaign clock so relic bonuses remain playable.
- The dungeon backdrop leaves the flower puzzle visible.
