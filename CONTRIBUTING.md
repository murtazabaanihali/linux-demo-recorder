# Contributing to Linux Demo Recorder

Bug fixes, features, documentation, and testing are welcome. This is an independent Linux-focused fork of [Recordly](https://github.com/webadderallorg/Recordly).

## Report a bug or request a feature

Use the [project issue tracker](https://github.com/murtazabaanihali/linux-demo-recorder/issues/new/choose). For Linux capture bugs, include your distro, desktop environment or compositor and version, X11 or Wayland session, and capture source. For export bugs, include the source codec if known and your export settings. Review logs and recordings for personal information before sharing them.

## Open a pull request

1. Fork this repository, clone your fork, and create a branch.
2. Follow the [source setup](README.md#build-from-source). Keep the change focused and add a regression test where practical.
3. Run `npm run typecheck`, `npm run lint`, and `npm test`. For capture changes, record, edit, and export a short clip in the affected Linux session.
4. Open a pull request against this project's `main`. Explain what changed and how you tested it, including your Linux environment for desktop changes.

Help is particularly useful with Wayland and X11 capture, mixed-scale displays, export reliability, and testing across Linux distributions.

Contributions are licensed under the [GNU Affero General Public License v3](LICENSE.md).
