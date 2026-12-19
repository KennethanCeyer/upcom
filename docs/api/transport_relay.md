# Module `transport.relay`

Source: `src/transport/relay.up`

Zero-knowledge blind E2EE relay server, relay client, and automatic NAT direct-to-relay fallback (relay forwards opaque ChaCha20-Poly1305 frames and never sees room keys or plaintext).

## Classes

### `RelayPeerSlot`

```up
class RelayPeerSlot
```

Connected client slot held inside a blind RelayServer.

#### Fields

| Field | Declaration |
| --- | --- |
| `fd` | `fd: int` |
| `slot` | `slot: str` |
| `peerName` | `peerName: str` |
| `joined` | `joined: bool` |
| `rxBuf` | `rxBuf: str` |

#### `init`

```up
func init(fd: int)
```

Initializes a RelayPeerSlot for an accepted TCP descriptor.

| Parameter | Description |
| --- | --- |
| `fd` | Accepted client socket descriptor. |

### `RelayServer`

```up
class RelayServer
```

Blind zero-knowledge TCP relay server forwarding opaque E2EE ciphertext frames between peers sharing a derived slot token.

#### Fields

| Field | Declaration |
| --- | --- |
| `bindHost` | `bindHost: str` |
| `port` | `port: int` |
| `listenFd` | `listenFd: int` |
| `running` | `running: bool` |
| `peers` | `peers: List<RelayPeerSlot>` |
| `forwardedFrames` | `forwardedFrames: int` |
| `forwardedBytes` | `forwardedBytes: int` |
| `auditLog` | `auditLog: List<str>` |

#### `init`

```up
func init(bindHost: str, port: int)
```

Constructs a RelayServer bound to `bindHost:port` (`0` selects an ephemeral port).

| Parameter | Description |
| --- | --- |
| `bindHost` | Local IPv4 bind host. |
| `port` | Listening TCP port (`0` for ephemeral). |

#### `start`

```up
func start() -> bool
```

Starts listening on TCP for blind relay connections.

**Returns:** True on successful bind.

#### `acceptPending`

```up
func acceptPending()
```

Accepts pending incoming TCP connections onto the relay peer list.

#### `recordAudit`

```up
func recordAudit(wireLine: str)
```

Records an opaque forwarded wire frame into the bounded inspection ring (max 64 entries) for security auditing.

| Parameter | Description |
| --- | --- |
| `wireLine` | Raw forwarded wire line. |

#### `bufferContainsPlaintext`

```up
func bufferContainsPlaintext(needle: str) -> bool
```

Checks whether any wire buffer or audit entry observed by this relay contains the substring `needle`.
Used in adversarial security tests to verify plaintext never leaks into the relay.

| Parameter | Description |
| --- | --- |
| `needle` | Plaintext substring to search for. |

**Returns:** True if `needle` appeared anywhere in relay buffers or audit logs.

#### `handleLine`

```up
func handleLine(p: RelayPeerSlot, line: str)
```

Processes one newline-delimited protocol line received from `p`.

| Parameter | Description |
| --- | --- |
| `p` | Source RelayPeerSlot. |
| `line` | Trimmed protocol line. |

#### `step`

```up
func step(sleepMs: int) -> int
```

Advances the relay server by accepting connections and forwarding any ready opaque frames.

| Parameter | Description |
| --- | --- |
| `sleepMs` | Optional poll sleep duration when idle. |

**Returns:** Number of lines processed during this step.

#### `stop`

```up
func stop()
```

Stops the relay server and closes all active sockets.

### `RelayClient`

```up
class RelayClient
```

Client endpoint speaking the blind E2EE relay framing over TCP while keeping all envelopes end-to-end encrypted.

#### Fields

| Field | Declaration |
| --- | --- |
| `fd` | `fd: int` |
| `slot` | `slot: str` |
| `peerName` | `peerName: str` |
| `connected` | `connected: bool` |
| `rxBuf` | `rxBuf: str` |
| `err` | `err: str` |

#### `init`

```up
func init()
```

Constructs a disconnected RelayClient.

#### `connect`

```up
func connect(relayHost: str, relayPort: int, roomKey: str, peerName: str, timeoutMs: int) -> bool
```

Connects to a blind RelayServer and joins the derived room slot without revealing `roomKey`.

| Parameter | Description |
| --- | --- |
| `relayHost` | Relay server IPv4/hostname. |
| `relayPort` | Relay server TCP port. |
| `roomKey` | Master room key (hashed locally into a one-way slot token). |
| `peerName` | Desired peer handle. |
| `timeoutMs` | Connect and handshake timeout in milliseconds. |

**Returns:** True on successful slot join.

#### `sendEncrypted`

```up
func sendEncrypted(sess: E2eeSession, toPeer: str, env: WireEnvelope) -> bool
```

Seals `env` end-to-end with `sess` and forwards the opaque ciphertext through the blind relay.

| Parameter | Description |
| --- | --- |
| `sess` | End-to-end E2eeSession shared only with the remote peer (unknown to the relay). |
| `toPeer` | Target peer handle or `"all"`. |
| `env` | Application WireEnvelope to encrypt and send. |

**Returns:** True if transmitted cleanly.

#### `recvEncrypted`

```up
func recvEncrypted(sess: E2eeSession, timeoutMs: int) -> WireEnvelope
```

Reads and end-to-end decrypts the next relayed frame using `sess`.

| Parameter | Description |
| --- | --- |
| `sess` | End-to-end E2eeSession shared only with the remote peer. |
| `timeoutMs` | Maximum wait time in milliseconds. |

**Returns:** Decrypted WireEnvelope (empty `kind` on timeout or authentication failure).

#### `close`

```up
func close()
```

Closes the relay socket connection cleanly.

### `RelayFallbackResult`

```up
class RelayFallbackResult
```

Outcome of automatic direct-TCP-with-E2EE-relay-fallback dialing.

#### Fields

| Field | Declaration |
| --- | --- |
| `ok` | `ok: bool` |
| `mode` | `mode: str` |
| `directFd` | `directFd: int` |
| `relay` | `relay: RelayClient` |
| `err` | `err: str` |

#### `init`

```up
func init()
```

Constructs an empty RelayFallbackResult.

## Functions

### `relayDeriveSlotToken`

```up
func relayDeriveSlotToken(roomKey: str) -> str
```

Derives a one-way blind relay room slot token from `roomKey` so the relay server never learns `roomKey` or passphrase.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |

**Returns:** 64-character lowercase hex relay slot identifier.

### `relayDialWithFallback`

```up
func relayDialWithFallback(directHost: str, directPort: int, relayHost: str, relayPort: int, roomKey: str, peerName: str, timeoutMs: int) -> RelayFallbackResult
```

Attempts a direct TCP connection to `directHost:directPort`, automatically falling back to the blind E2EE relay (`relayHost:relayPort`) when direct connectivity fails (NAT/firewall).

| Parameter | Description |
| --- | --- |
| `directHost` | Direct peer IPv4/hostname. |
| `directPort` | Direct peer TCP port. |
| `relayHost` | Fallback blind relay IPv4/hostname. |
| `relayPort` | Fallback blind relay TCP port. |
| `roomKey` | Master room key (never sent to relay). |
| `peerName` | Peer handle. |
| `timeoutMs` | Per-attempt timeout in milliseconds. |

**Returns:** RelayFallbackResult with `mode == "direct"` or `mode == "relay"`.

