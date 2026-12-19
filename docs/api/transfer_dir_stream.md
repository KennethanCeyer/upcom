# Module `transfer.dir_stream`

Source: `src/transfer/dir_stream.up`

Safe directory streaming archive (`UPDR` v1) with path traversal and symlink-escape blocking, permission/timestamp preservation, adaptive Deflate/Zstd compression, and per-file SHA-256 verification.

## Classes

### `DirCompResult`

```up
class DirCompResult
```

Result of adaptive on-the-fly compression for one file entry.

#### Fields

| Field | Declaration |
| --- | --- |
| `codecId` | `codecId: int` |
| `data` | `data: Bytes` |
| `skipped` | `skipped: bool` |

#### `init`

```up
func init(codecId: int, data: Bytes, skipped: bool)
```

Constructs a compression result (`codecId`: `0`=raw, `1`=deflate, `2`=zstd).

| Parameter | Description |
| --- | --- |
| `codecId` | Selected codec identifier. |
| `data` | Output byte buffer. |
| `skipped` | True when compression was bypassed (pre-compressed extension or incompressible payload). |

### `DirStreamResult`

```up
class DirStreamResult
```

Summary statistics returned after packing or safely unpacking a directory stream.

#### Fields

| Field | Declaration |
| --- | --- |
| `ok` | `ok: bool` |
| `filesCount` | `filesCount: int` |
| `rawBytes` | `rawBytes: int` |
| `wireBytes` | `wireBytes: int` |
| `skippedCompressCount` | `skippedCompressCount: int` |
| `blockedPaths` | `blockedPaths: int` |
| `err` | `err: str` |
| `bundle` | `bundle: Bytes` |

#### `init`

```up
func init()
```

Constructs an empty DirStreamResult.

## Functions

### `dirPosixReadlink`

```up
func dirPosixReadlink(filePath: str, buf: Ptr, bufsiz: int64) -> int64
```

POSIX `readlink(2)` binding for portable symlink detection on Linux and macOS.

### `dirPosixStat`

```up
func dirPosixStat(filePath: str, buf: Ptr) -> int32
```

POSIX `stat(2)` binding for reading permission bits and modification time.

### `dirPosixChmod`

```up
func dirPosixChmod(filePath: str, mode: int32) -> int32
```

POSIX `chmod(2)` binding for restoring safe file permission bits (`& 0o777`).

### `dirPosixUtimes`

```up
func dirPosixUtimes(filePath: str, times: Ptr) -> int32
```

POSIX `utimes(2)` binding for restoring file modification timestamps.

### `dirWinGetFileAttributes`

```up
func dirWinGetFileAttributes(filePath: str) -> int32
```

Windows `GetFileAttributesA` binding for symlink / reparse point detection.

### `dirValidateRelPath`

```up
func dirValidateRelPath(relPath: str) -> bool
```

Validates that `relPath` is a strictly contained, portable relative path with zero traversal (`..`), absolute roots, drive prefixes, or control characters.

| Parameter | Description |
| --- | --- |
| `relPath` | Candidate relative path inside a directory bundle. |

**Returns:** True if and only if `relPath` is safe to extract under a target root directory.

### `dirIsSymlink`

```up
func dirIsSymlink(fullPath: str) -> bool
```

Checks whether `fullPath` is a symbolic link or Windows reparse point using `readlink(2)` / `GetFileAttributesA`.

| Parameter | Description |
| --- | --- |
| `fullPath` | Local filesystem path to inspect. |

**Returns:** True if `fullPath` is a symlink/junction.

### `dirHasSymlinkComponent`

```up
func dirHasSymlinkComponent(rootDir: str, relPath: str) -> bool
```

Checks whether any path prefix from `rootDir` down through `relPath` is a symbolic link that could escape `rootDir`.

| Parameter | Description |
| --- | --- |
| `rootDir` | Trusted extraction root directory. |
| `relPath` | Validated relative path (`a/b/c.txt`). |

**Returns:** True if any component under `rootDir` is a symlink.

### `dirReadMeta`

