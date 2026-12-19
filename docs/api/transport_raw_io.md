# Module `transport.raw_io`

Source: `src/transport/raw_io.up`

Cross-platform zero-copy raw binary socket I/O (`send`/`recv` directly on `Ptr`/`CMem`) and reusable byte receive buffer for Linux, macOS, and Windows.

## Classes

### `RawUdpPacket`

```up
class RawUdpPacket
```

Decoded IPv4 UDP datagram and sender address returned by `rawUdpRecvFrom`.

#### Fields

| Field | Declaration |
| --- | --- |
| `data` | `data: str` |
| `peerHost` | `peerHost: str` |
| `peerPort` | `peerPort: int` |

#### `init`

```up
func init()
```

Initializes an empty RawUdpPacket.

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
| `pk` | `pk: int` |

#### `init`

```up
func init(initCap: int)
```

Initializes a RawByteBuf with initial capacity `initCap` (minimum 256 bytes) and caches the host OS kind.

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

Initializes a RawTxBuf with initial capacity `initCap` (`0` defers allocation until first `ensure`).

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

### `rawPosixRecvfrom`

```up
func rawPosixRecvfrom(fd: int32, buf: Ptr, buflen: int64, flags: int32, addr: Ptr, addrlen: Ptr) -> int64
```

POSIX `recvfrom(2)` binding for Linux and macOS IPv4 UDP packets without static runtime TLS buffers.

### `rawPosixPoll`

```up
func rawPosixPoll(fds: Ptr, nfds: int64, timeoutMs: int32) -> int32
```

POSIX `poll(2)` binding for instant microsecond-level `POLLOUT` readiness on non-blocking socket backpressure.

### `rawPosixSetsockopt`

```up
func rawPosixSetsockopt(fd: int32, level: int32, optname: int32, optval: Ptr, optlen: int32) -> int32
```

POSIX `setsockopt(2)` binding for tuning TCP kernel send/receive buffers without extra process RSS.

### `rawPosixGetpeername`

```up
func rawPosixGetpeername(fd: int32, addr: Ptr, addrlen: Ptr) -> int32
```

POSIX `getpeername(2)` binding for zero-NSS IPv4 peer address resolution on accepted sockets.

### `rawPosixOpenRo`

```up
func rawPosixOpenRo(filePath: str, flags: int32) -> int32
```

POSIX `open(2)` binding for read-only (`O_RDONLY`, 2-arg non-variadic) streaming file transfers on Linux and macOS arm64.

### `rawPosixCreat`

```up
func rawPosixCreat(filePath: str, mode: int32) -> int32
```

POSIX `creat(2)` binding (non-variadic 2-arg equivalent to `open(O_WRONLY|O_CREAT|O_TRUNC, mode)`) safe on macOS arm64 and Linux.

### `rawPosixFileRead`

```up
func rawPosixFileRead(fd: int32, buf: Ptr, count: int64) -> int64
```

POSIX `read(2)` binding for streaming file chunk reads directly into a reusable buffer.

### `rawPosixFileWrite`

```up
func rawPosixFileWrite(fd: int32, buf: Ptr, count: int64) -> int64
```

POSIX `write(2)` binding for streaming file chunk writes directly from a reusable buffer.

### `rawPosixLseek`

```up
func rawPosixLseek(fd: int32, offset: int64, whence: int32) -> int64
```

POSIX `lseek(2)` binding for portable file size queries across Linux and macOS without ABI-specific `struct stat`.

### `rawPosixFileClose`

```up
func rawPosixFileClose(fd: int32) -> int32
```

POSIX `close(2)` binding for closing streaming file descriptors.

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

### `rawWinRecvfrom`

```up
func rawWinRecvfrom(fd: int64, buf: Ptr, buflen: int32, flags: int32, addr: Ptr, addrlen: Ptr) -> int32
```

Windows Winsock `recvfrom` binding.

### `rawWinLastError`

```up
func rawWinLastError() -> int32
```

Windows Winsock `WSAGetLastError` binding.

