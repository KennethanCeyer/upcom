# Module `session.client`

Source: `src/session/client.up`

Reactive event-driven peer client built on `asyncio`, RFC 8439 ChaCha20-Poly1305 v2 binary framing, zero-copy streaming 64 KiB file transfers, multiplexed channels, and resumable chunk recovery.

## Classes

### `GroupClient`

```up
class GroupClient
```

Connected peer client supporting reactive event-driven waits, multiplexed channels, streaming 64 KiB binary file transfers with chunk resume, and clipboard sync.

#### Fields

| Field | Declaration |
| --- | --- |
| `channel` | `channel: PeerChannel` |
| `loopId` | `loopId: int` |
| `peers` | `peers: List<str>` |
| `peerStatus` | `peerStatus: Map<str,str>` |
| `inbox` | `inbox: List<WireEnvelope>` |
| `pendingInbox` | `pendingInbox: List<WireEnvelope>` |
| `transfers` | `transfers: Map<str,FileTransferState>` |
| `deduper` | `deduper: ProtoDeduper` |
| `receivedDir` | `receivedDir: str` |
| `autoClip` | `autoClip: bool` |
| `shaAccel` | `shaAccel: bool` |
| `posixStream` | `posixStream: bool` |
| `memStreamBusy` | `memStreamBusy: bool` |
| `fileIoBuf` | `fileIoBuf: RawTxBuf` |
| `shaCtx` | `shaCtx: CMem` |
| `shaOut` | `shaOut: CMem` |
| `code` | `code: str` |
| `passphrase` | `passphrase: str` |

#### `init`

```up
func init()
```

Initializes a disconnected GroupClient with lazy directory resolution.

#### `ensureReceivedDir`

```up
func ensureReceivedDir() -> str
```

Lazily resolves and caches the received files directory (`~/.upcom/received`).

**Returns:** Directory path string.

#### `flushInbox`

```up
func flushInbox()
```

Flushes any buffered incoming envelopes to persistent `~/.upcom/inbox.jsonl`.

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

| Parameter | Description |
| --- | --- |
| `statusJson` | Compact presence JSON string. |

**Returns:** True if sent cleanly.

#### `statusSnapshotJson`

```up
func statusSnapshotJson(checkPath: str) -> str
```

Returns a compact JSON presence snapshot and optional file/worktree conflict check across active sessions.

| Parameter | Description |
| --- | --- |
| `checkPath` | Optional file or worktree path to test for conflicts. |

**Returns:** JSON snapshot string.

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

#### `sendMessageOnChannel`

```up
func sendMessageOnChannel(toPeer: str, channel: str, body: str) -> bool
```

Sends an encrypted text message tagged with logical multiplexed `channel` to `toPeer` (or `"all"`).

| Parameter | Description |
| --- | --- |
| `toPeer` | Target peer handle or `"all"`. |
| `channel` | Logical channel name (empty for default channel). |
| `body` | UTF-8 message body. |

**Returns:** True if sent cleanly.

#### `sendMessageWithId`

```up
func sendMessageWithId(toPeer: str, channel: str, msgId: str, body: str) -> bool
```

Sends an encrypted text message tagged with logical multiplexed `channel` and explicit deduplication `msgId` to `toPeer` (or `"all"`).

| Parameter | Description |
| --- | --- |
| `toPeer` | Target peer handle or `"all"`. |
| `channel` | Logical channel name (empty for default channel). |
| `msgId` | Client-assigned idempotency identifier used to drop duplicates across reconnects. |
| `body` | UTF-8 message body. |

**Returns:** True if sent cleanly.

#### `reconnect`

```up
func reconnect(timeoutMs: int) -> bool
```

Reconnects to the last joined group after a network drop while preserving inbox history, partial transfers, and message deduplication state.

| Parameter | Description |
| --- | --- |
| `timeoutMs` | Connection timeout in milliseconds. |

**Returns:** True on successful authenticated rejoin.

#### `inboxForChannel`

```up
func inboxForChannel(channel: str) -> List<WireEnvelope>
```

Returns buffered inbox envelopes filtered to `channel` (empty string returns all envelopes).

