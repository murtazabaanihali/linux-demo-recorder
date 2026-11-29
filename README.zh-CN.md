# Linux Demo Recorder

[English](README.md)

Linux Demo Recorder 是基于 [Recordly](https://github.com/webadderallorg/Recordly) 的独立 Linux 版本，由 [@murtazabaanihali](https://github.com/murtazabaanihali) 维护。它可以录制和编辑产品演示、教程和操作指南，并导出 MP4 或 GIF。

本版本改进了 Hyprland 下的光标位置追踪、录制启动时的音视频同步、Linux 浮动录制面板的调整大小行为，以及部分 VP9/WebM 录制的导出兼容性。录制、编辑、字幕生成和导出都在本机进行，无需登录、首次设置流程或配置环境变量。应用会检查 GitHub 更新；只有在主动选择下载 Whisper 模型时才会联网获取模型，转录始终在本机完成。

请参阅[英文 README](README.md#build-from-source)获取构建步骤及 Linux 兼容性说明。

- [发布版本](https://github.com/murtazabaanihali/linux-demo-recorder/releases)
- [报告问题](https://github.com/murtazabaanihali/linux-demo-recorder/issues/new/choose)
- [贡献指南](CONTRIBUTING.md)

本项目以 [AGPL v3](LICENSE.md) 发布，保留 Recordly 和 [OpenScreen](https://github.com/siddharthvaddem/openscreen) 的上游署名。它不是 Recordly 的官方发行版。
