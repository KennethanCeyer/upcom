# Step-by-Step User Guide

This guide walks through everyday `upcom` workflows from a user's perspective, starting with the simplest two-computer setup and expanding to mobile browsers, remote networks, and AI coding agents.

## 1. Your First Connection Between Two Computers

You do not need an account, a relay server, or a configuration file. Start `upcom` on one machine and join from the other.

### On Computer A (Host)

```bash
upcom host --chat
```

`upcom` picks a free port automatically and prints a join code:

```text
upcom host  studio-mac ready
────────────────────────────────────────────────────
  code        461B-78A9-3T9P-8A75-GGSZ-B2G
  join        upcom join 461B-78A9-3T9P-8A75-GGSZ-B2G
```

### On Computer B (Client)

Copy the `upcom join` line and run it on your second computer:

```bash
upcom join 461B-78A9-3T9P-8A75-GGSZ-B2G
```

Join codes use [Crockford Base32](https://en.wikipedia.org/wiki/Base32#Crockford%27s_Base32) and ignore case, spaces, and hyphens, so you can type them comfortably even when reading across desks.

![Interactive chat demo](./assets/demo_chat_dark.svg#gh-dark-mode-only)
![Interactive chat demo](./assets/demo_chat_light.svg#gh-light-mode-only)

### Everyday Chat, File, and Clipboard Actions

Once inside the interactive shell, every common action takes a short command:

- **Message everyone:** type your message and press Enter.
- **Message one machine:** `@studio-mac Build finished on main`.
- **Check who is in the group:** `/peers`.
- **Send any binary file:** `/send ./dist/app.bin @studio-mac`. Files are sent in 16 KiB encrypted chunks, verified with [SHA-256](https://en.wikipedia.org/wiki/SHA-2), and saved under `~/.upcom/received/`.
- **Push your clipboard:** `/clip @studio-mac` copies your local clipboard straight into `studio-mac`'s system clipboard. You can also push inline text with `/clip @studio-mac https://example.com`.
- **Leave cleanly:** `/quit` or press `Ctrl+D`.

## 2. Quick One-Line Transfers Outside the Chat Shell

You do not need to stay inside the interactive chat shell to transfer a snippet or file. `upcom` remembers your active session in `~/.upcom/session.json`, so you can run short commands from any terminal tab or build script:

```bash
upcom peers
upcom send studio-mac "Tests passed"
upcom file studio-mac ./release-notes.txt
upcom clip studio-mac
upcom inbox
```

![Quick CLI transfer demo](./assets/demo_dark.svg#gh-dark-mode-only)
![Quick CLI transfer demo](./assets/demo_light.svg#gh-light-mode-only)

If you want to send to a different group without changing your saved session, pass `--code <CODE>`.

## 3. Sharing with iOS and Android Phones

To send photos, links, or text between your phone and your computers without installing a mobile app, start the host with `--web`:

```bash
upcom host --web
```

`upcom` starts an embedded `uplift` HTTP bridge on a free port and prints a local link:

```text
  mobile web  http://192.168.0.10:43993/#code=461B-78A9-3T9P-8A75-GGSZ-B2G
```

Open that URL in Safari on iOS or Chrome on Android while connected to the same Wi-Fi or VPN network:

1. The join code pre-fills automatically from the [URL fragment](https://en.wikipedia.org/wiki/URI_fragment) (`#code=...`), which browsers never transmit in HTTP request URLs or proxy logs.
2. Enter a short handle such as `iphone` and tap **Connect**.
3. Tap a peer pill at the top (`@all`, `@studio-mac`, `@laptop`) to direct messages, files, or clipboard updates to a specific computer.
4. Tap the attachment icon to upload any photo or binary file, or tap **Download** on received files to save them directly to your phone.

## 4. Working Across Routers, VPNs, and Firewalls

Because `upcom` connects peers directly, firewalls or strict router [NAT](https://en.wikipedia.org/wiki/Network_address_translation) policies can occasionally block inbound ports. Run `upcom doctor` on the host or `upcom doctor <CODE>` from the joining machine to inspect reachability immediately.

![Firewall fallback demo](./assets/demo_fallback_dark.svg#gh-dark-mode-only)
![Firewall fallback demo](./assets/demo_fallback_light.svg#gh-light-mode-only)

Three proven options work when machines are not on the same subnet:

1. **Mesh VPN such as Tailscale or WireGuard (easiest):** Pass your VPN IPv4 address when hosting so the join code points straight to your encrypted tunnel:
   ```bash
   upcom host --ip 100.64.0.1 --port 41234 --web
   ```
2. **Router port forwarding:** Forward TCP and UDP port `41234` on your router to the host LAN IP, then host with `upcom host --ip <wan-ip> --port 41234 --pass <extra-secret>`.
3. **Zero router changes via [SSH tunneling](https://en.wikipedia.org/wiki/Tunneling_protocol#Secure_Shell_tunneling):** Bind locally on the remote host (`upcom host --bind 127.0.0.1 --ip 127.0.0.1 --port 41234`), forward the port from your laptop, and join:
   ```bash
   ssh -N -L 41234:127.0.0.1:41234 user@remote-host
   upcom join <CODE>
   ```

Platform-specific firewall rules (Linux UFW, macOS, Windows PowerShell, and WSL2) are listed in [Troubleshooting and Firewalls](./TROUBLESHOOTING.md).

## 5. Letting AI Coding Agents Talk Across Computers

Run `upcom plug` on each machine to install the bundled `upcom` skill and local stdio MCP server across Claude Code, Antigravity/Gemini, Codex CLI, Cursor, GitHub Copilot, and OpenCode without overwriting existing MCP servers:

```bash
upcom plug
```

![Agent MCP demo](./assets/demo_agent_dark.svg#gh-dark-mode-only)
![Agent MCP demo](./assets/demo_agent_light.svg#gh-light-mode-only)

Once attached, you can drive multi-machine workflows in plain language:

- On **Computer A**, tell your agent: "Start an `upcom` group and wait for messages from the Linux machine." The agent calls `upcom_host` and blocks in `upcom_wait`, sleeping on [epoll](https://en.wikipedia.org/wiki/Epoll) with near-zero CPU until a message arrives.
- On **Computer B**, give your agent the join code and tell it: "Join `upcom`, run the build, and send the log file to `agent-mac`." The agent calls `upcom_join`, `upcom_send_file`, and `upcom_send`.
- Computer A's agent wakes immediately, reads the file from `~/.upcom/received/`, and replies to the exact sender handle.

See [Agent and MCP Guide](./AGENTS.md) for the full list of ten MCP tools and manual configuration snippets.

## 6. Multiple Devices in One Group

Any number of computers, phones, and AI agents can join the same group using the same join code:

- Every peer receives a unique handle (`studio-mac`, `laptop`, `iphone`, `agent-linux`).
- If two peers request the same handle, `upcom` automatically assigns a numeric suffix (`laptop-2`, `laptop-3`) so direct addressing stays unambiguous.
- Add `--pass <secret>` on both host and clients whenever you want an extra out-of-band passphrase mixed into the [ChaCha20](https://en.wikipedia.org/wiki/Salsa20#ChaCha_variant) + [HMAC-SHA256](https://en.wikipedia.org/wiki/HMAC) room key.

For a complete table of CLI flags and slash commands, continue to [Command Reference](./COMMANDS.md).
