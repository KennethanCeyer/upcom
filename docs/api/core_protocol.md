# Module `core.protocol`

Source: `src/core/protocol.up`

Wire protocol envelopes, line-delimited encrypted frame codec, and deterministic peer handle disambiguation.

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
| `msgId` | `msgId: str` |
| `timestampMs` | `timestampMs: int` |
| `body` | `body: str` |
| `fileName` | `fileName: str` |
| `fileSize` | `fileSize: int` |
| `fileSha256` | `fileSha256: str` |
| `chunkIdx` | `chunkIdx: int` |
| `chunkTotal` | `chunkTotal: int` |
| `dataHex` | `dataHex: str` |
| `peers` | `peers: List<str>` |

#### `init`

```up
func init()
```

Constructs an empty WireEnvelope with safe defaults.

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

### `protoFormatPresenceSnapshot`

```up
func protoFormatPresenceSnapshot(selfPeer: str, statusMap: Map<str,str>, checkPath: str) -> str
```

Formats a compact peer-presence table and optional file/worktree conflict check against other active sessions.

