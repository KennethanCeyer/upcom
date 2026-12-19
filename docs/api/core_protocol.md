# Module `core.protocol`

Source: `src/core/protocol.up`

Wire protocol envelopes, v2 compact binary frame codec, v1 line-delimited encrypted frame codec, multiplexed channels, and deterministic peer handle disambiguation.

## Classes

### `WireEnvelope`

```up
class WireEnvelope
```

Structured application message exchanged across an encrypted upcom group.

#### Fields

| Field | Declaration |
| --- | --- |
| `kind` | `kind: str` |
| `fromPeer` | `fromPeer: str` |
| `toPeer` | `toPeer: str` |
| `channel` | `channel: str` |
| `msgId` | `msgId: str` |
| `timestampMs` | `timestampMs: int` |
| `body` | `body: str` |
| `fileName` | `fileName: str` |
| `fileSize` | `fileSize: int` |
| `fileSha256` | `fileSha256: str` |
| `chunkIdx` | `chunkIdx: int` |
| `chunkTotal` | `chunkTotal: int` |
| `chunkBytes` | `chunkBytes: int` |
| `shaMode` | `shaMode: int` |
| `dataHex` | `dataHex: str` |
| `peers` | `peers: List<str>` |

#### `init`

```up
func init()
```

Constructs an empty WireEnvelope with safe defaults.

### `ProtoDeduper`

```up
class ProtoDeduper
```

Bounded FIFO deduplication cache tracking recent message identifiers to drop duplicates across session reconnects.

#### Fields

| Field | Declaration |
| --- | --- |
| `maxEntries` | `maxEntries: int` |
| `seen` | `seen: Map<str,int>` |
| `order` | `order: List<str>` |

#### `init`

```up
func init(maxEntries: int)
```

Initializes a bounded message deduplicator.

| Parameter | Description |
| --- | --- |
| `maxEntries` | Maximum identifiers retained before oldest entries are evicted (defaults to 256 if <= 0). |

#### `accept`

```up
func accept(key: str) -> bool
```

Records `key` and returns true if `key` is new, or false if it was already seen (duplicate).
Empty keys are never deduplicated and always return true.

| Parameter | Description |
| --- | --- |
| `key` | Composite deduplication key (e.g. `"peer:msgId"`). |

**Returns:** True if unseen, false if duplicate.

#### `clear`

```up
func clear()
```

Clears all recorded message identifiers.

## Functions

### `protoSanitizePeerName`

```up
func protoSanitizePeerName(raw: str) -> str
```

Sanitizes a peer handle to lowercase alphanumeric, hyphen, and underscore (1..24 chars).

| Parameter | Description |
| --- | --- |
| `raw` | User-provided or hostname-derived peer name. |

**Returns:** Clean peer handle defaulting to `"peer"`.

### `protoSanitizeChannel`

```up
func protoSanitizeChannel(raw: str) -> str
```

Sanitizes an optional logical channel name (empty for default room channel, or 1..32 lowercase `[a-z0-9_-]`).

| Parameter | Description |
| --- | --- |
| `raw` | User-provided channel name. |

**Returns:** Sanitized channel name, or empty string if unspecified.

### `protoDefaultPeerName`

```up
func protoDefaultPeerName(hostname: str, ip: str) -> str
```

Picks a default peer handle from `hostname`, falling back to `ip` when `hostname` is empty or generic (`localhost`, `unknown`).

| Parameter | Description |
| --- | --- |
| `hostname` | Local OS hostname. |
| `ip` | Local IPv4 address fallback. |

**Returns:** Clean peer handle defaulting to hostname, IP, or `"peer"`.

### `protoUniquePeerName`

```up
func protoUniquePeerName(requested: str, existing: List<str>) -> str
```

Resolves a unique peer handle within a group, appending `-2`, `-3`, etc. on collision.

| Parameter | Description |
| --- | --- |
| `requested` | Desired peer name. |
| `existing` | Active peer handles currently in the group. |

**Returns:** Guaranteed unique peer handle.

### `protoEnvelopeToJson`

```up
func protoEnvelopeToJson(env: WireEnvelope) -> str
```

Serializes a WireEnvelope into a compact JSON string.

| Parameter | Description |
| --- | --- |
| `env` | Envelope to serialize. |

**Returns:** JSON string representation.

