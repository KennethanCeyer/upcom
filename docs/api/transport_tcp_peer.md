# Module `transport.tcp_peer`

Source: `src/transport/tcp_peer.up`

Authenticated E2EE TCP peer channel built on up's first-class `tcp`/`net` modules, RFC 8439 ChaCha20-Poly1305 v2 binary framing, zero-copy raw socket I/O, and silent-drop anti-scanning.

## Classes

### `PeerChannel`

```up
class PeerChannel
```

Result of a client or server authenticated peer connection attempt (E2EE TCP v2/v1 or fast local Unix IPC).

#### Fields

| Field | Declaration |
| --- | --- |
| `ok` | `ok: bool` |
| `err` | `err: str` |
| `errKind` | `errKind: str` |
| `fd` | `fd: int` |
| `peerId` | `peerId: str` |
| `remotePeer` | `remotePeer: str` |
| `remoteHost` | `remoteHost: str` |
| `remotePort` | `remotePort: int` |
| `transport` | `transport: str` |
| `protocolVersion` | `protocolVersion: str` |
| `fastPlain` | `fastPlain: bool` |
| `useBinV2` | `useBinV2: bool` |
| `sess` | `sess: E2eeSession` |
| `rxBuf` | `rxBuf: str` |
| `rxRaw` | `rxRaw: RawByteBuf` |
| `txRaw` | `txRaw: RawTxBuf` |
| `ptWork` | `ptWork: RawTxBuf` |
| `txFrames` | `txFrames: int` |
| `rxFrames` | `rxFrames: int` |
| `txBytes` | `txBytes: int` |
| `rxBytes` | `rxBytes: int` |

#### `init`

```up
func init()
```

Initializes a disconnected PeerChannel with zero crypto hashing until authenticated.

#### `close`

```up
func close()
```

Closes the underlying socket descriptor and any cached cipher context idempotently.

#### `syncLegacyRxBuf`

```up
func syncLegacyRxBuf()
```

Transfers any legacy `rxBuf` bytes into `rxRaw` before binary/mixed frame reads.

#### `sendEnvelope`

```up
func sendEnvelope(env: WireEnvelope) -> bool
```

Encodes (v2 binary ChaCha20-Poly1305 AEAD on TCP, or fast local IPC) and sends a WireEnvelope over the authenticated channel.

| Parameter | Description |
| --- | --- |
| `env` | Envelope to send. |

**Returns:** True if all bytes were written cleanly.

#### `sendBinMsg`

```up
func sendBinMsg(fromPeer: str, toPeer: str, channel: str, body: str, tsMs: int) -> bool
```

Zero-allocation fast path sending a UTF-8 chat/agent message in a v2 ChaCha20-Poly1305 AEAD frame without constructing a `WireEnvelope`.

| Parameter | Description |
| --- | --- |
| `fromPeer` | Sender handle. |
| `toPeer` | Target handle or `"all"`. |
| `channel` | Sanitized logical channel name (empty for default). |
| `body` | UTF-8 message body. |
| `tsMs` | Timestamp in milliseconds. |

**Returns:** True if transmitted cleanly.

#### `sealEnvelopeAt`

```up
func sealEnvelopeAt(env: WireEnvelope, outPtr: Ptr) -> int
```

Seals a WireEnvelope into a v2 binary AEAD frame directly at caller-provided `outPtr` (for write-coalesced multi-frame sends).

| Parameter | Description |
| --- | --- |
| `env` | Envelope to encode and seal. |
| `outPtr` | Output buffer pointer with sufficient capacity. |

**Returns:** Encoded wire frame length in bytes, or `0` on failure.

#### `sealE2eeChunkAt`

```up
func sealE2eeChunkAt(fromPeer: str, toPeer: str, channel: str, transferId: str, chunkIdx: int, chunkTotal: int, rawData: Ptr, rawLen: int, outPtr: Ptr) -> int
```

Seals a true E2EE (`kindCode == 12`) raw binary file chunk directly at caller-provided `outPtr` (for write-coalesced sends).

| Parameter | Description |
| --- | --- |
| `fromPeer` | Sender handle. |
| `toPeer` | Target handle or `"all"`. |
| `channel` | Optional multiplexed channel name. |
| `transferId` | Transfer identifier. |
| `chunkIdx` | Zero-based chunk index. |
| `chunkTotal` | Total chunks in transfer. |
| `rawData` | Pointer to raw binary chunk bytes. |
| `rawLen` | Number of raw bytes in this chunk. |
| `outPtr` | Output frame buffer pointer. |

**Returns:** Encoded wire frame length in bytes, or `0` on failure.

#### `sendE2eeFileChunk`

```up
func sendE2eeFileChunk(fromPeer: str, toPeer: str, channel: str, transferId: str, chunkIdx: int, chunkTotal: int, rawData: Ptr, rawLen: int) -> bool
```

Sends a true end-to-end encrypted (`kindCode == 12`) raw binary file chunk: encrypted once with `roomDataKey` (RFC 8439 ChaCha20-Poly1305) and link-authenticated with `c2s` Poly1305 + monotonic `seq`.
Host relays verify and re-tag the link Poly1305 MAC without touching file plaintext.

