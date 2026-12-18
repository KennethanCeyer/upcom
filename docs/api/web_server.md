# Module `web.server`

Source: `src/web/server.up`

Uplift-powered authenticated Mobile Web Bridge serving the flat monochrome UI and JSON API for iOS, Android, and desktop browsers.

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