```up
func dirReadMeta(fullPath: str) -> List<int>
```

Reads safe POSIX permission mode (`0..0o777`) and modification time (Unix seconds) for `fullPath`.

| Parameter | Description |
| --- | --- |
| `fullPath` | Local file path. |

**Returns:** Two-element list `[mode, mtime]` (defaults to `[420, 0]` on unsupported platforms).

### `dirApplyMeta`

```up
func dirApplyMeta(fullPath: str, mode: int, mtime: int)
```

Applies safe permission bits (stripping setuid/setgid/sticky via `& 0o777`) and mtime to `fullPath` on POSIX systems.

| Parameter | Description |
| --- | --- |
| `fullPath` | Extracted local file path. |
| `mode` | Permission bits (`0..511`). |
| `mtime` | Unix modification timestamp in seconds (ignored if `<= 0`). |

### `dirShouldSkipCompress`

```up
func dirShouldSkipCompress(fileName: str) -> bool
```

Returns true when `fileName` has an already-compressed extension (`.zip`, `.jpg`, `.mp4`, `.zst`, etc.) that should bypass compression.

| Parameter | Description |
| --- | --- |
| `fileName` | File basename or relative path. |

**Returns:** True if compression should be skipped automatically.

### `dirCompressAdaptive`

```up
func dirCompressAdaptive(fileName: str, raw: Bytes, codec: str) -> DirCompResult
```

Adaptively compresses `raw` using `"deflate"`, `"zstd"`, or `"none"`, automatically skipping pre-compressed extensions or incompressible inputs.

| Parameter | Description |
| --- | --- |
| `fileName` | File name used for extension detection. |
| `raw` | Raw file payload bytes. |
| `codec` | Preferred codec (`"deflate"`, `"zstd"`, `"auto"`, or `"none"`). |

**Returns:** DirCompResult containing chosen codec and output bytes.

### `dirDecompressAdaptive`

```up
func dirDecompressAdaptive(codecId: int, payload: Bytes) -> Bytes
```

Decompresses an adaptive directory entry payload according to its stored `codecId` (`0`=raw, `1`=deflate, `2`=zstd).

| Parameter | Description |
| --- | --- |
| `codecId` | Stored codec identifier. |
| `payload` | Stored payload bytes. |

**Returns:** Decompressed raw bytes (empty on unknown codec).

### `dirCollectFiles`

```up
func dirCollectFiles(rootDir: str, relPrefix: str, outPaths: List<str>, blockedRef: List<int>)
```

Recursively collects safe regular file relative paths inside `rootDir`, skipping symlinks and invalid names.

| Parameter | Description |
| --- | --- |
| `rootDir` | Base directory path. |
| `relPrefix` | Current relative subdirectory prefix (`""` at root). |
| `outPaths` | Output list populated with validated relative paths. |
| `blockedRef` | Single-element counter list `[blockedCount]` incremented when symlinks/unsafe entries are skipped. |

### `dirPackBundle`

```up
func dirPackBundle(rootDir: str, codec: str) -> DirStreamResult
```

Packs a local directory tree into a self-verifying `UPDR` v1 binary stream bundle with adaptive compression, safe permissions/timestamps, and per-file SHA-256.

| Parameter | Description |
| --- | --- |
| `rootDir` | Local directory to pack. |
| `codec` | Preferred compression codec (`"auto"`, `"deflate"`, `"zstd"`, `"none"`). |

**Returns:** DirStreamResult with `ok = true` and `bundle` populated on success.

### `dirUnpackBundleSafe`

```up
func dirUnpackBundleSafe(bundle: Bytes, destDir: str) -> DirStreamResult
```

Safely unpacks an `UPDR` v1 binary stream bundle into `destDir`, blocking all path traversal (`../`), absolute paths, symlink escapes, and SHA-256 mismatches.

| Parameter | Description |
| --- | --- |
| `bundle` | Raw `UPDR` v1 binary stream bytes. |
| `destDir` | Target extraction directory. |

**Returns:** DirStreamResult with `ok = true` on clean extraction, or `err` describing the blocked violation.