### `protoEnvelopeFromJson`

```up
func protoEnvelopeFromJson(raw: str) -> WireEnvelope
```

Deserializes a JSON string into a WireEnvelope (empty `kind` signals parse error).

| Parameter | Description |
| --- | --- |
| `raw` | JSON payload string. |

**Returns:** Parsed WireEnvelope.

### `protoBinKindCode`

```up
func protoBinKindCode(kind: str) -> int
```

Maps a WireEnvelope `kind` string to its compact 7-bit v2 binary kind code.

| Parameter | Description |
| --- | --- |
| `kind` | Envelope kind string. |

**Returns:** Integer kind code (`1..10`, or `0` for JSON fallback).

### `protoBinKindName`

```up
func protoBinKindName(code: int) -> str
```

Maps a v2 binary kind code back to its canonical `WireEnvelope.kind` string.

| Parameter | Description |
| --- | --- |
| `code` | Integer kind code (`1..11`). |

**Returns:** Kind string, or empty string for fallback code `0`.

### `protoBinPayloadSize`

```up
func protoBinPayloadSize(env: WireEnvelope) -> int
```

Computes the exact encoded byte length needed to serialize `env` into a v2 binary payload buffer (excluding the 14-byte header and 16-byte tag).

| Parameter | Description |
| --- | --- |
| `env` | WireEnvelope to measure. |

**Returns:** Byte length required for binary payload encoding (0 signals JSON fallback).

### `protoEncodeBinEnvelope`

```up
func protoEncodeBinEnvelope(env: WireEnvelope, dst: Ptr) -> int
```

Encodes a WireEnvelope into compact v2 binary form at `dst` (caller must provide at least `protoBinPayloadSize(env) + 1` bytes).

| Parameter | Description |
| --- | --- |
| `env` | WireEnvelope to encode. |
| `dst` | Destination raw byte pointer. |

**Returns:** Encoded byte length, or -1 if envelope requires JSON fallback (`kindCode == 0`).

### `protoEncodeBinFileChunk`

```up
func protoEncodeBinFileChunk(fromPeer: str, toPeer: str, channel: str, transferId: str, chunkIdx: int, chunkTotal: int, rawData: Ptr, rawLen: int, dst: Ptr) -> int
```

Encodes a raw binary file chunk (zero hex bloat!) directly into `dst` (caller needs `12 + len(from) + len(to) + len(chan) + len(id) + dataLen + 1` bytes).

| Parameter | Description |
| --- | --- |
| `fromPeer` | Sender handle. |
| `toPeer` | Target handle or `"all"`. |
| `channel` | Optional multiplexed channel name. |
| `transferId` | Transfer identifier. |
| `chunkIdx` | Zero-based chunk index. |
| `chunkTotal` | Total chunk count. |
| `rawData` | Pointer to raw binary chunk bytes. |
| `rawLen` | Number of raw binary bytes in this chunk. |
| `dst` | Destination raw byte pointer. |

**Returns:** Encoded payload byte length, or -1 on invalid header lengths.

### `protoBinBytesEqStr`

```up
func protoBinBytesEqStr(ptr: Ptr, n: int, s: str) -> bool
```

Compares `n` raw bytes at `ptr` directly against string `s` with zero heap string allocations.

| Parameter | Description |
| --- | --- |
| `ptr` | Pointer to raw bytes. |
| `n` | Byte length at `ptr`. |
| `s` | Target string to compare against. |

**Returns:** True if and only if lengths and all bytes match.

### `protoBinPeekTarget`

```up
func protoBinPeekTarget(kindCode: int, src: Ptr, n: int) -> str
```

Extracts the target peer handle (`toPeer`) directly from a decrypted v2 binary payload without allocating a full `WireEnvelope`.
Valid for all standard v2 kind codes (`1..7`) whose header begins with `[fromLen:u8, toLen:u8, ...]`.

| Parameter | Description |
| --- | --- |
| `kindCode` | Frame kind code (`1..10`). |
| `src` | Decrypted payload pointer. |
| `n` | Decrypted payload byte length. |

**Returns:** Target peer handle string, or empty string if malformed.

### `protoBinPeekFrom`

```up
func protoBinPeekFrom(kindCode: int, src: Ptr, n: int) -> str
```

