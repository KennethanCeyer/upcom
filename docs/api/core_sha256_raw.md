# Module `core.sha256_raw`

Source: `src/core/sha256_raw.up`

Pure-up register-unrolled FIPS 180-4 SHA-256 over raw binary byte buffers (zero external dependencies, zero dynamic library overhead).

## Functions

### `sha256CLibCrypto`

```up
func sha256CLibCrypto(data: Ptr, n: int64, out32: Ptr) -> Ptr
```

Lazy OpenSSL `SHA256` binding used optionally on Linux client file verification for hardware SHA-NI (never loaded on host relay, MCP startup, or macOS).

### `sha256CInit`

```up
func sha256CInit(ctx: Ptr) -> int32
```

Lazy OpenSSL `SHA256_Init` binding for L2-cache-hot streaming chunk SHA-256 on Linux clients.

### `sha256CUpdate`

```up
func sha256CUpdate(ctx: Ptr, data: Ptr, n: int64) -> int32
```

Lazy OpenSSL `SHA256_Update` binding for L2-cache-hot streaming chunk SHA-256 on Linux clients.

### `sha256CFinal`

```up
func sha256CFinal(out32: Ptr, ctx: Ptr) -> int32
```

Lazy OpenSSL `SHA256_Final` binding for L2-cache-hot streaming chunk SHA-256 on Linux clients.

### `evpCCtxNew`

```up
func evpCCtxNew() -> Ptr
```

Lazy OpenSSL `EVP_CIPHER_CTX_new` binding for Linux client AVX2/AVX-512 RFC 8439 ChaCha20-Poly1305 acceleration.

### `evpCCtxFree`

```up
func evpCCtxFree(ctx: Ptr)
```

Lazy OpenSSL `EVP_CIPHER_CTX_free` binding.

### `evpCChacha20Poly1305`

```up
func evpCChacha20Poly1305() -> Ptr
```

Lazy OpenSSL `EVP_chacha20_poly1305` cipher descriptor binding.

### `evpCEncInit`

```up
func evpCEncInit(ctx: Ptr, cipher: Ptr, eng: Ptr, key: Ptr, iv: Ptr) -> int32
```

Lazy OpenSSL `EVP_EncryptInit_ex` binding.

### `evpCEncUpdate`

```up
func evpCEncUpdate(ctx: Ptr, out: Ptr, outl: Ptr, inp: Ptr, inl: int32) -> int32
```

Lazy OpenSSL `EVP_EncryptUpdate` binding.

### `evpCEncFinal`

```up
func evpCEncFinal(ctx: Ptr, out: Ptr, outl: Ptr) -> int32
```

Lazy OpenSSL `EVP_EncryptFinal_ex` binding.

### `evpCDecInit`

```up
func evpCDecInit(ctx: Ptr, cipher: Ptr, eng: Ptr, key: Ptr, iv: Ptr) -> int32
```

Lazy OpenSSL `EVP_DecryptInit_ex` binding.

### `evpCDecUpdate`

```up
func evpCDecUpdate(ctx: Ptr, out: Ptr, outl: Ptr, inp: Ptr, inl: int32) -> int32
```

Lazy OpenSSL `EVP_DecryptUpdate` binding.

### `evpCDecFinal`

```up
func evpCDecFinal(ctx: Ptr, out: Ptr, outl: Ptr) -> int32
```

Lazy OpenSSL `EVP_DecryptFinal_ex` binding.

### `evpCCtxCtrl`

```up
func evpCCtxCtrl(ctx: Ptr, ty: int32, arg: int32, ptrArg: Ptr) -> int32
```

Lazy OpenSSL `EVP_CIPHER_CTX_ctrl` binding for AEAD tag get/set.

### `sha256RawPure`

```up
func sha256RawPure(data: Ptr, dataLen: int, out32: Ptr)
```

Pure-up register-unrolled FIPS 180-4 SHA-256 over arbitrary raw binary bytes at `data` (zero memory loads/stores in all 64 rounds).

| Parameter | Description |
| --- | --- |
| `data` | Raw input byte pointer. |
| `dataLen` | Number of input bytes. |
| `out32` | 32-byte output digest pointer. |

### `sha256RawHex`

```up
func sha256RawHex(data: Ptr, dataLen: int) -> str
```

Computes the lowercase hex SHA-256 digest of `dataLen` raw binary bytes at `data` using pure-up SHA-256 (zero dynamic library overhead).

