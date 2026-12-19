# Module `session.hub`

Source: `src/session/hub.up`

Event-driven (`asyncio` epoll) group host multiplexing E2EE TCP v2 binary AEAD peers, local Unix IPC peers, authenticated UDP reachability probes, and lazy-initialized uplift Web bridge.

## Classes

### `HubPeer`

```up
class HubPeer
```

Active authenticated peer slot tracked by the GroupHub event loop (E2EE TCP v2/v1 or local Unix IPC).

#### Fields

| Field | Declaration |
| --- | --- |
| `fd` | `fd: int` |
| `name` | `name: str` |
| `cleanName` | `cleanName: str` |
| `remoteHost` | `remoteHost: str` |
| `remotePort` | `remotePort: int` |
| `transport` | `transport: str` |
| `protocolVersion` | `protocolVersion: str` |
| `fastPlain` | `fastPlain: bool` |
| `useBinV2` | `useBinV2: bool` |
| `sess` | `sess: E2eeSession` |
| `rxBuf` | `rxBuf: str` |
| `rxRaw` | `rxRaw: RawByteBuf` |

#### `init`

```up
func init(ch: PeerChannel)
```

Initializes a HubPeer from an authenticated PeerChannel, preserving any coalesced handshake bytes.

| Parameter | Description |
| --- | --- |
| `ch` | Authenticated server-side PeerChannel. |

### `GroupHub`

```up
class GroupHub
```

Multi-peer encrypted group host driven by a single non-blocking `asyncio` event loop (bridging local zero-cost IPC, E2EE TCP v2 binary AEAD, UDP probes, and lazy Web UI).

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
| `webRouterReady` | `webRouterReady: bool` |
| `localOnly` | `localOnly: bool` |
| `ipcPath` | `ipcPath: str` |
| `ipcEp` | `ipcEp: IpcEndpoint` |
| `tcpListenFd` | `tcpListenFd: int` |
| `tcpIsV6` | `tcpIsV6: bool` |
| `ipcListenFd` | `ipcListenFd: int` |
| `udpFd` | `udpFd: int` |
| `udpIsV6` | `udpIsV6: bool` |
| `webListenFd` | `webListenFd: int` |
| `loopId` | `loopId: int` |
| `limiter` | `limiter: RateLimiter` |
| `peers` | `peers: List<HubPeer>` |
| `peerStatus` | `peerStatus: Map<str,str>` |
| `transfers` | `transfers: Map<str,FileTransferState>` |
| `deduper` | `deduper: ProtoDeduper` |
| `hostInbox` | `hostInbox: List<WireEnvelope>` |
| `receivedDir` | `receivedDir: str` |
| `webRouters` | `webRouters: List<Router>` |
| `webState` | `webState: WebBridgeState` |
| `workBuf` | `workBuf: RawTxBuf` |
| `txBuf` | `txBuf: RawTxBuf` |
| `running` | `running: bool` |
| `autoClip` | `autoClip: bool` |
| `paused` | `paused: bool` |
| `bannedPeers` | `bannedPeers: Map<str,int>` |
| `bannedIps` | `bannedIps: Map<str,int>` |
| `lastHeartbeatMs` | `lastHeartbeatMs: int` |
| `stepCount` | `stepCount: int` |
| `txFrames` | `txFrames: int` |
| `rxFrames` | `rxFrames: int` |
| `txBytes` | `txBytes: int` |
| `rxBytes` | `rxBytes: int` |

#### `init`

```up
func init(hostName: str, bindHost: str, advertisedHost: str, port: int, passphrase: str, webEnabled: bool, webPort: int)
```

Constructs a GroupHub with lazy web router and directory initialization for minimal startup latency and RSS.

| Parameter | Description |
| --- | --- |
| `hostName` | Display handle for the host peer. |
| `bindHost` | Local bind address (`"0.0.0.0"` or `"127.0.0.1"`). |
| `advertisedHost` | IPv4 encoded inside the join code. |
| `port` | Requested TCP port (0 picks a free ephemeral port). |
| `passphrase` | Optional extra passphrase. |
| `webEnabled` | True to start the uplift Mobile Web Bridge. |
| `webPort` | Requested Web Bridge HTTP port (0 picks a free port). |

#### `runLoop`

```up
func runLoop(onceMs: int)
```

Runs the main headless host event loop until `onceMs` elapses (when > 0) or SIGINT/SIGTERM arrives, printing incoming host inbox items.

| Parameter | Description |
| --- | --- |
| `onceMs` | Optional bounded duration in milliseconds (0 runs until signal). |

#### `runHeadlessCli`

```up
func runHeadlessCli(args: List<str>) -> int
```

