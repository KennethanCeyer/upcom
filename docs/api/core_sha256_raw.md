# Module `core.sha256_raw`

Source: `src/core/sha256_raw.up`

Pure-up register-unrolled FIPS 180-4 SHA-256 over raw binary byte buffers (zero external dependencies, zero dynamic library overhead).

## Functions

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

Computes the lowercase hex SHA-256 digest of `dataLen` raw binary bytes at `data`.

| Parameter | Description |
| --- | --- |
| `data` | Raw binary input pointer. |
| `dataLen` | Number of input bytes. |

**Returns:** 64-character lowercase hex SHA-256 digest.

