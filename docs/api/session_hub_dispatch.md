# Module `session.hub_dispatch`

Source: `src/session/hub_dispatch.up`

GroupHub frame encoding, zero-allocation peer-to-peer relay, true-E2EE Poly1305 re-tag forwarding, broadcast fan-out, and backpressure/telemetry accounting.

## Classes

### `HubDispatchStats`

```up
class HubDispatchStats
```

Per-hub dispatch and backpressure telemetry counters updated across frame sends and relays.

#### Fields

| Field | Declaration |
| --- | --- |
| `txFrames` | `txFrames: int` |
| `rxFrames` | `rxFrames: int` |
| `txBytes` | `txBytes: int` |
| `rxBytes` | `rxBytes: int` |
| `backpressureDrops` | `backpressureDrops: int` |

#### `init`

```up
func init()
```

Initializes zeroed dispatch counters.

## Functions

### `hubEncodeForPeer`

```up
func hubEncodeForPeer(p: HubPeer, env: WireEnvelope) -> str
```

Encodes a WireEnvelope as a text line (`P|` for fast local IPC, `E|` for v1 encrypted TCP).

| Parameter | Description |
| --- | --- |
| `p` | Target HubPeer. |
| `env` | WireEnvelope to encode. |

**Returns:** Newline-terminated wire frame string.

### `hubSendEnvelopeToPeer`

```up
func hubSendEnvelopeToPeer(p: HubPeer, env: WireEnvelope, workBuf: RawTxBuf, txBuf: RawTxBuf, stats: HubDispatchStats) -> bool
```

Sends a WireEnvelope to `p` using zero-copy v2 binary AEAD on TCP or fast local IPC/v1 fallback.

| Parameter | Description |
| --- | --- |
| `p` | Target HubPeer. |
| `env` | WireEnvelope to transmit. |
| `workBuf` | Reusable plaintext scratch buffer. |
| `txBuf` | Reusable wire transmit buffer. |
| `stats` | HubDispatchStats updated with frame/byte counts. |

**Returns:** True if all bytes were written cleanly.

### `hubTryFastE2eeRelay`

```up
func hubTryFastE2eeRelay(p: HubPeer, peers: List<HubPeer>, hostName: str, rp: Ptr, bodyLen: int, stats: HubDispatchStats) -> int
```

Attempts a zero-allocation in-place direct relay for a `kindCode == 12` true-E2EE file chunk addressed to a single TCP v2 peer.
Returns `1` if relayed cleanly, `0` if full routing is needed, or `-(deadFd + 1)` if the destination socket failed.

| Parameter | Description |
| --- | --- |
| `p` | Source HubPeer. |
| `peers` | Connected peer list. |
| `hostName` | Host peer handle. |
| `rp` | Pointer to start of verified v2 frame (`0x02` magic). |
| `bodyLen` | Frame payload byte count. |
| `stats` | Dispatch telemetry counters. |

**Returns:** `1` relayed, `0` fallback, or `-(deadFd + 1)` on write error.

### `hubTryFastDirectRelay`

```up
func hubTryFastDirectRelay(p: HubPeer, peers: List<HubPeer>, hostName: str, kc: int, rp: Ptr, ptPtr: Ptr, bodyLen: int, stats: HubDispatchStats) -> int
```

Attempts a zero-allocation in-place direct relay for a decrypted v2 binary envelope addressed to a single TCP v2 peer.
Returns `1` if relayed cleanly, `0` if full decoding/routing is needed, or `-(deadFd + 1)` if the destination write failed.

| Parameter | Description |
| --- | --- |
| `p` | Source HubPeer. |
| `peers` | Connected peer list. |
| `hostName` | Host peer handle. |
| `kc` | Binary frame kind code (`1`, `2`, `3`, `5`, `11`). |
| `rp` | Pointer to start of v2 frame buffer. |
| `ptPtr` | Pointer to decrypted payload inside `rp`. |
| `bodyLen` | Decrypted payload length. |
| `stats` | Dispatch telemetry counters. |

