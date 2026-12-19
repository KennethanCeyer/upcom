# Module `cli.cmd_help`

Source: `src/cli/cmd_help.up`

CLI help text, typo suggestion engine, shell completion generators, argument preparation, and `--json` NDJSON event formatting.

## Functions

### `cmdPrintJsonEvent`

```up
func cmdPrintJsonEvent(event: str, payload: str)
```

Emits a single-line NDJSON CLI event object to stdout for automation pipelines.

| Parameter | Description |
| --- | --- |
| `event` | Event name (e.g. `"host_ready"`, `"sent"`, `"received"`, `"peer_discovered"`). |
| `payload` | Extra JSON object fields serialized as a JSON string (or `"{}"`). |

### `cmdPrintHelp`

```up
func cmdPrintHelp()
```

Prints concise, usage-first help text for the `upcom` CLI.

### `cmdHelpEditDistance`

```up
func cmdHelpEditDistance(a: str, b: str) -> int
```

Computes the Levenshtein edit distance between lowercase strings `a` and `b` for CLI typo suggestions.

| Parameter | Description |
| --- | --- |
| `a` | First string. |
| `b` | Second string. |

**Returns:** Minimum single-character edits required to transform `a` into `b`.

### `cmdHelpDidYouMean`

```up
func cmdHelpDidYouMean(input: str, candidates: List<str>) -> str
```

Finds the closest matching command name from `candidates` for a mistyped `input` token.

| Parameter | Description |
| --- | --- |
| `input` | Unknown user-supplied command token. |
| `candidates` | List of valid command names. |

**Returns:** Closest candidate if within edit-distance threshold, or empty string.

### `cmdCompBash`

```up
func cmdCompBash() -> str
```

Returns the bash completion script for `upcom`.

**Returns:** Bash completion script text.

### `cmdCompZsh`

```up
func cmdCompZsh() -> str
```

Returns the zsh completion script for `upcom`.

**Returns:** Zsh completion script text.

### `cmdCompFish`

```up
func cmdCompFish() -> str
```

Returns the fish completion script for `upcom`.

**Returns:** Fish completion script text.

### `cmdCompPwsh`

```up
func cmdCompPwsh() -> str
```

Returns the PowerShell completion script for `upcom`.

**Returns:** PowerShell completion script text.

### `cmdHelpCompletionScript`

```up
func cmdHelpCompletionScript(shellName: str) -> str
```

Generates a shell completion script for `bash`, `zsh`, `fish`, or `pwsh`.

| Parameter | Description |
| --- | --- |
| `shellName` | Target shell identifier. |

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

### `cmdHelpPrepareArgs`

```up
func cmdHelpPrepareArgs(rawArgs: List<str>, isTty: bool) -> List<str>
```

Configures ANSI color mode cleanly for TTY vs piped non-TTY output and strips `--no-color`/`--plain` flags.

| Parameter | Description |
| --- | --- |
| `rawArgs` | Raw command-line arguments. |
| `isTty` | True when stdout is connected to an interactive terminal. |

**Returns:** Filtered argument list.

