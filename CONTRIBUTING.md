# Contributing

Issues and pull requests are welcome.

1. `bun install`
2. Make your change with a test in `test/`.
3. `bun test && bun run typecheck && bun run build`

Releases are cut by maintainers: bump `version` in `package.json`, merge, then push a matching `v*` tag. GitHub Actions publishes to npm with provenance.
