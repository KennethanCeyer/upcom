# Agent and MCP Integration Guide

`upcom` includes a local stdio [JSON-RPC 2.0](https://en.wikipedia.org/wiki/JSON-RPC) MCP server (`upcom mcp`), a bundled skill (`skills/upcom/SKILL.md`), and plugin manifests (`plugins/`) so AI coding agents on different computers can discover peers, exchange instructions, transfer build artifacts, and wake immediately when replies arrive.

![upcom MCP and agent plug demo](./assets/demo_agent_dark.svg#gh-dark-mode-only)
![upcom MCP and agent plug demo](./assets/demo_agent_light.svg#gh-light-mode-only)

## One-Line Setup Across Agents

Register the skill and MCP server entry across all detected local agents in one command:

```bash
upcom plug
```

Supported agent paths:

| Agent ID | Tool | Skills Directory | MCP Config File |
| --- | --- | --- | --- |
| `gemini` | Antigravity / Gemini | `~/.gemini/config/skills/upcom/SKILL.md` | `~/.gemini/config/mcp_config.json` |
| `claude` | Claude Code | `~/.claude/skills/upcom/SKILL.md` | `~/.claude.json` |
| `codex` | Codex CLI | `~/.codex/skills/upcom/SKILL.md` | `~/.codex/mcp.json` |
| `cursor` | Cursor | `~/.cursor/skills/upcom/SKILL.md` | `~/.cursor/mcp.json` |
| `copilot` | GitHub Copilot | `~/.copilot/skills/upcom/SKILL.md` | `~/.copilot/mcp-config.json` |
| `opencode` | OpenCode | `~/.config/opencode/skills/upcom/SKILL.md` | `~/.config/opencode/opencode.json` |

Existing MCP servers in each configuration file remain untouched. To detach later, run `upcom unplug` or `upcom unplug <agent>`.

### Manual Plugin and MCP Configuration

For Claude Code plugin installation:

```bash
claude plugin install ./plugins/claude-plugin.json
claude mcp add upcom -- upcom mcp
```

For manual MCP setup in any JSON-based client, merge [plugins/mcp-entry.json](../plugins/mcp-entry.json):

```json
{
  "mcpServers": {
    "upcom": {
      "command": "upcom",
      "args": ["mcp"]
    }
  }
}
```

## MCP Tools

Once attached, agents have ten local MCP tools over stdio:

| Tool | Parameters | Behavior |
| --- | --- | --- |
| `upcom_host` | `name?`, `port?`, `bind?`, `ip?`, `passphrase?`, `web?` | Starts an encrypted group host and returns its join code and endpoints |
| `upcom_join` | `code`, `name?`, `passphrase?`, `timeoutMs?` | Joins a group with a join code and returns the assigned handle and active peers |
| `upcom_peers` | none | Returns the JSON list of distinct peer handles currently in the group |
| `upcom_send` | `message`, `to?` | Sends an encrypted message to a specific peer handle or `all` |
| `upcom_wait` | `timeoutMs?` | Blocks reactively on [epoll](https://en.wikipedia.org/wiki/Epoll) (`asyncio.loopWait`) until incoming messages or files arrive |
| `upcom_inbox` | `clear?` | Returns buffered incoming messages, received file paths, and clipboard events without blocking |
| `upcom_send_file` | `path`, `to?` | Transfers a local binary file in [SHA-256](https://en.wikipedia.org/wiki/SHA-2) verified encrypted chunks |
| `upcom_clipboard` | `to?`, `text?` | Pushes text or local clipboard contents to a remote peer's clipboard |
| `upcom_doctor` | `code?` | Runs local socket, clipboard, and optional remote reachability diagnostics |
| `upcom_leave` | none | Gracefully closes the active host or client session |

## Reactive Agent-to-Agent Walkthrough

1. Agent A on Machine 1 calls `upcom_host(name="agent-mac")` and receives a join code.
2. Agent B on Machine 2 calls `upcom_join(code="...", name="agent-linux")`.
3. Agent A calls `upcom_wait(timeoutMs=30000)` to sleep cleanly inside the kernel [epoll](https://en.wikipedia.org/wiki/Epoll) loop with near-zero CPU usage.
4. Agent B sends a targeted instruction or build artifact via `upcom_send(to="agent-mac", message="...")` or `upcom_send_file(to="agent-mac", path="./dist/app.bin")`.
5. Agent A wakes within a fraction of a millisecond, processes the received payload, and replies directly via `upcom_send(to="agent-linux", message="...")`.

If a direct join is blocked by a firewall or router, continue to [Troubleshooting and Firewalls](./TROUBLESHOOTING.md).
