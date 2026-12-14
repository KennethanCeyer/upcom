# Module `cli.ui`

Source: `src/cli/ui.up`

Minimal monochrome and semantic ANSI CLI presentation helpers powered by `import term`.

## Functions

### `uiHeader`

```up
func uiHeader(title: str, subtitle: str) -> str
```

Renders a clean header with a subtle hairline rule and zero decorative boxes.

| Parameter | Description |
| --- | --- |
| `title` | Primary command or tool name. |
| `subtitle` | Concise secondary status label. |

**Returns:** Formatted header block.

### `uiOk`

```up
func uiOk(msg: str) -> str
```

Formats a green `ok` status line.

| Parameter | Description |
| --- | --- |
| `msg` | Status message. |

**Returns:** Formatted line.

### `uiWarn`

```up
func uiWarn(msg: str) -> str
```

Formats a yellow `warn` status line.

| Parameter | Description |
| --- | --- |
| `msg` | Warning message. |

**Returns:** Formatted line.

### `uiErr`

```up
func uiErr(msg: str) -> str
```

Formats a red `err` status line.

| Parameter | Description |
| --- | --- |
| `msg` | Error message. |

**Returns:** Formatted line.

### `uiInfo`

```up
func uiInfo(msg: str) -> str
```

Formats a cyan `info` status line.

| Parameter | Description |
| --- | --- |
| `msg` | Informational message. |

**Returns:** Formatted line.

### `uiPadRight`

```up
func uiPadRight(s: str, width: int) -> str
```

Pads `s` on the right to visible column `width`, accounting for ANSI escape codes.

| Parameter | Description |
| --- | --- |
| `s` | Input string. |
| `width` | Target visible width. |

**Returns:** Right-padded string.

### `uiKv`

```up
func uiKv(label: str, val: str) -> str
```

Formats a key-value metadata row with dim aligned label.

| Parameter | Description |
| --- | --- |
| `label` | Short field name. |
| `val` | Field value. |

**Returns:** Formatted key-value line.

### `uiChatLine`

```up
func uiChatLine(fromPeer: str, toPeer: str, kind: str, body: str) -> str
```

Formats a compact chat or event message line.

| Parameter | Description |
| --- | --- |
| `fromPeer` | Sender handle. |
| `toPeer` | Target handle or `"all"`. |
| `kind` | Message kind (`"msg"`, `"clip"`, `"file"`). |
| `body` | Displayed content or filename summary. |

**Returns:** Formatted line.

