# Module `core.pake`

Source: `src/core/pake.up`

Password-Authenticated Ephemeral Key Exchange (PAKE / SPAKE2-X25519) with RFC 7748 Curve25519, RFC 5869 HKDF-SHA256, Perfect Forward Secrecy (PFS), Short Authentication Strings (SAS words/emoji/numeric), and brute-force lockout guard.

## Classes

### `PakeSession`

```up
class PakeSession
```

Ephemeral SPAKE2-X25519 PAKE handshake session providing Perfect Forward Secrecy (PFS), mutual key confirmation, and SAS fingerprints.

#### Fields

| Field | Declaration |
| --- | --- |
| `isInitiator` | `isInitiator: bool` |
| `roomKey` | `roomKey: str` |
| `privHex` | `privHex: str` |
| `pubHex` | `pubHex: str` |
| `localNonce` | `localNonce: str` |
| `peerNonce` | `peerNonce: str` |
| `peerPubHex` | `peerPubHex: str` |
| `sharedHex` | `sharedHex: str` |
| `c2sKeyHex` | `c2sKeyHex: str` |
| `s2cKeyHex` | `s2cKeyHex: str` |
| `sasHex` | `sasHex: str` |
| `sasWords` | `sasWords: str` |
| `sasEmoji` | `sasEmoji: str` |
| `sasCode` | `sasCode: str` |
| `confirmLocal` | `confirmLocal: str` |
| `confirmPeer` | `confirmPeer: str` |
| `established` | `established: bool` |
| `err` | `err: str` |

#### `init`

```up
func init(roomKey: str, isInitiator: bool)
```

Creates a fresh ephemeral PAKE session with a new random X25519 keypair for Perfect Forward Secrecy.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master password/code-derived key. |
| `isInitiator` | True for the joining client, false for the host responder. |

#### `createOffer`

```up
func createOffer() -> str
```

Builds the password-masked, authenticated PAKE initiation offer (`P1|<nonceA>|<maskedPubA>|<tagA>`).

**Returns:** Wire-safe PAKE offer string.

#### `deriveKeys`

```up
func deriveKeys(nonceA: str, nonceB: str, pubA: str, pubB: str) -> bool
```

Derives directional PFS keys, key confirmation tags, and SAS fingerprints from the completed X25519 transcript.

| Parameter | Description |
| --- | --- |
| `nonceA` | Initiator nonce. |
| `nonceB` | Responder nonce. |
| `pubA` | Initiator ephemeral X25519 public key. |
| `pubB` | Responder ephemeral X25519 public key. |

**Returns:** True if shared secret is valid (non-zero) and keys derived cleanly.

#### `acceptOffer`

```up
func acceptOffer(offer: str) -> str
```

Processes an incoming initiator offer on the responder side and emits the authenticated reply (`P2|<nonceB>|<maskedPubB>|<confirmB>`).

| Parameter | Description |
| --- | --- |
| `offer` | Incoming `P1|...` offer string. |

**Returns:** Wire-safe `P2|...` response string, or empty string if authentication fails.

#### `completeInitiator`

```up
func completeInitiator(reply: str) -> str
```

Completes the PAKE handshake on the initiator side using the responder's `P2|...` reply and emits `P3|<confirmA>`.

| Parameter | Description |
| --- | --- |
| `reply` | Incoming `P2|...` response string. |

**Returns:** Final confirmation frame `P3|<confirmA>`, or empty string if verification fails.

#### `verifyInitiatorConfirm`

```up
func verifyInitiatorConfirm(confirmFrame: str) -> bool
```

Verifies the initiator's final `P3|<confirmA>` confirmation frame on the responder side.

| Parameter | Description |
| --- | --- |
| `confirmFrame` | Incoming `P3|...` frame string. |

**Returns:** True if mutual key confirmation succeeded.

### `PakeGuard`

```up
class PakeGuard
```

Brute-force lockout guard protecting PAKE and code attempts (5 strikes triggers exponential lockout).

#### Fields

| Field | Declaration |
| --- | --- |
| `limiter` | `limiter: RateLimiter` |
| `maxAttempts` | `maxAttempts: int` |

#### `init`

```up
func init(maxAttempts: int, baseLockMs: int)
```

Initializes a PAKE brute-force guard (default 5 attempts before lockout).

| Parameter | Description |
| --- | --- |
| `maxAttempts` | Maximum failed attempts before lockout (defaults to 5 if <= 0). |
| `baseLockMs` | Base lockout duration in milliseconds (defaults to 30000 if <= 0). |

#### `isLocked`

```up
func isLocked(sourceId: str, nowMs: int) -> bool
```

Checks if `sourceId` (IP or peer ID) is currently locked out at `nowMs`.

| Parameter | Description |
| --- | --- |
| `sourceId` | Remote IP address or peer identifier. |
| `nowMs` | Current millisecond timestamp. |

**Returns:** True if locked out.

#### `recordFailure`

```up
func recordFailure(sourceId: str, nowMs: int) -> int
```

Records a failed PAKE or join-code verification attempt for `sourceId`.

