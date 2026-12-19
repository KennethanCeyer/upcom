# Module `cli.commands`

Source: `src/cli/commands.up`

Command-line router for all upcom subcommands with concise minimalist output and firewall fallback guidance.

## Functions

### `cmdPrintHelp`

```up
func cmdPrintHelp()
```

Prints concise, usage-first help text for the `upcom` CLI.

### `cmdEditDistance`

```up
func cmdEditDistance(a: str, b: str) -> int
```

Computes the Levenshtein edit distance between lowercase strings `a` and `b` for CLI typo suggestions.

| Parameter | Description |
| --- | --- |
| `a` | First string. |
| `b` | Second string. |

**Returns:** Minimum single-character edits required to transform `a` into `b`.

### `cmdDidYouMean`

```up
func cmdDidYouMean(input: str, candidates: List<str>) -> str
```

Finds the closest matching command name from `candidates` for a mistyped `input` token.

| Parameter | Description |
| --- | --- |
| `input` | Unknown user-supplied command token. |
| `candidates` | List of valid command names. |

**Returns:** Closest candidate if within edit-distance threshold, or empty string.

### `cmdCompletionScript`

```up
func cmdCompletionScript(shellName: str) -> str
```

Generates a shell completion script for `bash`, `zsh`, `fish`, or `pwsh`.

| Parameter | Description |
| --- | --- |
| `shellName` | Target shell identifier (`bash`, `zsh`, `fish`, `pwsh`, or `powershell`). |

**Returns:** Ready-to-source completion script, or empty string for unsupported shell names.

### `cmdCompletion`

```up
func cmdCompletion(args: List<str>) -> int
```

Runs `upcom completion <bash|zsh|fish|pwsh>` to print clean, pipe-safe shell completion scripts.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `completion`. |

**Returns:** Process exit code.

### `cmdPrepareArgs`

```up
func cmdPrepareArgs(rawArgs: List<str>, isTty: bool) -> List<str>
```

Configures ANSI color mode cleanly for TTY vs piped non-TTY output and strips `--no-color`/`--plain` flags.

| Parameter | Description |
| --- | --- |
| `rawArgs` | Raw command-line arguments. |
| `isTty` | True when stdout is connected to an interactive terminal. |

**Returns:** Filtered argument list.

### `cmdHost`

```up
func cmdHost(args: List<str>) -> int
```

Runs `upcom host` to bind TCP/UDP (and optional uplift Web UI) and serve the encrypted group.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `host`. |

**Returns:** Process exit code.

### `cmdJoin`

```up
func cmdJoin(args: List<str>) -> int
```

Runs `upcom join [<code>]` to connect to a hosted group (interactive shell by default, or headless `--listen` mode).

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `join`. |

**Returns:** Process exit code.

### `cmdResolveCode`

```up
func cmdResolveCode(explicitCode: str) -> str
```

Resolves an explicit `--code` or falls back to the last persisted session code.

| Parameter | Description |
| --- | --- |
| `explicitCode` | Code passed via CLI flag. |

**Returns:** Resolved code string (empty if none available).

### `cmdSend`

```up
func cmdSend(args: List<str>) -> int
```

Runs `upcom send [peer] <message>` as a fast one-shot encrypted dispatch (defaults target to `all`).

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `send`. |

**Returns:** Process exit code.

### `cmdFile`

```up
func cmdFile(args: List<str>) -> int
```

Runs `upcom file [peer] <path>` for binary-safe encrypted chunked transfer (defaults target to `all`, with optional `--channel` and `--resume-id`/`--chunks` resume).

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `file`. |

**Returns:** Process exit code.

### `cmdClip`

```up
func cmdClip(args: List<str>) -> int
```

Runs `upcom clip <peer|all> [text]` to push local clipboard or text to remote peer(s).

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `clip`. |

**Returns:** Process exit code.

### `cmdCode`

```up
func cmdCode(args: List<str>) -> int
```

Runs `upcom code [<code>]` to inspect the active code or decode a provided join code.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `code`. |

**Returns:** Process exit code.

### `cmdDoctor`

```up
func cmdDoctor(args: List<str>) -> int
```

Runs `upcom doctor [<code>] [--json]` to inspect local network, protocol capabilities, clipboard, and optional remote reachability.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `doctor`. |

**Returns:** Process exit code.

### `cmdInbox`

```up
func cmdInbox(args: List<str>) -> int
```

Runs `upcom inbox [--json] [--clear]` to display persisted incoming messages and received files.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `inbox`. |

**Returns:** Process exit code.

### `cmdPeers`

```up
func cmdPeers(args: List<str>) -> int
```

Runs `upcom peers [--code C]` to inspect active peers in the group.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `peers`. |

**Returns:** Process exit code.

### `cmdPlug`

```up
func cmdPlug(detach: bool, args: List<str>) -> int
```

Runs `upcom plug [agent|all]` or `upcom unplug [agent|all]` for one-line AI agent integration.

| Parameter | Description |
| --- | --- |
| `detach` | True for `unplug`, false for `plug`. |
| `args` | CLI arguments after `plug`/`unplug`. |

**Returns:** Process exit code.

### `cmdTwoFactor`

```up
func cmdTwoFactor(args: List<str>) -> int
```

Runs `upcom 2fa <status|setup|confirm|verify|recover|regen|disable|reset>` to manage optional Google Authenticator / KeePass TOTP and recovery codes.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `2fa`. |

**Returns:** Process exit code.

### `cmdDispatch`

```up
func cmdDispatch(rawArgs: List<str>) -> int
```

Dispatches top-level `upcom` CLI arguments (excluding argv[0]).

| Parameter | Description |
| --- | --- |
| `rawArgs` | Subcommand and flags. |

**Returns:** Process exit code.