| Parameter | Description |
| --- | --- |
| `data` | Raw binary input pointer. |
| `dataLen` | Number of input bytes. |

**Returns:** 64-character lowercase hex SHA-256 digest.

### `sha256WarmAccel`

```up
func sha256WarmAccel()
```

Pre-resolves the optional Linux `libcrypto` SHA-256 (one-shot + streaming) and EVP ChaCha20-Poly1305 symbols on client connections (never runs on macOS/Windows or host).

### `sha256StreamInit`

```up
func sha256StreamInit(ctx: Ptr) -> bool
```

Initializes a streaming OpenSSL `SHA256_CTX` buffer (`>= 256` bytes) for incremental chunk hashing.

| Parameter | Description |
| --- | --- |
| `ctx` | Caller-provided 256-byte `SHA256_CTX` pointer. |

**Returns:** True on success.

### `sha256StreamUpdate`

```up
func sha256StreamUpdate(ctx: Ptr, data: Ptr, n: int) -> bool
```

Feeds `n` raw bytes into an active streaming OpenSSL `SHA256_CTX`.

| Parameter | Description |
| --- | --- |
| `ctx` | Active `SHA256_CTX` pointer. |
| `data` | Input byte pointer. |
| `n` | Byte count. |

**Returns:** True on success.

### `sha256StreamFinalHex`

```up
func sha256StreamFinalHex(ctx: Ptr, out32: Ptr) -> str
```

Finalizes a streaming OpenSSL `SHA256_CTX` and returns the 64-character lowercase hex digest.

| Parameter | Description |
| --- | --- |
| `ctx` | Active `SHA256_CTX` pointer. |
| `out32` | Caller-provided 32-byte digest output pointer. |

**Returns:** 64-character lowercase hex SHA-256 digest.

### `sha256AccelAvailable`

```up
func sha256AccelAvailable() -> bool
```

Returns true when hardware-accelerated Linux OpenSSL `SHA256` is available on the client OS.

### `sha256BgCompute`

```up
func sha256BgCompute(data: Ptr, n: int, out32: Ptr) -> int
```

Computes hardware-accelerated OpenSSL SHA-256 over `n` raw bytes at `data` into `out32` (designed for concurrent `up`/`down` overlap with chunk encryption).

| Parameter | Description |
| --- | --- |
| `data` | Raw binary input pointer. |
| `n` | Byte length to hash. |
| `out32` | 32-byte digest output pointer. |

**Returns:** `1` upon completion.

### `sha256RawHexFast`

```up
func sha256RawHexFast(data: Ptr, dataLen: int, useAccel: bool) -> str
```

Computes the lowercase hex SHA-256 digest of `dataLen` raw binary bytes using pre-checked `useAccel` (avoids repeated platform/symbol lookups).

| Parameter | Description |
| --- | --- |
| `data` | Raw binary input pointer. |
| `dataLen` | Number of input bytes. |
| `useAccel` | Pre-checked result of `sha256AccelAvailable()`. |

**Returns:** 64-character lowercase hex SHA-256 digest.

### `sha256RawHexAccel`

```up
func sha256RawHexAccel(data: Ptr, dataLen: int) -> str
```

Computes the lowercase hex SHA-256 digest of `dataLen` raw binary bytes using hardware-accelerated Linux `libcrypto` SHA-256 when available on clients, falling back transparently to pure-up SHA-256.

| Parameter | Description |
| --- | --- |
| `data` | Raw binary input pointer. |
| `dataLen` | Number of input bytes. |

**Returns:** 64-character lowercase hex SHA-256 digest.

### `evpChachaAccelAvailable`

```up
func evpChachaAccelAvailable() -> bool
```

Returns true when hardware-accelerated Linux OpenSSL `EVP_chacha20_poly1305` is available on the client OS.

### `evpCtxNew`

```up
func evpCtxNew() -> Ptr
```

Allocates a reusable OpenSSL `EVP_CIPHER_CTX` handle when hardware acceleration is available (caller must release via `evpCtxFree`).

**Returns:** Non-null `EVP_CIPHER_CTX` pointer on Linux with OpenSSL, or `c.null()` otherwise.

### `evpCipherChacha`

```up
func evpCipherChacha() -> Ptr
```

Returns the cached `EVP_chacha20_poly1305` cipher descriptor pointer when available (or `c.null()`).