| Parameter | Description |
| --- | --- |
| `fromPeer` | Sender handle. |
| `toPeer` | Target handle or `"all"`. |
| `channel` | Optional multiplexed channel name. |
| `transferId` | Transfer identifier. |
| `chunkIdx` | Zero-based chunk index. |
| `chunkTotal` | Total chunks in transfer. |
| `rawData` | Pointer to raw binary chunk bytes. |
| `rawLen` | Number of raw bytes in this chunk. |

**Returns:** True if transmitted cleanly.

#### `recvEnvelope`

```up
func recvEnvelope() -> WireEnvelope
```

Reads and decodes the next WireEnvelope from the stream (automatically handling v2 binary AEAD and v1 text frames).

**Returns:** Decrypted/decoded WireEnvelope (empty `kind` on EOF/timeout/auth failure).

#### `readLine`

```up
func readLine() -> str
```

Reads a single newline-delimited frame line using the internal receive buffer.

**Returns:** Complete line without trailing newline, or empty string on EOF/error.

## Functions

### `peerReadHandshakeLine`

```up
func peerReadHandshakeLine(fd: int, maxBytes: int) -> str
```

Reads a single bounded handshake line from a raw socket descriptor before authentication.

| Parameter | Description |
| --- | --- |
| `fd` | Raw socket descriptor. |
| `maxBytes` | Maximum allowed handshake line bytes before silent drop. |

**Returns:** First line without trailing newline, or empty string on timeout/oversize/EOF.

### `peerReadHandshakeInto`

```up
func peerReadHandshakeInto(fd: int, maxBytes: int, ch: PeerChannel) -> str
```

Reads a single bounded handshake line from a raw socket descriptor and preserves any coalesced trailing bytes in `ch.rxRaw`.
Uses raw `recv` into a small stack-sized buffer when supported to avoid faulting large runtime TLS buffers.

| Parameter | Description |
| --- | --- |
| `fd` | Raw socket descriptor. |
| `maxBytes` | Maximum allowed handshake line bytes before silent drop. |
| `ch` | PeerChannel whose receive buffer preserves bytes arriving after the first newline. |

**Returns:** First line without trailing newline, or empty string on timeout/oversize/EOF.

### `peerDialIpcDecoded`

```up
func peerDialIpcDecoded(jc: JoinCode, peerName: str, passphrase: str, timeoutMs: int) -> PeerChannel
```

Connects directly via same-machine Unix Domain Socket IPC (near-zero-cost local fast path with mutual knock/welcome auth).

| Parameter | Description |
| --- | --- |
| `jc` | Valid decoded JoinCode. |
| `peerName` | Desired display name. |
| `passphrase` | Optional shared passphrase. |
| `timeoutMs` | Handshake timeout in milliseconds. |

**Returns:** Authenticated IPC PeerChannel (`ok=true`, `transport="ipc"`, `fastPlain=true`), or `ok=false` if no local socket exists.

### `peerDialCode`

```up
func peerDialCode(codeStr: str, peerName: str, passphrase: str, timeoutMs: int) -> PeerChannel
```

Connects as a client to a host using a join code, automatically upgrading to zero-cost local Unix IPC when the host runs on the same machine, and falling back to E2EE TCP across the network.

| Parameter | Description |
| --- | --- |
| `codeStr` | join code issued by the host. |
| `peerName` | Desired display name for this client. |
| `passphrase` | Optional shared passphrase. |
| `timeoutMs` | Connection and handshake timeout in milliseconds. |

**Returns:** Authenticated PeerChannel (`ok=true`) or failure details (`errKind` = `"code"|"connect"|"auth"`).

### `peerAcceptAuth`

```up
func peerAcceptAuth(fd: int, roomKey: str, hostPeer: str, existingPeers: List<str>, limiter: RateLimiter, handshakeTimeoutMs: int) -> PeerChannel
```

Authenticates an accepted client TCP descriptor on the host with zero-banner silent drop for scanners.

| Parameter | Description |
| --- | --- |
| `fd` | Accepted client TCP descriptor. |
| `roomKey` | Host master room key. |
| `hostPeer` | Host peer handle. |
| `existingPeers` | Currently connected peer handles for disambiguation. |
| `limiter` | Per-IP brute-force rate limiter. |
| `handshakeTimeoutMs` | Tight timeout in milliseconds for client-first knock. |

**Returns:** Authenticated PeerChannel (`ok=true`) or silently closed failed channel (`ok=false`).

### `peerAcceptIpcAuth`

```up
func peerAcceptIpcAuth(fd: int, roomKey: str, hostPeer: str, existingPeers: List<str>, limiter: RateLimiter, handshakeTimeoutMs: int) -> PeerChannel
```

Authenticates an accepted same-machine Unix Domain Socket peer on the host (`0600` isolated, fast local framing after mutual room-key auth).

| Parameter | Description |
| --- | --- |
| `fd` | Accepted Unix socket descriptor. |
| `roomKey` | Host master room key. |
| `hostPeer` | Host peer handle. |
| `existingPeers` | Currently connected peer handles for disambiguation. |
| `limiter` | Brute-force rate limiter. |
| `handshakeTimeoutMs` | Timeout in milliseconds for client-first knock. |

**Returns:** Authenticated IPC PeerChannel (`ok=true`, `transport="ipc"`, `fastPlain=true`).

