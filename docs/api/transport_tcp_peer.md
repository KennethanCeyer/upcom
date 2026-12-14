# Module `transport.tcp_peer`

Source: `src/transport/tcp_peer.up`

Authenticated E2EE TCP peer channel built on up's first-class `tcp` and `net` modules with silent-drop anti-scanning and bounded timeouts.

## Classes

### `PeerChannel`

```up
class PeerChannel
```

Result of a client or server authenticated E2EE TCP connection attempt.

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

Closes the underlying TCP socket descriptor idempotently.

#### `sendEnvelope`

```up
func sendEnvelope(env: WireEnvelope) -> bool
```

Encrypts and sends a WireEnvelope over the authenticated TCP channel.

| Parameter | Description |
| --- | --- |
| `env` | Envelope to send. |

**Returns:** True if all bytes were written cleanly.

#### `recvEnvelope`

```up
func recvEnvelope() -> WireEnvelope
```

Reads and decrypts the next WireEnvelope from the TCP stream (returns empty kind on EOF/timeout/auth failure).

**Returns:** Decrypted WireEnvelope.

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

### `peerDialCode`

```up
func peerDialCode(codeStr: str, peerName: str, passphrase: str, timeoutMs: int) -> PeerChannel
```

Connects as a client to a host using a Short Friendly Code, performing mutual zero-leak authentication.

| Parameter | Description |
| --- | --- |
| `codeStr` | Short Friendly Code issued by the host. |
| `peerName` | Desired display name for this client. |
| `passphrase` | Optional shared passphrase. |
| `timeoutMs` | Connection and handshake timeout in milliseconds. |

**Returns:** Authenticated PeerChannel (`ok=true`) or failure details (`errKind` = `"code"|"connect"|"auth"`).

### `peerAcceptAuth`

```up
func peerAcceptAuth(fd: int, roomKey: str, hostPeer: str, existingPeers: list<str>, limiter: RateLimiter, handshakeTimeoutMs: int) -> PeerChannel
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

