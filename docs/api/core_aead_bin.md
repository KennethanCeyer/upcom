# Module `core.aead_bin`

Source: `src/core/aead_bin.up`

High-performance zero-allocation RFC 8439 ChaCha20-Poly1305 AEAD (upcom protocol v2).

## Classes

### `AeadScratch`

```up
class AeadScratch
```

Reusable 192-byte scratch buffer for zero-allocation RFC 8439 ChaCha20-Poly1305 seal/open operations.

#### Fields

| Field | Declaration |
| --- | --- |
| `mem` | `mem: Bytes` |

#### `init`

```up
func init(active: bool)
```

Allocates an idle 1-byte placeholder or full 192-byte AEAD scratch buffer.

| Parameter | Description |
| --- | --- |
| `active` | True to allocate 192 bytes immediately; false for a 1-byte idle placeholder. |

#### `ptr`

```up
func ptr() -> Ptr
```

Returns the raw pointer to the scratch buffer.

**Returns:** Scratch buffer pointer.

## Functions

### `aeadFrameMagic`

```up
func aeadFrameMagic() -> int
```

Protocol v2 binary frame magic byte (`0x02`), distinct from v1 ASCII frames (`E`, `P`, `K`, `W`).

### `aeadHeaderBytes`

```up
func aeadHeaderBytes() -> int
```

Protocol v2 binary frame fixed header length in bytes (`magic:1 + flags:1 + bodyLen:4 + seq:8 = 14`).

### `aeadTagBytes`

```up
func aeadTagBytes() -> int
```

Protocol v2 Poly1305 authentication tag length in bytes.

### `aeadMaxFrameBody`

```up
func aeadMaxFrameBody() -> int
```

Maximum accepted binary v2 frame payload size (4 MiB).

### `aeadHexVal`

```up
func aeadHexVal(b: int) -> int
```

Converts a lowercase or uppercase ASCII hex digit byte to its 0..15 nibble value (or -1 if invalid).

| Parameter | Description |
| --- | --- |
| `b` | ASCII byte value. |

**Returns:** Nibble value 0..15, or -1 if non-hex.

### `aeadHexToBytes32`

```up
func aeadHexToBytes32(hex64: str, dst: Ptr) -> bool
```

Decodes a 64-character hex string into 32 raw bytes at `dst`.

| Parameter | Description |
| --- | --- |
| `hex64` | 64-character hex string (e.g. SHA-256 key). |
| `dst` | Destination pointer with at least 32 writable bytes. |

**Returns:** True on valid 64-char hex decode.

### `aeadBytesToHex`

```up
func aeadBytesToHex(src: Ptr, n: int) -> str
```

Encodes `n` raw bytes at `src` into a lowercase hexadecimal string.

| Parameter | Description |
| --- | --- |
| `src` | Source byte pointer. |
| `n` | Number of bytes to encode. |

**Returns:** Lowercase hex string of length `2 * n`.

### `aeadConstEqPtr`

```up
func aeadConstEqPtr(a: Ptr, b: Ptr, n: int) -> bool
```

Constant-time comparison of `n` raw bytes at `a` and `b`.

| Parameter | Description |
| --- | --- |
| `a` | First byte buffer pointer. |
| `b` | Second byte buffer pointer. |
| `n` | Number of bytes to compare. |

**Returns:** True if and only if all `n` bytes match identically.

### `aeadChacha20Xor`

```up
func aeadChacha20Xor(k: Ptr, nonce12: Ptr, ctr0: int, src: Ptr, dst: Ptr, n: int, bp: Ptr)
```

Encrypts or decrypts `n` bytes from `src` to `dst` using RFC 8439 ChaCha20 with zero heap allocations (`bp` is a 64-byte scratch pointer).
Supports full in-place operation (`src == dst`).

