# Module `session.client`

Source: `src/session/client.up`

Reactive event-driven peer client built on `asyncio` and E2EE TCP channels for CLI, interactive chat, and MCP agents.

## Classes

### `GroupClient`

```up
class GroupClient
```

Connected peer client supporting reactive event-driven waits, messaging, file byte transfers, and clipboard sync.

#### Fields

| Field | Declaration |
| --- | --- |
| `channel` | `channel: PeerChannel` |
| `loopId` | `loopId: int` |
| `peers` | `peers: List<str>` |
| `peerStatus` | `peerStatus: Map<str,str>` |
| `inbox` | `inbox: List<WireEnvelope>` |
| `transfers` | `transfers: Map<str,FileTransferState>` |
| `receivedDir` | `receivedDir: str` |
| `autoClip` | `autoClip: bool` |
| `code` | `code: str` |
| `passphrase` | `passphrase: str` |

#### `init`

```up
func init()
```

Initializes a disconnected GroupClient.

#### `connect`

```up
func connect(codeStr: str, peerName: str, passphrase: str, timeoutMs: int) -> bool
```

Connects to a group host using a join code and registers the socket on an `asyncio` loop.

| Parameter | Description |
| --- | --- |
| `codeStr` | join code issued by the host. |
| `peerName` | Desired peer handle. |
| `passphrase` | Optional shared passphrase. |
| `timeoutMs` | Connection timeout in milliseconds. |

**Returns:** True on successful authenticated join.

#### `isConnected`

```up
func isConnected() -> bool
```

Returns whether the client currently holds a live authenticated connection.

**Returns:** True if connected.

#### `publishStatus`

```up
func publishStatus(statusJson: str) -> bool
```

Publishes this session's compact structured status out-of-band without polluting any peer's chat inbox.

#### `statusSnapshotJson`

```up
func statusSnapshotJson(checkPath: str) -> str
```

Returns a compact JSON presence snapshot and optional file/worktree conflict check across active sessions.

#### `sendMessage`

```up
func sendMessage(toPeer: str, body: str) -> bool
```

Sends an encrypted text message to `toPeer` (or `"all"`).

| Parameter | Description |
| --- | --- |
| `toPeer` | Target peer handle or `"all"`. |
| `body` | UTF-8 message body. |

**Returns:** True if sent cleanly.

#### `sendClipboard`

```up
func sendClipboard(toPeer: str, clipText: str) -> bool
```

Pushes UTF-8 text to a remote peer's clipboard (or all peers).

| Parameter | Description |
| --- | --- |
| `toPeer` | Target peer handle or `"all"`. |
| `clipText` | Text to transfer into remote clipboard. |

**Returns:** True if sent cleanly.

#### `sendFile`

```up
func sendFile(toPeer: str, localPath: str) -> int
```

Sends a local file in binary-safe encrypted chunks with SHA-256 verification.

| Parameter | Description |
| --- | --- |
| `toPeer` | Target peer handle or `"all"`. |
| `localPath` | Path to the local file. |

**Returns:** Number of envelopes transmitted (0 on error).

#### `drainReadable`

```up
func drainReadable() -> int
```

Drains available encrypted frames from the socket without busy-waiting.

**Returns:** Number of application envelopes processed.

#### `waitReactive`

```up
func waitReactive(timeoutMs: int) -> int
```

Reactively blocks on `asyncio.loopWait` (zero CPU busy-wait) until an incoming message/file arrives or `timeoutMs` expires.

| Parameter | Description |
| --- | --- |
| `timeoutMs` | Maximum wait time in milliseconds. |

**Returns:** Number of new messages queued in `inbox`.

#### `disconnect`

```up
func disconnect()
```

Sends a graceful leave notice and closes the socket and `asyncio` loop.

