# Module `transport.raw_io`

Source: `src/transport/raw_io.up`

Cross-platform zero-copy raw binary socket I/O (`send`/`recv` directly on `Ptr`/`CMem`) and reusable byte receive buffer for Linux, macOS, and Windows.

## Classes

### `RawByteBuf`

```up
class RawByteBuf
```

Reusable linear byte buffer eliminating per-frame string concatenations and heap churn.

#### Fields

| Field | Declaration |
| --- | --- |
| `mem` | `mem: CMem` |
| `cap` | `cap: int` |
| `head` | `head: int` |
| `tail` | `tail: int` |

#### `init`

```up
func init(initCap: int)
```

Initializes a RawByteBuf with initial capacity `initCap` (minimum 256 bytes).

| Parameter | Description |
| --- | --- |
| `initCap` | Initial allocation capacity in bytes. |

#### `readable`

```up
func readable() -> int
```

Returns the number of unread bytes currently buffered.

**Returns:** Buffered byte count.

#### `readPtr`

```up
func readPtr() -> Ptr
```

Returns a raw pointer to the start of unread bytes.

**Returns:** Pointer to unread data.

#### `byteAt`

```up
func byteAt(off: int) -> int
```

Returns the unsigned byte value at unread offset `off` (0..255).

| Parameter | Description |
| --- | --- |
| `off` | Offset relative to current read head. |

**Returns:** Byte value 0..255.

#### `consume`

```up
func consume(n: int)
```

Advances the read head by `n` bytes and resets offsets when empty.

| Parameter | Description |
| --- | --- |
| `n` | Number of bytes consumed. |

#### `ensureWritable`

```up
func ensureWritable(need: int)
```

Compacts unread bytes to offset 0 and grows capacity if needed so at least `need` writable tail bytes exist.

| Parameter | Description |
| --- | --- |
| `need` | Minimum writable bytes required at tail. |

#### `appendStr`

```up
func appendStr(s: str)
```

Appends a UTF-8 string's bytes (e.g. trailing bytes coalesced after handshake) into the buffer.

| Parameter | Description |
| --- | --- |
| `s` | String bytes to append. |

#### `recvFromFd`

```up
func recvFromFd(fd: int, maxRead: int) -> int
```

Reads directly from socket `fd` into the writable tail of this buffer without intermediate string copies.

| Parameter | Description |
| --- | --- |
| `fd` | Connected socket descriptor. |
| `maxRead` | Maximum bytes to attempt reading. |

**Returns:** Positive bytes read, `0` on EOF, `-2` on `EAGAIN`, or `-1` on error.

#### `indexOfNewline`

```up
func indexOfNewline() -> int
```

Searches unread bytes for ASCII newline (`\n` = 10) and returns its relative offset, or -1 if absent.

**Returns:** Offset of `\n` relative to `head`, or -1.

#### `popLine`

```up
func popLine() -> str
```

Extracts and consumes a single newline-delimited ASCII line (trimmed) for v1 text-frame compatibility.

**Returns:** Trimmed line string, or empty string if no complete line is buffered.

### `RawTxBuf`

```up
class RawTxBuf
```

Reusable growable transmit byte buffer ensuring zero per-frame heap allocation on steady-state sends.

#### Fields

| Field | Declaration |
| --- | --- |
| `mem` | `mem: CMem` |
| `cap` | `cap: int` |

#### `init`

```up
func init(initCap: int)
```

Initializes a RawTxBuf with initial capacity `initCap`.

| Parameter | Description |
| --- | --- |
| `initCap` | Initial capacity in bytes. |

#### `ensure`

```up
func ensure(need: int) -> Ptr
```

Ensures the backing buffer holds at least `need` bytes.

| Parameter | Description |
| --- | --- |
| `need` | Minimum required capacity in bytes. |

**Returns:** Pointer to the backing buffer.

## Functions

### `rawPosixSend`