| Parameter | Description |
| --- | --- |
| `channel` | Logical channel name filter. |

**Returns:** Filtered list of WireEnvelopes.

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

Sends a local file in binary-safe encrypted chunks with SHA-256 verification (64 KiB zero-copy v2 binary streaming on TCP).

| Parameter | Description |
| --- | --- |
| `toPeer` | Target peer handle or `"all"`. |
| `localPath` | Path to the local file. |

**Returns:** Number of frames transmitted (0 on error).

#### `sendFileFastSmall`

```up
func sendFileFastSmall(rfd: int, byteSize: int, target: str, chClean: str, tid: str, metaS: WireEnvelope, cb: int, totalChunks: int) -> int
```

Sends a small file (`<= 256 KiB`) on POSIX TCP v2 with concurrent SHA-256 overlap and coalesced framing.

#### `sendFileStreamLarge`

```up
func sendFileStreamLarge(rfd: int, byteSize: int, target: str, chClean: str, tid: str, metaS: WireEnvelope, cb: int, totalChunks: int, limitRateBps: int) -> int
```

Streams a large file in O(1) memory (64 KiB chunks) with incremental SHA-256 and optional `--limit-rate` pacing.

#### `sendFileOnChannel`

```up
func sendFileOnChannel(toPeer: str, channel: str, localPath: str) -> int
```

Sends a local file tagged with logical multiplexed `channel` using 64 KiB zero-copy binary AEAD chunks on TCP v2.

#### `sendFileWithRate`

```up
func sendFileWithRate(toPeer: str, channel: str, localPath: str, limitRateBps: int) -> int
```

Sends a local file on `channel` with optional bandwidth cap `limitRateBps` (0 = unlimited).

#### `sendBytesAsFile`

```up
func sendBytesAsFile(toPeer: str, channel: str, fileName: str, data: Bytes, limitRateBps: int) -> int
```

Sends an in-memory `Bytes` payload (e.g. piped stdin stream or `UPDR` directory bundle) as an E2EE verified file.

#### `resumeFileWithCommit`

```up
func resumeFileWithCommit(toPeer: str, localPath: str, transferId: str, missingIndices: List<int>, chunkBytes: int, sendCommit: bool) -> int
```

Resumes an interrupted file transfer by retransmitting only `missingIndices` (optionally followed by `file_commit`).

#### `resumeFile`

```up
func resumeFile(toPeer: str, localPath: str, transferId: str, missingIndices: List<int>, chunkBytes: int) -> int
```

Resumes an interrupted file transfer by retransmitting only the missing chunk indices in `missingIndices`.

#### `requestFileResume`

```up
func requestFileResume(toPeer: str, transferId: str) -> bool
```

Sends a `file_resume` control envelope asking `toPeer` to retransmit missing chunks for an incomplete transfer.

| Parameter | Description |
| --- | --- |
| `toPeer` | Original sender handle. |
| `transferId` | Incomplete transfer identifier. |

**Returns:** True if the resume request was sent.

#### `applyEnvelope`

```up
func applyEnvelope(env: WireEnvelope)
```

Processes a received decoded `WireEnvelope` and updates peers, presence, transfers, or inbox.

| Parameter | Description |
| --- | --- |
| `env` | Decoded WireEnvelope. |

#### `applyE2eeFileChunk`

```up
func applyE2eeFileChunk(bodyPtr: Ptr, bodyLen: int) -> bool
```

Decrypts and applies a true E2EE (`kindCode == 12`) file chunk directly into the contiguous `Bytes` reassembly buffer.

| Parameter | Description |
| --- | --- |
| `bodyPtr` | Pointer to link-authenticated E2EE body (`meta + e2eeCiphertext + 16B e2eeTag`). |
| `bodyLen` | Total E2EE body byte length. |

**Returns:** True if the inner end-to-end Poly1305 tag verified cleanly.

#### `drainReadable`

```up
func drainReadable() -> int
```

Drains available v2 binary AEAD and v1 text frames from the socket without busy-waiting.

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

Saves any incomplete binary transfers as `.part` files, flushes buffered inbox entries, sends a graceful leave notice, and closes the socket and `asyncio` loop.

