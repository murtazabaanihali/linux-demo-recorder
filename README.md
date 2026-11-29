<!-- This is an independent fork; keep upstream attribution visible. -->
<p align="center">
  <img src="public/app-icons/linux-demo-recorder.svg" width="80" height="80" alt="Linux Demo Recorder icon">
</p>

# Linux Demo Recorder

**Record, edit, and export product demos, tutorials, and walkthroughs on Linux.**

Linux Demo Recorder is an independent, Linux-focused build based on [Recordly](https://github.com/webadderallorg/Recordly). Maintained by [@murtazabaanihali](https://github.com/murtazabaanihali), it is both a showcase of Linux desktop engineering and an actively maintained open-source app. New features and fixes are added regularly. You can use it, build it, modify it, and share it under the [AGPL v3](LICENSE.md).

[Build from source](#build-from-source) · [Releases](https://github.com/murtazabaanihali/linux-demo-recorder/releases) · [Report an issue](https://github.com/murtazabaanihali/linux-demo-recorder/issues/new/choose) · [简体中文](README.zh-CN.md)

## What you can make

- **Record** a display or window, with optional microphone audio, system audio where supported, and a webcam overlay.
- **Edit** in a timeline: trim clips, change playback speed, add annotations, crop the frame, and highlight actions with manual or suggested zooms.
- **Style and export** with cursor effects, backgrounds, padding, and shadows. In the editor, use **Scene → Frame → Screen border** or **Webcam → Webcam border** to set each border’s color and thickness. Under **Webcam → Image adjustments**, change brightness, contrast, saturation, or sharpness and see the result immediately, even while paused. **Reset image** restores the original look without changing the crop, position, or border. These edits don’t modify the recorded footage and are included in MP4 and GIF exports. Save your work as a `.recordly` project.

## What this fork changes

| Area | Custom work |
| --- | --- |
| Hyprland cursor tracking | Reads pointer positions directly from Hyprland so the editor's cursor overlay can follow native Wayland windows, not just XWayland surfaces. |
| Recording sync | Starts cursor timing from the browser recorder's startup event and preserves buffered audio time during startup. |
| Recording controls | Allows Linux compositors to resize the floating recording panel. |
| WebM/VP9 export | Handles recordings with incomplete VP9 codec metadata in both export decode paths. |
| Local workflow | Record, edit, transcribe, and export on your machine. No account, onboarding, or cloud setup. |

See [Hyprland cursor capture](docs/hyprland-cursor-capture.md) for implementation details and a manual verification checklist.

## Privacy and network use

Recordings, projects, captions, and exports stay on your computer. There is no sign-in, hosted sharing, or remote diagnostics. No `.env` file is needed.

The app checks GitHub for updates. If you choose **Download model** for captions, the app downloads the Whisper model; transcription itself runs locally. You can also select a model file you already have. Capture, editing, and export work offline. Use local media files and system fonts; remote media and Google Fonts imports aren't loaded.

## Build from source

Use Node.js 22 and npm. On Ubuntu/Debian, install the native build tools and X11 development headers first:

```bash
sudo apt update
sudo apt install build-essential cmake libx11-dev libxt-dev libxtst-dev \
  libxkbfile-dev libxi-dev libxrandr-dev libxinerama-dev
```

Then clone and run:

```bash
git clone https://github.com/murtazabaanihali/linux-demo-recorder.git
cd linux-demo-recorder
npm ci
npm run dev
```

To build a local Linux AppImage:

```bash
npm run build:linux
```

Look for the AppImage under `release/`. Start with a source build if no binary has been published on this project's Releases page. Recordly's upstream downloads and AUR packages do not contain this fork's changes.

## Linux compatibility

- **X11:** Choose a display or window from the app's source list.
- **Wayland:** Recording opens the system capture picker. Your session needs PipeWire and a working screen-cast portal backend for your compositor. System audio availability depends on the session and capture source.
- **Hyprland:** Launch from your Hyprland session so the app can find the compositor socket. The custom backend tracks pointer position, but it does not add native Wayland click or cursor-shape tracking. Start with a single full-display capture before trying mixed-scale displays or window capture.
- **Cursor visibility:** Electron capture on Linux may include the real cursor. If both cursors appear, disable the editor's styled cursor overlay.

Linux is the target of this fork. The source retains upstream Windows and macOS code, but this project does not ship or support those builds.

## Contribute

Issues and pull requests are welcome. Linux capture, export reliability, and testing on more desktop environments are especially useful. For a capture or export bug, include your distro, X11 or Wayland session, compositor, and steps to reproduce. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Linux release process](RELEASING.md).

## License and credits

[GNU Affero General Public License v3](LICENSE.md). Upstream copyright and [third-party notices](THIRD_PARTY_NOTICES.md) are preserved.

Based on [Recordly](https://github.com/webadderallorg/Recordly), created by [webadderall](https://github.com/webadderall), which began as a fork of [OpenScreen](https://github.com/siddharthvaddem/openscreen) by Siddharth Vaddem. Linux Demo Recorder is not an official Recordly distribution.
