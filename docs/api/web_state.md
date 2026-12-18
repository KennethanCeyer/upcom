# Module `web.state`

Source: `src/web/state.up`

Lightweight shared in-memory bridge state connecting GroupHub with the optional uplift Mobile Web UI (decoupled from uplift HTTP/TOTP handlers for minimal host RSS).

## Classes

### `WebBridgeState`

```up
class WebBridgeState
```

Shared in-memory bridge state connecting the uplift HTTP API with the active group session.

#### Fields

| Field | Declaration |
| --- | --- |
| `roomKey` | `roomKey: str` |
| `passphrase` | `passphrase: str` |
| `hostPeer` | `hostPeer: str` |
| `receivedDir` | `receivedDir: str` |
| `peers` | `peers: List<str>` |
| `webPeers` | `webPeers: List<str>` |
| `messages` | `messages: List<str>` |
| `outboundQueue` | `outboundQueue: List<str>` |
| `bannedPeers` | `bannedPeers: Map<str,int>` |
| `paused` | `paused: bool` |
| `twoFactorRequired` | `twoFactorRequired: bool` |
| `totpFilePath` | `totpFilePath: str` |

#### `init`

```up
func init(roomKey: str, passphrase: str, hostPeer: str, receivedDir: str)
```

Initializes a WebBridgeState bound to `roomKey` and `hostPeer`.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key derived from the host join code. |
| `passphrase` | Optional shared passphrase. |
| `hostPeer` | Host peer handle. |
| `receivedDir` | Directory storing received files for browser download. |

#### `removeWebPeer`

```up
func removeWebPeer(peerHandle: str) -> bool
```

Removes a web peer handle from `webPeers` and `peers` when kicked or banned.

| Parameter | Description |
| --- | --- |
| `peerHandle` | Sanitized peer handle to evict. |

**Returns:** True if the web peer existed and was removed.

#### `recordMessage`

```up
func recordMessage(env: WireEnvelope)
```

Records an envelope into the visible message feed (bounded to last 100 items, ignoring raw binary `file_chunk`/`file_meta` frames).

| Parameter | Description |
| --- | --- |
| `env` | WireEnvelope to append. |

#### `setPeers`

```up
func setPeers(listPeers: List<str>)
```

Replaces the active peer roster displayed to connected web clients.

| Parameter | Description |
| --- | --- |
| `listPeers` | Current peer handles. |

