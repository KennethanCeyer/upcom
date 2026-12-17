# Module `transport.tcp_peer`

Source: `src/transport/tcp_peer.up`

Authenticated E2EE TCP peer channel built on up's first-class `tcp` and `net` modules with silent-drop anti-scanning and bounded timeouts.

## Classes

### `PeerChannel`

```up
class PeerChannel
```

Result of a client or server authenticated peer connection attempt (E2EE TCP or fast local Unix IPC).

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
| `fastPlain` | `fastPlain: bool` |
| `sess` | `sess: E2eeSession` |
| `rxBuf` | `rxBuf: str` |

#### `init`

```up
func init()
```

Initializes a disconnected PeerChannel.

#### `close`

```up
func close()
```

Closes the underlying socket descriptor idempotently.

#### `sendEnvelope`

```up
func sendEnvelope(env: WireEnvelope) -> bool
```

Encodes (zero-crypto fast IPC or E2EE TCP) and sends a WireEnvelope over the authenticated channel.

| Parameter | Description |
| --- | --- |
| `env` | Envelope to send. |

**Returns:** True if all bytes were written cleanly.

#### `recvEnvelope`

```up
func recvEnvelope() -> WireEnvelope
```

Reads and decodes the next WireEnvelope from the stream (returns empty kind on EOF/timeout/auth failure).

**Returns:** Decrypted/decoded WireEnvelope.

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

Reads a single bounded handshake line from a raw socket descriptor and preserves any coalesced trailing bytes in `ch.rxBuf`.

| Parameter | Description |
| --- | --- |
| `fd` | Raw socket descriptor. |
| `maxBytes` | Maximum allowed handshake line bytes before silent drop. |
| `ch` | PeerChannel whose `rxBuf` receives any bytes read after the first newline. |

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

