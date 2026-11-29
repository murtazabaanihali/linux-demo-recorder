# Releasing Linux Demo Recorder

This project supports Linux builds. Upstream macOS, Windows, Homebrew, and WinGet release workflows are not used to distribute this fork.

1. Bump the version in `package.json` and `package-lock.json` and commit it.
2. Build and run the packaged smoke check on Linux:

   ```bash
   npm ci
   npm run build:linux
   npm run smoke:packaged-binaries
   npm run checksums:release -- SHA256SUMS-linux.txt
   ```

   You can also run the **Build Linux AppImage** workflow on the versioned commit to produce CI artifacts. It does not publish a release.
3. Try the AppImage on a Linux desktop: record, edit, save a project, and export a short MP4. Use Hyprland for the [cursor verification checklist](docs/hyprland-cursor-capture.md).
4. Publish a GitHub release tagged `vX.Y.Z` on the built commit. Attach the AppImage, matching `latest-linux.yml` and any generated blockmap, and `SHA256SUMS-linux.txt`. Include release notes and point to the matching source tag. Keep filenames unchanged so the updater metadata can find the artifacts.

The packaged updater points to this project's GitHub Releases, not upstream Recordly.