```up
func rawPosixSend(fd: int32, buf: Ptr, buflen: int64, flags: int32) -> int64
```

POSIX `send(2)` binding for Linux and macOS.

### `rawPosixRecv`

```up
func rawPosixRecv(fd: int32, buf: Ptr, buflen: int64, flags: int32) -> int64
```

POSIX `recv(2)` binding for Linux and macOS.

### `rawLinuxErrnoPtr`

```up
func rawLinuxErrnoPtr() -> Ptr
```

Linux glibc `__errno_location` binding for non-blocking `EAGAIN`/`EINTR` detection.

### `rawBsdErrnoPtr`

```up
func rawBsdErrnoPtr() -> Ptr
```

macOS/BSD `__error` binding for non-blocking `EAGAIN`/`EINTR` detection.

### `rawWinSend`

```up
func rawWinSend(fd: int64, buf: Ptr, buflen: int32, flags: int32) -> int32
```

Windows Winsock `send` binding.

### `rawWinRecv`

```up
func rawWinRecv(fd: int64, buf: Ptr, buflen: int32, flags: int32) -> int32
```

Windows Winsock `recv` binding.

### `rawWinLastError`

```up
func rawWinLastError() -> int32
```

Windows Winsock `WSAGetLastError` binding.

### `rawPlatformKind`

```up
func rawPlatformKind() -> int
```

Cached OS kind identifier (`1 = linux`, `2 = darwin/bsd`, `3 = windows`, `0 = unknown`).

### `rawIoSupported`

```up
func rawIoSupported() -> bool
```

Returns true when raw binary socket I/O (`send`/`recv`) is available on this platform.

### `rawLastErrno`

```up
func rawLastErrno(pk: int) -> int
```

Returns the platform-specific socket error code after a negative `send`/`recv` call.

| Parameter | Description |
| --- | --- |
| `pk` | Platform kind from `rawPlatformKind()`. |

**Returns:** Integer errno / WSA error code.

### `rawIsWouldBlock`

```up
func rawIsWouldBlock(pk: int, errCode: int) -> bool
```

Returns true if `errCode` represents a transient non-blocking would-block condition.

| Parameter | Description |
| --- | --- |
| `pk` | Platform kind. |
| `errCode` | Error code returned by `rawLastErrno`. |

**Returns:** True for `EAGAIN`/`EWOULDBLOCK`/`WSAEWOULDBLOCK`.

### `rawIsIntr`

```up
func rawIsIntr(pk: int, errCode: int) -> bool
```

Returns true if `errCode` represents an interrupted syscall (`EINTR`/`WSAEINTR`).

| Parameter | Description |
| --- | --- |
| `pk` | Platform kind. |
| `errCode` | Error code returned by `rawLastErrno`. |

**Returns:** True for `EINTR`/`WSAEINTR`.

### `rawWriteAll`

```up
func rawWriteAll(fd: int, buf: Ptr, n: int) -> bool
```

Sends all `n` raw bytes at `buf` onto socket `fd` using write-coalesced syscalls with `EAGAIN`/`EINTR` handling.

| Parameter | Description |
| --- | --- |
| `fd` | Connected socket descriptor. |
| `buf` | Pointer to contiguous raw bytes. |
| `n` | Byte count to transmit. |

**Returns:** True if all `n` bytes were transmitted cleanly.

### `rawRecvOnce`

```up
func rawRecvOnce(fd: int, buf: Ptr, maxLen: int) -> int
```

Performs a single non-blocking or blocking raw `recv` directly into `buf`.

| Parameter | Description |
| --- | --- |
| `fd` | Connected socket descriptor. |
| `buf` | Destination raw memory pointer. |
| `maxLen` | Maximum bytes to read. |

**Returns:** Positive byte count read, `0` on clean peer EOF, `-2` on `EAGAIN`/`EWOULDBLOCK`, or `-1` on fatal error.

