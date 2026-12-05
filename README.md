# OurJDownloader

A Chrome/Firefox (Manifest V3) extension to send links to a running JDownloader instance via the
MyJDownloader API. Right-click links, images, or pages to collect them in a basket, then click a
device in the popup to send them. Supports Click'n'Load interception and auto light/dark theming.

Built with [WXT](https://wxt.dev) + Vue 3, tested with Vitest.

## Development

Requires Node 22 and npm.

```bash
npm install
npm run dev
```

`npm run dev:firefox` starts Firefox instead. `npm run check` runs type checks, Oxlint, the formatting check, the tests and `web-ext lint`.

## Release

Write the changes under `## Unreleased` in `CHANGES.md`, then run `npm run release -- <version>`. `npm run release -- --dry-run <version>` builds the packages into `output/` without committing anything.

The release packs a CRX (signed with `public.pem`, which must never be regenerated because the Chrome extension ID derives from it) and an unsigned XPI, writes `updates.xml` and `updates.json`, pushes the commit and tag and creates a GitHub release with both files. Installed copies update through these manifests.

## Setup

Open the extension's settings and enter your MyJDownloader email and password. Credentials are
stored locally and only sent to MyJDownloader.

The MyJDownloader API is documented in [`docs/`](docs/).
