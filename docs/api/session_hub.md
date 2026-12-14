# Module `session.hub`

Source: `src/session/hub.up`

Event-driven (`asyncio` epoll) group host multiplexing E2EE TCP peers, authenticated UDP reachability probes, and optional uplift Web bridge.

## Classes

### `HubPeer`

```up
class HubPeer
```

Active authenticated TCP peer slot tracked by the GroupHub event loop.

#### Fields

| Field | Declaration |
| --- | --- |
| `fd` | `fd: int` |
| `name` | `name: str` |
| `remoteHost` | `remoteHost: str` |
| `remotePort` | `remotePort: int` |
| `sess` | `sess: E2eeSession` |
| `rxBuf` | `rxBuf: str` |

#### `init`

```up
func init(ch: PeerChannel)
```

Initializes a HubPeer from an authenticated PeerChannel.

| Parameter | Description |
| --- | --- |
| `ch` | Authenticated server-side PeerChannel. |

### `GroupHub`

```up
class GroupHub
```

Multi-peer encrypted group host driven by a single non-blocking `asyncio` event loop.

#### Fields

| Field | Declaration |
| --- | --- |
| `hostName` | `hostName: str` |
| `bindHost` | `bindHost: str` |
| `advertisedHost` | `advertisedHost: str` |
| `port` | `port: int` |
| `udpPort` | `udpPort: int` |
| `webPort` | `webPort: int` |
| `secretHex` | `secretHex: str` |
| `passphrase` | `passphrase: str` |
| `roomKey` | `roomKey: str` |
| `joinCode` | `joinCode: str` |
| `webEnabled` | `webEnabled: bool` |
| `tcpListenFd` | `tcpListenFd: int` |
| `udpFd` | `udpFd: int` |
| `webListenFd` | `webListenFd: int` |
| `loopId` | `loopId: int` |
| `limiter` | `limiter: RateLimiter` |
| `peers` | `peers: list<HubPeer>` |
| `transfers` | `transfers: Map<str,FileTransferState>` |
| `hostInbox` | `hostInbox: list<WireEnvelope>` |
| `receivedDir` | `receivedDir: str` |
| `webRouter` | `webRouter: Router` |
| `webState` | `webState: WebBridgeState` |
| `running` | `running: bool` |
| `autoClip` | `autoClip: bool` |

#### `init`

```up
func init(hostName: str, bindHost: str, advertisedHost: str, port: int, passphrase: str, webEnabled: bool, webPort: int)
```

Constructs a GroupHub before binding sockets.

| Parameter | Description |
| --- | --- |
| `hostName` | Display handle for the host peer. |
| `bindHost` | Local bind address (`"0.0.0.0"` or `"127.0.0.1"`). |
| `advertisedHost` | IPv4 encoded inside the Short Friendly Code. |
| `port` | Requested TCP port (0 picks a free ephemeral port). |
| `passphrase` | Optional extra passphrase. |
| `webEnabled` | True to start the uplift Mobile Web Bridge. |
| `webPort` | Requested Web Bridge HTTP port (0 picks a free port). |

#### `configure`

```up
func configure(hostName: str, bindHost: str, advertisedHost: str, port: int, passphrase: str, webEnabled: bool, webPort: int)
```

Reconfigures this GroupHub in place before calling `start()`, preserving handle ownership.

| Parameter | Description |
| --- | --- |
| `hostName` | Display handle for the host peer. |
| `bindHost` | Local bind address. |
| `advertisedHost` | IPv4 encoded in the join code. |
| `port` | Requested TCP port (0 picks free port). |
| `passphrase` | Optional shared passphrase. |
| `webEnabled` | True to enable uplift Mobile Web Bridge. |
| `webPort` | Requested Web Bridge HTTP port. |

#### `start`

```up
func start() -> bool
```

Binds TCP, UDP, and optional uplift Web Bridge sockets and registers them on the `asyncio` event loop.

**Returns:** True on successful startup.

#### `peerNames`

```up
func peerNames() -> list<str>
```

Returns the current ordered list of active peer handles (host + TCP peers + web peers).

**Returns:** List of peer handles.

#### `broadcastPeers`

```up
func broadcastPeers()
```

Broadcasts the updated peer roster to all connected TCP peers and updates the Web Bridge state.

#### `sendFromHost`

```up
func sendFromHost(env: WireEnvelope) -> int
```

Sends an envelope from the host to a specific peer or broadcasts to all connected peers.

| Parameter | Description |
| --- | --- |
| `env` | WireEnvelope to deliver. |

**Returns:** Number of TCP peers written to.

#### `routeEnvelope`

```up
func routeEnvelope(senderName: str, env: WireEnvelope)
```

Routes an incoming authenticated envelope from `senderName` to target peer(s) and host inbox.

| Parameter | Description |
| --- | --- |
| `senderName` | Verified peer handle of the sender. |
| `env` | Decrypted WireEnvelope. |

#### `dropPeerFd`

```up
func dropPeerFd(fd: int)
```

Removes and closes a disconnected or misbehaving TCP peer by descriptor.

| Parameter | Description |
| --- | --- |
| `fd` | Peer socket descriptor. |

#### `handleTcpAccept`

```up
func handleTcpAccept()
```

Accepts one incoming TCP connection, enforces zero-banner knock auth, and registers on the event loop.

#### `handleUdpReadable`

```up
func handleUdpReadable()
```

Handles one incoming UDP reachability probe packet with silent drop on invalid auth.

#### `handleWebAccept`

```up
func handleWebAccept()
```

Accepts and serves one HTTP request on the uplift-powered Mobile Web Bridge socket.

#### `handlePeerReadable`

```up
func handlePeerReadable(fd: int)
```

Reads and processes all complete encrypted frames ready on a connected peer socket.

| Parameter | Description |
| --- | --- |
| `fd` | Ready peer socket descriptor. |

#### `step`

```up
func step(timeoutMs: int) -> int
```

Runs one non-blocking iteration of the `asyncio` event loop bounded by `timeoutMs`.

| Parameter | Description |
| --- | --- |
| `timeoutMs` | Maximum wait time in milliseconds (0 returns immediately). |

**Returns:** Number of I/O events dispatched.

#### `stop`

```up
func stop()
```

Cleanly shuts down all peer sockets, listeners, and the `asyncio` event loop.

