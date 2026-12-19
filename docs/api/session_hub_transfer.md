# Module `session.hub_transfer`

Source: `src/session/hub_transfer.up`

GroupHub host-addressed file transfer state machine handling `file_meta`, `file_chunk`, `file_commit`, and true-E2EE (`kindCode == 12`) chunk reassembly.

## Functions

### `hubMakeFileDoneEnv`

```up
func hubMakeFileDoneEnv(senderName: str, toPeer: str, st: FileTransferState) -> WireEnvelope
```

Builds a completed `"file"` notification envelope once a host-addressed transfer finishes verification.

| Parameter | Description |
| --- | --- |
| `senderName` | Authenticated sender peer handle. |
| `toPeer` | Original destination target (`"all"` or host handle). |
| `st` | Completed FileTransferState. |

**Returns:** Populated `"file"` WireEnvelope.

### `hubTransferOnMeta`

```up
func hubTransferOnMeta(transfers: Map<str,FileTransferState>, env: WireEnvelope)
```

Registers a new incoming host-addressed file transfer from a `file_meta` envelope.

| Parameter | Description |
| --- | --- |
| `transfers` | Active transfer map mutated in place. |
| `env` | Received `file_meta` envelope. |

### `hubTransferOnCommit`

```up
func hubTransferOnCommit(transfers: Map<str,FileTransferState>, senderName: str, env: WireEnvelope, receivedDir: str) -> WireEnvelope
```

Applies a streaming `file_commit` SHA-256 digest to a pending host transfer.

| Parameter | Description |
| --- | --- |
| `transfers` | Active transfer map. |
| `senderName` | Verified sender handle. |
| `env` | Received `file_commit` envelope. |
| `receivedDir` | Host output directory for verified files. |

**Returns:** Completed `"file"` WireEnvelope, or empty envelope if still pending/failed.

### `hubTransferOnChunk`

```up
func hubTransferOnChunk(transfers: Map<str,FileTransferState>, senderName: str, env: WireEnvelope, receivedDir: str) -> WireEnvelope
```

Applies one v1 hex `file_chunk` envelope to a pending host transfer.

| Parameter | Description |
| --- | --- |
| `transfers` | Active transfer map. |
| `senderName` | Verified sender handle. |
| `env` | Received `file_chunk` envelope. |
| `receivedDir` | Host output directory for verified files. |

**Returns:** Completed `"file"` WireEnvelope, or empty envelope if incomplete/failed.

### `hubTransferOnE2eeChunk`

```up
func hubTransferOnE2eeChunk(transfers: Map<str,FileTransferState>, senderName: str, toPeer: str, tid: str, chunkIdx: int, ptPtr: Ptr, ptLen: int, receivedDir: str) -> WireEnvelope
```

Applies one decrypted v2 raw binary chunk (`kindCode == 12`) to a pending host transfer.

| Parameter | Description |
| --- | --- |
| `transfers` | Active transfer map. |
| `senderName` | Verified sender handle. |
| `toPeer` | Original target peer handle. |
| `tid` | Transfer identifier. |
| `chunkIdx` | Zero-based chunk index. |
| `ptPtr` | Pointer to decrypted plaintext chunk bytes. |
| `ptLen` | Byte length of plaintext chunk. |
| `receivedDir` | Host output directory for verified files. |

**Returns:** Completed `"file"` WireEnvelope, or empty envelope if incomplete/failed.

