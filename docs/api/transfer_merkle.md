# Module `transfer.merkle`

Source: `src/transfer/merkle.up`

Block-level SHA-256 Merkle tree integrity proofs, sliding-window chunk scheduler, token-bucket bandwidth limiter (`--limit-rate`), and precision ETA/throughput telemetry.

## Classes

### `TransferWindow`

```up
class TransferWindow
```

Sliding-window chunk transfer scheduler supporting parallel batches, resume skipping, and selective retransmission.

#### Fields

| Field | Declaration |
| --- | --- |
| `chunkTotal` | `chunkTotal: int` |
| `windowSize` | `windowSize: int` |
| `acked` | `acked: Map<int,int>` |
| `inFlight` | `inFlight: Map<int,int>` |
| `retryQueue` | `retryQueue: List<int>` |
| `nextIdx` | `nextIdx: int` |
| `retransmits` | `retransmits: int` |

#### `init`

```up
func init(chunkTotal: int, windowSize: int)
```

Creates a sliding-window scheduler for `chunkTotal` chunks with up to `windowSize` concurrent chunks in flight.

| Parameter | Description |
| --- | --- |
| `chunkTotal` | Total chunks in the transfer. |
| `windowSize` | Maximum unacknowledged chunks in flight (defaults to 8 if <= 0). |

#### `skipCompleted`

```up
func skipCompleted(completedIndices: List<int>)
```

Marks already-received chunk indices as completed so resumed transfers skip them with zero duplicate transmission.

| Parameter | Description |
| --- | --- |
| `completedIndices` | List of chunk indices already verified on the receiver. |

#### `nextBatch`

```up
func nextBatch() -> List<int>
```

Returns the next batch of chunk indices that fit inside the available sliding window (prioritizing selective retransmits).

**Returns:** Ordered list of chunk indices to send now.

#### `ack`

```up
func ack(idx: int) -> bool
```

Acknowledges receipt of chunk `idx` and frees its sliding-window slot.

| Parameter | Description |
| --- | --- |
| `idx` | Zero-based chunk index. |

**Returns:** True if `idx` was valid and newly acknowledged.

#### `markMissing`

```up
func markMissing(missingIndices: List<int>)
```

Schedules specific missing chunks for selective retransmission (e.g. after reconnect `file_resume`).

| Parameter | Description |
| --- | --- |
| `missingIndices` | Missing chunk indices reported by the receiver. |

#### `completedCount`

```up
func completedCount() -> int
```

Returns the count of completed chunks.

**Returns:** Number of acknowledged chunks.

#### `inFlightCount`

```up
func inFlightCount() -> int
```

Returns the count of currently in-flight chunks.

**Returns:** Active window occupancy.

#### `isComplete`

```up
func isComplete() -> bool
```

Checks whether every chunk `0..chunkTotal-1` has been acknowledged.

**Returns:** True when transfer is complete.

### `RateThrottle`

```up
class RateThrottle
```

Token-bucket bandwidth throttle enforcing `--limit-rate` smoothly across streamed chunks.

#### Fields

| Field | Declaration |
| --- | --- |
| `bytesPerSec` | `bytesPerSec: int` |
| `startMs` | `startMs: int` |
| `sentBytes` | `sentBytes: int` |

#### `init`

```up
func init(bytesPerSec: int, nowMs: int)
```

Initializes a bandwidth throttle (`bytesPerSec <= 0` disables throttling).

| Parameter | Description |
| --- | --- |
| `bytesPerSec` | Target maximum throughput in bytes per second. |
| `nowMs` | Current millisecond timestamp. |

#### `consume`

```up
func consume(numBytes: int, nowMs: int) -> int
```

Accounts for `numBytes` transmitted and returns the delay in milliseconds needed to respect `bytesPerSec`.

| Parameter | Description |
| --- | --- |
| `numBytes` | Bytes just sent. |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Delay in milliseconds (`0` when within budget or unlimited).

#### `throttle`

```up
func throttle(numBytes: int)
```

Accounts for `numBytes` and sleeps if needed to enforce the configured rate cap.

| Parameter | Description |
| --- | --- |
| `numBytes` | Bytes just sent. |

### `TransferTelemetry`

```up
class TransferTelemetry
```

Precision transfer progress, throughput, skipped-byte resume tracking, and ETA estimator.

#### Fields

| Field | Declaration |
| --- | --- |
| `transferId` | `transferId: str` |
| `fileName` | `fileName: str` |
| `totalBytes` | `totalBytes: int` |
| `doneBytes` | `doneBytes: int` |
| `skippedBytes` | `skippedBytes: int` |
| `startMs` | `startMs: int` |
| `lastMs` | `lastMs: int` |

#### `init`

```up
func init(transferId: str, fileName: str, totalBytes: int, nowMs: int)
```

Initializes transfer telemetry for a file or stream of `totalBytes`.

| Parameter | Description |
| --- | --- |
| `transferId` | Transfer identifier. |
| `fileName` | Display filename. |
| `totalBytes` | Total expected byte length. |
| `nowMs` | Start timestamp in milliseconds. |

