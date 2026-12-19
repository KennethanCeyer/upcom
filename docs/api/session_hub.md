# Module `session.hub`

Source: `src/session/hub.up`

Event-driven (`asyncio` epoll) group host orchestrating room policy (`hub_room`), file transfer state machine (`hub_transfer`), and zero-copy relay/dispatch (`hub_dispatch`).

## Classes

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
| `policy` | `policy: HubRoomPolicy` |
| `stats` | `stats: HubDispatchStats` |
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

#### `syncStats`

```up
func syncStats()
```

Synchronizes flat telemetry counters from `this.stats`.

#### `runLoop`

```up
func runLoop(onceMs: int)
```

Runs the main headless host event loop until `onceMs` elapses (when > 0) or SIGINT/SIGTERM arrives.

#### `runHeadlessCli`

```up
func runHeadlessCli(args: List<str>) -> int
```

Runs headless `upcom host` CLI directly on this GroupHub instance to keep host execution tightly localized with minimal binary RSS.

#### `startNetworkSockets`

```up
func startNetworkSockets() -> bool
```

Binds TCP, UDP, and optional Web Bridge sockets and computes the advertised join code.

#### `start`

```up
func start() -> bool
```

Binds local Unix IPC (plus TCP, UDP, and optional Web Bridge unless `localOnly` is set) and starts the `asyncio` loop.

#### `step`

```up
func step(timeoutMs: int) -> int
```

Runs one non-blocking iteration of the `asyncio` event loop bounded by `timeoutMs`.

#### `handleTcpAccept`

```up
func handleTcpAccept()
```

Accepts one incoming TCP connection, enforcing zero-banner knock auth, pause state, max peers, and room ACL.

#### `processBinFrame`

```up
func processBinFrame(p: HubPeer) -> int
```

Processes one complete v2 binary AEAD frame buffered at the head of `p.rxRaw` (`1`=ok, `0`=need bytes, `-1`=dropped).

#### `processTextFrame`

```up
func processTextFrame(p: HubPeer) -> int
```

Processes one newline-delimited v1 encrypted or fast-IPC text frame buffered in `p.rxRaw`.

#### `handlePeerReadable`

```up
func handlePeerReadable(fd: int)
```

Reads and processes all complete v2 binary AEAD or v1 text frames ready on peer socket `fd`.

#### `sendEnvelopeToPeer`

```up
func sendEnvelopeToPeer(p: HubPeer, env: WireEnvelope) -> bool
```

Sends a WireEnvelope to a single HubPeer using v2 binary AEAD or fast local IPC.

#### `peerNames`

```up
func peerNames() -> List<str>
```

Returns the current ordered list of active peer handles (host + TCP/IPC peers + web peers).

#### `broadcastPeers`

```up
func broadcastPeers()
```

Broadcasts the updated peer roster to all connected TCP and IPC peers and updates the Web Bridge state.

#### `isDenied`

```up
func isDenied(peerName: str, remoteIp: str) -> bool
```

Checks whether `peerName` or `remoteIp` is blocked by room ACL or `/ban`.

#### `pruneStalePeers`

```up
func pruneStalePeers() -> bool
```

Probes connected peer sockets for EOF/closed state and evicts dead peers before accepting reconnects.

#### `syncPresenceToPeer`

```up
func syncPresenceToPeer(p: HubPeer)
```

Sends all currently cached peer presence snapshots to a newly connected peer.

#### `removeDeadFds`

```up
func removeDeadFds(deadFds: List<int>) -> bool
```

Closes and removes dead peer descriptors from the roster without rebroadcasting.

#### `dropPeerFd`

```up
func dropPeerFd(fd: int)
```

Removes and closes a disconnected or misbehaving TCP peer by descriptor.

#### `stop`

```up
func stop()
```

Cleanly shuts down all peer sockets, listeners, and the `asyncio` event loop.

#### `ensureReceivedDir`

```up
func ensureReceivedDir() -> str
```

Lazily resolves and caches the host's received-files directory on first file transfer or web bridge initialization.

#### `ensureWebRouter`

```up
func ensureWebRouter() -> Router
```

