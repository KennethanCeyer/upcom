# Module `cli.shell`

Source: `src/cli/shell.up`

Minimalist interactive chat and transfer shell for hosted or joined upcom groups.

## Functions

### `shellSplit`

```up
func shellSplit(line: str) -> list<str>
```

Splits a chat command line into tokens while preserving single- and double-quoted segments.

| Parameter | Description |
| --- | --- |
| `line` | Raw input line. |

**Returns:** List of parsed tokens.

### `shellHelpText`

```up
func shellHelpText() -> str
```

Formats one interactive chat help summary with minimal text density.

**Returns:** Compact help block.

### `shellExecHostLine`

```up
func shellExecHostLine(hub: GroupHub, raw: str) -> int
```

Processes one chat line while acting as host; returns `-1` to quit, `0` to continue.

| Parameter | Description |
| --- | --- |
| `hub` | Active GroupHub. |
| `raw` | User input line. |

**Returns:** `-1` on quit, `0` otherwise.

### `shellExecClientLine`

```up
func shellExecClientLine(client: GroupClient, raw: str) -> int
```

Processes one chat line while acting as a joined client; returns `-1` to quit, `0` to continue.

| Parameter | Description |
| --- | --- |
| `client` | Active GroupClient. |
| `raw` | User input line. |

**Returns:** `-1` on quit, `0` otherwise.

### `shellFlushHostInbox`

```up
func shellFlushHostInbox(hub: GroupHub)
```

Prints any buffered host inbox items and clears them.

| Parameter | Description |
| --- | --- |
| `hub` | Active GroupHub. |

### `shellFlushClientInbox`

```up
func shellFlushClientInbox(client: GroupClient)
```

Prints any buffered client inbox items and clears them.

| Parameter | Description |
| --- | --- |
| `client` | Active GroupClient. |

### `shellRunHost`

```up
func shellRunHost(hub: GroupHub) -> int
```

Runs the interactive chat shell attached to a live GroupHub.

| Parameter | Description |
| --- | --- |
| `hub` | Active GroupHub. |

**Returns:** Exit code 0.

### `shellRunClient`

```up
func shellRunClient(client: GroupClient) -> int
```

Runs the interactive chat shell attached to a live GroupClient.

| Parameter | Description |
| --- | --- |
| `client` | Active GroupClient. |

**Returns:** Exit code 0.

