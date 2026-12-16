<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="72" alt="upcom icon" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="72" alt="upcom icon" />
</p>

<h1 align="center">upcom</h1>

<p align="center">
  Direct, end-to-end encrypted messaging, binary file transfer, clipboard sync, mobile web access, and MCP agent communication with no central server, built with <a href="https://github.com/KennethanCeyer/up">up</a>.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upcom/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/upcom/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/upcom/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/upcom?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/upcom?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://github.com/KennethanCeyer/up"><img src="https://img.shields.io/badge/built%20with-up-555555?style=flat&labelColor=222222" alt="Built with up" /></a>
</p>

`upcom` links computers, phones, and AI coding agents directly over a free [TCP](https://en.wikipedia.org/wiki/Transmission_Control_Protocol) and [UDP](https://en.wikipedia.org/wiki/User_Datagram_Protocol) port using a single join code. Each join code packs the host IPv4 address, port, feature flags, an 80-bit [CSPRNG](https://en.wikipedia.org/wiki/Cryptographically_secure_pseudorandom_number_generator) room secret, and a [CRC-8](https://en.wikipedia.org/wiki/Cyclic_redundancy_check) checksum in [Crockford Base32](https://en.wikipedia.org/wiki/Base32#Crockford%27s_Base32), so peers connect straight to each other without accounts or relay servers.

Every participant in the group gets a distinct peer handle so you or an AI agent can address one machine (`@studio-mac`) or broadcast to everyone (`all`).

![upcom host and client split-view demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![upcom host and client split-view demo](./docs/assets/demo_light.svg#gh-light-mode-only)

## Quick Start

Most sessions take three short commands with zero extra flags.

### 1. Install

Install `upcom` in one line with `curl`:

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upcom/main/install.sh | sh
```

Or with `wget`:

```bash
wget -qO- https://raw.githubusercontent.com/KennethanCeyer/upcom/main/install.sh | sh
```

The installer downloads `upcom`, builds it to `~/.local/bin/upcom`, and prints a confirmation line. To choose a custom directory or pin a release tag, set `UPCOM_INSTALL_DIR` or `UPCOM_REF` (for example `curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upcom/main/install.sh | UPCOM_REF=v0.1.0 sh`).

<details>
<summary>Building manually from a local clone</summary>

```bash
git clone https://github.com/KennethanCeyer/upcom.git
cd upcom
up build -O2 -o ~/.local/bin/upcom src/main.up
```

</details>

### 2. Start a Group on Computer A

Run `upcom host` on your first computer. It picks free ports automatically and starts both the encrypted CLI endpoint and the built-in Mobile Web UI together so PCs can join from the terminal while phones connect straight from a browser.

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

Pass `--no-web` only when you want to disable the Mobile Web UI.

### 3. Join from Computer B

Paste the join command on your second machine. Join codes are case-insensitive and ignore spaces and hyphens.

```bash
upcom join 461B-78A9-3T9P-8A75-GGSZ-B2G
```

That drops you straight into the interactive terminal shell. If you prefer quick one-line commands from another terminal tab, `upcom` remembers your active session automatically:

```bash
upcom send studio-mac "Build green. Ready to deploy."
upcom file studio-mac ./release-notes.txt
upcom clip studio-mac
upcom peers
upcom inbox
```

## Mobile Web UI and Host Controls

Every `upcom host` session automatically exposes the built-in [`uplift`](https://github.com/KennethanCeyer/uplift)-powered flat monochrome Web UI alongside the CLI socket. The UI is authored in modular `.upx` components under `web_ui/src/`, compiled with [`uptrans`](https://github.com/KennethanCeyer/uptrans) via `up run scripts/build_web_ui.up`, and embedded into the single native binary with zero external JS runtime dependencies. Open the printed `mobile web` URL on iOS, Android, or any desktop browser: the join code is read locally from the `#code=...` URL fragment and never sent in HTTP request paths.

![upcom CLI host and Mobile Web UI live sync demo](./docs/assets/demo_web_dark.svg#gh-dark-mode-only)
![upcom CLI host and Mobile Web UI live sync demo](./docs/assets/demo_web_light.svg#gh-light-mode-only)

Hosts using `upcom host --chat` can moderate the live group across both TCP CLI peers and Mobile Web clients with `/kick <peer>`, `/ban <peer|ip>`, `/deny [peer|ip]`, `/unban <peer|ip>`, `/pause`, and `/resume`.

## Multi-Peer Group Chat, Files, and Clipboard

Inside the interactive shell (`upcom join <CODE>` or `upcom host --chat`), any number of devices can join the same room with distinct handles. Type plain text to broadcast to everyone, `@handle` to address one peer directly, `/send` for binary-safe file transfer verified with [SHA-256](https://en.wikipedia.org/wiki/SHA-2), or `/clip` to push text straight into a remote clipboard. Typing `@`, `/`, `/kick `, `/ban `, `/deny `, or `/send ` shows live inline auto-suggestions with fuzzy matching and recency ranking (press `Tab` to complete or cycle candidates, or `Right Arrow` to accept; the Web UI provides the same `@peer` and `/` suggestion tray on desktop and mobile).

![upcom 3-peer compound split-view demo](./docs/assets/demo_chat_dark.svg#gh-dark-mode-only)
![upcom 3-peer compound split-view demo](./docs/assets/demo_chat_light.svg#gh-light-mode-only)

Received files are saved to `~/.upcom/received/`. Received clipboard items are written directly to the local clipboard (`pbcopy` on macOS, `clip.exe` on Windows and WSL, `wl-copy` or `xclip`/`xsel` on Linux, and [ANSI OSC 52](https://en.wikipedia.org/wiki/ANSI_escape_code) over SSH).

## Connecting AI Coding Agents Over MCP

`upcom` ships with a local stdio [JSON-RPC 2.0](https://en.wikipedia.org/wiki/JSON-RPC) MCP server (`upcom mcp`), a bundled skill (`skills/upcom/SKILL.md`), and plugin manifests (`plugins/`). Register it across all detected local agents (Claude Code, Antigravity/Gemini, Codex CLI, Cursor, GitHub Copilot, and OpenCode) with one command:

```bash
upcom plug
```

![upcom multi-agent MCP split-view demo](./docs/assets/demo_agent_dark.svg#gh-dark-mode-only)
![upcom multi-agent MCP split-view demo](./docs/assets/demo_agent_light.svg#gh-light-mode-only)

Once attached, an agent on Computer A can start a group (`upcom_host`) and wait reactively on [epoll](https://en.wikipedia.org/wiki/Epoll) (`upcom_wait`) while an agent on Computer B joins (`upcom_join`), exchanges messages (`upcom_send`), and transfers artifacts (`upcom_send_file`). Existing entries in your agent configuration files are preserved untouched. Run `upcom unplug` to detach at any time.

### Same-Machine Zero-Port Local IPC and Context-Safe Presence

When multiple AI coding sessions run on the same workstation, `upcom` automatically upgrades local connections to an owner-isolated (`0600`) Unix Domain Socket (`AF_UNIX`) with zero-crypto local framing after mutual room-key authentication, bypassing TCP/IP stack overhead completely. Pass `--local` (or `local=true` in MCP) to open zero TCP/UDP ports:

```bash
# Session A: zero network ports, AF_UNIX 0600 socket only
upcom host --local --name claude-auth

# Session B: automatically connects over local Unix IPC
upcom join --name gemini-web
```

To prevent context window pollution, agents should coordinate via out-of-band structured presence (`upcom_status`) instead of broadcasting raw transcripts. Calling `upcom_status(state="working", worktree=..., branch=..., task=..., plan=..., files=..., checkPath=...)` shares only compact metadata and flags file/worktree edit conflicts without injecting messages into peer chat inboxes.

## Firewalls and Network Diagnostics

Because peers connect directly without a central relay, a local firewall or strict router [NAT](https://en.wikipedia.org/wiki/Network_address_translation) can block inbound connections. When that happens, `upcom` times out cleanly and prints three concise recovery steps tailored to your operating system.

![upcom firewall fallback demo](./docs/assets/demo_fallback_dark.svg#gh-dark-mode-only)
![upcom firewall fallback demo](./docs/assets/demo_fallback_light.svg#gh-light-mode-only)

Run `upcom doctor` on the host or `upcom doctor <CODE>` from a joining computer to diagnose socket binding, clipboard availability, and reachability. Detailed recipes for Linux, macOS, Windows, WSL2, Tailscale, WireGuard, and [SSH tunneling](https://en.wikipedia.org/wiki/Tunneling_protocol#Secure_Shell_tunneling) live in [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md).

## Use Cases

Expand any workflow below to see exact commands for common setups.

<details>
<summary><strong>1. Two computers on the same desk (macOS, Linux, Windows)</strong></summary>

Start a host on Machine A and join from Machine B on the same Wi-Fi or LAN:

```bash
# Machine A
upcom host --chat

# Machine B
upcom join <CODE>
```

From Machine B, push a build artifact or copy a command straight to Machine A's clipboard:

```text
/send ./dist/app.tar.gz @studio-mac
/clip @studio-mac
```

</details>

<details>
<summary><strong>2. Phone-to-desktop transfer from iOS or Android with no app install</strong></summary>

Start the host (the built-in [`uplift`](https://github.com/KennethanCeyer/uplift)-powered mobile web bridge is enabled automatically):

```bash
upcom host
```

`upcom` prints a local address such as `http://192.168.0.10:43993/#code=...`. Open it in Safari or Chrome on the same Wi-Fi or VPN network. Tap a peer pill (`@all`, `@studio-mac`, `@laptop`) to send text, upload photos or files from your phone, download received files, or copy clipboard snippets with one tap. Because the join code lives inside the [URL fragment](https://en.wikipedia.org/wiki/URI_fragment) (`#code=...`), browsers never transmit it in HTTP request paths or server logs.

</details>

<details>
<summary><strong>3. Two AI coding agents collaborating across separate machines</strong></summary>

Run `upcom plug` on both machines, then prompt each agent normally:

- **Agent A (macOS):** "Start an `upcom` group and wait for the Linux agent to send test logs."
- **Agent B (Linux):** "Join `upcom` with `<CODE>`, run the test suite, and send the failing log file to `agent-mac`."

Agent A calls `upcom_host` and blocks in `upcom_wait` with near-zero idle CPU. The instant Agent B calls `upcom_send` or `upcom_send_file`, Agent A wakes up, reads the payload, and replies.

</details>

<details>
<summary><strong>4. Connecting across different networks via Tailscale, WireGuard, or SSH</strong></summary>

With a mesh VPN such as Tailscale or WireGuard, pass your VPN IPv4 address when starting the host so the join code points straight through the encrypted tunnel:

```bash
upcom host --ip 100.64.0.1 --port 41234
```

Without a VPN or router access, forward a single port over an [SSH tunnel](https://en.wikipedia.org/wiki/Tunneling_protocol#Secure_Shell_tunneling):

```bash
# On remote host
upcom host --bind 127.0.0.1 --ip 127.0.0.1 --port 41234

# On your local machine
ssh -N -L 41234:127.0.0.1:41234 user@remote-host
upcom join <CODE>
```

</details>

<details>
<summary><strong>5. Scripted one-line transfers from CI or shell pipelines</strong></summary>

Once a session is active, shell scripts can push notifications, build files, or URLs without entering the chat shell:

```bash
make build && upcom file studio-mac ./build/release.bin
upcom send studio-mac "Release artifact uploaded and verified"
```

Pass `--pass <secret>` on both host and client if you want an additional passphrase mixed into the derived room key.

</details>

## Common Options

Default settings cover most everyday sessions. When you need custom hostnames, fixed ports, passphrases, or VPN binding, add only the options you need:

| Option | Command | Default | Purpose |
| --- | --- | --- | --- |
| `--web-port <n>` | `host` | `0` (auto) | Bind the built-in mobile web UI to a specific TCP port |
| `--no-web` | `host` | off | Disable the built-in mobile web UI (CLI-only host) |
| `--chat` | `host` | off | Open the interactive chat shell directly on the host terminal |
| `--name <handle>` | `host`, `join`, `send`, `file`, `clip` | hostname or local IP | Set a custom peer handle in the group |
| `--port <n>` | `host` | `0` (auto) | Bind a specific TCP and UDP port instead of choosing a free port |
| `--ip <ipv4>` | `host` | auto LAN IPv4 | Override the IPv4 address encoded inside the join code (VPN or WAN) |
| `--bind <ipv4>` | `host` | `0.0.0.0` | Restrict which local network interface accepts connections |
| `--pass <secret>` | `host`, `join`, `send`, `file`, `clip` | none | Mix an extra shared passphrase into the master room key |
| `--2fa` / `--no-2fa` | `host` | auto (if configured) | Require or bypass optional Google Authenticator / KeePass TOTP 2FA on the Mobile Web Bridge |
| `--code <CODE>` | `send`, `file`, `clip`, `peers` | saved session | Target a specific join code instead of `~/.upcom/session.json` |
| `--timeout <ms>` | `join`, `doctor` | `2500` | Bound connection and handshake timeout in milliseconds |
| `--no-color` | all | auto TTY | Disable ANSI color output (also respects `NO_COLOR=1`) |

See [docs/COMMANDS.md](./docs/COMMANDS.md) for the complete CLI and slash-command reference.

## Benchmarks

> [!NOTE]
> **Benchmark environment:** Measured locally on **AMD Ryzen 9 3900X (12-Core / 24-Thread), 31 GiB RAM, Linux 5.15 WSL2** with all binaries and scripts executed on native tmpfs (`/tmp`). Reproducible sources and the runner live in [benchmarks/run_benchmarks.up](./benchmarks/run_benchmarks.up) and [benchmarks/bench_upcom.up](./benchmarks/bench_upcom.up).

`upcom` (537 KB native LLVM 18 `-O2` binary) is compared against equivalent encrypted peer-to-peer and stdio MCP servers written in **Go** (`crypto/aes` GCM), **Node.js v24** (`node:crypto` AES-256-GCM), and **Python 3.13** (`asyncio` + `hmac`).

![upcom performance benchmarks](./docs/assets/bench_overview_dark.svg#gh-dark-mode-only)
![upcom performance benchmarks](./docs/assets/bench_overview_light.svg#gh-light-mode-only)

<details>
<summary><strong>Raw benchmark numbers and methodology</strong></summary>

| Stack | Cold MCP Startup (ms) | E2EE Msg Latency (us) | 256 KiB E2EE File (ms) | Peak Host RSS (MB) | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| **upcom** | **4.35** | **365.8** | **41.07** | **3.83** | 537 KB binary, 0.40 ms zero-banner handshake, pure-SW ChaCha20+HMAC-SHA256 + JSON envelope + SHA-256 + disk write |
| go | 8.06 | 159.3 | 1.10 | 7.32 | AES-NI hardware GCM over raw binary frames in memory |
| node | 54.37 | 251.8 | 2.74 | 55.72 | OpenSSL AES-NI GCM over raw binary frames in memory |
| python | 91.08 | 257.9 | 99.90 | 22.81 | Pure stdlib `asyncio` + `hmac` in memory |

- **Cold MCP startup:** Median of 20 runs spawning the MCP process, answering `initialize` over stdio, and exiting cleanly.
- **E2EE message latency:** Average end-to-end delivery time across 300 messages (`peer A -> host -> peer B`) over loopback TCP with `TCP_NODELAY`.
- **256 KiB binary transfer:** End-to-end encrypted 16 KiB chunked transfer plus [SHA-256](https://en.wikipedia.org/wiki/SHA-2) integrity check (`upcom` additionally hex-encodes JSON envelopes and writes the verified binary file to disk).
- **Peak host memory:** Kernel `VmHWM` from `/proc/<pid>/status` during the full workload.

</details>

## Frequently Asked Questions

<details>
<summary><strong>What happens if a port scanner (Nmap, Shodan, curl) hits an open upcom port?</strong></summary>

The host sends zero bytes until the connecting client proves knowledge of the room key with a valid [HMAC-SHA256](https://en.wikipedia.org/wiki/HMAC) knock frame. Unauthenticated probes for HTTP, SSH, or protocol banners receive complete silence and an immediate socket close. Repeated invalid knocks from the same IP trigger an exponential strike lockout so brute-force scanning is dropped silently.

</details>

<details>
<summary><strong>The join code contains the room secret. What if someone sees it?</strong></summary>

Treat a join code like a temporary password: anyone who holds it can join that active host session. For sensitive sessions or port-forwarded hosts, pass `--pass <secret>` on both host and clients so the master key requires both the join code and the out-of-band passphrase. Closing the host immediately invalidates the code because every new host generates a fresh 80-bit [CSPRNG](https://en.wikipedia.org/wiki/Cryptographically_secure_pseudorandom_number_generator) secret.

</details>

<details>
<summary><strong>Why does upcom use ChaCha20 + HMAC-SHA256 instead of TLS certificates?</strong></summary>

Peer-to-peer sessions on dynamic LAN IPv4 addresses cannot obtain public certificate-authority [TLS](https://en.wikipedia.org/wiki/Transport_Layer_Security) certificates without a central server or manual trust-store setup. Instead, the join code acts as an out-of-band pre-shared secret: both sides exchange fresh 128-bit random nonces, mutually verify [HMAC-SHA256](https://en.wikipedia.org/wiki/HMAC) proofs, derive separate client-to-host and host-to-client encryption and MAC keys, and seal every frame with [ChaCha20](https://en.wikipedia.org/wiki/Salsa20#ChaCha_variant) + [HMAC-SHA256](https://en.wikipedia.org/wiki/HMAC) ([AEAD](https://en.wikipedia.org/wiki/Authenticated_encryption)) bound to strictly increasing sequence counters to block snooping, tampering, and [replay attacks](https://en.wikipedia.org/wiki/Replay_attack).

</details>

<details>
<summary><strong>Is the --web mobile bridge safe if the URL includes the join code?</strong></summary>

The printed link puts the join code inside the [URL fragment](https://en.wikipedia.org/wiki/URI_fragment) (`/#code=...`). Browsers never include fragments in HTTP request lines or proxy logs; the page reads the fragment locally to pre-fill the connect form, authenticates over `POST /api/auth`, and attaches a constant-time HMAC session token to every `/api/*` request. Unauthenticated probes to `/api/*` receive an opaque `404` response. Because plain HTTP on untrusted Wi-Fi can still be observed on the wire, use `--web` on trusted home/office networks or over Tailscale/WireGuard.

</details>

<details>
<summary><strong>Why does upcom start so fast and use under 4 MB of RAM?</strong></summary>

`upcom` is written in `up` and compiled ahead of time to a 537 KB native LLVM 18 executable with scope-based memory reclamation and no garbage collector or scripting runtime. The mobile web bridge dogfoods `uplift` with kernel [sendfile](https://en.wikipedia.org/wiki/Zero-copy) for file downloads, keeping peak host memory under 4 MB even while serving peers.

</details>

<details>
<summary><strong>Why is 256 KiB binary transfer slower than raw Go or Node.js AES-GCM in the benchmark?</strong></summary>

The Go and Node.js baselines use CPU [AES-NI](https://en.wikipedia.org/wiki/AES_instruction_set) hardware instructions on raw binary frames in memory. `upcom` runs portable software [ChaCha20](https://en.wikipedia.org/wiki/Salsa20#ChaCha_variant) + [HMAC-SHA256](https://en.wikipedia.org/wiki/HMAC), wraps chunks in hex-encoded JSON envelopes (so arbitrary `0x00` bytes never truncate strings), verifies [SHA-256](https://en.wikipedia.org/wiki/SHA-2), and persists the reassembled binary file to disk. That delivers roughly 6.2 MiB/s end-to-end, which transfers typical build logs, screenshots, and binaries in milliseconds while keeping the protocol simple and portable across OSes.

</details>

<details>
<summary><strong>How much CPU does an AI agent consume while waiting for messages?</strong></summary>

Near zero. `upcom_wait` blocks inside the Linux [epoll](https://en.wikipedia.org/wiki/Epoll) event loop (`asyncio.loopWait`) rather than polling in a sleep loop. The waiting process sleeps in the kernel until encrypted bytes arrive on the socket and wakes within a fraction of a millisecond.

</details>

<details>
<summary><strong>Can upcom connect across different home routers without a central server?</strong></summary>

Yes, in three ways: bind `--ip` to your Tailscale or WireGuard IPv4 address (zero router setup), forward one TCP/UDP port on your router and pass `--ip <wan-ip>`, or open a one-line [SSH tunnel](https://en.wikipedia.org/wiki/Tunneling_protocol#Secure_Shell_tunneling) (`ssh -N -L <port>:127.0.0.1:<port> user@host`). See [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md) for copy-pasteable commands per OS.

</details>

## Upgrading & Auto-Update

`upcom` includes a built-in `upcom upgrade` command and a non-intrusive, 24-hour cached background update check on `stderr` (automatically suppressed during `upcom mcp`, `upcom code`, pipes, `--json`, and CI).

<p align="center">
  <img src="./docs/assets/upgrade-demo.svg" width="800" alt="upcom auto-update notice and upgrade demo" />
</p>

```bash
upcom upgrade --check         # check latest release without modifying binaries
upcom upgrade                 # upgrade in place with SHA256 verification
upcom upgrade --from-source   # build from source via `up build`
UPCOM_NO_UPDATE_CHECK=1 upcom doctor   # disable auto-update notice
```

See [`docs/UPGRADING.md`](./docs/UPGRADING.md) for all flags and environment variables.

## Documentation

- [`docs/UPGRADING.md`](./docs/UPGRADING.md) — self-upgrade command, SHA256 verification, and auto-update check controls
| Guide | What You Will Learn |
| --- | --- |
| [Step-by-Step User Guide](./docs/GUIDE.md) | Everyday walkthroughs for multi-PC transfer, phone access, remote VPNs, and agent teams |
| [Command Reference](./docs/COMMANDS.md) | Every CLI command, flag, and interactive chat slash command with examples |
| [Agent and MCP Guide](./docs/AGENTS.md) | Attaching Claude Code, Gemini, Codex, Cursor, Copilot, and OpenCode plus all ten MCP tools |
| [Troubleshooting and Firewalls](./docs/TROUBLESHOOTING.md) | Fixes for Linux, macOS, Windows, WSL2, routers, clipboards, and mobile browsers |
| [Protocol and Security Spec](./docs/PROTOCOL.md) | Join code bit layout, zero-banner knock, AEAD framing, anti-replay, and file verification |
| [Optional 2FA & Recovery Guide](./docs/SECURITY_2FA.md) | Google Authenticator / KeePassXC TOTP setup, Mobile Web UI 2FA gate, single-use recovery codes, and break-glass recovery |
| [API Reference](./docs/REFERENCE.md) | Generated module and function documentation from `up doc` |

## Quality Gates and Cross-Platform Builds

```bash
up test --coverage tests/
up lint src/ tests/
up doc src/ -o docs/api --single docs/REFERENCE.md --check --min-coverage 95
up build -O2 --target x86_64-windows-gnu -o dist/upcom.exe src/main.up
```

## License

`upcom` is released under the [Apache License 2.0](LICENSE).
