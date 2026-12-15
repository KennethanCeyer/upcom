# Module `transfer.files`

Source: `src/transfer/files.up`

Binary-safe chunked file byte transfer with SHA-256 end-to-end integrity verification and path traversal defense.

## Classes

### `FileTransferState`

```up
class FileTransferState
```

Represents an in-flight chunked binary file reassembly buffer.

#### Fields

| Field | Declaration |
| --- | --- |
| `transferId` | `transferId: str` |
| `fromPeer` | `fromPeer: str` |
| `toPeer` | `toPeer: str` |
| `fileName` | `fileName: str` |
| `expectedSize` | `expectedSize: int` |
| `expectedSha256` | `expectedSha256: str` |
| `chunkTotal` | `chunkTotal: int` |
| `chunksReceived` | `chunksReceived: int` |
| `chunks` | `chunks: Map<int,str>` |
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
| `expectedSha256` | Expected SHA-256 digest of the lowercase hex representation. |
| `chunkTotal` | Total number of chunks expected. |

## Functions

### `fileSanitizeName`

```up
func fileSanitizeName(raw: str) -> str
```

Sanitizes an incoming filename to prevent directory traversal (`../`, path separators, null bytes).

| Parameter | Description |
| --- | --- |
| `raw` | Incoming file name string. |

**Returns:** Safe single-component filename.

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

### `fileBeginReceive`

```up
func fileBeginReceive(env: WireEnvelope) -> FileTransferState
```

Starts a new FileTransferState from a received `file_meta` envelope.

| Parameter | Description |
| --- | --- |
| `env` | Received `file_meta` WireEnvelope. |

**Returns:** Initialized FileTransferState.

### `fileAcceptChunk`

```up
func fileAcceptChunk(state: FileTransferState, env: WireEnvelope, destDir: str) -> bool
```

Records an incoming `file_chunk` into `state` and writes verified bytes to `destDir` once all chunks arrive.

| Parameter | Description |
| --- | --- |
| `state` | Active FileTransferState. |
| `env` | Received `file_chunk` WireEnvelope. |
| `destDir` | Destination directory where verified file will be saved. |

**Returns:** True once the file is completely received, verified, and written to disk.