Extracts the sender peer handle (`fromPeer`) directly from a decrypted v2 binary payload without allocating a full `WireEnvelope`.

| Parameter | Description |
| --- | --- |
| `kindCode` | Frame kind code (`1..10`). |
| `src` | Decrypted payload pointer. |
| `n` | Decrypted payload byte length. |

**Returns:** Sender peer handle string, or empty string if malformed.

### `protoDecodeBinEnvelope`

```up
func protoDecodeBinEnvelope(kindCode: int, src: Ptr, n: int) -> WireEnvelope
```

Decodes a v2 binary payload (excluding `file_chunk` raw streaming handled zero-copy) into a `WireEnvelope`.

| Parameter | Description |
| --- | --- |
| `kindCode` | Frame kind code (`0..10`). |
| `src` | Decrypted payload pointer. |
| `n` | Decrypted payload byte length. |

**Returns:** Decoded WireEnvelope (empty `kind` on malformed payload).

### `protoBuildKnockLine`

```up
func protoBuildKnockLine(clientNonce: str, peerName: str, tagHex: str) -> str
```

Builds the client-first authenticated knock line (`K|<nonce>|<peerName>|<tag>\n`).

| Parameter | Description |
| --- | --- |
| `clientNonce` | 32-char client hex nonce. |
| `peerName` | Sanitized peer handle. |
| `tagHex` | 64-char HMAC knock tag. |

**Returns:** Newline-terminated knock frame.

### `protoBuildWelcomeLine`

```up
func protoBuildWelcomeLine(serverNonce: str, assignedPeer: str, hostPeer: str, tagHex: str) -> str
```

Builds the host's authenticated welcome line (`W|<serverNonce>|<assignedPeer>|<hostPeer>|<tag>\n`).

| Parameter | Description |
| --- | --- |
| `serverNonce` | 32-char server hex nonce. |
| `assignedPeer` | Unique peer handle assigned to the client. |
| `hostPeer` | Host peer handle. |
| `tagHex` | 64-char HMAC welcome tag. |

**Returns:** Newline-terminated welcome frame.

### `protoSealEnvelope`

```up
func protoSealEnvelope(sess: E2eeSession, env: WireEnvelope) -> str
```

Encrypts a WireEnvelope into a newline-terminated authenticated frame (`E|<seq>:<sealedHex>\n`).

| Parameter | Description |
| --- | --- |
| `sess` | Active E2eeSession. |
| `env` | WireEnvelope to protect. |

**Returns:** Newline-terminated encrypted wire frame.

### `protoOpenEnvelope`

```up
func protoOpenEnvelope(sess: E2eeSession, line: str) -> WireEnvelope
```

Decrypts and verifies a received `E|<seq>:<sealedHex>` line into a WireEnvelope.

| Parameter | Description |
| --- | --- |
| `sess` | Active E2eeSession. |
| `line` | Received frame line (with or without trailing newline). |

**Returns:** Decrypted WireEnvelope (with empty `kind` if invalid or tampered).

### `protoEncodeFastEnvelope`

```up
func protoEncodeFastEnvelope(env: WireEnvelope) -> str
```

Encodes a WireEnvelope into a zero-crypto fast local IPC frame (`P|<json>\n`) for `0600` owner-isolated Unix sockets.

| Parameter | Description |
| --- | --- |
| `env` | WireEnvelope to encode. |

**Returns:** Newline-terminated fast IPC wire frame.

### `protoDecodeFastEnvelope`

```up
func protoDecodeFastEnvelope(line: str) -> WireEnvelope
```

Decodes a zero-crypto fast local IPC frame (`P|<json>`) into a WireEnvelope.

| Parameter | Description |
| --- | --- |
| `line` | Received IPC frame line. |

**Returns:** Decoded WireEnvelope (empty `kind` on invalid format).

### `protoMakeMsg`

```up
func protoMakeMsg(fromPeer: str, toPeer: str, body: str, tsMs: int) -> WireEnvelope
```

Convenience helper creating a chat/agent message envelope.

| Parameter | Description |
| --- | --- |
| `fromPeer` | Sender handle. |
| `toPeer` | Target peer handle or `"all"`. |
| `body` | Message content. |
| `tsMs` | Timestamp in milliseconds. |

**Returns:** Populated WireEnvelope of kind `"msg"`.

### `protoMakeMsgOnChannel`

