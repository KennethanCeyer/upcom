<p align="center">
  <img src="./docs/assets/logo_dark.svg#gh-dark-mode-only" width="440" alt="upcom logo" />
  <img src="./docs/assets/logo_light.svg#gh-light-mode-only" width="440" alt="upcom logo" />
</p>

<p align="center">
  End-to-end encrypted, zero-server peer messaging, binary file transfer, clipboard sync, mobile web bridge, and MCP agent communication written in <a href="https://github.com/KennethanCeyer/up">up</a>.
</p>

<p align="center">
  <a href="https://github.com/KennethanCeyer/upcom/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/KennethanCeyer/upcom/ci.yml?branch=main&style=flat&label=CI&labelColor=222222" alt="CI" /></a>
  <a href="https://github.com/KennethanCeyer/upcom/releases"><img src="https://img.shields.io/github/v/release/KennethanCeyer/upcom?style=flat&label=release&labelColor=222222&color=555555" alt="Release" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/github/license/KennethanCeyer/upcom?style=flat&label=license&labelColor=222222&color=555555" alt="License" /></a>
  <a href="https://github.com/KennethanCeyer/up"><img src="https://img.shields.io/badge/built%20with-up-555555?style=flat&labelColor=222222" alt="Built with up" /></a>
</p>

