# Module `platform.clipboard`

Source: `src/platform/clipboard.up`

Cross-platform clipboard read/write adapters for Linux (Wayland/X11), macOS, Windows/WSL, and OSC 52 terminals.

## Functions

### `clipSelectBackend`

```up
func clipSelectBackend(plat: str, hasClipExe: bool, hasWlCopy: bool, hasXclip: bool, hasXsel: bool) -> str
```

Detects the best available system clipboard backend name for a given platform and tool availability.

| Parameter | Description |
| --- | --- |
| `plat` | Platform string (`linux`, `darwin`, `windows`). |
| `hasClipExe` | True if `clip.exe` is available (Windows or WSL). |
| `hasWlCopy` | True if `wl-copy` is available under Wayland. |
| `hasXclip` | True if `xclip` is available. |
| `hasXsel` | True if `xsel` is available. |

**Returns:** Backend identifier (`pbcopy`, `clip.exe`, `wl-copy`, `xclip`, `xsel`, or `osc52`).

### `clipDetectBackend`

```up
func clipDetectBackend() -> str
```

Detects the best available system clipboard backend on the current machine.

**Returns:** Backend name (`"file"`, `"pbcopy"`, `"clip.exe"`, `"wl-copy"`, `"xclip"`, `"xsel"`, or `"osc52"`).

### `clipWriteCommand`

```up
func clipWriteCommand(backend: str, tmpPath: str) -> str
```

Returns the OS shell command to write `tmpPath` into the clipboard for `backend`, or `""` for OSC 52.

| Parameter | Description |
| --- | --- |
| `backend` | Backend identifier from `clipDetectBackend`. |
| `tmpPath` | Temporary file holding UTF-8 clipboard bytes. |

**Returns:** Shell command string, or `""` for OSC 52 fallback.

### `clipReadCommand`

```up
func clipReadCommand(backend: str) -> str
```

Returns the OS shell command to read the system clipboard for `backend`, or `""` if unsupported.

| Parameter | Description |
| --- | --- |
| `backend` | Backend identifier from `clipDetectBackend`. |

**Returns:** Shell command string, or `""`.

### `clipWriteArgv`

```up
func clipWriteArgv(backend: str) -> List<str>
```

Returns the direct argv to write clipboard UTF-8 stdin for `backend`, or empty list for OSC 52.

| Parameter | Description |
| --- | --- |
| `backend` | Backend identifier from `clipDetectBackend`. |

**Returns:** Process argv list, or empty list for OSC 52 fallback.

### `clipReadArgv`

```up
func clipReadArgv(backend: str) -> List<str>
```

Returns the direct argv to read clipboard UTF-8 stdout for `backend`, or empty list if unsupported.

| Parameter | Description |
| --- | --- |
| `backend` | Backend identifier from `clipDetectBackend`. |

**Returns:** Process argv list, or empty list.

### `clipOsc52Sequence`

```up
func clipOsc52Sequence(text: str) -> str
```

Encodes text as an OSC 52 terminal escape sequence for SSH/remote terminal clipboard sync.

| Parameter | Description |
| --- | --- |
| `text` | UTF-8 text to place in the terminal clipboard. |

**Returns:** OSC 52 escape sequence string.

### `clipWrite`

```up
func clipWrite(text: str) -> bool
```

Writes `text` into the local system clipboard using the detected backend (or `UPCOM_CLIP_FILE` in tests).

| Parameter | Description |
| --- | --- |
| `text` | UTF-8 text to copy. |

**Returns:** True if clipboard write succeeded.

### `clipRead`

```up
func clipRead() -> str
```

Reads current UTF-8 text from the local system clipboard (or `UPCOM_CLIP_FILE` in tests).

**Returns:** Clipboard text string (empty if unavailable).