| Parameter | Description |
| --- | --- |
| `k` | 32-byte key pointer. |
| `nonce12` | 12-byte nonce pointer. |
| `ctr0` | Starting 32-bit block counter (0 for Poly1305 OTK, 1 for RFC 8439 AEAD payload). |
| `src` | Source plaintext/ciphertext pointer. |
| `dst` | Destination ciphertext/plaintext pointer (may alias `src`). |
| `n` | Payload byte count. |
| `bp` | 64-byte caller-provided scratch buffer pointer. |

### `aeadChacha20Block`

```up
func aeadChacha20Block(k: Ptr, nonce12: Ptr, ctr: int, out64: Ptr)
```

Generates a single 64-byte RFC 8439 ChaCha20 keystream block at `out64` directly with zero memory reads.

| Parameter | Description |
| --- | --- |
| `k` | 32-byte key pointer. |
| `nonce12` | 12-byte nonce pointer. |
| `ctr` | 32-bit block counter. |
| `out64` | 64-byte output pointer. |

### `aeadPoly1305Tag`

```up
func aeadPoly1305Tag(otk32: Ptr, aad: Ptr, aadLen: int, ct: Ptr, ctLen: int, tag16: Ptr, tmp16: Ptr)
```

Computes the RFC 8439 Section 2.8 AEAD Poly1305 tag over `AAD || pad16 || CT || pad16 || le64(aadLen) || le64(ctLen)` with zero heap allocations.

| Parameter | Description |
| --- | --- |
| `otk32` | 32-byte Poly1305 one-time key from ChaCha20 block counter 0. |
| `aad` | Associated authenticated data pointer. |
| `aadLen` | Byte length of AAD. |
| `ct` | Ciphertext pointer. |
| `ctLen` | Byte length of ciphertext. |
| `tag16` | 16-byte output tag pointer. |
| `tmp16` | 16-byte caller-provided scratch pointer. |

### `aeadSealRaw`

```up
func aeadSealRaw(key32: Ptr, dirWord: int, seq: int, aad: Ptr, aadLen: int, pt: Ptr, ptLen: int, ctOut: Ptr, tagOut: Ptr, scratch: Ptr)
```

Encrypts and authenticates raw bytes with RFC 8439 ChaCha20-Poly1305 using zero heap allocations (`scratch` needs >= 192 bytes, supports `pt == ctOut` in-place).

| Parameter | Description |
| --- | --- |
| `key32` | 32-byte directional key pointer. |
| `dirWord` | 32-bit direction domain tag (`0x00733263` c2s or `0x00633273` s2c). |
| `seq` | Monotonic 64-bit frame sequence number. |
| `aad` | Associated authenticated data pointer. |
| `aadLen` | Byte length of AAD. |
| `pt` | Plaintext pointer. |
| `ptLen` | Plaintext byte length. |
| `ctOut` | Ciphertext output pointer (may alias `pt`). |
| `tagOut` | 16-byte Poly1305 tag output pointer. |
| `scratch` | Caller-provided scratch pointer (>= 192 bytes). |

### `aeadOpenRaw`

```up
func aeadOpenRaw(key32: Ptr, dirWord: int, seq: int, aad: Ptr, aadLen: int, ct: Ptr, ctLen: int, tagIn: Ptr, ptOut: Ptr, scratch: Ptr) -> bool
```

Verifies a 16-byte Poly1305 tag in constant time and decrypts raw bytes with RFC 8439 ChaCha20-Poly1305 (`scratch` needs >= 192 bytes, supports `ct == ptOut` in-place).

| Parameter | Description |
| --- | --- |
| `key32` | 32-byte directional key pointer. |
| `dirWord` | 32-bit direction domain tag. |
| `seq` | Frame sequence number. |
| `aad` | Associated authenticated data pointer. |
| `aadLen` | Byte length of AAD. |
| `ct` | Ciphertext pointer. |
| `ctLen` | Ciphertext byte length. |
| `tagIn` | Received 16-byte Poly1305 tag pointer. |
| `ptOut` | Plaintext output pointer (may alias `ct`). |
| `scratch` | Caller-provided scratch pointer (>= 192 bytes). |

**Returns:** True if and only if the tag verified cleanly.