#### `addTransferred`

```up
func addTransferred(n: int, nowMs: int)
```

Records newly transferred bytes.

| Parameter | Description |
| --- | --- |
| `n` | Newly transmitted bytes. |
| `nowMs` | Current millisecond timestamp. |

#### `addSkipped`

```up
func addSkipped(n: int)
```

Records bytes skipped via chunk-level resume.

| Parameter | Description |
| --- | --- |
| `n` | Skipped bytes already present on receiver. |

#### `percent`

```up
func percent() -> float
```

Returns completion percentage (`0.0`..`100.0`).

**Returns:** Completion percentage.

#### `bytesPerSec`

```up
func bytesPerSec(nowMs: int) -> float
```

Computes observed effective wire throughput in bytes per second (excluding resumed/skipped bytes).

| Parameter | Description |
| --- | --- |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Throughput in bytes per second.

#### `etaMs`

```up
func etaMs(nowMs: int) -> int
```

Estimates remaining time in milliseconds based on current throughput.

| Parameter | Description |
| --- | --- |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Estimated milliseconds remaining (`0` when done, `-1` if throughput is zero).

#### `toJson`

```up
func toJson(nowMs: int) -> str
```

Serializes a structured JSON progress telemetry event line suitable for `--json` streams.

| Parameter | Description |
| --- | --- |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Compact JSON string.

## Functions

### `merkleLeafHash`

```up
func merkleLeafHash(chunkIdx: int, dataPtr: Ptr, dataLen: int) -> str
```

Computes the domain-separated SHA-256 leaf digest for chunk `chunkIdx` over raw bytes at `dataPtr`.

| Parameter | Description |
| --- | --- |
| `chunkIdx` | Zero-based chunk index. |
| `dataPtr` | Pointer to raw chunk bytes. |
| `dataLen` | Number of raw chunk bytes. |

**Returns:** 64-character lowercase hex leaf digest.

### `merkleCombine`

```up
func merkleCombine(leftHex: str, rightHex: str) -> str
```

Computes the domain-separated SHA-256 internal Merkle node digest from `leftHex` and `rightHex`.

| Parameter | Description |
| --- | --- |
| `leftHex` | Left child 64-char hex digest. |
| `rightHex` | Right child 64-char hex digest. |

**Returns:** Parent 64-char hex digest.

### `merkleBuildRoot`

```up
func merkleBuildRoot(leafHashes: List<str>) -> str
```

Builds the SHA-256 Merkle tree root from an ordered list of chunk leaf digests.

| Parameter | Description |
| --- | --- |
| `leafHashes` | Ordered list of 64-char hex leaf digests. |

**Returns:** 64-char hex Merkle root (empty hash when `leafHashes` is empty).

### `merkleBuildProof`

```up
func merkleBuildProof(leafHashes: List<str>, targetIdx: int) -> List<str>
```

Generates a Merkle inclusion proof (sibling hashes from leaf to root) for `targetIdx`.

| Parameter | Description |
| --- | --- |
| `leafHashes` | Ordered list of all leaf digests. |
| `targetIdx` | Zero-based leaf index to prove. |

**Returns:** Ordered list of sibling 64-char hex digests (empty if invalid index).

### `merkleVerifyProof`

```up
func merkleVerifyProof(leafHash: str, targetIdx: int, totalLeaves: int, proof: List<str>, expectedRoot: str) -> bool
```

Verifies a Merkle inclusion proof for `leafHash` at `targetIdx` against `expectedRoot`.

| Parameter | Description |
| --- | --- |
| `leafHash` | 64-char hex digest of the target chunk. |
| `targetIdx` | Zero-based chunk index. |
| `totalLeaves` | Total number of leaves in the tree. |
| `proof` | Sibling hashes produced by `merkleBuildProof`. |
| `expectedRoot` | Expected 64-char hex Merkle root. |

**Returns:** True if and only if the proof reconstructs `expectedRoot` in constant time.

### `merkleFileRoot`

```up
func merkleFileRoot(localPath: str, chunkBytes: int) -> str
```

Computes the chunk-level Merkle root of a local file in O(1) memory by streaming `chunkBytes` slices.

| Parameter | Description |
| --- | --- |
| `localPath` | Path to the local file. |
| `chunkBytes` | Chunk size in bytes (defaults to 65536 if <= 0). |

**Returns:** 64-char hex Merkle root, or empty string if file is missing/unreadable.

### `transferParseRateLimit`

```up
func transferParseRateLimit(spec: str) -> int
```

Parses a human-friendly bandwidth rate specification (`512K`, `2M`, `10MB`, `1G`, or raw bytes/sec) into bytes per second.

| Parameter | Description |
| --- | --- |
| `spec` | Rate specification string (empty or `"0"` returns `0` = unlimited). |

**Returns:** Rate limit in bytes per second (`0` for unlimited, `-1` for invalid input).

