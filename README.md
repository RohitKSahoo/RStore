# RStore

Unified direct APK release directory connected to GitHub Releases for `RohitKSahoo`.

## How it works

1. `scripts/sync-releases.mjs` queries all public non-archived repositories under `RohitKSahoo`, checks each repository's latest published release, keeps every repo with an `.apk` asset, and writes `data/apps.json`.
2. `.github/workflows/sync-releases.yml` runs every 6 hours (and on manual dispatch) using `GITHUB_TOKEN` and updates `data/apps.json` automatically whenever a new release ships.
3. On Vercel, `npm run build` refreshes `data/apps.json` (falling back safely to the committed snapshot if GitHub API is unreachable) and outputs the static bundle to `dist/`.
4. If `data/apps.json` has not been synced yet on first local open, the browser automatically offers a live GitHub fetch fallback.

## Commands

```bash
npm run sync   # Fetch latest APK releases from GitHub -> data/apps.json
npm run dev    # Start local static server at http://localhost:3000
npm run build  # Sync + build clean static output into dist/
npm test       # Run unit tests
```

## Optional Overrides

Add entries under `"overrides"` in `rstore.overrides.json` keyed by repository name to customize `name`, `category` (`utilities`, `productivity`, `media`, `developer`, `games`), `description`, `tags`, `image`, or set `"hidden": true`.
