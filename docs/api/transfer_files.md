# Module `transfer.files`

Source: `src/transfer/files.up`

Binary-safe chunked and resumable file byte transfer with SHA-256 end-to-end integrity verification, zero-copy contiguous binary reassembly (v2), and path traversal defense.

## Classes

### `FileTransferState`

```up
class FileTransferState
```

Represents an in-flight chunked binary file reassembly buffer (supporting both v1 hex chunks and v2 zero-copy raw binary chunks with chunk-level resume).

#### Fields

| Field | Declaration |
| --- | --- |
| `transferId` | `transferId: str` |
| `fromPeer` | `fromPeer: str` |
| `toPeer` | `toPeer: str` |
| `channel` | `channel: str` |
| `fileName` | `fileName: str` |
| `expectedSize` | `expectedSize: int` |
| `expectedSha256` | `expectedSha256: str` |
| `chunkTotal` | `chunkTotal: int` |
| `chunkBytes` | `chunkBytes: int` |
| `chunksReceived` | `chunksReceived: int` |
| `chunks` | `chunks: Map<int,str>` |
| `receivedChunks` | `receivedChunks: Map<int,int>` |
| `binaryMode` | `binaryMode: bool` |
| `awaitCommit` | `awaitCommit: bool` |
| `fromPartial` | `fromPartial: bool` |
| `rawBuf` | `rawBuf: Bytes` |
| `streamFd` | `streamFd: int` |
| `streamPath` | `streamPath: str` |
| `streamNextIdx` | `streamNextIdx: int` |
| `streamWritten` | `streamWritten: int` |
| `memStream` | `memStream: bool` |
| `memUseShaStream` | `memUseShaStream: bool` |
| `memPtr` | `memPtr: Ptr` |
| `shaCtx` | `shaCtx: CMem` |
| `complete` | `complete: bool` |
| `savedPath` | `savedPath: str` |
| `err` | `err: str` |

#### `init`

```up
func init(transferId: str, fromPeer: str, toPeer: str, fileName: str, expectedSize: int, expectedSha256: str, chunkTotal: int)
```

Initializes a new file reassembly buffer.

| Parameter | Description |
| --- | --- |
| `transferId` | Unique transfer identifier. |
| `fromPeer` | Sender peer handle. |
| `toPeer` | Target peer handle. |
| `fileName` | Sanitized output basename. |
| `expectedSize` | Expected decoded byte length. |
| `expectedSha256` | Expected SHA-256 digest (hex-digest in v1, raw-bytes digest in v2). |
| `chunkTotal` | Total number of chunks expected. |

## Functions

### `fileDefaultBinChunkBytes`

```up
func fileDefaultBinChunkBytes() -> int
```

Default streaming binary chunk size for protocol v2 (64 KiB for optimal pipelining, L2 locality, and low host relay RSS).

### `fileSanitizeName`

```up
func fileSanitizeName(raw: str) -> str
```

Sanitizes an incoming filename to prevent directory traversal (`../`, path separators, null bytes).

| Parameter | Description |
| --- | --- |
| `raw` | Incoming file name string. |

**Returns:** Safe single-component filename.

### `fileSanitizeTransferId`

```up
func fileSanitizeTransferId(raw: str) -> str
```

Sanitizes a transfer identifier for safe partial-resume sidecar file names.

| Parameter | Description |
| --- | --- |
| `raw` | Raw transfer identifier. |

**Returns:** Safe alphanumeric/hyphen/underscore transfer ID.

### `filePrepareEnvelopes`

```up
func filePrepareEnvelopes(localPath: str, fromPeer: str, toPeer: str, transferId: str, chunkBytes: int, tsMs: int) -> List<WireEnvelope>
```

Splits a local file into binary-safe hex-encoded WireEnvelope frames (`file_meta` + `file_chunk`...).

| Parameter | Description |
| --- | --- |
| `localPath` | Path to the local file to read. |
| `fromPeer` | Sender handle. |
| `toPeer` | Target handle or `"all"`. |
| `transferId` | Unique transfer identifier. |
| `chunkBytes` | Raw bytes per chunk (default 16384 if <= 0). |
| `tsMs` | Timestamp in milliseconds. |

**Returns:** Ordered list of WireEnvelopes ready for E2EE transmission (empty if file missing).

### `filePrepareEnvelopesFrom`

```up
func filePrepareEnvelopesFrom(localPath: str, fromPeer: str, toPeer: str, transferId: str, chunkBytes: int, onlyIndices: List<int>, tsMs: int) -> List<WireEnvelope>
```

Splits a local file into WireEnvelopes, optionally emitting only the specific missing chunk indices in `onlyIndices` for resumable transfers.
When `onlyIndices` is empty, emits `file_meta` followed by all chunks `0..totalChunks-1`.

