# Module `agent.plug`

Source: `src/agent/plug.up`

One-line plugin attach (`upcom plug [agent|all]`) installing the upcom skill and local MCP server across major AI coding agents.

## Classes

### `AgentTarget`

```up
class AgentTarget
```

Configuration path mapping for a supported AI coding agent.

#### Fields

| Field | Declaration |
| --- | --- |
| `id` | `id: str` |
| `skillsDir` | `skillsDir: str` |
| `mcpFile` | `mcpFile: str` |
| `mcpKey` | `mcpKey: str` |
| `rootDir` | `rootDir: str` |

#### `init`

```up
func init(id: str, rootDir: str, skillsDir: str, mcpFile: str, mcpKey: str)
```

Initializes an AgentTarget specification.

| Parameter | Description |
| --- | --- |
| `id` | Short agent identifier (`gemini`, `claude`, `codex`, `cursor`, `copilot`, `opencode`). |
| `rootDir` | Agent root directory used for presence detection. |
| `skillsDir` | Directory containing agent skills. |
| `mcpFile` | JSON file storing MCP server definitions. |
| `mcpKey` | Top-level JSON key holding MCP servers. |

### `PlugResult`

```up
class PlugResult
```

Summary report returned by `plugAttach`.

#### Fields

| Field | Declaration |
| --- | --- |
| `agents` | `agents: list<str>` |
| `skillFiles` | `skillFiles: list<str>` |
| `mcpFiles` | `mcpFiles: list<str>` |

#### `init`

```up
func init()
```

Initializes an empty PlugResult.

## Functions

### `plugUserHome`

```up
func plugUserHome() -> str
```

Resolves the user home directory (respecting `UPCOM_AGENT_HOME` for isolated tests).

**Returns:** Home directory path.

### `plugResolveBin`

```up
func plugResolveBin() -> str
```

Resolves the `upcom` executable name or path (`UPCOM_BIN` override or `"upcom"`).

**Returns:** Command string for MCP entries.

### `plugAllAgents`

```up
func plugAllAgents() -> list<AgentTarget>
```

Returns the list of all supported AI coding agent path specifications.

**Returns:** List of AgentTarget entries.

### `plugAgentPresent`

```up
func plugAgentPresent(target: AgentTarget) -> bool
```

Checks whether a given agent appears installed on the current machine.

| Parameter | Description |
| --- | --- |
| `target` | AgentTarget specification. |

**Returns:** True if the agent's root directory or MCP config exists.

### `plugSkillMarkdown`

```up
func plugSkillMarkdown() -> str
```

Returns the bundled `SKILL.md` content installed for attached AI agents.

**Returns:** Skill Markdown document.

### `plugInstallOne`

```up
func plugInstallOne(target: AgentTarget, binCmd: str, skillText: str, res: PlugResult)
```

Installs the `upcom` skill and local MCP server entry into one agent without clobbering existing servers.

| Parameter | Description |
| --- | --- |
| `target` | AgentTarget to configure. |
| `binCmd` | Executable path or name for `upcom mcp`. |
| `skillText` | Bundled skill content. |
| `res` | Accumulator PlugResult. |

### `plugAttach`

```up
func plugAttach(targetAgent: str) -> PlugResult
```

Attaches `upcom` to one named agent or all detected local agents.

| Parameter | Description |
| --- | --- |
| `targetAgent` | Agent id (`gemini`, `claude`, `codex`, `cursor`, `copilot`, `opencode`) or `""`/`"all"`. |

**Returns:** PlugResult listing updated agents and files.

### `plugDetach`

```up
func plugDetach(targetAgent: str) -> list<str>
```

Detaches `upcom` from one named agent or all detected local agents while keeping other MCP servers intact.

| Parameter | Description |
| --- | --- |
| `targetAgent` | Agent id or `""`/`"all"`. |

**Returns:** List of detached agent ids.

