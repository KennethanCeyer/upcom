# Module `cli.cmd_transfer`

Source: `src/cli/cmd_transfer.up`

Data transfer CLI subcommands (`send`, `recv`, `file`, `clip`) supporting stdin-to-stdout pipe streaming, safe directory streaming with adaptive compression, `--limit-rate`, chunk resume, and `--json` events.

## Functions

### `cmdReadStdinBytes`

```up
func cmdReadStdinBytes() -> Bytes
```

Reads all available binary bytes from stdin until EOF (`io.readByte() < 0`) into a contiguous `Bytes` buffer.

**Returns:** Raw stdin bytes.

### `cmdWriteStdoutBytes`

```up
func cmdWriteStdoutBytes(data: Bytes) -> bool
```

Writes raw binary `Bytes` directly to stdout (using POSIX `write(1, ...)` for binary safety, falling back to `io.print`).

| Parameter | Description |
| --- | --- |
| `data` | Raw bytes to write to stdout. |

**Returns:** True if all bytes were written.

### `cmdSendImpl`

```up
func cmdSendImpl(args: List<str>) -> int
```

Runs `upcom send [peer] <message|->` supporting one-shot encrypted messages and stdin pipe streaming (`cat dump.sql | upcom send`).

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `send`. |

**Returns:** Process exit code.

### `cmdRecvImpl`

```up
func cmdRecvImpl(args: List<str>) -> int
```

Runs `upcom recv [--code C] [--from P] [--channel CH] [--out PATH] [--timeout MS] [--json]` to receive an encrypted stream or message to stdout or disk (`upcom recv > dump.sql`).

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `recv`. |

**Returns:** Process exit code.

### `cmdFileImpl`

```up
func cmdFileImpl(args: List<str>) -> int
```

Runs `upcom file [peer] <file|dir>` for binary-safe encrypted file or safe directory streaming with adaptive compression, `--limit-rate`, and chunk resume.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `file`. |

**Returns:** Process exit code.

### `cmdClipImpl`

```up
func cmdClipImpl(args: List<str>) -> int
```

Runs `upcom clip <peer|all> [text]` to push local clipboard or text to remote peer(s).

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `clip`. |

**Returns:** Process exit code.

