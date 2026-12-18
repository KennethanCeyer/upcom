# Module `core.crypto_e2ee`

Source: `src/core/crypto_e2ee.up`

End-to-end encrypted channel cryptography: client-first zero-leak knock authentication, mutual challenge-response handshake, directional session key derivation, RFC 8439 ChaCha20-Poly1305 binary AEAD framing (v2) + v1 text AEAD compatibility, anti-replay sequence guard, and per-IP brute-force strike limiter.

## Classes

### `E2eeSession`

```up
class E2eeSession
```

Stateful directional E2EE session cipher with monotonic anti-replay sequence counters and pre-decoded raw 32-byte ChaCha20-Poly1305 keys.

#### Fields

| Field | Declaration |
| --- | --- |
| `sendKey` | `sendKey: str` |
| `recvKey` | `recvKey: str` |
| `sendDir` | `sendDir: str` |
| `recvDir` | `recvDir: str` |
| `sendDirWord` | `sendDirWord: int` |
| `recvDirWord` | `recvDirWord: int` |
| `sendSeq` | `sendSeq: int` |
| `recvSeq` | `recvSeq: int` |
| `hasRawKeys` | `hasRawKeys: bool` |
| `sendKeyRaw` | `sendKeyRaw: CMem` |
| `recvKeyRaw` | `recvKeyRaw: CMem` |
| `roomDataKey` | `roomDataKey: CMem` |
| `scratch` | `scratch: AeadScratch` |
| `evpCtx` | `evpCtx: Ptr` |
| `evpDecCtx` | `evpDecCtx: Ptr` |
| `evpCipher` | `evpCipher: Ptr` |
| `evpChecked` | `evpChecked: bool` |

#### `init`

```up
func init(roomKey: str, clientNonce: str, serverNonce: str, isServer: bool)
```

Initializes directional session keys derived from `roomKey`, `clientNonce`, and `serverNonce`.
Passing an empty `roomKey` creates a zero-cost idle placeholder without hashing or allocating crypto scratch buffers.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key (empty for lazy/uninitialized channel). |
| `clientNonce` | 32-char client handshake nonce. |
| `serverNonce` | 32-char server handshake nonce. |
| `isServer` | True on the host side, false on the joining client side. |

#### `ensureClientEvp`

```up
func ensureClientEvp() -> bool
```

Lazily initializes and pre-keys reusable client-side OpenSSL `EVP_CIPHER_CTX` handles once per session (never invoked on host relays).

#### `close`

```up
func close()
```

Releases any cached native cipher contexts held by this session.

#### `tidNonceSalt`

```up
func tidNonceSalt(tid: str) -> int
```

Computes a deterministic 32-bit FNV-1a nonce salt from a transfer identifier string.

| Parameter | Description |
| --- | --- |
| `tid` | Transfer identifier. |

**Returns:** 32-bit unsigned integer hash.

#### `sealE2eeChunk`

```up
func sealE2eeChunk(tid: str, chunkIdx: int, aadPtr: Ptr, aadLen: int, pt: Ptr, ptLen: int, ctOut: Ptr, tagOut: Ptr) -> bool
```

Encrypts a raw file chunk end-to-end with `roomDataKey` (RFC 8439 ChaCha20-Poly1305) bound to `(tid, chunkIdx)` and header AAD.

| Parameter | Description |
| --- | --- |
| `tid` | Transfer identifier. |
| `chunkIdx` | Zero-based chunk index. |
| `aadPtr` | Pointer to authenticated routing header bytes. |
| `aadLen` | Byte length of routing header AAD. |
| `pt` | Plaintext file chunk bytes pointer. |
| `ptLen` | Plaintext chunk byte count. |
| `ctOut` | Ciphertext output pointer (may alias `pt`). |
| `tagOut` | 16-byte end-to-end Poly1305 tag output pointer. |

**Returns:** True if sealed cleanly.

#### `openE2eeChunk`

```up
func openE2eeChunk(tid: str, chunkIdx: int, aadPtr: Ptr, aadLen: int, ct: Ptr, ctLen: int, tagIn: Ptr, ptOut: Ptr) -> bool
```

Verifies the 16-byte end-to-end Poly1305 tag and decrypts a raw file chunk with `roomDataKey` (RFC 8439 ChaCha20-Poly1305).

| Parameter | Description |
| --- | --- |
| `tid` | Transfer identifier. |
| `chunkIdx` | Zero-based chunk index. |
| `aadPtr` | Pointer to authenticated routing header bytes. |
| `aadLen` | Byte length of routing header AAD. |
| `ct` | Ciphertext chunk bytes pointer. |
| `ctLen` | Ciphertext chunk byte count. |
| `tagIn` | Received 16-byte end-to-end Poly1305 tag pointer. |
| `ptOut` | Plaintext output pointer (may alias `ct`). |

