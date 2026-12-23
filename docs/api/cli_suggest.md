# Module `cli.suggest`

Source: `src/cli/suggest.up`

Context-aware auto-suggestion and tab-completion engine for @peer mentions, slash commands, local file paths, and command history.

## Classes

### `SuggestEntry`

```up
class SuggestEntry
```

Internal scored candidate record sorted natively with `List.sort(cmp)`.

#### Fields

| Field | Declaration |
| --- | --- |
| `cand` | `cand: str` |
| `hint` | `hint: str` |
| `score` | `score: int` |
| `ord` | `ord: int` |

#### `init`

```up
func init(cand: str, hint: str, score: int, ord: int)
```

Initializes a scored suggestion entry.

| Parameter | Description |
| --- | --- |
| `cand` | Candidate completion text. |
| `hint` | Short descriptive hint. |
| `score` | Fuzzy match score. |
| `ord` | Insertion order used for deterministic tie-breaking. |

### `SuggestResult`

```up
class SuggestResult
```

Ranked auto-suggestion result for the active input buffer.

#### Fields

| Field | Declaration |
| --- | --- |
| `kind` | `kind: str` |
| `tokenStart` | `tokenStart: int` |
| `prefix` | `prefix: str` |
| `candidates` | `candidates: List<str>` |
| `hints` | `hints: List<str>` |
| `appendSpace` | `appendSpace: bool` |

#### `init`

```up
func init()
```

Initializes an empty SuggestResult.

## Functions

### `suggestMatchScore`

```up
func suggestMatchScore(cand: str, query: str) -> int
```

Computes a fuzzy match score for `query` against `cand` (`0` = no match, higher = better).
Prioritizes exact prefix (`300`), word/hyphen boundary match (`220`), substring (`150`), and ordered subsequence (`80`).

| Parameter | Description |
| --- | --- |
| `cand` | Candidate string (e.g. `"studio-mac"`). |
| `query` | Lowercase query string (e.g. `"sm"` or `"st"`). |

**Returns:** Integer match score (`0` if unmatched).

### `suggestPushUnique`

```up
func suggestPushUnique(entries: List<SuggestEntry>, cand: str, hint: str, score: int)
```

Appends a unique candidate entry to `entries` if not already present.

| Parameter | Description |
| --- | --- |
| `entries` | Scored entry list (mutated in place). |
| `cand` | Candidate completion text. |
| `hint` | Short descriptive hint. |
| `score` | Match score. |

### `suggestFinalize`

```up
func suggestFinalize(res: SuggestResult, entries: List<SuggestEntry>, maxCount: int)
```

Sorts `entries` in descending score order (stable by insertion order) using `List.sort(cmp)` and populates `res`.

| Parameter | Description |
| --- | --- |
| `res` | Target SuggestResult (mutated in place). |
| `entries` | Collected scored candidate entries. |
| `maxCount` | Maximum entries to keep (`<= 0` means unlimited). |

### `suggestTokenStart`

```up
func suggestTokenStart(buf: str) -> int
```

Finds the starting byte index of the last whitespace-delimited token in `buf`.

| Parameter | Description |
| --- | --- |
| `buf` | Current raw input buffer. |

**Returns:** Byte offset of the active token start (`len(buf)` when trailing space).

### `suggestPeers`

```up
func suggestPeers(query: str, peers: List<str>, selfPeer: str, recentPeer: str, withAt: bool, tokenStart: int, rawPrefix: str) -> SuggestResult
```

Ranks active peer handles and `"all"` for `@mention` or `/to <peer>` completion.
Boosts `recentPeer` so the last peer you interacted with is suggested first on bare `@`.

| Parameter | Description |
| --- | --- |
| `query` | Partial peer name without leading `@`. |
| `peers` | Active group peer handles. |
| `selfPeer` | Local peer handle (deprioritized/excluded unless explicitly typed). |
| `recentPeer` | Most recently active peer handle. |
| `withAt` | Whether to prepend `@` to returned candidates. |
| `tokenStart` | Start byte index in the input buffer. |
| `rawPrefix` | Original active token text. |

**Returns:** Populated SuggestResult.

### `suggestSlashCommands`

```up
func suggestSlashCommands(rawPrefix: str) -> SuggestResult
```

Ranks interactive slash commands matching `rawPrefix` (such as `"/"` or `"/se"`).

| Parameter | Description |
| --- | --- |
| `rawPrefix` | Active slash token starting with `/`. |

**Returns:** Populated SuggestResult.

### `suggestFilePath`

```up
func suggestFilePath(tokenStart: int, rawPrefix: str) -> SuggestResult
```

Suggests local files and subdirectories for `/send <path>`.

| Parameter | Description |
| --- | --- |
| `tokenStart` | Start byte index of the path token. |
| `rawPrefix` | Current partial path token. |

**Returns:** Populated SuggestResult.

### `suggestHistory`

```up
func suggestHistory(buf: str) -> SuggestResult
```

Scans persistent terminal command history (newest first) for an inline prefix autosuggestion.

| Parameter | Description |
| --- | --- |
| `buf` | Current raw input buffer. |

**Returns:** SuggestResult with at most one history completion.

### `suggestAnalyze`

```up
func suggestAnalyze(buf: str, peers: List<str>, selfPeer: str, recentPeer: str) -> SuggestResult
```

Analyzes the active interactive input buffer and returns context-aware completions.
Supports `@peer` mentions anywhere in the line, `/` slash commands, `/to <peer>`,
`/send <local-path>`, and command history autosuggestions.

| Parameter | Description |
| --- | --- |
| `buf` | Current edit buffer. |
| `peers` | Live connected peer handles. |
| `selfPeer` | Local peer handle. |
| `recentPeer` | Most recently active peer handle. |

**Returns:** Ranked SuggestResult.

### `suggestApply`

```up
func suggestApply(buf: str, res: SuggestResult, selIdx: int) -> str
```

Applies candidate `selIdx` from `res` onto `buf`, replacing the active token.

| Parameter | Description |
| --- | --- |
| `buf` | Current edit buffer. |
| `res` | Active SuggestResult. |
| `selIdx` | Candidate index to apply. |

**Returns:** Updated edit buffer string.

### `suggestFormatGhost`

```up
func suggestFormatGhost(res: SuggestResult, selIdx: int) -> str
```

Formats a concise dimmed inline ghost suffix and compact multi-match preview for the active prompt line.
Stays strictly single-line so `\r\x1b[2K` erases it cleanly with zero scrollback pollution.

| Parameter | Description |
| --- | --- |
| `res` | Active SuggestResult. |
| `selIdx` | Active candidate index (`0` by default, incremented by Tab). |

**Returns:** ANSI-dimmed inline preview string (or `""` when no candidates match).

