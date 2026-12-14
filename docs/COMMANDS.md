# Command Reference

Every `upcom` workflow is available both as a one-line terminal command and inside the interactive chat shell. Pass `--no-color` (or set `NO_COLOR=1`) to disable ANSI styling in scripts or logs.

## Top-Level Commands

| Command | Description |
| --- | --- |
| `upcom host [flags]` | Start an encrypted group host and print its Short Friendly Code |
| `upcom join <code> [flags]` | Join a group using a Short Friendly Code and open the interactive chat shell |
| `upcom send <peer\|all> <message>` | Send a one-shot encrypted text message |
| `upcom file <peer\|all> <path>` | Send a local binary file in verified E2EE chunks |
| `upcom clip <peer\|all> [text]` | Push text or the local system clipboard to remote peer(s) |
| `upcom peers [--code C]` | List distinct active peer handles in the group |
| `upcom inbox [--clear]` | Show (and optionally clear) persisted received messages and files |
| `upcom code [<code>]` | Inspect the active session code or decode a provided join code |
| `upcom doctor [<code>]` | Run local socket, clipboard, and optional remote reachability diagnostics |
| `upcom plug [agent\|all]` | Attach the bundled skill and local MCP server to detected AI coding agents |
| `upcom unplug [agent\|all]` | Detach `upcom` from agents without touching other MCP servers |
| `upcom mcp` | Start the local stdio JSON-RPC 2.0 MCP server |
| `upcom version` | Print version information |

## Host Flags

```bash
upcom host \
  --name studio-mac \
  --bind 0.0.0.0 \
  --ip 192.168.1.42 \
  --port 0 \
  --pass optional-extra-secret \
  --web \
  --web-port 0 \
  --chat
```

- `--name <handle>`: Peer handle advertised for the host (default: system hostname).
- `--bind <ip>`: Local interface address to bind (default: `0.0.0.0`).
- `--ip <ip>`: Explicit IPv4 address encoded inside the join code (useful for Tailscale, WireGuard, or router WAN forwarding).
- `--port <port>`: TCP port to listen on (`0` picks a free port automatically).
- `--pass <secret>`: Mixes an optional shared passphrase into the master room key.
- `--web`: Enables the `uplift`-powered mobile web bridge on a free port.
- `--web-port <port>`: Enables the mobile web bridge on a specific port.
- `--chat`: Opens the interactive chat shell directly on the host terminal.

## Join Flags

```bash
upcom join 4650-YW2D-0ATQ-D8N1-V6FF-A1R --name linux-box --pass optional-extra-secret --timeout 2500
```

- `--name <handle>`: Requested peer handle (automatically disambiguated if already taken).
- `--pass <secret>`: Shared passphrase if the host enabled `--pass`.
- `--timeout <ms>`: Bounded connection and handshake timeout in milliseconds (default `2500`).

## Interactive Chat Shell Slash Commands

When running `upcom host --chat` or `upcom join <code>`, type plain text to broadcast to all peers or use any command below:

| Input | Action |
| --- | --- |
| `<text>` | Broadcast an encrypted message to all connected peers |
| `@<peer> <text>` | Send a direct encrypted message to `<peer>` |
| `/to <peer> <text>` | Explicit form of direct messaging to `<peer>` |
| `/peers` | Display all active peer handles in the group |
| `/send <path> [@peer]` | Transfer a local file in verified binary-safe chunks |
| `/clip [text] [@peer]` | Push text or the local system clipboard to `<peer>` or all peers |
| `/code` | Display the current join code (and mobile web URL when `--web` is active) |
| `/doctor` | Run local IP and clipboard diagnostics |
| `/clear` | Clear the terminal screen |
| `/help` | Show compact command summary |
| `/quit` | Leave the group cleanly |

For AI agent automation over MCP, continue to [Agent and MCP Guide](./AGENTS.md).