Runs headless `upcom host` CLI directly on this GroupHub instance to keep host execution tightly localized with minimal binary RSS.
Returns `-99` to delegate `--chat` or active 2FA sessions to `cmdDispatch`.

| Parameter | Description |
| --- | --- |
| `args` | Arguments following `host`. |

**Returns:** Process exit code, or `-99` to fall back to `cmdDispatch`.

#### `start`

```up
func start() -> bool
```

Binds local Unix Domain Socket IPC (plus TCP, UDP, and optional uplift Web Bridge unless `localOnly` is set) and registers them on the `asyncio` event loop.

**Returns:** True on successful startup.

#### `step`

```up
func step(timeoutMs: int) -> int
```

Runs one non-blocking iteration of the `asyncio` event loop bounded by `timeoutMs`.

| Parameter | Description |
| --- | --- |
| `timeoutMs` | Maximum wait time in milliseconds (0 returns immediately). |

**Returns:** Number of I/O events dispatched.

#### `handleTcpAccept`

```up
func handleTcpAccept()
```

Accepts one incoming TCP connection, enforces zero-banner knock auth, pause state, and deny list.

#### `handlePeerReadable`

```up
func handlePeerReadable(fd: int)
```

Reads and processes all complete v2 binary AEAD or v1 text frames ready on a connected peer socket.
Uses a zero-allocation direct relay path for peer-to-peer v2 frames (verifying c2s Poly1305 tag & seq, re-sealing s2c with target peer's key & seq).

| Parameter | Description |
| --- | --- |
| `fd` | Ready peer socket descriptor. |

#### `sendEnvelopeToPeer`

```up
func sendEnvelopeToPeer(p: HubPeer, env: WireEnvelope) -> bool
```

Sends a WireEnvelope to a single HubPeer using v2 binary AEAD on TCP (zero-copy) or fast local IPC.

| Parameter | Description |
| --- | --- |
| `p` | Target HubPeer. |
| `env` | WireEnvelope to transmit. |

**Returns:** True if all bytes were written cleanly.

#### `peerNames`

```up
func peerNames() -> List<str>
```

Returns the current ordered list of active peer handles (host + TCP peers + web peers).

**Returns:** List of peer handles.

#### `broadcastPeers`

```up
func broadcastPeers()
```

Broadcasts the updated peer roster to all connected TCP and IPC peers and updates the Web Bridge state.

#### `isDenied`

```up
func isDenied(peerName: str, remoteIp: str) -> bool
```

Checks whether `peerName` or `remoteIp` is currently blocked by `/ban` or `/deny`.

| Parameter | Description |
| --- | --- |
| `peerName` | Peer handle to check. |
| `remoteIp` | Remote IPv4 string to check. |

**Returns:** True if denied.

#### `pruneStalePeers`

```up
func pruneStalePeers() -> bool
```

Probes connected peer sockets for EOF/closed state and evicts dead peers before accepting reconnects.

**Returns:** True if any stale peer was evicted.

#### `syncPresenceToPeer`

```up
func syncPresenceToPeer(p: HubPeer)
```

Sends all currently cached peer presence snapshots to a newly connected peer.

| Parameter | Description |
| --- | --- |
| `p` | Newly authenticated HubPeer. |

#### `removeDeadFds`

```up
func removeDeadFds(deadFds: List<int>) -> bool
```

Closes and removes dead peer descriptors from the roster without rebroadcasting.

| Parameter | Description |
| --- | --- |
| `deadFds` | List of dead socket descriptors. |

**Returns:** True if at least one peer was removed.

#### `dropPeerFd`

```up
func dropPeerFd(fd: int)
```

Removes and closes a disconnected or misbehaving TCP peer by descriptor.

| Parameter | Description |
| --- | --- |
| `fd` | Peer socket descriptor. |

#### `stop`

```up
func stop()
```

Cleanly shuts down all peer sockets, listeners, and the `asyncio` event loop.

#### `ensureReceivedDir`

```up
func ensureReceivedDir() -> str
```

Lazily resolves and caches the received files directory on first file transfer or web download.

**Returns:** Path to `~/.upcom/received`.

#### `ensureWebRouter`

```up
func ensureWebRouter() -> Router
```

Lazily builds and returns the uplift HTTP router only when the first browser request arrives.

**Returns:** Configured uplift Router instance.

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

#### `setLocalOnly`

```up
func setLocalOnly(enabled: bool)
```

Switches the hub to zero-port local-only IPC mode (Unix Domain Socket only, no TCP/UDP/Web ports opened).

| Parameter | Description |
| --- | --- |
| `enabled` | True to disable network sockets and serve only same-machine IPC peers. |

#### `setTwoFactor`

```up
func setTwoFactor(enabled: bool, totpPath: str)
```

Enables or disables optional TOTP two-factor verification on the Mobile Web Bridge.

| Parameter | Description |
| --- | --- |
| `enabled` | True to require a valid TOTP or single-use recovery code on `/api/auth`. |
| `totpPath` | Path to `totp.json` (e.g. `~/.upcom/totp.json`). |

#### `encodeForPeer`

```up
func encodeForPeer(p: HubPeer, env: WireEnvelope) -> str
```

Formats a v1 wire frame using the zero-crypto fast path for local IPC peers and v1 text AEAD fallback.

| Parameter | Description |
| --- | --- |
| `p` | Target HubPeer. |
| `env` | WireEnvelope to serialize. |

**Returns:** Encoded newline-terminated wire frame.

#### `pruneDeadFds`

```up
func pruneDeadFds(deadFds: List<int>)
```

Removes dead peer descriptors that failed socket writes, broadcasting updated roster once.

| Parameter | Description |
| --- | --- |
| `deadFds` | List of dead socket descriptors. |

#### `setHostStatus`

```up
func setHostStatus(statusJson: str)
```

Updates the host's structured presence snapshot and broadcasts it out-of-band without polluting chat inboxes.

| Parameter | Description |
| --- | --- |
| `statusJson` | Compact presence JSON string. |

#### `statusSnapshotJson`

```up
func statusSnapshotJson(checkPath: str) -> str
```

Returns a compact JSON presence snapshot and optional file/worktree conflict check across active sessions.

| Parameter | Description |
| --- | --- |
| `checkPath` | Optional file or worktree path to test for conflicts. |

**Returns:** JSON snapshot string.

#### `sendFromHost`

```up
func sendFromHost(env: WireEnvelope) -> int
```

Sends an envelope from the host to a specific peer or broadcasts to all connected peers.

| Parameter | Description |
| --- | --- |
| `env` | WireEnvelope to deliver. |

**Returns:** Number of connected peers written to.

#### `setPaused`

```up
func setPaused(state: bool)
```

Pauses or resumes accepting new peer joins and incoming peer traffic.

| Parameter | Description |
| --- | --- |
| `state` | True to pause the room, false to resume. |

#### `kickPeer`

```up
func kickPeer(target: str) -> bool
```

Disconnects an active TCP or Web peer by handle without adding them to the deny list.

| Parameter | Description |
| --- | --- |
| `target` | Peer handle (with or without leading `@`). |

**Returns:** True if at least one matching peer was removed.

#### `banPeer`

```up
func banPeer(target: str) -> bool
```

Bans/denies a peer handle or IPv4 address from joining or sending, and disconnects any active matching session.

| Parameter | Description |
| --- | --- |
| `target` | Peer handle (with or without `@`) or IPv4 address. |

**Returns:** True when the entry was recorded (false if attempting to ban self).

#### `unbanPeer`

```up
func unbanPeer(target: str) -> bool
```

Removes a peer handle or IPv4 address from the deny list so it can join again.

| Parameter | Description |
| --- | --- |
| `target` | Peer handle or IPv4 address. |

**Returns:** True if an entry was removed.

#### `deniedList`

```up
func deniedList() -> List<str>
```

Returns the list of currently denied peer handles and IPv4 addresses.

**Returns:** List of denied targets.

#### `routeEnvelope`

```up
func routeEnvelope(senderName: str, env: WireEnvelope)
```

Routes an incoming authenticated envelope from `senderName` to target peer(s) and host inbox.

| Parameter | Description |
| --- | --- |
| `senderName` | Verified peer handle of the sender. |
| `env` | Decrypted WireEnvelope. |

#### `routeE2eeFileChunk`

```up
func routeE2eeFileChunk(p: HubPeer, framePtr: Ptr, bodyLen: int)
```

Processes a true E2EE (`kindCode == 12`) file chunk for host delivery and/or hybrid IPC/TCP broadcast without touching plaintext for TCP v2 relays.

| Parameter | Description |
| --- | --- |
| `p` | Sender HubPeer. |
| `framePtr` | Start of verified wire frame (`0x02` magic header). |
| `bodyLen` | Byte length of the E2EE body (`meta + e2eeCiphertext + 16B e2eeTag`). |

#### `handleIpcAccept`

```up
func handleIpcAccept()
```

Accepts one incoming same-machine Unix Domain Socket connection, enforcing room-key knock auth, pause state, and deny list.

#### `handleUdpReadable`

```up
func handleUdpReadable()
```

Handles one incoming UDP reachability probe packet with silent drop on invalid auth.

#### `handleWebAccept`

```up
func handleWebAccept()
```

Accepts and serves one HTTP request on the lazily-initialized uplift Mobile Web Bridge socket.

