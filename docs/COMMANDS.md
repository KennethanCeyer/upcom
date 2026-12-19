# Command Reference

Every `upcom` workflow works both as a short terminal command and inside the interactive chat shell. ANSI styling is automatically disabled when piped to a non-TTY (or when `--no-color` / `NO_COLOR=1` is set), and mistyped subcommands automatically print `"did you mean?"` suggestions.

## Top-Level Commands

| Command | Everyday Example | Description |
| --- | --- | --- |
| `upcom host` | `upcom host --chat` | Start an encrypted CLI + Mobile Web UI group host and print its join code and web URL |
| `upcom join <CODE>` | `upcom join 461B-78A9-...` | Join a group and open the interactive chat shell |
| `upcom send [peer] <msg>` | `upcom send "done"` | Send a one-shot encrypted text message (defaults to `all`) |
| `upcom file [peer] <path>` | `upcom file ./app.bin` | Send a binary file in [SHA-256](https://en.wikipedia.org/wiki/SHA-2) verified encrypted chunks (defaults to `all`) |
| `upcom clip [peer] [text]` | `upcom clip` | Push text or your local clipboard to remote peer(s) (defaults to `all`) |
| `upcom peers` | `upcom peers` | List distinct active peer handles in the group |
| `upcom inbox` | `upcom inbox --clear` | Show (and optionally clear) received messages and files |
| `upcom code [CODE]` | `upcom code` | Inspect the active session code or decode a provided join code |
| `upcom 2fa <subcmd>` | `upcom 2fa status` | Manage optional Google Authenticator / KeePass TOTP and recovery codes |
| `upcom doctor [CODE]` | `upcom doctor --json` | Run socket, clipboard, and optional remote reachability diagnostics |
| `upcom plug [agent\|all]` | `upcom plug` | Attach the bundled skill and MCP server to detected AI coding agents |
| `upcom unplug [agent\|all]` | `upcom unplug claude` | Detach `upcom` from agents without touching other MCP servers |
| `upcom mcp` | `upcom mcp` | Start the local stdio [JSON-RPC 2.0](https://en.wikipedia.org/wiki/JSON-RPC) MCP server |
| `upcom upgrade` | `upcom upgrade --check` | Check for updates or upgrade `upcom` in place |
| `upcom completion <shell>` | `upcom completion bash` | Generate shell completion scripts for `bash`, `zsh`, `fish`, or `pwsh` |
| `upcom version` | `upcom version` | Print version information |

## Host Options

Most users only need `upcom host` or `upcom host --chat` (both start the CLI socket and Mobile Web UI together). Add extra flags only when you need custom binding, fixed ports, `--no-web`, or an extra passphrase.

| Flag | Default | Purpose |
| --- | --- | --- |
| `--web-port <port>` | `0` (auto) | Bind the built-in mobile web UI on a specific TCP port |
| `--no-web` | off | Disable the built-in mobile web UI |
| `--chat` | off | Open the interactive chat shell directly on the host terminal |
| `--name <handle>` | hostname or local IP | Peer handle advertised for the host |
| `--port <port>` | `0` (auto) | TCP and UDP port to listen on |
| `--ip <ipv4>` | auto LAN IPv4 | IPv4 address encoded inside the join code (for VPN or router WAN forwarding) |
| `--bind <ipv4>` | `0.0.0.0` | Local interface address to bind |
| `--pass <secret>` | none | Mix an optional shared passphrase into the master room key |

Example with custom VPN IP and passphrase:

```bash
upcom host --ip 100.64.0.1 --port 41234 --pass my-secret --chat
```

## Join and One-Shot Transfer Options

| Flag | Default | Purpose |
| --- | --- | --- |
| `--name <handle>` | system hostname | Requested peer handle (automatically disambiguated if taken) |
| `--pass <secret>` | none | Shared passphrase if the host enabled `--pass` |
| `--code <CODE>` | saved session | Explicit join code for `send`, `file`, `clip`, or `peers` |
| `--timeout <ms>` | `2500` | Bounded connection and handshake timeout in milliseconds (`join`, `doctor`) |

## Interactive Chat Shell Commands

Inside `upcom host --chat` or `upcom join <CODE>`, type plain text to broadcast to everyone or use any slash command below. Typing `@`, `/`, `/to `, or `/send ` shows live dimmed inline suggestions with fuzzy matching and recency ranking; press `Tab` to complete or cycle candidates, `Right Arrow` to accept the inline suggestion, or `Esc` to dismiss.

| Input | Action |
| --- | --- |
| `<text>` | Broadcast an encrypted message to all connected peers |
| `@<peer> <text>` | Send a direct encrypted message to `<peer>` |
| `/to <peer> <text>` | Explicit form of direct messaging to `<peer>` |
| `/peers` | Display all active peer handles in the group |
| `/send <path> [@peer]` | Transfer a local binary file in verified encrypted chunks |
| `/clip [text] [@peer]` | Push inline text or your system clipboard to `<peer>` or all peers |
| `/code` | Display the current join code (and mobile web URL when `--web` is active) |
| `/doctor` | Run local IP and clipboard diagnostics |
| `/clear` | Clear the terminal screen |
| `/help` | Show compact command summary |
| `/quit` | Leave the group cleanly |

### Host Moderation Commands (`upcom host --chat`)

| Input | Action |
| --- | --- |
| `/kick <peer>` | Disconnect an active TCP or Web peer without banning them |
| `/ban <peer\|ip>` | Disconnect and permanently block a peer handle or IPv4 address for this session |
| `/deny [peer\|ip]` | Block a peer handle or IPv4 address, or list denied entries when given no arguments |
| `/unban <peer\|ip>` | Remove a peer handle or IPv4 address from the deny list |
| `/pause` | Suspend new TCP/Web joins and incoming peer traffic until resumed |
| `/resume` | Reopen joins and peer traffic |

For AI agent automation over MCP, continue to [Agent and MCP Guide](./AGENTS.md).
