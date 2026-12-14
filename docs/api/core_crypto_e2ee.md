# Module `core.crypto_e2ee`

Source: `src/core/crypto_e2ee.up`

End-to-end encrypted channel cryptography: client-first zero-leak knock authentication, mutual challenge-response handshake, directional session key derivation, ChaCha20+HMAC-SHA256 AEAD framing, anti-replay sequence guard, and per-IP brute-force strike limiter.

## Classes

### `E2eeSession`

```up
class E2eeSession
```

Stateful directional E2EE session cipher with monotonic anti-replay sequence counters.

#### Fields

| Field | Declaration |
| --- | --- |
| `sendKey` | `sendKey: str` |
| `recvKey` | `recvKey: str` |
| `sendDir` | `sendDir: str` |
| `recvDir` | `recvDir: str` |
| `sendSeq` | `sendSeq: int` |
| `recvSeq` | `recvSeq: int` |

#### `init`

```up
func init(roomKey: str, clientNonce: str, serverNonce: str, isServer: bool)
```

Initializes directional session keys derived from `roomKey`, `clientNonce`, and `serverNonce`.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |
| `clientNonce` | 32-char client handshake nonce. |
| `serverNonce` | 32-char server handshake nonce. |
| `isServer` | True on the host side, false on the joining client side. |

#### `sealText`

```up
func sealText(aad: str, plaintext: str) -> str
```

Encrypts and authenticates a UTF-8 plaintext payload using monotonic sequence number and AAD.

| Parameter | Description |
| --- | --- |
| `aad` | Associated authenticated data such as envelope header metadata. |
| `plaintext` | UTF-8 payload string. |

**Returns:** Wire token formatted as `<seq>:<sealedHex>`.

#### `openText`

```up
func openText(aad: str, token: str) -> str
```

Decrypts and authenticates a `<seq>:<sealedHex>` token while rejecting replays and out-of-order sequences.

| Parameter | Description |
| --- | --- |
| `aad` | Associated authenticated data matching the sender. |
| `token` | Wire token produced by `sealText`. |

**Returns:** Decrypted UTF-8 plaintext, or empty string on tamper/replay/auth failure.

#### `sealHex`

```up
func sealHex(aad: str, dataHex: str) -> str
```

Encrypts and authenticates arbitrary binary bytes represented as lowercase hex.

| Parameter | Description |
| --- | --- |
| `aad` | Associated authenticated data. |
| `dataHex` | Lowercase hex string representing raw bytes. |

**Returns:** Wire token formatted as `<seq>:<sealedHex>`.

#### `openHex`

```up
func openHex(aad: str, token: str) -> str
```

Decrypts and verifies a `<seq>:<sealedHex>` token into raw hex bytes; returns `"ERR"` on failure.

| Parameter | Description |
| --- | --- |
| `aad` | Associated authenticated data. |
| `token` | Wire token produced by `sealHex` or `sealText`. |

**Returns:** Plaintext lowercase hex string (may be `""` for empty payload), or `"ERR"` on auth/replay failure.

### `RateLimiter`

```up
class RateLimiter
```

Per-IP strike tracker that silently rejects port scanners and brute-force attempts.

#### Fields

| Field | Declaration |
| --- | --- |
| `strikes` | `strikes: Map<str,int>` |
| `blockedUntilMs` | `blockedUntilMs: Map<str,int>` |
| `maxStrikes` | `maxStrikes: int` |
| `baseLockMs` | `baseLockMs: int` |

#### `init`

```up
func init(maxStrikes: int, baseLockMs: int)
```

Creates a RateLimiter with configurable strike threshold and base lockout duration.

| Parameter | Description |
| --- | --- |
| `maxStrikes` | Number of failed knocks before lockout triggers. |
| `baseLockMs` | Base lockout window in milliseconds. |

#### `isBlocked`

```up
func isBlocked(ip: str, nowMs: int) -> bool
```