### `rawPlatformKind`

```up
func rawPlatformKind() -> int
```

Detects the host OS kind identifier (`1 = linux`, `2 = darwin/bsd`, `3 = windows`, `0 = unknown`).

### `rawIoSupported`

```up
func rawIoSupported() -> bool
```

Returns true when raw binary socket I/O (`send`/`recv`) is available on this platform.

### `rawLastErrno`

```up
func rawLastErrno(pk: int) -> int
```

Returns the platform-specific socket error code after a negative `send`/`recv` call (fast path without repeated `c.has_sym` lookups).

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

### `rawTuneTcpBuffers`

```up
func rawTuneTcpBuffers(fd: int)
```

Tunes kernel `SO_SNDBUF` and `SO_RCVBUF` to 512 KiB on POSIX TCP sockets so streaming transfers avoid unnecessary `EAGAIN` stalls (zero process RSS impact).

| Parameter | Description |
| --- | --- |
| `fd` | Connected TCP socket descriptor. |

### `rawPeerHost4`

```up
func rawPeerHost4(fd: int) -> str
```

Resolves an IPv4 peer address string directly via POSIX `getpeername(2)` without faulting glibc `inet_ntop`/`nss` or IPv6 modules.
Returns empty string for non-IPv4 sockets or Windows so caller falls back to `net6PeerHost`/`net.peerHost`.

| Parameter | Description |
| --- | --- |
| `fd` | Connected socket descriptor. |

**Returns:** Dotted-quad IPv4 address string, or empty string if non-IPv4/unsupported.

### `rawPeerPort4`

```up
func rawPeerPort4(fd: int) -> int
```

Resolves the remote peer port directly via POSIX `getpeername(2)` for IPv4 sockets without faulting IPv6 modules.

| Parameter | Description |
| --- | --- |
| `fd` | Connected socket descriptor. |

**Returns:** Peer TCP port (1..65535), or `0` if non-IPv4/unsupported.

### `rawWaitWritable`

```up
func rawWaitWritable(fd: int, pk: int, timeoutMs: int) -> bool
```

Waits reactively until socket `fd` becomes writable (`POLLOUT`) using POSIX `poll(2)` (microsecond wakeup instead of millisecond sleep).

| Parameter | Description |
| --- | --- |
| `fd` | Connected socket descriptor. |
| `pk` | Pre-cached platform kind (`1 = linux`, `2 = darwin/bsd`, `3 = windows`). |
| `timeoutMs` | Maximum wait per retry in milliseconds. |

**Returns:** True if writable or retryable, false on fatal poll error.

### `rawFdReadableNow`

```up
func rawFdReadableNow(fd: int) -> bool
```

Performs a bounded `poll(2)` check (`POLLIN`, up to 25ms) to determine whether `fd` has readable piped data ready without blocking indefinitely.

| Parameter | Description |
| --- | --- |
| `fd` | File or pipe descriptor (e.g. `0` for stdin). |

**Returns:** True if `POLLIN` is ready within 25ms.

### `rawWriteAllFast`

```up
func rawWriteAllFast(fd: int, buf: Ptr, n: int, pk: int) -> bool
```

Sends all `n` raw bytes at `buf` onto socket `fd` using a pre-cached platform kind `pk` (zero string allocations per send).

| Parameter | Description |
| --- | --- |
| `fd` | Connected socket descriptor. |
| `buf` | Pointer to contiguous raw bytes. |
| `n` | Byte count to transmit. |
| `pk` | Pre-cached platform kind (`1 = linux`, `2 = darwin/bsd`, `3 = windows`). |

**Returns:** True if all `n` bytes were transmitted cleanly.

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

### `rawRecvOnceFast`

```up
func rawRecvOnceFast(fd: int, buf: Ptr, maxLen: int, pk: int) -> int
```

Performs a single non-blocking or blocking raw `recv` directly into `buf` using pre-cached platform kind `pk`.

