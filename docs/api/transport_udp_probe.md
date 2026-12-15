# Module `transport.udp_probe`

Source: `src/transport/udp_probe.up`

Authenticated UDP reachability probe and NAT keepalive responder built on up's first-class `udp` module.

## Functions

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

