# Module `cli.cmd_ops`

Source: `src/cli/cmd_ops.up`

Operational and security CLI subcommands (`doctor`, `discover`, `relay`, `plug`/`unplug`, and `2fa` TOTP management).

## Functions

### `cmdDoctorImpl`

```up
func cmdDoctorImpl(args: List<str>) -> int
```

Runs `upcom doctor [<code>] [--json]` to inspect local network, protocol capabilities, clipboard, and optional remote reachability.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `doctor`. |

**Returns:** Process exit code.

### `cmdDiscoverImpl`

```up
func cmdDiscoverImpl(args: List<str>) -> int
```

Runs `upcom discover [--host H] [--port P] [--timeout MS] [--json]` to discover active LAN peers via UDP broadcast.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `discover`. |

**Returns:** Process exit code.

### `cmdRelayImpl`

```up
func cmdRelayImpl(args: List<str>) -> int
```

Runs `upcom relay [--bind H] [--port P] [--serve-ms MS] [--json]` to host a zero-knowledge blind E2EE relay server.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `relay`. |

**Returns:** Process exit code.

### `cmdPlugImpl`

```up
func cmdPlugImpl(detach: bool, args: List<str>) -> int
```

Runs `upcom plug [agent|all]` or `upcom unplug [agent|all]` for one-line AI agent integration.

| Parameter | Description |
| --- | --- |
| `detach` | True for `unplug`, false for `plug`. |
| `args` | CLI arguments after `plug`/`unplug`. |

**Returns:** Process exit code.

### `cmdTwoFactorSetupStatus`

```up
func cmdTwoFactorSetupStatus(sub: str, args: List<str>, fp: str, nowMs: int) -> int
```

Handles `upcom 2fa setup` and `upcom 2fa status` operations.

| Parameter | Description |
| --- | --- |
| `sub` | Subcommand (`"status"` or `"setup"`). |
| `args` | Full arguments list after `2fa`. |
| `fp` | Path to TOTP state file. |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Process exit code.

### `cmdTwoFactorImpl`

```up
func cmdTwoFactorImpl(args: List<str>) -> int
```

Runs `upcom 2fa <status|setup|confirm|verify|recover|regen|disable|reset>` to manage optional TOTP 2FA and recovery codes.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `2fa`. |

**Returns:** Process exit code.

