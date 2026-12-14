# User and Architecture Guide

`upcom` is structured as a layered native `up` application with zero external runtime dependencies beyond the sibling `uplift` web framework used for the optional mobile web bridge.

## Clean Architecture Layers

```mermaid
flowchart TD
    CLI["cli (commands, shell, ui)"] --> Session
    MCP["agent (mcp, plug)"] --> Session
    Web["web (uplift server, mobile UI)"] --> Session
    Session["session (hub, client, store)"] --> Transport["transport (tcp_peer, udp_probe)"]
    Session --> Transfer["transfer (files)"]
    Session --> Platform["platform (clipboard, firewall)"]
    Transport --> Core["core (code, crypto_e2ee, protocol)"]
    Transfer --> Core
    Web --> Core
```

Each layer depends strictly downward and can be tested in isolation without spawning external processes.

- **`src/core/`**: Pure deterministic logic for Short Friendly Code encoding (`code.up`), E2EE handshakes, ChaCha20+HMAC-SHA256 AEAD framing, anti-replay, and per-IP strike rate limiting (`crypto_e2ee.up`), plus wire envelope JSON serialization and peer handle disambiguation (`protocol.up`).
- **`src/transport/`**: Authenticated E2EE TCP client and server channels built on `up`'s `tcp` and `net` modules (`tcp_peer.up`) alongside signed UDP reachability probes built on `udp` (`udp_probe.up`).
- **`src/transfer/`**: Binary-safe chunked file reader and reassembler (`files.up`) using `file.readHex` and `file.writeHex` so files with embedded null bytes (`0x00`) transfer losslessly with SHA-256 verification and path-traversal sanitization.
- **`src/platform/`**: Cross-platform clipboard adapters (`clipboard.up` for macOS `pbcopy`, Linux `wl-copy`, `xclip`, `xsel`, Windows and WSL `clip.exe`, and OSC 52 fallback) and network reachability diagnostics with concise firewall fallback advice (`firewall.up`).
- **`src/session/`**: Event-driven `GroupHub` (`hub.up`) multiplexing TCP peers, UDP probes, and the optional `uplift` mobile web bridge on a single `asyncio` (`epoll`) event loop, paired with the reactive `GroupClient` (`client.up`) and local JSONL inbox/session store (`store.up`).
- **`src/web/`**: Mobile-first flat monochrome Web UI (`ui_html.up`) served over `uplift`'s zero-copy HTTP parser, router, and `sendfile(2)` response codec (`server.up`).
- **`src/agent/`**: Local stdio JSON-RPC 2.0 MCP server (`mcp.up`) and one-line multi-agent installer (`plug.up`).
- **`src/cli/`**: Minimal monochrome terminal helpers (`ui.up`), interactive chat shell (`shell.up`), and top-level CLI router (`commands.up`).

## Event-Driven Lightweight Scheduling

Both `GroupHub` and `GroupClient` avoid busy-wait polling loops. They register socket descriptors on `up`'s `asyncio` event loop (`asyncio.loopNew`, `asyncio.loopAdd`, `asyncio.loopWait`) and sleep inside the kernel until readable network events arrive or a bounded timeout elapses.

For AI agents connected through `upcom mcp`, `upcom_wait` blocks inside `asyncio.loopWait` until a remote message, file transfer completion, or clipboard event arrives, waking immediately with zero idle CPU usage.

## Cross-Platform Support

`upcom` compiles directly to native binaries for Linux, macOS, and Windows (`up build -O2 --target x86_64-windows-gnu -o dist/upcom.exe src/main.up`). For iOS and Android devices, enabling `--web` on the host exposes the monochrome mobile web UI on the local network or over a VPN address such as Tailscale or WireGuard.

Proceed to [Protocol and Security Spec](./PROTOCOL.md) for the exact wire format and cryptographic guarantees.