| Parameter | Description |
| --- | --- |
| `localPath` | Path to the local file to read. |
| `fromPeer` | Sender handle. |
| `toPeer` | Target handle or `"all"`. |
| `transferId` | Unique transfer identifier. |
| `chunkBytes` | Raw bytes per chunk (default 16384 if <= 0). |
| `onlyIndices` | Optional subset of chunk indices to transmit for resume. |
| `tsMs` | Timestamp in milliseconds. |

**Returns:** Ordered list of WireEnvelopes ready for transmission (empty if file missing).

### `fileBeginReceive`

```up
func fileBeginReceive(env: WireEnvelope) -> FileTransferState
```

Starts a new FileTransferState from a received `file_meta` envelope (automatically enabling zero-copy contiguous `Bytes` mode when `env.shaMode == 1`).

| Parameter | Description |
| --- | --- |
| `env` | Received `file_meta` WireEnvelope. |

**Returns:** Initialized FileTransferState.

### `fileFinalizeRawAccel`

```up
func fileFinalizeRawAccel(state: FileTransferState, destDir: str, allowAccel: bool) -> bool
```

Finalizes a binary-mode FileTransferState once all chunks and its expected SHA-256 digest are present, verifying integrity in constant time and writing directly to `destDir`.

| Parameter | Description |
| --- | --- |
| `state` | Binary-mode FileTransferState with all chunks received. |
| `destDir` | Destination directory for the verified output file. |
| `allowAccel` | True on client connections to allow hardware SHA-NI; false on host to keep host RSS minimal. |

**Returns:** True if SHA-256 verification and disk write succeeded.

### `fileFinalizeRaw`

```up
func fileFinalizeRaw(state: FileTransferState, destDir: str) -> bool
```

Finalizes a binary-mode FileTransferState using pure-up SHA-256.

| Parameter | Description |
| --- | --- |
| `state` | Binary-mode FileTransferState with all chunks received. |
| `destDir` | Destination directory for the verified output file. |

**Returns:** True if SHA-256 verification and disk write succeeded.

### `fileApplyCommitRaw`

```up
func fileApplyCommitRaw(state: FileTransferState, sha256Hex: str, destDir: str) -> bool
```

Supplies the trailing SHA-256 commit digest for a streaming `shaMode == 2` binary transfer and finalizes the file if all chunks have arrived.

| Parameter | Description |
| --- | --- |
| `state` | Active binary-mode FileTransferState. |
| `sha256Hex` | 64-character lowercase hex SHA-256 digest from `file_commit`. |
| `destDir` | Destination directory for the verified output file. |

**Returns:** True once verified and written to disk.

### `fileBeginReceiveMemStream`

```up
func fileBeginReceiveMemStream(env: WireEnvelope, destDir: str, bufPtr: Ptr, useStreamSha: bool) -> FileTransferState
```

Starts a zero-mmap in-memory streaming receive into a pre-allocated reusable client buffer (`<= 256 KiB`), verifying SHA-256 before writing once to disk (Linux & macOS).

| Parameter | Description |
| --- | --- |
| `env` | Received `file_meta` WireEnvelope. |
| `destDir` | Destination directory where the verified output file will be written on commit. |
| `bufPtr` | Caller-owned reusable buffer pointer with capacity >= `env.fileSize`. |
| `useStreamSha` | True on Linux with OpenSSL incremental SHA-256; false uses pure-up SHA-256 on commit. |

**Returns:** Initialized FileTransferState with `memStream = true`.

### `fileBeginReceiveStream`

```up
func fileBeginReceiveStream(env: WireEnvelope, destDir: str, useStreamSha: bool) -> FileTransferState
```

Starts an O(1)-RAM direct-to-file streaming receive with incremental SHA-256 when `shaMode == 2` on POSIX clients (falls back to `fileBeginReceive` if unsupported).

| Parameter | Description |
| --- | --- |
| `env` | Received `file_meta` WireEnvelope. |
| `destDir` | Destination directory where the output file will be streamed. |
| `useStreamSha` | True when OpenSSL streaming SHA-256 is available on this client. |

**Returns:** Initialized FileTransferState (`streamFd >= 0` on direct streaming, or buffered `rawBuf` fallback).

### `fileAcceptStreamChunk`

```up
func fileAcceptStreamChunk(state: FileTransferState, chunkIdx: int, dataPtr: Ptr, dataLen: int) -> bool
```

Writes one in-order decrypted chunk directly to the streaming output file and updates incremental SHA-256 while hot in L1/L2 cache.

| Parameter | Description |
| --- | --- |
| `state` | Active streaming FileTransferState (`streamFd >= 0`). |
| `chunkIdx` | Zero-based chunk index (must equal `state.streamNextIdx`). |
| `dataPtr` | Pointer to decrypted plaintext chunk bytes. |
| `dataLen` | Number of plaintext bytes in this chunk. |

**Returns:** True if written cleanly (false on out-of-order or I/O error).

### `fileCloseStream`

```up
func fileCloseStream(state: FileTransferState)
```

Closes any open streaming file descriptor held by `state` cleanly.

