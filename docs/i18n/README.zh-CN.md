# OmniKit

[English](../../README.md) · 简体中文

一套可自行部署的图片、PDF 和文本工具。视频和音频下载工具只在你自己的服务器上运行。

网站：[omniikit.vercel.app](https://omniikit.vercel.app)

这是简要译本，完整说明请看[英文 README](../../README.md)。

## 功能

- 共 46 个工具，目前可用 45 个。Unlock PDF 尚未完成。
- 调整图片尺寸、格式和颜色，去除背景。
- 合并、拆分、旋转和压缩 PDF。不接受带密码的文件。
- 在浏览器中将音频转为 MP3 或 WAV、去除人声背景噪音、优化语音录音。
- 二维码、JSON、Base64 等文本工具。
- 在自己的服务器上从 YouTube、Instagram、TikTok、X、Reddit 和 Spotify 下载。

## 部署到自己的服务器

```bash
git clone https://github.com/Abudora-0/omnikit.git
cd omnikit
cp .env.example .env
touch services/worker/cookies.txt
docker compose up -d --build
```

启动前请在 `.env` 中设置 `ACCESS_PASSWORD`，否则任何知道地址的人都能使用你的服务器。请在服务器前启用 HTTPS。

下载工具仅供个人使用，使用时可能违反相关网站的服务条款或版权法。

## 许可证

© 2026 Muhammad Abdullah。保留所有权利。你可以阅读代码并供个人使用运行。发布或出售需要书面许可。见 [LICENSE](../../LICENSE)。