| Parameter | Description |
| --- | --- |
| `sourceId` | Remote IP address or peer identifier. |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Remaining attempts before lockout (`0` when locked out).

#### `recordSuccess`

```up
func recordSuccess(sourceId: str)
```

Resets strike counters after a successful PAKE handshake.

| Parameter | Description |
| --- | --- |
| `sourceId` | Remote IP address or peer identifier. |

## Functions

### `x25519Zero`

```up
func x25519Zero() -> List<int>
```

Allocates a 16-limb signed 64-bit Curve25519 field element initialized to zero.

**Returns:** Zeroed 16-element `List<int>`.

### `x25519Unpack`

```up
func x25519Unpack(src: Ptr) -> List<int>
```

Decodes 32 little-endian bytes at `src` into a 16-limb Curve25519 field element (masking top bit per RFC 7748).

| Parameter | Description |
| --- | --- |
| `src` | Pointer to 32 raw bytes. |

**Returns:** 16-limb field element.

### `x25519Carry`

```up
func x25519Carry(o: List<int>)
```

Performs one constant-time carry propagation pass modulo `2^255 - 19`.

| Parameter | Description |
| --- | --- |
| `o` | 16-limb field element updated in-place. |

### `x25519Cswap`

```up
func x25519Cswap(p: List<int>, q: List<int>, b: int)
```

Conditionally swaps two 16-limb field elements in constant time when `b == 1`.

| Parameter | Description |
| --- | --- |
| `p` | First field element. |
| `q` | Second field element. |
| `b` | Swap bit (`0` or `1`). |

### `x25519Pack`

```up
func x25519Pack(n: List<int>, dst: Ptr)
```

Encodes a 16-limb Curve25519 field element into canonical 32 little-endian bytes at `dst`.

| Parameter | Description |
| --- | --- |
| `n` | Input field element. |
| `dst` | Output 32-byte buffer pointer. |

### `x25519Add`

```up
func x25519Add(a: List<int>, b: List<int>) -> List<int>
```

Adds two Curve25519 field elements (`a + b`).

| Parameter | Description |
| --- | --- |
| `a` | Left operand. |
| `b` | Right operand. |

**Returns:** Field sum.

### `x25519Sub`

```up
func x25519Sub(a: List<int>, b: List<int>) -> List<int>
```

Subtracts two Curve25519 field elements (`a - b`).

| Parameter | Description |
| --- | --- |
| `a` | Left operand. |
| `b` | Right operand. |

**Returns:** Field difference.

### `x25519Mul`

```up
func x25519Mul(a: List<int>, b: List<int>) -> List<int>
```

Multiplies two Curve25519 field elements modulo `2^255 - 19`.

| Parameter | Description |
| --- | --- |
| `a` | Left operand. |
| `b` | Right operand. |

**Returns:** Field product.

### `x25519Sq`

```up
func x25519Sq(a: List<int>) -> List<int>
```

Squares a Curve25519 field element modulo `2^255 - 19`.

| Parameter | Description |
| --- | --- |
| `a` | Operand. |

**Returns:** Field square `a^2`.

### `x25519Inv`

```up
func x25519Inv(inp: List<int>) -> List<int>
```

Computes the modular multiplicative inverse `i^(p-2) mod (2^255 - 19)` via Fermat's Little Theorem.

| Parameter | Description |
| --- | --- |
| `inp` | Field element to invert. |

**Returns:** Field inverse.

### `x25519ScalarMult`

```up
func x25519ScalarMult(scalarHex: str, uHex: str) -> str
```

Computes RFC 7748 X25519 scalar multiplication `scalar * uCoord` in constant time.

| Parameter | Description |
| --- | --- |
| `scalarHex` | 64-character hex 32-byte private scalar. |
| `uHex` | 64-character hex 32-byte u-coordinate (or basepoint `"0900...00"`). |

**Returns:** 64-character lowercase hex 32-byte shared u-coordinate, or empty string on invalid hex.

### `x25519PublicKey`

```up
func x25519PublicKey(privHex: str) -> str
```

Computes the X25519 public key corresponding to a 32-byte private scalar hex string.

| Parameter | Description |
| --- | --- |
| `privHex` | 64-character hex private scalar. |

**Returns:** 64-character hex X25519 public key.

### `x25519IsZeroHex`

```up
func x25519IsZeroHex(hex32: str) -> bool
```

Checks whether a 64-character hex string is the all-zero low-order Curve25519 point.

| Parameter | Description |
| --- | --- |
| `hex32` | 64-character hex string. |

**Returns:** True if empty, wrong length, or all zero bytes.

### `pakeXorHex32`

```up
func pakeXorHex32(aHex: str, bHex: str) -> str
```

XORs two equal-length 64-character hex strings byte-by-byte (used for PAKE password blinding masks).

| Parameter | Description |
| --- | --- |
| `aHex` | First 64-char hex string. |
| `bHex` | Second 64-char hex string. |

**Returns:** 64-char lowercase hex XOR result, or empty string on invalid input.

### `pakeHmacSha256Raw`

```up
func pakeHmacSha256Raw(keyPtr: Ptr, keyLen: int, msgPtr: Ptr, msgLen: int) -> str
```