**Returns:** True if authentic and decrypted cleanly.

#### `sealLinkAuthFrame`

```up
func sealLinkAuthFrame(kindCode: int, bodyLen: int, outFrame: Ptr) -> int
```

Authenticates an already-E2EE-encrypted payload (`outFrame + 14`) with a per-link monotonic Poly1305 transport tag binding header, sequence, routing metadata, and the 16-byte E2EE Poly1305 tag.

| Parameter | Description |
| --- | --- |
| `kindCode` | Frame kind code (e.g. `12` for `e2ee_file_chunk`). |
| `bodyLen` | Byte length of the already-encrypted body located at `outFrame + 14`. |
| `outFrame` | Output frame buffer pointer (14B header + `bodyLen` body + 16B link Poly1305 tag). |

**Returns:** Total wire frame byte length (`bodyLen + 30`), or 0 if uninitialized.

#### `openLinkAuthFrame`

```up
func openLinkAuthFrame(frame: Ptr, bodyLen: int) -> bool
```

Verifies the per-link monotonic Poly1305 transport tag and anti-replay sequence of a received `kindCode == 12` frame in constant time without touching the E2EE ciphertext.

| Parameter | Description |
| --- | --- |
| `frame` | Pointer to the start of the v2 wire frame. |
| `bodyLen` | Payload byte length read from header bytes 2..5. |

**Returns:** True if and only if encrypted, non-replayed, and Poly1305-authentic on this hop.

#### `sealBinFrame`

```up
func sealBinFrame(kindCode: int, pt: Ptr, ptLen: int, outFrame: Ptr) -> int
```

Encrypts and authenticates a raw binary payload into a complete v2 binary AEAD frame (`14B header + ciphertext + 16B Poly1305 tag`) at `outFrame` with zero heap allocations.

| Parameter | Description |
| --- | --- |
| `kindCode` | Frame kind code (0..127), placed in header `flags = (kindCode << 1) | 1`. |
| `pt` | Plaintext payload pointer. |
| `ptLen` | Plaintext payload byte length. |
| `outFrame` | Output buffer pointer with capacity >= `ptLen + 30`. |

**Returns:** Total wire frame byte length (`ptLen + 30`), or 0 if session keys are uninitialized.

#### `openBinFrame`

```up
func openBinFrame(frame: Ptr, bodyLen: int, ptOut: Ptr) -> bool
```

Authenticates (Poly1305 + monotonic anti-replay sequence) and decrypts a complete v2 binary AEAD frame into `ptOut` with zero heap allocations.

| Parameter | Description |
| --- | --- |
| `frame` | Pointer to the start of the v2 wire frame (magic byte `0x02`). |
| `bodyLen` | Ciphertext payload byte length read from header bytes 2..5. |
| `ptOut` | Output plaintext buffer pointer with capacity >= `bodyLen`. |

**Returns:** True if and only if the frame is encrypted, non-replayed, and Poly1305-authentic.

#### `sealText`

```up
func sealText(aad: str, plaintext: str) -> str
```

Encrypts and authenticates a UTF-8 plaintext payload using monotonic sequence number and AAD (v1 text framing).

| Parameter | Description |
| --- | --- |
| `aad` | Associated authenticated data such as envelope header metadata. |
| `plaintext` | UTF-8 payload string. |

**Returns:** Wire token formatted as `<seq>:<sealedHex>`.

#### `openText`

```up
func openText(aad: str, token: str) -> str
```

Decrypts and authenticates a `<seq>:<sealedHex>` token while rejecting replays and out-of-order sequences (v1 text framing).

| Parameter | Description |
| --- | --- |
| `aad` | Associated authenticated data matching the sender. |
| `token` | Wire token produced by `sealText`. |

**Returns:** Decrypted UTF-8 plaintext, or empty string on tamper/replay/auth failure.

#### `sealHex`

```up
func sealHex(aad: str, dataHex: str) -> str
```

Encrypts and authenticates arbitrary binary bytes represented as lowercase hex (v1 text framing).

| Parameter | Description |
| --- | --- |
| `aad` | Associated authenticated data. |
| `dataHex` | Lowercase hex string representing raw bytes. |

**Returns:** Wire token formatted as `<seq>:<sealedHex>`.

#### `openHex`

```up
func openHex(aad: str, token: str) -> str
```

Decrypts and verifies a `<seq>:<sealedHex>` token into raw hex bytes; returns `"ERR"` on failure (v1 text framing).
Avoids redundant double HMAC verification on non-empty payloads.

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
| `secretHex` | 20-char hex room secret from the join code. |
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

