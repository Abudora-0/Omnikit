<div align="center">

# OmniKit

**A self-hostable web toolkit for images, PDFs, audio and text, with video and audio downloaders that run on your own server.**

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-worker-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![pnpm](https://img.shields.io/badge/pnpm-workspaces-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![License](https://img.shields.io/badge/license-All_rights_reserved-blue.svg)](#license)

[Live demo](https://omniikit.vercel.app/) · [Report a bug](https://github.com/Abudora-0/omnikit/issues)

English · [اردو](docs/i18n/README.ur.md) · [हिन्दी](docs/i18n/README.hi.md) · [简体中文](docs/i18n/README.zh-CN.md) · [Español](docs/i18n/README.es.md) · [Français](docs/i18n/README.fr.md) · [العربية](docs/i18n/README.ar.md)

</div>

---

## Overview

OmniKit puts 46 tools in one Next.js app. 45 of them work today; Unlock PDF is marked as coming soon. Most run in your browser or in memory on the server, with nothing written to disk, so they deploy to Vercel without extra services. The downloaders and the server-side background remover need a Python worker, which you run yourself.

| Group | Tools |
|---|---|
| Images | Convert, resize, compress, crop, rotate, flip, grayscale, blur, watermark, strip metadata, adjust color, remove backgrounds, erase watermarks |
| PDF | Merge, split, rotate, delete or reorder pages, images to PDF, page numbers, watermark, extract text, PDF to images, compress, repair |
| Audio | Convert to MP3 or WAV, remove noise from speech, clean up voice recordings |
| Utilities | QR codes, hashing, JSON formatting, URL and Base64 encoding, color conversion, JWT decoding, regex testing, Markdown preview |
| Downloaders (self-hosted) | YouTube, Instagram, TikTok, Twitter/X, Reddit, Spotify and MP3 extraction, using `yt-dlp` and `spotdl` |

The audio tools take files up to 100 MB and 30 minutes. The noise remover is made for speech, so music comes out wrong.

Two limits of the PDF tools are worth knowing. Compress PDF shrinks the JPEG images inside a file, so a PDF that is mostly text will not get smaller. The PDF tools refuse password-protected files; save a copy without the password first.

## How the tools run

Sync tools (most image and PDF tools) run in one API route. The file is read into memory, processed with Sharp or pdf-lib, and streamed back.

Browser tools (JSON formatter, PDF to images, background remover, audio tools, the text utilities) run with JavaScript and WebAssembly, and the file never leaves your machine.

Async tools (downloaders, server-side background removal) create a job that the Python worker picks up. The page polls for progress and downloads the result when it is ready.

```
User → Next.js (apps/web)
         ├── Sync tools    → API route → Sharp / pdf-lib (in memory, streamed back)
         ├── Browser tools → run in the browser
         └── Async tools   → API route → Redis or file queue → Python worker (services/worker)
```

## Tech stack

Next.js 15 (App Router), TypeScript, Tailwind CSS, Framer Motion and TanStack Query in the web app. Sharp, pdf-lib and pdfjs-dist for images and PDFs. The Web Audio API, [RNNoise](https://github.com/jitsi/rnnoise-wasm) and [lamejs](https://github.com/shijinyu/lamejs) for audio. Python, FastAPI, `yt-dlp`, `spotdl`, `rembg` and ffmpeg in the worker. Redis or a file-based queue. pnpm workspaces.

## Quick start

### Vercel (image, PDF, audio and utility tools)

1. [Import this repo into Vercel](https://vercel.com/new)
2. Set Root Directory to `apps/web`
3. Leave `NEXT_PUBLIC_ENABLE_DOWNLOADS` unset
4. Set `MAX_FILE_SIZE_MB=4` (serverless request size limit)
5. Deploy. No database or worker is needed.

### Docker (every tool, on your own server)

```bash
git clone https://github.com/Abudora-0/omnikit.git
cd omnikit
cp .env.example .env
touch services/worker/cookies.txt
```

Open `.env` and set `ACCESS_PASSWORD`, then start it:

```bash
docker compose up -d --build
```

Open [http://localhost:3000](http://localhost:3000).

On a server with about 1 GB of RAM, set `NEXT_PUBLIC_ENABLE_HEAVY_WORKER_TOOLS=0` before building. This hides the server-side background remover. The browser version and the downloaders still work.

### Local development

For the downloaders, put `NEXT_PUBLIC_ENABLE_DOWNLOADS=1` in `apps/web/.env.local`, then run:

```bash
pnpm install
pnpm dev
```

Then start the worker in a second terminal (Windows shown):

```bash
cd services/worker
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python worker.py
```

With `USE_FILE_QUEUE=true` you don't need Redis. Video merging and MP3 extraction need `ffmpeg`, which the Docker image already includes.

## Protecting your server

Set `ACCESS_PASSWORD` on any server other people can reach. It locks the downloaders, the background remover and the job list behind a password. Ten wrong attempts block further tries for 15 minutes. If the variable is empty, anyone who finds the address can use your server and see every job on it.

On a server that already runs OmniKit with Docker, pull the latest code and run `bash scripts/secure-server.sh`. It asks for a password, saves it in `.env` and restarts the containers.

Put the server behind HTTPS. Over plain HTTP the password travels unencrypted.

The worker only accepts `http` and `https` links whose host resolves to a public address, and Redis listens on the local machine only.

## Downloaders and public hosting

The downloaders are left out of the public site. They need a long-running process, and Vercel's fair use rules don't allow proxies or scrapers, so they only run on your own server.

## Cookies for sign-in protected content

YouTube bot checks, Instagram reels and stories, and age-restricted posts on X need a signed-in session.

1. Sign in to those sites in your browser.
2. Export your cookies as a Netscape `cookies.txt` file with a browser extension such as "Get cookies.txt LOCALLY".
3. Save it as `services/worker/cookies.txt`. It is gitignored; never commit it.
4. Set `COOKIES_FILE=/app/cookies.txt` (Docker) or the full local path.
5. Restart the worker (`docker compose restart worker`).

A cookie file gives access to your accounts, so keep it only on a machine you control. YouTube rotates cookies often. When a downloader that used to work starts asking you to sign in, export the file again.

To copy a new file to a remote server:

```bash
scp -i path/to/ssh-key path/to/cookies.txt user@your-server:~/omnikit/services/worker/cookies.txt
```

Without a cookie file, `COOKIES_FROM_BROWSER=firefox` reads them from a browser on the same machine as the worker.

## Legal note

The downloaders are for personal use. Downloading from YouTube, Instagram, TikTok, Twitter/X, Reddit or Spotify may break those sites' terms of service or copyright law, and you are responsible for how you use them.

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_ENABLE_DOWNLOADS` | unset | `1` turns on the downloaders and other worker tools |
| `NEXT_PUBLIC_ENABLE_HEAVY_WORKER_TOOLS` | `1` | `0` hides the server-side background remover |
| `ACCESS_PASSWORD` | unset | Password for the worker tools and job list |
| `MAX_FILE_SIZE_MB` | `100` | Upload size limit (`4` on Vercel) |
| `USE_FILE_QUEUE` | `false` | Use a file-based queue instead of Redis |
| `REDIS_URL` | `redis://127.0.0.1:6379/0` | Redis connection |
| `STORAGE_DIR` / `STORAGE_PATH` | `./data/storage` | Where job uploads and results are kept |
| `MAX_CONCURRENT_JOBS` | `2` | Worker concurrency |
| `JOB_TTL_HOURS` | `24` | How long job files are kept |
| `COOKIES_FILE` | unset | Path to a Netscape `cookies.txt` |
| `COOKIES_FROM_BROWSER` | unset | Browser to read cookies from |

See [`.env.example`](.env.example) for comments on each.

## Project structure

```
omnikit/
├── apps/web/              Next.js frontend and API routes
├── packages/shared/       Tool registry, types, feature flags
├── services/worker/       Python worker (downloaders, background removal)
├── docker-compose.yml
└── .env.example
```

## Troubleshooting

- Jobs stay pending: check that the worker is running, and that Redis is up or `USE_FILE_QUEUE=true` is set.
- YouTube asks you to sign in: export your cookies again.
- "Requested format not available": `yt-dlp` needs a JavaScript runtime such as Deno. The Docker image has it.
- Spotify fails: `spotdl` breaks when Spotify changes its API. Check ffmpeg and try a direct track link.
- Background removal is slow the first time: it downloads the model once.

## License

© 2026 Muhammad Abdullah. All rights reserved. You may read the code and run it for your own use. Publishing or selling it needs written permission. See [LICENSE](LICENSE).
