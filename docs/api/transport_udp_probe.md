# Module `transport.udp_probe`

Source: `src/transport/udp_probe.up`

Authenticated UDP reachability probes, LocalSend-style LAN UDP broadcast discovery, and RFC 6762 mDNS `_upcom._tcp.local` service announcements built on up's `net` module.

## Classes

### `LanPeerInfo`

```up
class LanPeerInfo
```

Discovered LAN peer descriptor returned by UDP broadcast or mDNS `_upcom._tcp.local` announcements.

#### Fields

| Field | Declaration |
| --- | --- |
| `name` | `name: str` |
| `host` | `host: str` |
| `port` | `port: int` |
| `fingerprint` | `fingerprint: str` |
| `source` | `source: str` |
| `lastSeenMs` | `lastSeenMs: int` |
| `valid` | `valid: bool` |

#### `init`

```up
func init()
```

Constructs a LanPeerInfo descriptor.

#### `toJson`

```up
func toJson() -> str
```

Serializes this LAN peer descriptor to a compact JSON object.

**Returns:** JSON string representation.

### `LanPeerRegistry`

```up
class LanPeerRegistry
```

TTL-expiring registry tracking discovered LAN peers across UDP broadcast and mDNS beacons.

#### Fields

| Field | Declaration |
| --- | --- |
| `ttlMs` | `ttlMs: int` |
| `peers` | `peers: Map<str,LanPeerInfo>` |

#### `init`

```up
func init(ttlMs: int)
```

Initializes a LAN peer registry with configurable peer expiry TTL.

| Parameter | Description |
| --- | --- |
| `ttlMs` | Expiry threshold in milliseconds (defaults to 30000 if <= 0). |

#### `upsert`

```up
func upsert(peer: LanPeerInfo)
```

Inserts or refreshes a discovered LAN peer entry.

| Parameter | Description |
| --- | --- |
| `peer` | Valid LanPeerInfo entry. |

#### `pruneExpired`

```up
func pruneExpired(nowMs: int) -> int
```

Evicts peer entries older than `ttlMs` relative to `nowMs`.

| Parameter | Description |
| --- | --- |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Count of evicted stale entries.

#### `list`

```up
func list() -> List<LanPeerInfo>
```

Returns all active LAN peers in the registry.

**Returns:** List of active LanPeerInfo records.

#### `toJson`

```up
func toJson() -> str
```

Serializes all active LAN peers as a JSON array string.

**Returns:** JSON array string.

## Functions

### `udpDiscoveryPort`

```up
func udpDiscoveryPort() -> int
```

Returns the default LAN UDP discovery port (`45331`).

**Returns:** Default discovery UDP port.

### `udpBuildProbe`

```up
func udpBuildProbe(roomKey: str, nonce: str) -> str
```

Builds an authenticated UDP probe packet (`UP1|<nonce>|<tag>`) that cannot be answered without `roomKey`.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |
| `nonce` | 16-char hex nonce. |

**Returns:** Authenticated probe payload.

### `udpHandleProbePacket`

```up
func udpHandleProbePacket(roomKey: str, packet: str) -> str
```

Verifies a received UDP probe and builds the signed reply (`UPR|<nonce>|<replyTag>`), or `""` to silently ignore scanners.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |
| `packet` | Raw UDP packet string. |

**Returns:** Signed reply packet if authentic, or empty string for silent drop.

### `udpVerifyProbeReply`

```up
func udpVerifyProbeReply(roomKey: str, nonce: str, packet: str) -> bool
```

Verifies an authenticated UDP probe reply packet against the original nonce and `roomKey`.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |
| `nonce` | Original probe nonce. |
| `packet` | Received UDP reply string. |

**Returns:** True if the remote host proved possession of `roomKey`.

### `udpProbeHost`

```up
func udpProbeHost(host: str, port: int, roomKey: str, timeoutMs: int) -> bool
```

Sends an authenticated UDP reachability probe to `host:port` (IPv4 or IPv6) and waits up to `timeoutMs` for a signed reply.

| Parameter | Description |
| --- | --- |
| `host` | Target IPv4 or IPv6 host. |
| `port` | Target UDP port. |
| `roomKey` | Master room key. |
| `timeoutMs` | Receive timeout in milliseconds. |

**Returns:** True if the host responded with a valid signed reply.

### `udpBuildLanAnnounce`

```up
func udpBuildLanAnnounce(roomKey: str, peerName: str, host: str, port: int, fingerprint: str, tsMs: int) -> str
```

Builds a LAN UDP broadcast discovery announcement (`UPD1|<name>|<host>|<port>|<fp>|<ts>|<tag>`).
When `roomKey` is non-empty, authenticates with HMAC-SHA256; when empty, emits an open LAN beacon (`tag = "open"`).

| Parameter | Description |
| --- | --- |
| `roomKey` | Optional room key for authenticated beacons. |
| `peerName` | Advertised peer name. |
| `host` | Advertised IP address. |
| `port` | Advertised TCP port. |
| `fingerprint` | Short public key or SAS fingerprint. |
| `tsMs` | Announcement timestamp in milliseconds. |

