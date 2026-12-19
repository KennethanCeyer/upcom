# Module `cli.cmd_session`

Source: `src/cli/cmd_session.up`

Session lifecycle CLI subcommands (`host`, `join`, `peers`, `inbox`, `code`) with multi-recipient room ACL options and `--json` NDJSON event streams.

## Functions

### `cmdHostImpl`

```up
func cmdHostImpl(args: List<str>) -> int
```

Runs `upcom host` to bind TCP/UDP (and optional uplift Web UI) and serve the encrypted group with optional room ACL and `--json` events.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `host`. |

**Returns:** Process exit code.

### `cmdJoinImpl`

```up
func cmdJoinImpl(args: List<str>) -> int
```

Runs `upcom join [<code>]` to connect to a hosted group (interactive shell or headless `--listen` / `--json` event stream).

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `join`. |

**Returns:** Process exit code.

### `cmdPeersImpl`

```up
func cmdPeersImpl(args: List<str>) -> int
```

Runs `upcom peers [--code C] [--pass S] [--json]` to inspect active peers in the group.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `peers`. |

**Returns:** Process exit code.

### `cmdInboxImpl`

```up
func cmdInboxImpl(args: List<str>) -> int
```

Runs `upcom inbox [--json] [--clear]` to display persisted incoming messages and received files.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `inbox`. |

**Returns:** Process exit code.

### `cmdCodeImpl`

```up
func cmdCodeImpl(args: List<str>) -> int
```

Runs `upcom code [<code>] [--json]` to inspect the active code or decode a provided join code.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `code`. |

**Returns:** Process exit code.

