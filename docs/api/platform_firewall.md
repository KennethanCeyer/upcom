# Module `platform.firewall`

Source: `src/platform/firewall.up`

Network reachability diagnostics and minimalist OS-specific firewall and NAT fallback advisor.

## Classes

### `DoctorReport`

```up
class DoctorReport
```

Diagnostic snapshot produced by `upcom doctor`.

#### Fields

| Field | Declaration |
| --- | --- |
| `localIp` | `localIp: str` |
| `localIpv6` | `localIpv6: str` |
| `tcpBindOk` | `tcpBindOk: bool` |
| `ipv6BindOk` | `ipv6BindOk: bool` |
| `udpBindOk` | `udpBindOk: bool` |
| `clipBackend` | `clipBackend: str` |
| `targetChecked` | `targetChecked: bool` |
| `targetHost` | `targetHost: str` |
| `targetPort` | `targetPort: int` |
| `targetReachable` | `targetReachable: bool` |
| `notes` | `notes: List<str>` |

#### `init`

```up
func init()
```

Initializes a DoctorReport with defaults.

## Functions

### `fwAllowCommand`

```up
func fwAllowCommand(platformName: str, port: int) -> str
```

Returns a concise single-line OS firewall allow command for `port`.

| Parameter | Description |
| --- | --- |
| `platformName` | Platform string such as `"linux"`, `"darwin"`, or `"windows"`. |
| `port` | TCP/UDP port number. |

**Returns:** One-line allow command string.

### `fwFallbackSteps`

```up
func fwFallbackSteps(host: str, port: int, errKind: str) -> List<str>
```

Produces concise, progressive 3-step fallback guidance when a direct join fails behind a firewall or NAT.

| Parameter | Description |
| --- | --- |
| `host` | Target host IPv4 address. |
| `port` | Target TCP port. |
| `errKind` | Error category (`"code"`, `"connect"`, `"auth"`). |

**Returns:** Ordered list of short actionable lines.

### `fwRunDoctor`

```up
func fwRunDoctor(optionalCode: str, timeoutMs: int) -> DoctorReport
```

Runs a fast local and optional remote reachability diagnostic check.

| Parameter | Description |
| --- | --- |
| `optionalCode` | Optional join code to probe for TCP reachability. |
| `timeoutMs` | Probe timeout in milliseconds. |

**Returns:** Populated DoctorReport.

