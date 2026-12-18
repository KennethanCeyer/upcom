# Module `transport.ipc_peer`

Source: `src/transport/ipc_peer.up`

Near-zero-cost same-machine IPC transport using OS-native Unix Domain Sockets (`AF_UNIX`, `SOCK_STREAM`) with `0600` owner-only permissions and zero-CPU `asyncio` epoll/kqueue readiness.

## Classes

### `IpcEndpoint`

```up
class IpcEndpoint
```

Lightweight descriptor pair representing a bound Unix Domain Socket IPC endpoint.

#### Fields

| Field | Declaration |
| --- | --- |
| `fd` | `fd: int` |
| `sockPath` | `sockPath: str` |

#### `init`

```up
func init()
```

Initializes an unbound IpcEndpoint.

## Functions

### `ipcCSocket`

```up
func ipcCSocket(domain: int32, ty: int32, proto: int32) -> int32
```

POSIX `socket(2)` binding for creating Unix Domain Sockets.

### `ipcCBind`

```up
func ipcCBind(fd: int32, addr: Ptr, addrlen: int32) -> int32
```

POSIX `bind(2)` binding for attaching a Unix Domain Socket to a filesystem path.

### `ipcCListen`

```up
func ipcCListen(fd: int32, backlog: int32) -> int32
```

POSIX `listen(2)` binding for accepting connections on a Unix Domain Socket.

### `ipcCConnect`

```up
func ipcCConnect(fd: int32, addr: Ptr, addrlen: int32) -> int32
```

POSIX `connect(2)` binding for connecting to a peer Unix Domain Socket.

### `ipcCChmod`

```up
func ipcCChmod(sockPath: str, mode: int32) -> int32
```

POSIX `chmod(2)` binding for restricting Unix Domain Socket file permissions to `0600`.

### `ipcCUnlink`

```up
func ipcCUnlink(sockPath: str) -> int32
```

POSIX `unlink(2)` binding for removing stale Unix Domain Socket paths before bind or on close.

### `ipcCSetsockopt`

```up
func ipcCSetsockopt(fd: int32, level: int32, optname: int32, optval: Ptr, optlen: int32) -> int32
```

POSIX `setsockopt(2)` binding for tuning Unix Domain Socket buffer sizes.

### `ipcTuneBuffers`

```up
func ipcTuneBuffers(fd: int)
```

Raises Unix Domain Socket send/receive buffers (best-effort) and enables `SO_NOSIGPIPE` on Darwin/BSD so local-only IPC never triggers fatal `SIGPIPE` or small 8 KB buffer deadlocks.

| Parameter | Description |
| --- | --- |
| `fd` | Unix Domain Socket descriptor. |

### `ipcSupported`

```up
func ipcSupported() -> bool
```

Returns whether native POSIX Unix Domain Socket IPC is supported on the current platform.

**Returns:** True on Linux and macOS when libc socket syscalls are available and IPC is not disabled.

### `ipcSocketDir`

```up
func ipcSocketDir() -> str
```

Resolves a short, writable directory for Unix Domain Socket files (keeping total sun_path < 100 bytes).

**Returns:** Directory path string.

### `ipcSocketPath`

```up
func ipcSocketPath(roomKey: str) -> str
```

Computes the deterministic per-room local Unix socket path from `roomKey`.

| Parameter | Description |
| --- | --- |
| `roomKey` | 64-char hex master room key. |

**Returns:** Absolute socket path such as `/tmp/upcom-<16hex>.sock`.

### `ipcSocketExists`

```up
func ipcSocketExists(roomKey: str) -> bool
```

Checks whether a local IPC socket file currently exists for `roomKey`.

| Parameter | Description |
| --- | --- |
| `roomKey` | Master room key. |

**Returns:** True if IPC is supported and the socket path exists on disk.

### `ipcMakeSockaddrUn`

```up
func ipcMakeSockaddrUn(sockPath: str) -> CMem
```

Populates a platform-correct `struct sockaddr_un` buffer in CMem (Linux vs macOS/BSD layout).

| Parameter | Description |
| --- | --- |
| `sockPath` | Null-terminated socket path (must be <= 100 bytes). |

**Returns:** Allocated CMem containing the populated `sockaddr_un`.

### `ipcListen`

```up
func ipcListen(sockPath: str, backlog: int) -> int
```

Creates, binds, chmod-0600 hardens, and listens on a non-blocking Unix Domain Socket.

| Parameter | Description |
| --- | --- |
| `sockPath` | Filesystem path for the local Unix socket. |
| `backlog` | Listen backlog size. |

**Returns:** Listening socket fd (>= 0) on success, or -1 on error.

### `ipcConnect`

```up
func ipcConnect(sockPath: str) -> int
```

Connects to an existing local Unix Domain Socket without touching the TCP/IP stack.

| Parameter | Description |
| --- | --- |
| `sockPath` | Filesystem path for the local Unix socket. |

**Returns:** Connected socket fd (>= 0) on success, or -1 if unreachable/unsupported.

### `ipcUnlink`

```up
func ipcUnlink(sockPath: str)
```

Safely removes a local Unix Domain Socket file on shutdown.

| Parameter | Description |
| --- | --- |
| `sockPath` | Socket file path to unlink. |