**Returns:** `1` relayed, `0` fallback, or `-(deadFd + 1)` on write error.

### `hubBroadcastEnvelope`

```up
func hubBroadcastEnvelope(peers: List<HubPeer>, senderName: str, env: WireEnvelope, workBuf: RawTxBuf, txBuf: RawTxBuf, stats: HubDispatchStats) -> List<int>
```

Fans out an envelope to every connected peer matching `env.toPeer` (excluding `senderName`) and returns any dead descriptors.

| Parameter | Description |
| --- | --- |
| `peers` | Connected peer list. |
| `senderName` | Sender handle excluded from echo (pass `""` for host-originated broadcasts). |
| `env` | WireEnvelope to fan out. |
| `workBuf` | Reusable plaintext buffer. |
| `txBuf` | Reusable transmit buffer. |
| `stats` | Dispatch telemetry counters. |

**Returns:** List of peer descriptors that failed to write.

### `hubRelayE2eeToPeers`

```up
func hubRelayE2eeToPeers(senderName: str, peers: List<HubPeer>, hostName: str, toPeer: str, framePtr: Ptr, bodyLen: int, stats: HubDispatchStats, deadOut: List<int>) -> bool
```

Relays an unchanged true-E2EE (`kindCode == 12`) file chunk to all matching TCP v2 peers by Poly1305 re-tagging only.
Returns true if any matching recipient requires plaintext bridging (host or legacy/IPC peer).

| Parameter | Description |
| --- | --- |
| `senderName` | Authenticated sender handle. |
| `peers` | Connected peer list. |
| `hostName` | Host peer handle. |
| `toPeer` | Target handle or `"all"`. |
| `framePtr` | Start of verified v2 frame buffer. |
| `bodyLen` | Byte length of E2EE chunk body. |
| `stats` | Dispatch telemetry counters. |
| `deadOut` | Output list appended with failed peer descriptors. |

**Returns:** True if plaintext decryption is required for host or legacy/IPC peers.

### `hubBridgeE2eeToLegacy`

```up
func hubBridgeE2eeToLegacy(peers: List<HubPeer>, senderName: str, toPeer: str, chanName: str, tid: str, chunkIdx: int, chunkTotal: int, ctPtr: Ptr, ctLen: int, workBuf: RawTxBuf, txBuf: RawTxBuf, stats: HubDispatchStats, deadOut: List<int>)
```

Bridges a decrypted true-E2EE chunk into v1 hex `file_chunk` frames for any matching legacy/IPC peer.

| Parameter | Description |
| --- | --- |
| `peers` | Connected peer list. |
| `senderName` | Authenticated sender handle. |
| `toPeer` | Target handle or `"all"`. |
| `chanName` | Logical channel name. |
| `tid` | Transfer identifier. |
| `chunkIdx` | Zero-based chunk index. |
| `chunkTotal` | Total chunk count. |
| `ctPtr` | Pointer to decrypted plaintext chunk bytes. |
| `ctLen` | Byte length of plaintext chunk. |
| `workBuf` | Reusable plaintext buffer. |
| `txBuf` | Reusable transmit buffer. |
| `stats` | Dispatch telemetry counters. |
| `deadOut` | Output list appended with failed peer descriptors. |

### `hubResolveAdvertisedHost`

```up
func hubResolveAdvertisedHost(bindHost: str, advertisedHost: str, localV6: str, localV4: str, bindIsV6: bool) -> str
```

Computes the advertised IP string for a hub given its bind address and optional explicit override.

| Parameter | Description |
| --- | --- |
| `bindHost` | Local bind address. |
| `advertisedHost` | Explicit advertised host override (may be empty). |
| `localV6` | Local IPv6 address candidate. |
| `localV4` | Local IPv4 address candidate. |
| `bindIsV6` | True when `bindHost` is an IPv6 literal. |

**Returns:** Resolved host string to embed inside the join code.

