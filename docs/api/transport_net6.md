# Module `transport.net6`

Source: `src/transport/net6.up`

Native dual-stack IPv6 (`AF_INET6`) TCP and UDP socket helpers using POSIX libc (`socket`, `setsockopt`, `bind`, `listen`, `connect`, `poll`, `getsockname`, `getpeername`, `sendto`, `recvfrom`).

## Classes

### `Net6UdpPacket`

```up
class Net6UdpPacket
```

Received IPv6/dual-stack UDP datagram with decoded sender endpoint.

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

## Functions

### `net6CSocket`

```up
func net6CSocket(domain: int32, ty: int32, proto: int32) -> int32
```

POSIX `socket(2)` binding for creating AF_INET6 descriptors.

### `net6CSetsockopt`

```up
func net6CSetsockopt(fd: int32, level: int32, optname: int32, optval: Ptr, optlen: int32) -> int32
```

POSIX `setsockopt(2)` binding for configuring SO_REUSEADDR and IPV6_V6ONLY.

### `net6CGetsockopt`

```up
func net6CGetsockopt(fd: int32, level: int32, optname: int32, optval: Ptr, optlen: Ptr) -> int32
```

POSIX `getsockopt(2)` binding for inspecting non-blocking connect SO_ERROR status.

### `net6CBind`

```up
func net6CBind(fd: int32, addr: Ptr, addrlen: int32) -> int32
```

POSIX `bind(2)` binding for AF_INET6 socket addresses.

### `net6CListen`

```up
func net6CListen(fd: int32, backlog: int32) -> int32
```

POSIX `listen(2)` binding for AF_INET6 TCP listeners.

### `net6CConnect`

```up
func net6CConnect(fd: int32, addr: Ptr, addrlen: int32) -> int32
```

POSIX `connect(2)` binding for AF_INET6 peers and UDP route probes.

### `net6CGetsockname`

```up
func net6CGetsockname(fd: int32, addr: Ptr, addrlen: Ptr) -> int32
```

POSIX `getsockname(2)` binding for reading bound ephemeral ports and local addresses.

### `net6CGetpeername`

```up
func net6CGetpeername(fd: int32, addr: Ptr, addrlen: Ptr) -> int32
```

POSIX `getpeername(2)` binding for resolving remote IPv4/IPv6 peer endpoints.

### `net6CPoll`

```up
func net6CPoll(fds: Ptr, nfds: int64, timeout: int32) -> int32
```

POSIX `poll(2)` binding for bounded non-blocking connect timeouts.

### `net6CSendto`

```up
func net6CSendto(fd: int32, buf: str, buflen: int64, flags: int32, dest: Ptr, addrlen: int32) -> int64
```

POSIX `sendto(2)` binding for AF_INET6 and dual-stack UDP datagrams.

### `net6CRecvfrom`

```up
func net6CRecvfrom(fd: int32, buf: Ptr, buflen: int64, flags: int32, src: Ptr, addrlen: Ptr) -> int64
```

POSIX `recvfrom(2)` binding for receiving AF_INET6 UDP datagrams and sender addresses.

### `net6IsBsd`

```up
func net6IsBsd() -> bool
```

Returns true on Darwin/macOS/BSD layouts (where sockaddr has leading uint8 length byte).

### `net6AfInet6`

```up
func net6AfInet6() -> int
```

Returns the platform-specific `AF_INET6` family constant (Linux = 10, macOS/BSD = 30).

### `net6SolSocket`

```up
func net6SolSocket() -> int
```

Returns the platform-specific `SOL_SOCKET` constant (Linux = 1, macOS/BSD = 65535).

### `net6SoReuseAddr`

```up
func net6SoReuseAddr() -> int
```

Returns the platform-specific `SO_REUSEADDR` constant (Linux = 2, macOS/BSD = 4).

### `net6SoError`

```up
func net6SoError() -> int
```

Returns the platform-specific `SO_ERROR` constant (Linux = 4, macOS/BSD = 4103).

### `net6Ipv6V6Only`

```up
func net6Ipv6V6Only() -> int
```

Returns the platform-specific `IPV6_V6ONLY` option constant (Linux = 26, macOS/BSD = 27).

### `net6Supported`

```up
func net6Supported() -> bool
```

