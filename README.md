<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="72" alt="upcom icon" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="72" alt="upcom icon" />
</p>

<h1 align="center">upcom</h1>

<p align="center">
  Direct, end-to-end encrypted messaging, file transfer, clipboard sync, mobile web bridge, and MCP agent communication with no central server.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upcom/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/upcom/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/upcom/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/upcom?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/upcom?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://upcom.uplang.dev"><img src="https://img.shields.io/badge/docs-upcom.uplang.dev-555555?style=flat&labelColor=222222" alt="Docs" /></a>
</p>

![upcom host and client split-view demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![upcom host and client split-view demo](./docs/assets/demo_light.svg#gh-light-mode-only)

`upcom` connects computers, phones, and AI coding agents directly over a single join code with no accounts or relay servers. Every session uses RFC 8439 ChaCha20-Poly1305 binary AEAD framing (with backwards-compatible v1 fallback), sends zero bytes to unauthenticated port scanners, supports multiplexed logical channels (`--channel`) and resumable 64 KiB chunked file transfers, and opens a built-in Mobile Web UI automatically so phones can join from any browser.

## Install

Install the prebuilt release binary (SHA-256 verified, with automatic source fallback if your platform has no prebuilt archive):

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upcom/main/install.sh | sh
```

Or download a release archive directly from [GitHub Releases](https://github.com/KennethanCeyer/upcom/releases).

<details>
<summary>Other install options (wget, pin version, self-upgrade, build from source)</summary>

Install with `wget`, pin a release version, or upgrade later (see [`docs/UPGRADING.md`](./docs/UPGRADING.md)):

```bash
wget -qO- https://raw.githubusercontent.com/KennethanCeyer/upcom/main/install.sh | sh
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upcom/main/install.sh | UPCOM_VERSION=latest sh
upcom upgrade
```

Build manually from source with standalone [`up v0.5.11`](https://uplang.dev) (no external C/Zig compiler required; pinned in `upkg.toml` via `[toolchain] up = "0.5.11"`):

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/up/v0.5.11/install.sh | UP_VERSION=0.5.11 sh
git clone https://github.com/KennethanCeyer/uplift.git
git clone https://github.com/KennethanCeyer/upcom.git
cd upcom
up build -O2 -o ~/.local/bin/upcom src/main.up
```

</details>

## Quick Start

Start a host on your first computer. It picks free ports automatically and prints both a terminal join command and a local Mobile Web UI link:

```bash
upcom host
```

```text
upcom host studio-mac ready
────────────────────────────────────────────────────
  code        461B-78A9-3T9P-8A75-GGSZ-B2G
  join        upcom join 461B-78A9-3T9P-8A75-GGSZ-B2G
  mobile web  http://192.168.0.10:43993/#code=461B-78A9-3T9P-8A75-GGSZ-B2G
```

Join from a second computer (join codes are case-insensitive and ignore spaces or hyphens):

```bash
upcom join 461B-78A9-3T9P-8A75-GGSZ-B2G
```

Or send one-line messages, files, and clipboard items from another terminal tab using the saved active session:

```bash
upcom send studio-mac "Build green. Ready to deploy."
upcom file studio-mac ./release-notes.txt
upcom clip studio-mac
upcom peers
```

## Key Features

- **Built-in Mobile Web UI:** Open the printed `mobile web` URL on iOS, Android, or desktop to chat, transfer files, and copy clipboard items with no app install. The join code stays inside the `#code=...` URL fragment and never appears in HTTP request paths. Pass `--no-web` for a CLI-only host, or `--2fa` to require TOTP verification.
- **Multi-peer chat, multiplexed channels, resumable files, and clipboard:** Address one device (`@studio-mac`) or everyone (`all`), route traffic across named logical channels (`--channel build`), transfer SHA-256 verified binary files in 64 KiB E2EE streaming chunks with chunk-level resume (`--resume-id` / `--chunks`), and push text directly to a remote clipboard (`/clip`).
- **AI coding agent integration over MCP:** Run `upcom plug` to attach the local stdio MCP server (`upcom mcp`) across Claude Code, Gemini, Codex, Cursor, Copilot, and OpenCode. Use `--local` for zero-port owner-only (`0600`) Unix Domain Socket IPC between agents on the same machine.
- **Network diagnostics and VPN/SSH support:** Run `upcom doctor` (or `upcom doctor --json` for scripts/CI) to check ports, protocol capabilities, clipboards, and reachability, or connect across routers via `--ip <tailscale-ip>` or an SSH tunnel.

![upcom CLI host and Mobile Web UI live sync demo](./docs/assets/demo_web_dark.svg#gh-dark-mode-only)
![upcom CLI host and Mobile Web UI live sync demo](./docs/assets/demo_web_light.svg#gh-light-mode-only)

![upcom multi-agent MCP split-view demo](./docs/assets/demo_agent_dark.svg#gh-dark-mode-only)
![upcom multi-agent MCP split-view demo](./docs/assets/demo_agent_light.svg#gh-light-mode-only)

## Benchmarks

Measured on an isolated **GCP `n2-standard-8` (Intel Ice Lake Xeon @ 2.60 GHz, 8 vCPU, 31.3 GiB RAM, Ubuntu 24.04 LTS, OS page caches dropped; [run 50415179872](https://github.com/KennethanCeyer/up/actions/runs/50415179872))** comparing `upcom` (`up 0.4.1 -O2`, real E2EE RFC 8439 ChaCha20-Poly1305 over loopback TCP with `UPCOM_DISABLE_IPC=1`) against equivalent encrypted P2P and stdio MCP servers in Rust (`rustc -O` portable ChaCha20 + HMAC-SHA256), Go (AES-NI GCM), Node.js v24 (AES-NI GCM), and Python 3 (reproducible sources in [`benchmarks/`](./benchmarks/)):

![upcom performance benchmarks](./docs/assets/bench_overview_dark.svg#gh-dark-mode-only)
![upcom performance benchmarks](./docs/assets/bench_overview_light.svg#gh-light-mode-only)

<details>
<summary>Full measured results table on GCP n2-standard-8 (lower is better)</summary>

| Stack | Cold MCP Startup (ms) | E2EE Msg Latency (us) | 256 KiB E2EE File (ms) | Peak Host RSS (MB) | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| **`upcom` (`-O2`)** | **0.97** | **24.5** | **0.88** | **2.30** | **#1 in all 4 metrics**: RFC 8439 ChaCha20-Poly1305 binary AEAD, 64 KiB streaming E2EE + concurrent SHA-256 + disk I/O (~284 MiB/s) |
| Rust (`rustc -O`) | 1.04 | 30.3 | 7.11 | 2.46 | Portable SW ChaCha20 + HMAC-SHA256 over raw binary frames in memory |
| Go (`crypto/aes` GCM) | 1.73 | 32.8 | 1.05 | 5.41 | CPU AES-NI hardware GCM over raw binary frames in memory |
| Node.js v24 (`node:crypto`) | 34.07 | 143.2 | 2.44 | 55.17 | OpenSSL AES-NI GCM over raw binary frames in memory |
| Python 3 (`asyncio`) | 59.78 | 79.0 | 67.30 | 21.10 | Pure stdlib asyncio + hmac in memory |

</details>

## Documentation

| Guide | What it covers |
| --- | --- |
| [User Guide](./docs/GUIDE.md) | Multi-PC transfers, phone access, Tailscale/WireGuard, SSH tunnels, and agent teams |
| [Command Reference](./docs/COMMANDS.md) | Every CLI subcommand, flag, and interactive slash command |
| [Agent & MCP Guide](./docs/AGENTS.md) | Attaching coding agents (`upcom plug`) and all MCP tools |
| [Troubleshooting & Firewalls](./docs/TROUBLESHOOTING.md) | OS firewall rules, WSL2, routers, and clipboard diagnostics |
| [Protocol & Security](./docs/PROTOCOL.md) | Join code layout, zero-banner knock, AEAD framing, and anti-replay |
| [Optional 2FA & Recovery](./docs/SECURITY_2FA.md) | Google Authenticator / KeePassXC TOTP 2FA and single-use recovery codes |
| [Upgrading & Auto-Update](./docs/UPGRADING.md) | `upcom upgrade`, SHA-256 verification, and update-check controls |
| [API Reference](./docs/REFERENCE.md) | Generated module and function reference |

## License

Released under the [Apache License 2.0](./LICENSE).