**Returns:** Encoded UDP discovery packet.

### `udpParseLanAnnounce`

```up
func udpParseLanAnnounce(roomKey: str, packet: str, fallbackHost: str, nowMs: int) -> LanPeerInfo
```

Parses and verifies a LAN UDP discovery announcement packet.

| Parameter | Description |
| --- | --- |
| `roomKey` | Optional room key (when non-empty, rejects unauthenticated or tampered packets). |
| `packet` | Raw UDP packet string. |
| `fallbackHost` | Sender IP reported by socket if packet host is empty. |
| `nowMs` | Receive timestamp in milliseconds. |

**Returns:** Populated LanPeerInfo (`valid = true` on success).

### `udpBuildLanQuery`

```up
func udpBuildLanQuery(nonce: str) -> str
```

Builds a LAN discovery query packet (`UPQ1|<nonce>`).

| Parameter | Description |
| --- | --- |
| `nonce` | Random hex nonce. |

**Returns:** Encoded LAN discovery query string.

### `udpParseLanQuery`

```up
func udpParseLanQuery(packet: str) -> str
```

Checks whether `packet` is a valid LAN discovery query and returns its nonce, or `""` otherwise.

| Parameter | Description |
| --- | --- |
| `packet` | Raw UDP packet string. |

**Returns:** Query nonce or empty string.

### `udpBroadcastAnnounce`

```up
func udpBroadcastAnnounce(targetHost: str, targetPort: int, payload: str) -> bool
```

Sends a UDP broadcast announcement packet (`SO_BROADCAST`) to `targetHost:targetPort`.

| Parameter | Description |
| --- | --- |
| `targetHost` | Broadcast or unicast destination IPv4 (e.g. `"255.255.255.255"` or `"127.0.0.1"`). |
| `targetPort` | Destination UDP port. |
| `payload` | Discovery packet payload. |

**Returns:** True if datagram was transmitted.

### `udpDiscoverLanPeers`

```up
func udpDiscoverLanPeers(queryHost: str, queryPort: int, roomKey: str, timeoutMs: int) -> List<LanPeerInfo>
```

Discovers LAN peers by sending a discovery query to `queryHost:queryPort` and collecting replies for up to `timeoutMs`.

| Parameter | Description |
| --- | --- |
| `queryHost` | Target broadcast/unicast IPv4 address (`"255.255.255.255"` for LAN, `"127.0.0.1"` for local tests). |
| `queryPort` | Target UDP discovery port. |
| `roomKey` | Optional room key filter (empty accepts open beacons). |
| `timeoutMs` | Discovery listen window in milliseconds. |

**Returns:** List of unique discovered LanPeerInfo records.

### `mdnsWriteQname`

```up
func mdnsWriteQname(name: str, dst: Ptr, off: int) -> int
```

Encodes a DNS QNAME wire sequence (e.g. `"_upcom._tcp.local"`) into `buf` at `off`, returning the new offset.

| Parameter | Description |
| --- | --- |
| `name` | Dotted DNS name. |
| `dst` | Destination raw pointer. |
| `off` | Starting byte offset. |

**Returns:** Byte offset immediately after the trailing zero-length label.

### `mdnsBuildQuery`

```up
func mdnsBuildQuery(serviceName: str) -> Bytes
```

Builds an RFC 6762 mDNS PTR query packet for `_upcom._tcp.local` (QTYPE=12, QCLASS=1).

| Parameter | Description |
| --- | --- |
| `serviceName` | Service type (defaults to `"_upcom._tcp.local"` if empty). |

**Returns:** Encoded mDNS query packet bytes.

### `mdnsBuildAnnounce`

```up
func mdnsBuildAnnounce(peerName: str, host: str, port: int, fingerprint: str) -> Bytes
```

Builds an RFC 6762 mDNS response packet carrying a TXT record for `_upcom._tcp.local` (`peer=...;host=...;port=...;fp=...`).

| Parameter | Description |
| --- | --- |
| `peerName` | Advertised peer handle. |
| `host` | Advertised IP address. |
| `port` | Advertised TCP port. |
| `fingerprint` | Short SAS/key fingerprint. |

**Returns:** Encoded mDNS response packet bytes.

### `mdnsParseAnnounce`

```up
func mdnsParseAnnounce(pkt: Bytes, fallbackHost: str, nowMs: int) -> LanPeerInfo
```

Parses an RFC 6762 mDNS `_upcom._tcp.local` TXT announcement packet into a `LanPeerInfo`.

| Parameter | Description |
| --- | --- |
| `pkt` | Raw mDNS UDP packet bytes. |
| `fallbackHost` | Source IP fallback if host attribute is omitted. |
| `nowMs` | Receive timestamp in milliseconds. |

**Returns:** Parsed LanPeerInfo (`valid = true` on valid `_upcom._tcp.local` announcement).