`upcom` connects computers, mobile browsers, and AI coding agents directly over a free TCP and UDP port without routing data through a central relay server. One machine starts a group and prints a Short Friendly Code that encodes its IPv4 address, port, flags, 80-bit room secret, and [CRC-8](https://en.wikipedia.org/wiki/Cyclic_redundancy_check) checksum. Any peer that joins with that code receives a distinct handle so humans and AI agents can send targeted messages, transfer binary files with [SHA-256](https://en.wikipedia.org/wiki/SHA-2) verification, and push clipboard contents across machines.

![upcom demo](./docs/assets/demo_dark.svg#gh-dark-mode-only)
![upcom demo](./docs/assets/demo_light.svg#gh-light-mode-only)

## Installation

Install `upcom` with one command, or attach it directly to your AI coding agents as a local MCP server and skill.

### 1. Build and Install the Binary

Install `upcom` in one command with `curl` or `wget`. The installer fetches `KennethanCeyer/upcom` and its sibling [`uplift`](https://github.com/KennethanCeyer/uplift) dependency, compiles an optimized binary with [`up`](https://github.com/KennethanCeyer/up), and installs it to `~/.local/bin/upcom`.

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upcom/main/install.sh | sh
```

With `wget`:

```bash
wget -qO- https://raw.githubusercontent.com/KennethanCeyer/upcom/main/install.sh | sh
```

To choose a custom install directory or pin a release tag, set `UPCOM_INSTALL_DIR` or `UPCOM_REF` (for example `curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upcom/main/install.sh | UPCOM_REF=v0.1.0 sh`).

You can also clone `uplift` and `upcom` side by side and compile from source manually:

```bash
git clone https://github.com/KennethanCeyer/uplift.git
git clone https://github.com/KennethanCeyer/upcom.git
cd upcom
up build -O2 -o ~/.local/bin/upcom src/main.up
```

Once the binary is installed, verify local TCP binding, UDP probing, local IPv4 detection, and clipboard availability.

```bash
upcom doctor
```

### 2. Attach to AI Coding Agents

Register the bundled `upcom` skill and local `upcom mcp` [MCP](https://github.com/modelcontextprotocol/modelcontextprotocol) server across every detected agent ([Claude Code](https://github.com/anthropics/claude-code), Antigravity/[Gemini CLI](https://github.com/google-gemini/gemini-cli), [Codex CLI](https://github.com/openai/codex), [Cursor](https://cursor.com/), [GitHub Copilot](https://github.com/features/copilot), and [OpenCode](https://github.com/anomalyco/opencode)) without overwriting existing MCP servers.

```bash
upcom plug
```

To target a single agent or detach later, pass the agent identifier.

```bash
upcom plug claude
upcom unplug claude
```

See the [Agent and MCP Guide](./docs/AGENTS.md) for manual plugin manifests and all ten MCP tools.

## Hosting and Joining a Group

Start a group on any machine. `upcom` opens a free TCP port, binds an authenticated UDP probe socket, and prints a Short Friendly Code.

```bash
upcom host --name studio-mac --chat
```

On another computer, join the group with the printed code.

```bash
upcom join 4650-YW2D-0ATQ-D8N1-V6FF-A1R --name linux-box
```

Each joining machine receives a distinct handle (duplicate names are automatically disambiguated as `linux-box-2`, `linux-box-3`, and so on). Inside the interactive chat shell, type plain text to broadcast to everyone or target one peer directly.

```text
@linux-box run the integration suite on branch main
/send ./build/report.pdf @linux-box
/clip @linux-box
/peers
/doctor
/quit
```

If you prefer non-interactive one-line commands for scripts or quick transfers, send messages, files, or clipboard contents directly from the terminal.

```bash
upcom send linux-box "tests passed, ready to deploy"
upcom file linux-box ./dist/archive.tar.gz
upcom clip linux-box
upcom peers
upcom inbox
```

Every one-shot command reuses the last active session code stored under `~/.upcom/session.json`, or you can override it explicitly with `--code <code>`.

## Accessing from iOS and Android

Enable the built-in mobile web bridge when hosting so phones and tablets can join over any browser without installing a native app.

```bash
upcom host --name studio-mac --web
```

`upcom` serves the mobile interface using [`uplift`](https://github.com/KennethanCeyer/uplift) and prints a link carrying the join code in the URL fragment (`/#code=...`). Because URL fragments are never sent in HTTP request paths, the join code stays off proxy and server access logs while pre-filling the browser login form.

The mobile interface adapts automatically to Light and Dark themes, supports targeting specific peers (`@all`, `@studio-mac`, `@agent-a`), uploads and downloads binary files losslessly via zero-copy [`sendfile(2)`](https://man7.org/linux/man-pages/man2/sendfile.2.html), and syncs text with the [Web Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API).

## Security Model

Every peer connection protects data in transit and hides protocol metadata from port scanners.

- **Client-first silent drop:** When a TCP socket connects, the host sends zero bytes until the client presents a valid [HMAC-SHA256](https://en.wikipedia.org/wiki/HMAC) knock proving possession of the room key. Scanners sending HTTP probes, SSH banners, or invalid tags receive silence and an immediate close.
- **Per-IP rate limiting:** Repeated failed knocks trigger escalating silent lockouts per source IP address.
- **Mutual authentication and AEAD encryption:** After verifying the client knock in [constant time](https://en.wikipedia.org/wiki/Timing_attack), the host returns a signed welcome tag. Both sides derive separate directional keys (`c2s` and `s2c`) and wrap every frame in [ChaCha20](https://en.wikipedia.org/wiki/Salsa20#ChaCha_variant) plus HMAC-SHA256 [AEAD](https://en.wikipedia.org/wiki/Authenticated_encryption) bound to a strictly monotonic sequence counter to prevent replay and tampering.
- **Opaque web bridge endpoints:** Every `/api/*` endpoint on the optional mobile web bridge requires a constant-time verified HMAC session token and returns an opaque `404` for unauthenticated requests.

Read the full cryptographic and wire specification in [docs/PROTOCOL.md](./docs/PROTOCOL.md).

## Security and Limitations

> [!WARNING]
> **Unaudited experimental crypto and autonomous agent access.** `upcom` is built on the experimental `up` toolchain and has not undergone a formal third-party security or cryptographic audit.

Keep the following operational boundaries in mind when running `upcom`:

- **Transport and cryptographic scope:** While `upcom` uses ChaCha20 and HMAC-SHA256 authenticated encryption with client-first silent drop, do not rely on it alone for regulated or high-assurance secrets without an additional audited transport layer (such as WireGuard, Tailscale, or SSH tunneling).
- **Join code confidentiality:** Anyone who possesses a room's Short Friendly Code (and optional passphrase) can join and send messages or files. Share codes only over trusted channels, use `--passphrase` on shared networks, and close sessions when finished.
- **AI agent execution (`upcom mcp` / `upcom plug`):** Connected AI coding agents can autonomously send messages, transfer local files, and update clipboards. Agents can make mistakes or misinterpret prompts; supervise automated workflows and restrict access to sensitive files.
- **Environment responsibility and liability:** Security depends on your host firewall, router NAT configuration, file permissions, and operational management. `upcom` is provided as-is without warranty or liability for unintended data transfer, agent errors, or network exposure.

## Router and Firewall Fallbacks

If a direct connection cannot reach the host because of a local firewall or strict router [NAT](https://en.wikipedia.org/wiki/Network_address_translation), `upcom join` fails quickly after the bounded connect timeout instead of hanging, then prints three concise fallback steps tailored to your operating system:

1. Allow the host TCP port on the local firewall (`ufw`, macOS Firewall, or Windows `netsh`).
2. Forward the port on the router or host on a [WireGuard](https://github.com/WireGuard) or [Tailscale](https://github.com/tailscale/tailscale) address via `upcom host --ip <vpn-ip>`.
3. Open a single [SSH local port forward](https://en.wikipedia.org/wiki/Tunneling_protocol#Secure_Shell_tunneling) (`ssh -N -L <port>:127.0.0.1:<port> <user>@<host>`) and join `127.0.0.1`.

Run `upcom doctor <code>` at any time to verify reachability and display tailored guidance. Full platform steps are listed in [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md).

## Quality Gates and Cross-Platform Builds

Run tests with line coverage, static linting, reference documentation checks, and Windows [PE32+](https://en.wikipedia.org/wiki/Portable_Executable) cross-compilation directly through `up`.

```bash
up test --coverage tests/
up lint src/ tests/
up doc src/ -o docs/api --single docs/REFERENCE.md --check --min-coverage 95
up build -O2 --target x86_64-windows-gnu -o dist/upcom.exe src/main.up
```

## Documentation

| Document | Contents |
| --- | --- |
| [User and Architecture Guide](./docs/GUIDE.md) | Layered architecture, event-driven `asyncio` loop, and cross-platform design |
| [Protocol and Security Spec](./docs/PROTOCOL.md) | Short Friendly Code bit layout, zero-banner knock, E2EE AEAD, and file integrity |
| [Command Reference](./docs/COMMANDS.md) | Complete CLI flags and interactive chat slash commands |
| [Agent and MCP Guide](./docs/AGENTS.md) | All ten MCP tools, bundled skill, and multi-agent plugin integration |
| [Troubleshooting and Firewalls](./docs/TROUBLESHOOTING.md) | NAT, router, Windows/macOS/Linux firewall rules, and mobile setup |
| [API Reference](./docs/REFERENCE.md) | Auto-generated module and symbol reference from `up doc` |

## License

`upcom` is released under the [Apache License 2.0](LICENSE).
