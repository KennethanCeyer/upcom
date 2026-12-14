# Command Reference

Every `upcom` workflow works both as a short terminal command and inside the interactive chat shell. Pass `--no-color` (or set `NO_COLOR=1`) to disable ANSI styling in scripts or logs.

## Top-Level Commands

| Command | Everyday Example | Description |
| --- | --- | --- |
| `upcom host` | `upcom host --web` | Start an encrypted group host and print its join code |
| `upcom join <CODE>` | `upcom join 461B-78A9-...` | Join a group and open the interactive chat shell |
| `upcom send <peer\|all> <msg>` | `upcom send studio-mac "done"` | Send a one-shot encrypted text message |
| `upcom file <peer\|all> <path>` | `upcom file studio-mac ./app.bin` | Send a binary file in [SHA-256](https://en.wikipedia.org/wiki/SHA-2) verified encrypted chunks |
| `upcom clip <peer\|all> [text]` | `upcom clip studio-mac` | Push text or your local clipboard to remote peer(s) |
| `upcom peers` | `upcom peers` | List distinct active peer handles in the group |
| `upcom inbox` | `upcom inbox --clear` | Show (and optionally clear) received messages and files |
| `upcom code [CODE]` | `upcom code` | Inspect the active session code or decode a provided join code |
| `upcom doctor [CODE]` | `upcom doctor` | Run socket, clipboard, and optional remote reachability diagnostics |
| `upcom plug [agent\|all]` | `upcom plug` | Attach the bundled skill and MCP server to detected AI coding agents |
| `upcom unplug [agent\|all]` | `upcom unplug claude` | Detach `upcom` from agents without touching other MCP servers |
| `upcom mcp` | `upcom mcp` | Start the local stdio [JSON-RPC 2.0](https://en.wikipedia.org/wiki/JSON-RPC) MCP server |
| `upcom version` | `upcom version` | Print version information |

## Host Options

Most users only need `upcom host`, `upcom host --chat`, or `upcom host --web`. Add extra flags only when you need custom binding, fixed ports, or an extra passphrase.

| Flag | Default | Purpose |
| --- | --- | --- |
| `--web` | off | Enable the `uplift`-powered mobile web UI on a free port |
| `--web-port <port>` | `0` (auto) | Enable the mobile web UI on a specific TCP port |
| `--chat` | off | Open the interactive chat shell directly on the host terminal |
| `--name <handle>` | system hostname | Peer handle advertised for the host |
| `--port <port>` | `0` (auto) | TCP and UDP port to listen on |
| `--ip <ipv4>` | auto LAN IPv4 | IPv4 address encoded inside the join code (for VPN or router WAN forwarding) |
| `--bind <ipv4>` | `0.0.0.0` | Local interface address to bind |
| `--pass <secret>` | none | Mix an optional shared passphrase into the master room key |

Example with custom VPN IP and passphrase:

```bash
upcom host --ip 100.64.0.1 --port 41234 --pass my-secret --web --chat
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

For AI agent automation over MCP, continue to [Agent and MCP Guide](./AGENTS.md).
