# Module `session.store`

Source: `src/session/store.up`

Persistent local session state, received file directory, and reactive inbox log under `~/.upcom` (or `UPCOM_HOME`).

## Classes

### `SessionRecord`

```up
class SessionRecord
```

Stored local session configuration persisted between CLI invocations and MCP tools.

#### Fields

| Field | Declaration |
| --- | --- |
| `role` | `role: str` |
| `peerName` | `peerName: str` |
| `code` | `code: str` |
| `passphrase` | `passphrase: str` |
| `host` | `host: str` |
| `port` | `port: int` |
| `webPort` | `webPort: int` |
| `ipcPath` | `ipcPath: str` |

#### `init`

```up
func init()
```

Initializes an empty SessionRecord.

## Functions

### `storeHomeDir`

```up
func storeHomeDir() -> str
```

Resolves the canonical `upcom` home directory (`UPCOM_HOME` override or `~/.upcom`).

**Returns:** Directory path string.

### `storeEnsureDirs`

```up
func storeEnsureDirs()
```

Ensures `~/.upcom` and its subdirectories exist on disk.

### `storeReceivedDir`

```up
func storeReceivedDir() -> str
```

Returns the path to the received files directory (`~/.upcom/received`).

**Returns:** Directory path.

### `storeHistoryFile`

```up
func storeHistoryFile() -> str
```

Returns the path to the interactive shell command history file.

**Returns:** File path.

### `storeSessionFile`

```up
func storeSessionFile() -> str
```

Returns the path to the active session metadata file.

**Returns:** File path.

### `storeInboxFile`

```up
func storeInboxFile() -> str
```

Returns the path to the JSONL inbox log file.

**Returns:** File path.

### `storeTotpFile`

```up
func storeTotpFile() -> str
```

Returns the path to the optional two-factor authentication config file (`~/.upcom/totp.json`).

**Returns:** File path.

### `storeJsonEscape`

```up
func storeJsonEscape(s: str) -> str
```

Escapes a UTF-8 string for JSON serialization without pulling floating-point printf formatters into host startup RSS.

| Parameter | Description |
| --- | --- |
| `s` | Raw string value. |

**Returns:** JSON-escaped string (without enclosing quotes).

### `storeSaveSession`

```up
func storeSaveSession(rec: SessionRecord)
```

Saves the active session metadata to `~/.upcom/session.json`.

| Parameter | Description |
| --- | --- |
| `rec` | SessionRecord to persist. |

### `storeLoadSession`

```up
func storeLoadSession() -> SessionRecord
```

Loads the active session metadata from `~/.upcom/session.json`, or returns an empty record if none exists.

**Returns:** Loaded SessionRecord.

### `storeClearSession`

```up
func storeClearSession()
```

Clears the active session metadata file.

### `storeResolveCode`

```up
func storeResolveCode(explicitCode: str) -> str
```

Resolves an explicit join code or falls back to the persisted active session code.

| Parameter | Description |
| --- | --- |
| `explicitCode` | Optional code supplied via CLI or tool argument. |

**Returns:** Resolved join code string, or empty if unavailable.

### `storeResolvePassphrase`

```up
func storeResolvePassphrase(explicitCode: str, explicitPass: str) -> str
```

Resolves an explicit passphrase or falls back to the persisted session passphrase when targeting the same active session.

| Parameter | Description |
| --- | --- |
| `explicitCode` | Optional explicit join code supplied by caller (empty means active session). |
| `explicitPass` | Optional explicit passphrase supplied by caller. |

**Returns:** Resolved passphrase string (never leaks cached passphrase to an unrelated join code).

### `storeAppendInbox`

```up
func storeAppendInbox(env: WireEnvelope)
```

Appends a received WireEnvelope as one JSON line in `~/.upcom/inbox.jsonl`.

| Parameter | Description |
| --- | --- |
| `env` | Received envelope to record. |

### `storeReadInbox`

```up
func storeReadInbox() -> List<WireEnvelope>
```

Reads all buffered WireEnvelopes from `~/.upcom/inbox.jsonl`.

**Returns:** List of stored WireEnvelopes in arrival order.

### `storeClearInbox`

```up
func storeClearInbox()
```

Clears `~/.upcom/inbox.jsonl`.