Computes binary-safe RFC 2104 HMAC-SHA256 over arbitrary raw byte pointers using native `crypto.hmacSha256HexBytes`.

| Parameter | Description |
| --- | --- |
| `keyPtr` | Pointer to key bytes. |
| `keyLen` | Byte length of key. |
| `msgPtr` | Pointer to message bytes. |
| `msgLen` | Byte length of message. |

**Returns:** 64-character lowercase hex HMAC-SHA256 digest.

### `pakeHexToMem`

```up
func pakeHexToMem(hexStr: str) -> CMem
```

Decodes a hex string into a freshly allocated `CMem` buffer (`len(hexStr) / 2` bytes).

| Parameter | Description |
| --- | --- |
| `hexStr` | Even-length hex string. |

**Returns:** CMem buffer containing decoded bytes.

### `hkdfExtractHex`

```up
func hkdfExtractHex(saltHex: str, ikmHex: str) -> str
```

Performs binary-safe RFC 5869 HKDF-Extract over hex-encoded salt and IKM (`PRK = HMAC-SHA256(salt, IKM)`).

| Parameter | Description |
| --- | --- |
| `saltHex` | Hex-encoded salt (empty defaults to 32 zero bytes per RFC 5869). |
| `ikmHex` | Hex-encoded input keying material. |

**Returns:** 64-char hex pseudorandom key (PRK).

### `hkdfExpandHex`

```up
func hkdfExpandHex(prkHex: str, infoHex: str, outBytes: int) -> str
```

Performs binary-safe RFC 5869 HKDF-Expand over hex-encoded PRK and info string.

| Parameter | Description |
| --- | --- |
| `prkHex` | 64-char hex PRK. |
| `infoHex` | Hex-encoded info bytes. |
| `outBytes` | Desired output byte count (`1..1024`). |

**Returns:** Lowercase hex string of `outBytes * 2` characters.

### `hkdfExtract`

```up
func hkdfExtract(salt: str, ikm: str) -> str
```

Performs RFC 5869 HKDF-Extract using HMAC-SHA256 (`PRK = HMAC-SHA256(salt, IKM)`).

| Parameter | Description |
| --- | --- |
| `salt` | Raw salt string (empty defaults to 32 zero bytes). |
| `ikm` | Input keying material string. |

**Returns:** 64-char hex pseudorandom key (PRK).

### `hkdfExpand`

```up
func hkdfExpand(prkHex: str, info: str, outBytes: int) -> str
```

Performs RFC 5869 HKDF-Expand using HMAC-SHA256 to derive `outBytes` bytes of output keying material.

| Parameter | Description |
| --- | --- |
| `prkHex` | 64-char hex PRK from `hkdfExtract`. |
| `info` | Context/application info string. |
| `outBytes` | Desired output byte count (`1..1024`). |

**Returns:** Lowercase hex string of `outBytes * 2` characters.

### `hkdfSha256`

```up
func hkdfSha256(salt: str, ikm: str, info: str, outBytes: int) -> str
```

Performs full RFC 5869 HKDF-SHA256 (Extract + Expand) over raw string inputs.

| Parameter | Description |
| --- | --- |
| `salt` | Optional salt string. |
| `ikm` | Input keying material string. |
| `info` | Domain separation info string. |
| `outBytes` | Number of output bytes (`1..1024`). |

**Returns:** Lowercase hex output key material.

### `pakeSasWordList`

```up
func pakeSasWordList() -> List<str>
```

Returns the 64-word mnemonic vocabulary used for human-verifiable Short Authentication Strings (SAS).

**Returns:** List of 64 distinct memorable ASCII words.

### `pakeSasSymbolList`

```up
func pakeSasSymbolList() -> List<str>
```

Returns the 32-symbol icon/emoji vocabulary used for visual SAS comparison.

**Returns:** List of 32 distinct symbol names/emojis.

### `pakeSasWords`

```up
func pakeSasWords(sasHex: str) -> str
```

Derives a human-verifiable 3-word Short Authentication String (SAS) from a PAKE session transcript digest.

| Parameter | Description |
| --- | --- |
| `sasHex` | 64-char hex SAS key material derived via HKDF-SHA256. |

**Returns:** Hyphen-delimited 3-word SAS (e.g. `"amber-falcon-quartz"`).

### `pakeSasEmoji`

```up
func pakeSasEmoji(sasHex: str) -> str
```

Derives a 4-symbol visual SAS signature from a PAKE session transcript digest.

| Parameter | Description |
| --- | --- |
| `sasHex` | 64-char hex SAS key material derived via HKDF-SHA256. |

**Returns:** Space-separated 4-symbol fingerprint.

### `pakeSasCode`

```up
func pakeSasCode(sasHex: str) -> str
```

Derives a 6-digit numeric SAS verification code (`NNN-NNN`) from a PAKE session transcript digest.

| Parameter | Description |
| --- | --- |
| `sasHex` | 64-char hex SAS key material derived via HKDF-SHA256. |

**Returns:** Formatted 6-digit SAS code.

