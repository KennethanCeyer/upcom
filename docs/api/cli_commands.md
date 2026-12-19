# Module `cli.commands`

Source: `src/cli/commands.up`

Thin top-level CLI router dispatching `upcom` subcommands to modular `cmd_help`, `cmd_session`, `cmd_transfer`, and `cmd_ops` handlers.

## Functions

### `cmdEditDistance`

```up
func cmdEditDistance(a: str, b: str) -> int
```

Computes the Levenshtein edit distance between lowercase strings `a` and `b` for CLI typo suggestions.

| Parameter | Description |
| --- | --- |
| `a` | First string. |
| `b` | Second string. |

**Returns:** Minimum single-character edit distance.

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
| `shellName` | Target shell identifier. |

**Returns:** Ready-to-source completion script, or empty string.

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

### `cmdSend`

```up
func cmdSend(args: List<str>) -> int
```

Runs `upcom send [peer] <message|->` for one-shot messages or stdin pipe streaming.

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `send`. |

**Returns:** Process exit code.

### `cmdClip`

```up
func cmdClip(args: List<str>) -> int
```

Runs `upcom clip [peer] [text]` to push local clipboard or text to remote peer(s).

| Parameter | Description |
| --- | --- |
| `args` | CLI arguments starting after `clip`. |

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

