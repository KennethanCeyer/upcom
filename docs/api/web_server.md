# Module `web.server`

Source: `src/web/server.up`

Uplift-powered authenticated Mobile Web Bridge serving the flat monochrome UI and JSON API for iOS, Android, and desktop browsers.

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

## Functions

### `webBuildRouter`

```up
func webBuildRouter() -> Router
```

Builds the uplift Router table for the upcom Mobile Web UI and authenticated JSON endpoints.

**Returns:** Configured uplift Router instance.

### `webAuthPeer`

```up
func webAuthPeer(req: HttpRequest, roomKey: str) -> str
```

Checks whether an incoming uplift HttpRequest carries a valid HMAC web session token.

| Parameter | Description |
| --- | --- |
| `req` | Parsed uplift HttpRequest. |
| `roomKey` | Master room key. |

**Returns:** Authenticated peer handle, or empty string if unauthorized.

### `webHandleRequest`

```up
func webHandleRequest(req: HttpRequest, router: Router, state: WebBridgeState) -> HttpResponse
```

Dispatches one parsed uplift HttpRequest against the upcom WebBridgeState and returns an uplift HttpResponse.

| Parameter | Description |
| --- | --- |
| `req` | Parsed uplift HttpRequest. |
| `router` | Configured uplift Router. |
| `state` | Shared WebBridgeState. |

**Returns:** Configured uplift HttpResponse ready to write to the socket.

### `webServeRawRequest`

```up
func webServeRawRequest(clientFd: int, rawReq: str, router: Router, state: WebBridgeState) -> bool
```

Parses raw HTTP bytes using uplift's zero-copy parser and serializes the response back onto `clientFd`.

| Parameter | Description |
| --- | --- |
| `clientFd` | Connected browser socket descriptor. |
| `rawReq` | Complete raw HTTP request string. |
| `router` | Configured uplift Router. |
| `state` | Shared WebBridgeState. |

**Returns:** True if the HTTP request was valid and handled.

