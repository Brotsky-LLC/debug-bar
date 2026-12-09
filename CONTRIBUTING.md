# Contributing

Issues and pull requests are welcome.

1. `bun install`
2. Make your change with a test in `test/`.
3. `bun test && bun run typecheck && bun run build`

Releases: bump `version` in `package.json` in your pull request. When it merges to `main`, GitHub Actions publishes that version to npm with provenance (trusted publishing, no token). Merges that leave the version alone publish nothing.