```up
func protoMakeMsgOnChannel(fromPeer: str, toPeer: str, channel: str, body: str, tsMs: int) -> WireEnvelope
```

Convenience helper creating a multiplexed channel message envelope.

| Parameter | Description |
| --- | --- |
| `fromPeer` | Sender handle. |
| `toPeer` | Target peer handle or `"all"`. |
| `channel` | Logical channel name (sanitized; empty for default). |
| `body` | Message content. |
| `tsMs` | Timestamp in milliseconds. |

**Returns:** Populated WireEnvelope of kind `"msg"` tagged with `channel`.

### `protoMakeFileResume`

```up
func protoMakeFileResume(fromPeer: str, toPeer: str, transferId: str, missingCsv: str, tsMs: int) -> WireEnvelope
```

Convenience helper creating a resumable file transfer missing-chunk request envelope.

| Parameter | Description |
| --- | --- |
| `fromPeer` | Receiver handle requesting missing chunks. |
| `toPeer` | Original sender handle. |
| `transferId` | Transfer identifier to resume. |
| `missingCsv` | Comma-separated missing chunk indices (e.g. `"2,3"`). |
| `tsMs` | Timestamp in milliseconds. |

**Returns:** Populated WireEnvelope of kind `"file_resume"`.

### `protoMakeClip`

```up
func protoMakeClip(fromPeer: str, toPeer: str, clipText: str, tsMs: int) -> WireEnvelope
```

Convenience helper creating a clipboard transfer envelope.

| Parameter | Description |
| --- | --- |
| `fromPeer` | Sender handle. |
| `toPeer` | Target peer handle or `"all"`. |
| `clipText` | Clipboard text content. |
| `tsMs` | Timestamp in milliseconds. |

**Returns:** Populated WireEnvelope of kind `"clip"`.

### `protoMakePeers`

```up
func protoMakePeers(hostPeer: str, peerList: List<str>, tsMs: int) -> WireEnvelope
```

Convenience helper creating a peer roster broadcast envelope.

| Parameter | Description |
| --- | --- |
| `hostPeer` | Host handle. |
| `peerList` | Active group member handles. |
| `tsMs` | Timestamp in milliseconds. |

**Returns:** Populated WireEnvelope of kind `"peers"`.

### `protoMakePresence`

```up
func protoMakePresence(fromPeer: str, statusJson: str, tsMs: int) -> WireEnvelope
```

Convenience helper creating a compact out-of-band agent presence/worktree status envelope.
Presence updates never enter chat history or agent transcript context.

| Parameter | Description |
| --- | --- |
| `fromPeer` | Peer handle publishing its current structured status. |
| `statusJson` | Compact JSON object describing worktree, branch, task, 1-line plan, and touched files. |
| `tsMs` | Timestamp in milliseconds. |

**Returns:** Populated WireEnvelope of kind `"presence"`.

### `protoBuildPresenceJson`

```up
func protoBuildPresenceJson(peer: str, state: str, worktree: str, branch: str, task: str, plan: str, filesCsv: str, transport: str, tsMs: int) -> str
```

Builds a compact structured JSON presence payload for an active agent session (zero transcript bloat).

| Parameter | Description |
| --- | --- |
| `peer` | Peer handle. |
| `state` | Session state (`working`, `idle`, `blocked`, `done`). |
| `worktree` | Worktree or repository path. |
| `branch` | Git branch name. |
| `task` | Concise 1-line active task summary. |
| `plan` | Concise 1-line execution plan. |
| `filesCsv` | Comma-separated touched/claimed file paths. |
| `transport` | Active transport (`tcp`, `ipc`, `tcp+ipc`). |
| `tsMs` | Timestamp in milliseconds. |

**Returns:** Compact JSON string.

### `protoFormatPresenceSnapshot`

```up
func protoFormatPresenceSnapshot(selfPeer: str, statusMap: Map<str,str>, checkPath: str) -> str
```

Formats a compact peer-presence table and optional file/worktree conflict check against other active sessions.

| Parameter | Description |
| --- | --- |
| `selfPeer` | Local peer handle excluded from self-conflict reports. |
| `statusMap` | Map of peer handle to JSON presence string. |
| `checkPath` | Optional file or worktree path to test for active collisions. |

**Returns:** Compact JSON snapshot string.

