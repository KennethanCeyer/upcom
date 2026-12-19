# Module `session.hub_room`

Source: `src/session/hub_room.up`

GroupHub peer slot model, multi-recipient room access control (open/allowlist, max-peers, pause, kick, ban/unban), and peer roster lifecycle helpers.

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

### `HubRoomPolicy`

```up
class HubRoomPolicy
```

Multi-recipient room access control policy managing pause state, allowlists, deny lists, and max-peer capacity.

#### Fields

| Field | Declaration |
| --- | --- |
| `paused` | `paused: bool` |
| `accessMode` | `accessMode: str` |
| `maxPeers` | `maxPeers: int` |
| `allowedPeers` | `allowedPeers: Map<str,int>` |
| `bannedPeers` | `bannedPeers: Map<str,int>` |
| `bannedIps` | `bannedIps: Map<str,int>` |

#### `init`

```up
func init()
```

Constructs an open room access policy with no peer cap (`maxPeers = 0` means unlimited).

#### `setAccessMode`

```up
func setAccessMode(mode: str)
```

Sets the room access control mode (`"open"` or `"allowlist"`).

| Parameter | Description |
| --- | --- |
| `mode` | Target room access mode. |

#### `allowPeer`

```up
func allowPeer(peerName: str)
```

Adds a peer handle to the room allowlist (used when `accessMode == "allowlist"`).

| Parameter | Description |
| --- | --- |
| `peerName` | Peer handle to allow. |

#### `disallowPeer`

```up
func disallowPeer(peerName: str) -> bool
```

Removes a peer handle from the room allowlist.

| Parameter | Description |
| --- | --- |
| `peerName` | Peer handle to revoke. |

**Returns:** True if the handle was present and removed.

#### `isDenied`

```up
func isDenied(peerName: str, remoteIp: str) -> bool
```

Checks whether `peerName` or `remoteIp` is denied by ban list or missing from an active allowlist.

| Parameter | Description |
| --- | --- |
| `peerName` | Candidate peer handle. |
| `remoteIp` | Candidate peer remote IP address. |

**Returns:** True if the peer must be denied.

#### `canAdmit`

```up
func canAdmit(peerName: str, remoteIp: str, activeCount: int) -> bool
```

Checks whether a new peer can join given current room pause state, capacity limit, and ACL.

| Parameter | Description |
| --- | --- |
| `peerName` | Candidate peer handle. |
| `remoteIp` | Candidate peer remote IP. |
| `activeCount` | Current number of connected peers. |

**Returns:** True if admission is permitted.

#### `deniedList`

```up
func deniedList() -> List<str>
```

Returns the combined list of denied peer handles and IP addresses.

**Returns:** List of denied targets.

#### `toJson`

```up
func toJson(activePeers: int) -> str
```

Serializes the current room access control policy as compact JSON.

| Parameter | Description |
| --- | --- |
| `activePeers` | Current connected peer count. |

**Returns:** JSON policy summary string.

## Functions

### `hubFindPeerIdx`

```up
func hubFindPeerIdx(peers: List<HubPeer>, fd: int) -> int
```

Finds the index of the `HubPeer` matching `fd` inside `peers`, or `-1` if absent.

| Parameter | Description |
| --- | --- |
| `peers` | Active peer list. |
| `fd` | Target socket descriptor. |

**Returns:** Index in `peers`, or `-1`.

### `hubCollectPeerNames`

```up
func hubCollectPeerNames(hostName: str, peers: List<HubPeer>, webPeers: List<str>) -> List<str>
```

Collects the ordered list of active peer handles (host + TCP/IPC peers + unique web peers).

| Parameter | Description |
| --- | --- |
| `hostName` | Host peer handle. |
| `peers` | Connected TCP/IPC peers. |
| `webPeers` | Connected web bridge peer handles. |

**Returns:** Ordered list of active peer handles.

### `hubRemoveDeadFds`

```up
func hubRemoveDeadFds(loopId: int, peers: List<HubPeer>, peerStatus: Map<str,str>, deadFds: List<int>) -> bool
```

Closes and removes every descriptor listed in `deadFds` from `loopId`, `peers`, and `peerStatus`.

| Parameter | Description |
| --- | --- |
| `loopId` | Active asyncio loop identifier (0 if inactive). |
| `peers` | Active peer list mutated in place. |
| `peerStatus` | Peer presence map mutated in place. |
| `deadFds` | Socket descriptors to close and evict. |

**Returns:** True if at least one peer was removed.

### `hubFindClosedFds`

```up
func hubFindClosedFds(peers: List<HubPeer>) -> List<int>
```

Probes every connected peer socket for EOF/closed state and returns the list of closed descriptors.

| Parameter | Description |
| --- | --- |
| `peers` | Active peer list. |

**Returns:** List of closed peer descriptors.

### `hubKickPeerInList`

```up
func hubKickPeerInList(loopId: int, peers: List<HubPeer>, clean: str) -> bool
```

Disconnects every peer in `peers` matching handle `clean` and closes its descriptor.

| Parameter | Description |
| --- | --- |
| `loopId` | Active asyncio loop identifier. |
| `peers` | Active peer list mutated in place. |
| `clean` | Sanitized target peer handle. |

**Returns:** True if at least one peer was kicked.

### `hubBanTargetInList`

```up
func hubBanTargetInList(loopId: int, policy: HubRoomPolicy, peers: List<HubPeer>, raw: str, clean: str) -> bool
```

Disconnects and records ban rules (handle or IPv4) against `policy` and active `peers`.

| Parameter | Description |
| --- | --- |
| `loopId` | Active asyncio loop identifier. |
| `policy` | Room access control policy mutated in place. |
| `peers` | Active peer list mutated in place. |
| `raw` | Raw handle or IPv4 address (trimmed, without `@`). |
| `clean` | Sanitized handle form of `raw`. |

**Returns:** True if any active peer socket was dropped.