| Parameter | Description |
| --- | --- |
| `state` | FileTransferState to close. |

### `fileApplyCommitRawAccel`

```up
func fileApplyCommitRawAccel(state: FileTransferState, sha256Hex: str, destDir: str, allowAccel: bool) -> bool
```

Supplies the trailing SHA-256 commit digest with optional client hardware SHA-NI acceleration.

| Parameter | Description |
| --- | --- |
| `state` | Active binary-mode FileTransferState. |
| `sha256Hex` | 64-character lowercase hex SHA-256 digest from `file_commit`. |
| `destDir` | Destination directory for the verified output file. |
| `allowAccel` | True on clients to use hardware SHA-NI when available; false on host. |

**Returns:** True once verified and written to disk.

### `fileMarkChunkRaw`

```up
func fileMarkChunkRaw(state: FileTransferState, chunkIdx: int, dataLen: int, destDir: str, allowAccel: bool) -> bool
```

Marks a zero-copy in-place decrypted raw binary chunk as received (after caller already verified and decrypted directly into `state.rawBuf`) and finalizes once complete.

| Parameter | Description |
| --- | --- |
| `state` | Active binary-mode FileTransferState. |
| `chunkIdx` | Zero-based chunk index. |
| `dataLen` | Number of raw binary bytes written into `state.rawBuf`. |
| `destDir` | Destination directory for the verified output file. |
| `allowAccel` | True on clients to allow hardware SHA-NI; false on host. |

**Returns:** True once all chunks have arrived, SHA-256 verified, and the file was written cleanly.

### `fileAcceptChunkRaw`

```up
func fileAcceptChunkRaw(state: FileTransferState, chunkIdx: int, dataPtr: Ptr, dataLen: int, destDir: str, allowAccel: bool) -> bool
```

Records an incoming raw binary v2 chunk directly into `state.rawBuf` with zero hex conversion, verifies raw SHA-256 on completion, and writes directly to `destDir`.

| Parameter | Description |
| --- | --- |
| `state` | Active binary-mode FileTransferState. |
| `chunkIdx` | Zero-based chunk index. |
| `dataPtr` | Pointer to raw binary chunk bytes. |
| `dataLen` | Number of raw binary bytes in this chunk. |
| `destDir` | Destination directory for the verified output file. |
| `allowAccel` | True on clients to allow hardware SHA-NI; false on host. |

**Returns:** True once all chunks have arrived, SHA-256 verified, and the file was written cleanly.

### `fileAcceptChunk`

```up
func fileAcceptChunk(state: FileTransferState, env: WireEnvelope, destDir: str) -> bool
```

Records an incoming v1 hex `file_chunk` into `state` and writes verified bytes to `destDir` once all chunks arrive.

| Parameter | Description |
| --- | --- |
| `state` | Active FileTransferState. |
| `env` | Received `file_chunk` WireEnvelope. |
| `destDir` | Destination directory where verified file will be saved. |

**Returns:** True once the file is completely received, verified, and written to disk.

### `fileMissingChunks`

```up
func fileMissingChunks(state: FileTransferState) -> List<int>
```

Returns the sorted list of chunk indices (`0..chunkTotal-1`) not yet received for `state`.

| Parameter | Description |
| --- | --- |
| `state` | In-flight FileTransferState. |

**Returns:** Ordered list of missing chunk indices.

### `fileFormatMissingCsv`

```up
func fileFormatMissingCsv(indices: List<int>) -> str
```

Formats a list of chunk indices into a compact comma-separated string (`"1,3,4"`).

| Parameter | Description |
| --- | --- |
| `indices` | List of chunk indices. |

**Returns:** Comma-separated string.

### `fileParseMissingCsv`

```up
func fileParseMissingCsv(csv: str) -> List<int>
```

Parses a comma-separated list of non-negative chunk indices (`"1,3,4"`).

| Parameter | Description |
| --- | --- |
| `csv` | Comma-separated chunk index string. |

**Returns:** List of parsed integer indices.

### `fileSavePartialState`

```up
func fileSavePartialState(state: FileTransferState, destDir: str) -> bool
```

Persists partial binary transfer progress to `<destDir>/.<transferId>.part` and `.part.json` so interrupted transfers can resume without re-sending received chunks.

| Parameter | Description |
| --- | --- |
| `state` | Incomplete binary-mode FileTransferState. |
| `destDir` | Directory where partial sidecar files are stored. |

**Returns:** True on successful save.

### `fileLoadPartialState`

```up
func fileLoadPartialState(transferId: str, destDir: str) -> FileTransferState
```

Reloads a previously saved partial binary transfer state from `destDir` for chunk-level resume.

| Parameter | Description |
| --- | --- |
| `transferId` | Transfer identifier. |
| `destDir` | Directory containing the `.part` and `.part.json` sidecar files. |

**Returns:** Restored FileTransferState (`binaryMode = true` on success, `binaryMode = false` if not found).