Lazily initializes the uplift Router on the first incoming web request so `--no-web` hosts pay zero RSS.

#### `configure`

```up
func configure(hostName: str, bindHost: str, advertisedHost: str, port: int, passphrase: str, webEnabled: bool, webPort: int)
```

Reconfigures hub parameters prior to calling `start()`.

#### `setLocalOnly`

```up
func setLocalOnly(enabled: bool)
```

Enables or disables local-only IPC mode (zero TCP/UDP/Web sockets opened when IPC is supported).

#### `setTwoFactor`

```up
func setTwoFactor(enabled: bool, totpPath: str)
```

Configures optional TOTP 2FA enforcement for the host's Mobile Web UI bridge.

#### `encodeForPeer`

```up
func encodeForPeer(p: HubPeer, env: WireEnvelope) -> str
```

Encodes a WireEnvelope for a specific peer using zero-crypto `P|` framing on local IPC or `E|` AEAD on TCP.

#### `pruneDeadFds`

```up
func pruneDeadFds(deadFds: List<int>)
```

Removes dead descriptors and broadcasts updated peer roster if any peer was pruned.

#### `setHostStatus`

```up
func setHostStatus(statusJson: str)
```

Updates the host's own structured agent presence status and broadcasts it out-of-band to all connected peers.

#### `statusSnapshotJson`

```up
func statusSnapshotJson(checkPath: str) -> str
```

Returns a compact JSON snapshot of active peer presence statuses and optional file/worktree conflict matches.

#### `sendFromHost`

```up
func sendFromHost(env: WireEnvelope) -> int
```

Broadcasts or sends a host-originated envelope to matching connected TCP/IPC peers and web bridge.

#### `setPaused`

```up
func setPaused(state: bool)
```

Pauses or resumes the room (suspending new joins and non-host traffic while paused).

#### `setAccessMode`

```up
func setAccessMode(mode: str)
```

Sets the room access control mode (`"open"` or `"allowlist"`).

#### `allowPeer`

```up
func allowPeer(peerName: str)
```

Adds a peer handle to the room allowlist.

#### `disallowPeer`

```up
func disallowPeer(peerName: str) -> bool
```

Removes a peer handle from the room allowlist.

#### `setMaxPeers`

```up
func setMaxPeers(maxPeers: int)
```

Configures the maximum concurrent peer capacity (`0` = unlimited).

#### `roomPolicyJson`

```up
func roomPolicyJson() -> str
```

Returns a JSON summary of the room ACL policy and active peer count.

#### `kickPeer`

```up
func kickPeer(target: str) -> bool
```

Disconnects a peer by handle (`kick`) without adding it to the permanent deny list.

#### `banPeer`

```up
func banPeer(target: str) -> bool
```

Disconnects a peer by handle or IP and blocks it from rejoining until `unbanPeer` is called.

#### `unbanPeer`

```up
func unbanPeer(target: str) -> bool
```

Removes a peer handle or IPv4 address from the deny list so it can join again.

#### `deniedList`

```up
func deniedList() -> List<str>
```

Returns the list of currently denied peer handles and IPv4 addresses.

#### `routeEnvelope`

```up
func routeEnvelope(senderName: str, env: WireEnvelope)
```

Routes an incoming authenticated envelope from `senderName` to target peer(s) and host inbox.

#### `routeE2eeFileChunk`

```up
func routeE2eeFileChunk(p: HubPeer, framePtr: Ptr, bodyLen: int)
```

Processes a true E2EE (`kindCode == 12`) file chunk for host delivery and/or hybrid IPC/TCP broadcast.

#### `handleIpcAccept`

```up
func handleIpcAccept()
```

Accepts one incoming same-machine Unix Domain Socket connection, enforcing room-key knock auth, pause state, and room ACL.

#### `handleUdpReadable`

```up
func handleUdpReadable()
```

Handles one incoming UDP reachability probe or LAN discovery query packet with silent drop on invalid auth.

#### `handleWebAccept`

```up
func handleWebAccept()
```

Accepts and serves one HTTP request on the lazily-initialized uplift Mobile Web Bridge socket.

