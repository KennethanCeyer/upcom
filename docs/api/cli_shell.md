# Module `cli.shell`

Source: `src/cli/shell.up`

Minimalist interactive chat and transfer shell for hosted or joined upcom groups.

## Classes

### `ShellPrompt`

```up
class ShellPrompt
```

Minimalist raw-mode line editor that redraws cleanly around incoming chat messages.

#### Fields

| Field | Declaration |
| --- | --- |
| `prompt` | `prompt: str` |
| `buf` | `buf: str` |
| `histIdx` | `histIdx: int` |
| `shown` | `shown: bool` |

#### `init`

```up
func init(prompt: str)
```

Creates a prompt editor with the given prefix string.

| Parameter | Description |
| --- | --- |
| `prompt` | Rendered prompt prefix. |

#### `redraw`

```up
func redraw()
```

Redraws the current prompt and edit buffer on the active line.

#### `suspend`

```up
func suspend()
```

Clears the prompt line before printing asynchronous incoming messages.

#### `feedKey`

```up
func feedKey(k: int) -> str
```

Applies one key code from `term.readKey()`.
Returns `"line"` when Enter is pressed, `"eof"` on Ctrl+D/Ctrl+C/EOF, or `""` otherwise.

| Parameter | Description |
| --- | --- |
| `k` | Key code returned by `term.readKey()`. |

**Returns:** Event tag (`"line"`, `"eof"`, or `""`).

#### `takeLine`

```up
func takeLine() -> str
```

Takes the completed buffer and resets it for the next line.

**Returns:** Completed input string.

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
func shellFlushHostInbox(hub: GroupHub, ed: ShellPrompt)
```

Prints any buffered host inbox items and clears them.

| Parameter | Description |
| --- | --- |
| `hub` | Active GroupHub. |
| `ed` | Optional active prompt editor to suspend and redraw around output. |

### `shellFlushClientInbox`

```up
func shellFlushClientInbox(client: GroupClient, ed: ShellPrompt)
```

Prints any buffered client inbox items and clears them.

| Parameter | Description |
| --- | --- |
| `client` | Active GroupClient. |
| `ed` | Active prompt editor to suspend and redraw around output. |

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