Returns whether native POSIX `AF_INET6` sockets are available on this platform.

### `net6MakeSockaddr6`

```up
func net6MakeSockaddr6(host: str, port: int) -> CMem
```

Populates a platform-correct 28-byte `struct sockaddr_in6` in CMem for IPv6 or IPv4-mapped IPv6.

| Parameter | Description |
| --- | --- |
| `host` | IPv6 literal (`::`, `::1`, `2001:db8::1`) or dotted IPv4 (mapped to `::ffff:a.b.c.d`). |
| `port` | Port number 0..65535. |

**Returns:** Allocated 28-byte CMem (family byte zeroed if `host` could not be parsed).

### `net6SetIntOpt`

```up
func net6SetIntOpt(fd: int, level: int, opt: int, val: int) -> bool
```

Sets an integer socket option on `fd`.

### `net6ReadFamily`

```up
func net6ReadFamily(sa: CMem) -> int
```

Extracts the address family from a populated `sockaddr_storage` buffer (Linux or BSD/macOS).

### `net6FormatSockaddrHost`

```up
func net6FormatSockaddrHost(sa: CMem) -> str
```

Formats a `sockaddr_storage` buffer into an IPv4 or canonical IPv6 string (unmapping `::ffff:a.b.c.d` to IPv4).

### `net6ReadSockaddrPort`

```up
func net6ReadSockaddrPort(sa: CMem) -> int
```

Reads the big-endian port number (offset 2 in both `sockaddr_in` and `sockaddr_in6`).

### `net6ListenTcp`

```up
func net6ListenTcp(bindHost: str, port: int, backlog: int, dualStack: bool) -> int
```

Creates, configures (`SO_REUSEADDR`, optional dual-stack `IPV6_V6ONLY=0`), binds, and listens on a non-blocking IPv6 TCP socket.

| Parameter | Description |
| --- | --- |
| `bindHost` | IPv6 address such as `"::"` or `"::1"`. |
| `port` | Port number (0 selects an ephemeral port). |
| `backlog` | Listen queue length. |
| `dualStack` | When true (typical for `"::"`), clears `IPV6_V6ONLY` so both IPv4 and IPv6 clients connect. |

**Returns:** Listening fd (>= 0) or -1 on error.

### `net6LocalPort`

```up
func net6LocalPort(fd: int) -> int
```

Returns the bound local TCP/UDP port for either an `AF_INET` or `AF_INET6` socket descriptor.

### `net6PeerHost`

```up
func net6PeerHost(fd: int) -> str
```

Returns the remote peer IP string for either an `AF_INET` or `AF_INET6` connected socket descriptor.

### `net6PeerPort`

```up
func net6PeerPort(fd: int) -> int
```

Returns the remote peer port for either an `AF_INET` or `AF_INET6` connected socket descriptor.

### `net6ConnectTimeout`

```up
func net6ConnectTimeout(host: str, port: int, timeoutMs: int) -> int
```

Connects over `AF_INET6` with bounded non-blocking timeout (`poll` + `SO_ERROR`).

| Parameter | Description |
| --- | --- |
| `host` | Target IPv6 address (e.g. `"::1"` or `"2001:db8::1"`). |
| `port` | Target TCP port. |
| `timeoutMs` | Timeout in milliseconds. |

**Returns:** Connected blocking socket fd (>= 0) with `TCP_NODELAY`, or -1 on error/timeout.

### `net6UdpBind`

```up
func net6UdpBind(bindHost: str, port: int, dualStack: bool) -> int
```

Creates and binds an `AF_INET6` UDP socket (optionally dual-stack on `"::"`).

### `net6UdpSendTo`

```up
func net6UdpSendTo(fd: int, host: str, port: int, payload: str) -> int
```

Sends a UDP datagram over an `AF_INET6` (or dual-stack) socket to an IPv6 or IPv4 destination.

### `net6UdpRecvFrom`

```up
func net6UdpRecvFrom(fd: int, maxBytes: int) -> Net6UdpPacket
```

Receives one UDP datagram and decodes the sender's host and port from an `AF_INET6` / dual-stack socket.

### `net6LocalIpv6`

```up
func net6LocalIpv6() -> str
```

Detects the primary routable local IPv6 address via zero-packet UDP route lookup (returns `""` if no IPv6 route exists).

