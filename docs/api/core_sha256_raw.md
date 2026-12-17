# Module `core.sha256_raw`

Source: `src/core/sha256_raw.up`

Pure-up register-unrolled FIPS 180-4 SHA-256 over raw binary byte buffers (zero external dependencies, zero dynamic library overhead).

## Functions

### `sha256CLibCrypto`

```up
func sha256CLibCrypto(data: Ptr, n: int64, out32: Ptr) -> Ptr
```

Lazy OpenSSL `SHA256` binding used optionally on client file verification for hardware SHA-NI (never loaded on host relay or MCP startup).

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

Pre-resolves the optional system `libcrypto` SHA-256 provider on client connections so hardware SHA-NI is ready before the first file transfer.

### `sha256RawHexAccel`

```up
func sha256RawHexAccel(data: Ptr, dataLen: int) -> str
```

Computes the lowercase hex SHA-256 digest of `dataLen` raw binary bytes using hardware-accelerated `libcrypto` SHA-256 when available on clients, falling back transparently to pure-up SHA-256.

| Parameter | Description |
| --- | --- |
| `data` | Raw binary input pointer. |
| `dataLen` | Number of input bytes. |

**Returns:** 64-character lowercase hex SHA-256 digest.