### `evpCtxFree`

```up
func evpCtxFree(ctx: Ptr)
```

Releases a reusable OpenSSL `EVP_CIPHER_CTX` handle safely (no-op if null).

| Parameter | Description |
| --- | --- |
| `ctx` | Handle allocated by `evpCtxNew`. |

### `evpCtxInitEncKey`

```up
func evpCtxInitEncKey(ctx: Ptr, cipher: Ptr, key32: Ptr) -> bool
```

Pre-keys a reusable OpenSSL `EVP_CIPHER_CTX` once with `(cipher, key32)` for fast nonce-only per-chunk sealing (`EVP_EncryptInit_ex(ctx, NULL, NULL, NULL, nonce)`).

| Parameter | Description |
| --- | --- |
| `ctx` | Reusable `EVP_CIPHER_CTX` pointer. |
| `cipher` | Cached `EVP_chacha20_poly1305()` pointer. |
| `key32` | 32-byte key pointer. |

**Returns:** True on success.

### `evpCtxInitDecKey`

```up
func evpCtxInitDecKey(ctx: Ptr, cipher: Ptr, key32: Ptr) -> bool
```

Pre-keys a reusable OpenSSL `EVP_CIPHER_CTX` once with `(cipher, key32)` for fast nonce-only per-chunk opening (`EVP_DecryptInit_ex(ctx, NULL, NULL, NULL, nonce)`).

| Parameter | Description |
| --- | --- |
| `ctx` | Reusable `EVP_CIPHER_CTX` pointer. |
| `cipher` | Cached `EVP_chacha20_poly1305()` pointer. |
| `key32` | 32-byte key pointer. |

**Returns:** True on success.

### `evpCtxSealNonce`

```up
func evpCtxSealNonce(ctx: Ptr, outl4: Ptr, nonce12: Ptr, aadPtr: Ptr, aadLen: int, pt: Ptr, ptLen: int, ctOut: Ptr, tagOut: Ptr) -> bool
```

Seals raw bytes using an already-keyed `EVP_CIPHER_CTX` via fast nonce-only reset (avoids OpenSSL 3 provider re-init overhead per chunk).

| Parameter | Description |
| --- | --- |
| `ctx` | Pre-keyed encryption `EVP_CIPHER_CTX` pointer. |
| `outl4` | 4-byte caller-provided scratch pointer. |
| `nonce12` | 12-byte RFC 8439 nonce pointer. |
| `aadPtr` | Associated authenticated data pointer. |
| `aadLen` | Byte length of AAD. |
| `pt` | Plaintext input pointer. |
| `ptLen` | Plaintext byte count. |
| `ctOut` | Ciphertext output pointer. |
| `tagOut` | 16-byte Poly1305 tag output pointer. |

**Returns:** True on success.

### `evpCtxOpenNonce`

```up
func evpCtxOpenNonce(ctx: Ptr, outl4: Ptr, nonce12: Ptr, aadPtr: Ptr, aadLen: int, ct: Ptr, ctLen: int, tagIn: Ptr, ptOut: Ptr) -> int
```

Opens and verifies raw bytes using an already-keyed `EVP_CIPHER_CTX` via fast nonce-only reset.

| Parameter | Description |
| --- | --- |
| `ctx` | Pre-keyed decryption `EVP_CIPHER_CTX` pointer. |
| `outl4` | 4-byte caller-provided scratch pointer. |
| `nonce12` | 12-byte RFC 8439 nonce pointer. |
| `aadPtr` | Associated authenticated data pointer. |
| `aadLen` | Byte length of AAD. |
| `ct` | Ciphertext input pointer. |
| `ctLen` | Ciphertext byte count. |
| `tagIn` | Expected 16-byte Poly1305 tag pointer. |
| `ptOut` | Plaintext output pointer. |

**Returns:** `1` if verified and decrypted, `0` if authentication failed, `-1` if ctx unavailable.

### `evpCtxSeal`

```up
func evpCtxSeal(ctx: Ptr, cipher: Ptr, outl4: Ptr, key32: Ptr, nonce12: Ptr, aadPtr: Ptr, aadLen: int, pt: Ptr, ptLen: int, ctOut: Ptr, tagOut: Ptr) -> bool
```

Seals raw bytes with RFC 8439 ChaCha20-Poly1305 using a pre-allocated reusable `EVP_CIPHER_CTX` (zero per-chunk allocations or symbol lookups).

