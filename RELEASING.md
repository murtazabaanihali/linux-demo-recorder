# Releasing Linux Demo Recorder

This project supports Linux builds. Upstream macOS, Windows, Homebrew, and WinGet release workflows are not used to distribute this fork.

## Publish a stable release

Test recording, editing, and exporting on a Linux desktop before bumping the version. For a test build from GitHub Actions, run **Build Linux AppImage** manually and download its artifact; that workflow does not publish a release. See the [Hyprland verification checklist](docs/hyprland-cursor-capture.md) for capture changes.

To release, bump both manifests with npm and merge or push the commit to `main`:

```bash
npm version patch --no-git-tag-version  # Or use minor/major as appropriate.
git add package.json package-lock.json
git commit -m "Bump version for Linux release"
git push origin main
```

Do not push a tag yourself. **Publish stable Linux release** checks for a higher stable `X.Y.Z` version, runs lint and tests, builds the production x86-64 AppImage, and smoke-checks the packaged binaries. After all checks pass, it creates `vX.Y.Z` at the exact built commit and publishes the AppImage, `latest-linux.yml`, checksums, and any generated blockmaps. Ordinary pushes and prerelease version bumps do not publish stable updates.

The packaged updater points to this project's GitHub Releases, not upstream Recordly. Published versions and tags are not overwritten. If CI fails before publishing, fix the cause and rerun the release workflow, or cut a fresh version from the corrected commit. If an interrupted upload left a draft or tag, review it before retrying.