| Parameter | Description |
| --- | --- |
| `fd` | Connected socket descriptor. |
| `buf` | Destination raw memory pointer. |
| `maxLen` | Maximum bytes to read. |
| `pk` | Pre-cached platform kind (`1 = linux`, `2 = darwin/bsd`, `3 = windows`). |

**Returns:** Positive byte count read, `0` on clean peer EOF, `-2` on `EAGAIN`/`EWOULDBLOCK`, or `-1` on fatal error.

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

### `rawWriteStr`

```up
func rawWriteStr(fd: int, s: str) -> int
```

Writes a UTF-8 string completely to socket `fd` without touching static runtime TLS buffers.

| Parameter | Description |
| --- | --- |
| `fd` | Connected socket descriptor. |
| `s` | String payload to write. |

**Returns:** Number of bytes written (`len(s)` on success), or `-1` on error.

### `rawReadStr`

```up
func rawReadStr(fd: int, maxBytes: int) -> str
```

Reads up to `maxBytes` from socket `fd` into a freshly allocated string without touching static runtime TLS buffers.

| Parameter | Description |
| --- | --- |
| `fd` | Connected socket descriptor. |
| `maxBytes` | Maximum byte count to read. |

**Returns:** Received string bytes, or empty string on EOF/would-block/error.

### `rawUdpRecvFrom`

```up
func rawUdpRecvFrom(fd: int, maxBytes: int) -> RawUdpPacket
```

Receives one IPv4 UDP datagram and extracts sender IPv4 host and port across Linux, macOS, and Windows without static runtime TLS buffers.

| Parameter | Description |
| --- | --- |
| `fd` | Bound IPv4 UDP socket descriptor. |
| `maxBytes` | Maximum payload bytes to receive. |

**Returns:** Decoded RawUdpPacket (empty `data` on EAGAIN/timeout/error).

### `rawFileOpenRead`

```up
func rawFileOpenRead(filePath: str) -> int
```

Opens an existing file read-only via POSIX `open(2)` for O(1)-RAM streaming transfers (returns `-1` on Windows or error).

| Parameter | Description |
| --- | --- |
| `filePath` | Local file path to open. |

**Returns:** Non-negative file descriptor, or `-1` on failure/unsupported OS.

### `rawFileOpenWrite`

```up
func rawFileOpenWrite(filePath: str) -> int
```

Opens or truncates a file write-only (`0644`) via non-variadic POSIX `creat(2)` (safe on Linux and macOS arm64; returns `-1` on Windows or error).

| Parameter | Description |
| --- | --- |
| `filePath` | Destination file path. |

**Returns:** Non-negative file descriptor, or `-1` on failure/unsupported OS.

### `rawFileSize`

```up
func rawFileSize(fd: int) -> int
```

Returns the byte length of an open POSIX file descriptor and rewinds its offset to 0 (returns `-1` on error).

| Parameter | Description |
| --- | --- |
| `fd` | Open POSIX file descriptor. |

**Returns:** Byte size, or `-1` on error.

### `rawFileRead`

```up
func rawFileRead(fd: int, buf: Ptr, n: int) -> int
```

Reads up to `n` bytes from POSIX file descriptor `fd` into `buf` (looping over short reads).

| Parameter | Description |
| --- | --- |
| `fd` | Open POSIX file descriptor. |
| `buf` | Destination buffer pointer. |
| `n` | Maximum bytes to read. |

**Returns:** Total bytes read (`0` on EOF, `-1` on error).

### `rawFileWriteAll`

```up
func rawFileWriteAll(fd: int, buf: Ptr, n: int) -> bool
```

Writes all `n` bytes at `buf` to POSIX file descriptor `fd`.

| Parameter | Description |
| --- | --- |
| `fd` | Open POSIX file descriptor. |
| `buf` | Source buffer pointer. |
| `n` | Byte count to write. |

**Returns:** True if all bytes were written cleanly.

### `rawFileClose`

```up
func rawFileClose(fd: int)
```

Closes a POSIX file descriptor safely (no-op when `fd < 0`).

| Parameter | Description |
| --- | --- |
| `fd` | File descriptor to close. |