Checks whether `ip` is currently under a silent lockout at `nowMs`.

| Parameter | Description |
| --- | --- |
| `ip` | Remote peer IPv4 address. |
| `nowMs` | Current monotonic/wall millisecond timestamp. |

**Returns:** True if the IP should be dropped immediately.

#### `recordFailure`

```up
func recordFailure(ip: str, nowMs: int) -> int
```

Records an authentication failure for `ip` and escalates lockout duration exponentially.

| Parameter | Description |
| --- | --- |
| `ip` | Remote peer IPv4 address. |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Total failure count recorded for `ip`.

#### `recordSuccess`

```up
func recordSuccess(ip: str)
```

Clears failure strikes for `ip` after a valid authenticated handshake.

| Parameter | Description |
| --- | --- |
| `ip` | Remote peer IPv4 address. |

## Functions

### `e2eeDeriveRoomKey`

```up
func e2eeDeriveRoomKey(secretHex: str, passphrase: str) -> str
```

Derives the master pre-shared room key from the 80-bit code secret and optional passphrase.

| Parameter | Description |
| --- | --- |
| `secretHex` | 20-char hex room secret from the friendly code. |
| `passphrase` | Optional additional shared passphrase (empty if unused). |

**Returns:** 64-char hex master room key.

### `e2eeKnockTag`

```up
func e2eeKnockTag(roomKey: str, clientNonce: str, peerName: str) -> str
```

Computes the client-first knock authentication tag proving knowledge of the room key without leaking protocol banners.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key derived via `e2eeDeriveRoomKey`. |
| `clientNonce` | 32-char random hex nonce generated by the joining client. |
| `peerName` | Requested peer display name. |

**Returns:** 64-char hex HMAC-SHA256 authentication tag.

### `e2eeVerifyKnock`

```up
func e2eeVerifyKnock(roomKey: str, clientNonce: str, peerName: str, tagHex: str) -> bool
```

Verifies a client knock tag in constant time to prevent timing side-channels and blind port-scan probing.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |
| `clientNonce` | Client nonce from knock frame. |
| `peerName` | Client peer name from knock frame. |
| `tagHex` | Received 64-char hex tag. |

**Returns:** True if and only if the knock proves possession of `roomKey`.

### `e2eeWelcomeTag`

```up
func e2eeWelcomeTag(roomKey: str, clientNonce: str, serverNonce: str, peerId: str) -> str
```

Computes the host's mutual authentication tag binding clientNonce, serverNonce, and assigned peer identity.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |
| `clientNonce` | Client nonce echoed from knock. |
| `serverNonce` | 32-char random hex nonce generated by the host. |
| `peerId` | Assigned unique peer identifier. |

**Returns:** 64-char hex HMAC-SHA256 authentication tag.

### `e2eeVerifyWelcome`

```up
func e2eeVerifyWelcome(roomKey: str, clientNonce: str, serverNonce: str, peerId: str, tagHex: str) -> bool
```

Verifies the host's welcome tag in constant time to prevent rogue-host spoofing and MITM attacks.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |
| `clientNonce` | Original client nonce. |
| `serverNonce` | Server nonce from welcome frame. |
| `peerId` | Assigned peer identifier. |
| `tagHex` | Received 64-char hex tag. |

**Returns:** True when the host authenticated with the matching room key.

### `e2eeWebSessionToken`

```up
func e2eeWebSessionToken(roomKey: str, clientId: str) -> str
```

Computes an authenticated token for the optional Mobile Web UI without exposing raw secrets in URLs.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |
| `clientId` | Browser session identifier. |

**Returns:** 64-char hex HMAC session token.

### `e2eeVerifyWebToken`

```up
func e2eeVerifyWebToken(roomKey: str, clientId: str, tokenHex: str) -> bool
```

Verifies a Mobile Web UI session token in constant time.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |
| `clientId` | Browser session identifier. |
| `tokenHex` | Candidate token string. |

**Returns:** True if valid.

