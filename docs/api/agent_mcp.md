# Module `agent.mcp`

Source: `src/agent/mcp.up`

Built-in local stdio JSON-RPC 2.0 MCP server (`upcom mcp`) with lazy zero-overhead startup, multiplexed channels, and event-driven agent-to-agent communication across machines.

## Classes

### `McpSessionState`

```up
class McpSessionState
```

Stateful runtime held by the MCP server across JSON-RPC tool invocations.
Lazily allocates `GroupHub` and `GroupClient` on first tool invocation so cold stdio `initialize` completes in sub-millisecond time.

#### Fields

| Field | Declaration |
| --- | --- |
| `mode` | `mode: str` |
| `hubs` | `hubs: List<GroupHub>` |
| `clients` | `clients: List<GroupClient>` |

#### `init`

```up
func init()
```

Initializes an idle McpSessionState with zero eager network, crypto, or filesystem setup.

#### `ensureHub`

```up
func ensureHub() -> GroupHub
```

Lazily instantiates and returns the active GroupHub instance.

**Returns:** GroupHub instance.

#### `ensureClient`

```up
func ensureClient() -> GroupClient
```

Lazily instantiates and returns the active GroupClient instance.

**Returns:** GroupClient instance.

#### `reset`

```up
func reset()
```

Tears down any active hosted group or client connection cleanly.

## Functions

### `mcpProp`

```up
func mcpProp(ty: str, desc: str) -> Json
```

Helper constructing a JSON Schema property object for MCP tool definitions.

| Parameter | Description |
| --- | --- |
| `ty` | JSON Schema primitive type (`"string"`, `"integer"`, `"boolean"`). |
| `desc` | Concise property description. |

**Returns:** Json schema object.

### `mcpMakeTool`

```up
func mcpMakeTool(name: str, desc: str, props: Json, required: List<str>) -> Json
```

Helper constructing an MCP tool definition object.

| Parameter | Description |
| --- | --- |
| `name` | Tool identifier. |
| `desc` | Tool description. |
| `props` | Input properties Json object. |
| `required` | List of required property names. |

**Returns:** MCP tool Json object.

### `mcpBuildTools`

```up
func mcpBuildTools() -> Json
```

Builds the complete MCP `tools/list` array exposed by `upcom mcp`.

**Returns:** Json array of 11 MCP tool descriptors.

### `mcpTextResult`

```up
func mcpTextResult(text: str, isErr: bool) -> Json
```

Wraps text content in a standard MCP tool result Json object.

| Parameter | Description |
| --- | --- |
| `text` | Result text payload. |
| `isErr` | True when reporting a tool error. |

**Returns:** MCP result Json object.

### `mcpFormatEnvelopesFiltered`

```up
func mcpFormatEnvelopesFiltered(items: List<WireEnvelope>, channel: str) -> str
```

Formats a list of WireEnvelopes into a concise JSON array string for agent consumption, optionally filtering by `channel`.

| Parameter | Description |
| --- | --- |
| `items` | Envelopes to serialize. |
| `channel` | Optional channel filter (empty string includes all). |

**Returns:** JSON array string.

### `mcpFormatEnvelopes`

```up
func mcpFormatEnvelopes(items: List<WireEnvelope>) -> str
```

Formats a list of WireEnvelopes into a concise JSON array string for agent consumption.

| Parameter | Description |
| --- | --- |
| `items` | Envelopes to serialize. |

**Returns:** JSON array string.

### `mcpDispatchTool`

```up
func mcpDispatchTool(state: McpSessionState, name: str, args: Json) -> Json
```

Dispatches a single MCP `tools/call` invocation against `state`.

| Parameter | Description |
| --- | --- |
| `state` | Active McpSessionState. |
| `name` | Tool name. |
| `args` | Tool argument Json object. |

**Returns:** MCP tool result Json object.

### `mcpHandleLine`

```up
func mcpHandleLine(state: McpSessionState, line: str) -> str
```

Handles one JSON-RPC 2.0 request line and returns the JSON-RPC response string (empty for notifications).

| Parameter | Description |
| --- | --- |
| `state` | Active McpSessionState. |
| `line` | Single JSON-RPC 2.0 request line. |

**Returns:** JSON-RPC 2.0 response line, or empty string for notifications.

### `upcomMcpPosixPoll`

```up
func upcomMcpPosixPoll(fds: Ptr, nfds: int32, timeoutMs: int32) -> int32
```

POSIX `poll(2)` binding used to check stdin readiness without blocking active peer I/O.

### `upcomMcpStdinReady`

```up
func upcomMcpStdinReady(timeoutMs: int) -> bool
```

Checks whether standard input has readable data or EOF within `timeoutMs` milliseconds.

| Parameter | Description |
| --- | --- |
| `timeoutMs` | Poll timeout in milliseconds. |

**Returns:** True when stdin is ready to read (or on platforms without POSIX `poll`).

### `upcomMcpPumpWhileWaitingStdin`

```up
func upcomMcpPumpWhileWaitingStdin(state: McpSessionState)
```

Pumps active host hub or client session events while waiting for the next JSON-RPC line on stdin.

| Parameter | Description |
| --- | --- |
| `state` | Active MCP session state container. |

### `mcpTryFastInit`

```up
func mcpTryFastInit(line: str) -> str
```

Fast-path JSON-RPC 2.0 `initialize` responder avoiding heavy JSON parser and glibc `strtod`/`snprintf` page faults on cold stdio MCP startup.
Falls back (returning `""`) for non-`initialize` requests or non-numeric IDs so full `mcpHandleLine` handles every general case.

| Parameter | Description |
| --- | --- |
| `line` | Trimmed JSON-RPC 2.0 request line. |

**Returns:** JSON-RPC 2.0 `initialize` response line, or empty string to delegate to `mcpHandleLine`.

### `mcpServeStdio`

```up
func mcpServeStdio() -> int
```

Runs the stdio JSON-RPC 2.0 MCP server loop until stdin closes (with zero-allocation lazy state initialization for fast `initialize`).

**Returns:** Process exit code 0.