| Parameter | Description |
| --- | --- |
| `ctx` | Reusable `EVP_CIPHER_CTX` pointer. |
| `cipher` | Cached `EVP_chacha20_poly1305()` pointer. |
| `outl4` | 4-byte caller-provided scratch pointer for output length. |
| `key32` | 32-byte key pointer. |
| `nonce12` | 12-byte RFC 8439 nonce pointer. |
| `aadPtr` | Associated authenticated data pointer. |
| `aadLen` | Byte length of AAD. |
| `pt` | Plaintext input pointer. |
| `ptLen` | Plaintext byte count. |
| `ctOut` | Ciphertext output pointer (may alias `pt`). |
| `tagOut` | 16-byte Poly1305 tag output pointer. |

**Returns:** True on success.

### `evpCtxOpen`

```up
func evpCtxOpen(ctx: Ptr, cipher: Ptr, outl4: Ptr, key32: Ptr, nonce12: Ptr, aadPtr: Ptr, aadLen: int, ct: Ptr, ctLen: int, tagIn: Ptr, ptOut: Ptr) -> int
```

Opens and verifies raw bytes with RFC 8439 ChaCha20-Poly1305 using a pre-allocated reusable `EVP_CIPHER_CTX` (zero per-chunk allocations).

| Parameter | Description |
| --- | --- |
| `ctx` | Reusable `EVP_CIPHER_CTX` pointer. |
| `cipher` | Cached `EVP_chacha20_poly1305()` pointer. |
| `outl4` | 4-byte caller-provided scratch pointer for output length. |
| `key32` | 32-byte key pointer. |
| `nonce12` | 12-byte RFC 8439 nonce pointer. |
| `aadPtr` | Associated authenticated data pointer. |
| `aadLen` | Byte length of AAD. |
| `ct` | Ciphertext input pointer. |
| `ctLen` | Ciphertext byte count. |
| `tagIn` | Expected 16-byte Poly1305 tag pointer. |
| `ptOut` | Plaintext output pointer (may alias `ct`). |

**Returns:** `1` if verified and decrypted, `0` if authentication failed, `-1` if ctx unavailable.

### `evpChacha20Poly1305Seal`

```up
func evpChacha20Poly1305Seal(key32: Ptr, nonce12: Ptr, aadPtr: Ptr, aadLen: int, pt: Ptr, ptLen: int, ctOut: Ptr, tagOut: Ptr) -> bool
```

Hardware-accelerated RFC 8439 ChaCha20-Poly1305 seal via `libcrypto` (bit-for-bit identical to `aeadSealRaw`, used on client large chunks only).

| Parameter | Description |
| --- | --- |
| `key32` | 32-byte key pointer. |
| `nonce12` | 12-byte RFC 8439 nonce pointer. |
| `aadPtr` | Associated authenticated data pointer. |
| `aadLen` | Byte length of AAD. |
| `pt` | Plaintext input pointer. |
| `ptLen` | Plaintext byte count. |
| `ctOut` | Ciphertext output pointer (may alias `pt`). |
| `tagOut` | 16-byte Poly1305 tag output pointer. |

**Returns:** True if OpenSSL accelerated seal succeeded; false signals fallback to pure-up `aeadSealRaw`.

### `evpChacha20Poly1305Open`

```up
func evpChacha20Poly1305Open(key32: Ptr, nonce12: Ptr, aadPtr: Ptr, aadLen: int, ct: Ptr, ctLen: int, tagIn: Ptr, ptOut: Ptr) -> int
```

Hardware-accelerated RFC 8439 ChaCha20-Poly1305 open via `libcrypto` (bit-for-bit identical to `aeadOpenRaw`, used on client large chunks only).

| Parameter | Description |
| --- | --- |
| `key32` | 32-byte key pointer. |
| `nonce12` | 12-byte RFC 8439 nonce pointer. |
| `aadPtr` | Associated authenticated data pointer. |
| `aadLen` | Byte length of AAD. |
| `ct` | Ciphertext input pointer. |
| `ctLen` | Ciphertext byte count. |
| `tagIn` | Expected 16-byte Poly1305 tag pointer. |
| `ptOut` | Plaintext output pointer (may alias `ct`). |

**Returns:** `1` if verified and decrypted, `0` if authentication failed, `-1` if hardware acceleration unavailable (fallback to pure-up).

