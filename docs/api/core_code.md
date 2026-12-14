# Module `core.code`

Source: `src/core/code.up`

Zero-server Short Friendly Code codec encoding IPv4 endpoint, port, flags, 80-bit CSPRNG room secret, and CRC-8 checksum in Crockford Base32.

## Classes

### `JoinCode`

```up
class JoinCode
```

Decoded peer endpoint and room secret parsed from a Short Friendly Code.

#### Fields

| Field | Declaration |
| --- | --- |
| `valid` | `valid: bool` |
| `err` | `err: str` |
| `version` | `version: int` |
| `ipMode` | `ipMode: int` |
| `flags` | `flags: int` |
| `host` | `host: str` |
| `port` | `port: int` |
| `secretHex` | `secretHex: str` |
| `webEnabled` | `webEnabled: bool` |
| `wanHint` | `wanHint: bool` |
| `hasPassphrase` | `hasPassphrase: bool` |

#### `init`

```up
func init()
```

Initializes a JoinCode record with defaults.

## Functions

### `codeCrc8`

```up
func codeCrc8(data: list<int>) -> int
```

Computes CRC-8 (polynomial 0x07) over a list of byte values (0..255).

| Parameter | Description |
| --- | --- |
| `data` | Byte values to checksum. |

**Returns:** 8-bit checksum in range 0..255.

### `codeParseIpv4`

```up
func codeParseIpv4(ip: str) -> list<int>
```

Parses a dotted IPv4 address into four integer octets, or empty list if invalid.

| Parameter | Description |
| --- | --- |
| `ip` | Dotted IPv4 string such as `192.168.1.24`. |

**Returns:** Four octets `[a, b, c, d]` or empty list on parse error.

### `codeB32Char`

```up
func codeB32Char(v: int) -> int
```

Maps a 5-bit value (0..31) to its Crockford Base32 character byte.

| Parameter | Description |
| --- | --- |
| `v` | 5-bit integer index. |

**Returns:** ASCII character code.

### `codeB32Val`

```up
func codeB32Val(b: int) -> int
```

Maps a Crockford Base32 character (case-insensitive, typo-tolerant O->0, I/L->1) to 0..31, or -1 if invalid.

| Parameter | Description |
| --- | --- |
| `b` | ASCII character byte. |

**Returns:** 5-bit value 0..31, or -1 on invalid character.

### `codeHexNibble`

```up
func codeHexNibble(b: int) -> int
```

Converts a lowercase/uppercase hex digit byte to 0..15, or -1 if invalid.

| Parameter | Description |
| --- | --- |
| `b` | ASCII byte. |

**Returns:** Nibble value 0..15 or -1.

### `codeBytesToHex`

```up
func codeBytesToHex(data: list<int>) -> str
```

Encodes raw bytes (0..255) into lowercase hexadecimal string.

| Parameter | Description |
| --- | --- |
| `data` | Byte list. |

**Returns:** Lowercase hex string of length `2 * len(data)`.

### `codeHexToBytes`

```up
func codeHexToBytes(hex: str) -> list<int>
```

Decodes a hexadecimal string into a byte list, returning empty list on invalid input.

| Parameter | Description |
| --- | --- |
| `hex` | Hex string of even length. |

**Returns:** Decoded bytes 0..255.

### `codeB32EncodeGrouped`

```up
func codeB32EncodeGrouped(raw: list<int>) -> str
```

Encodes a byte list to Crockford Base32 formatted in 4-character hyphenated groups.

| Parameter | Description |
| --- | --- |
| `raw` | Raw bytes to encode. |

**Returns:** Hyphenated Crockford Base32 string.

### `codeB32Decode`

```up
func codeB32Decode(text: str) -> list<int>
```

Decodes a hyphenated or spaced Crockford Base32 string into raw bytes.

| Parameter | Description |
| --- | --- |
| `text` | User-entered code string. |

**Returns:** Decoded byte list (empty on invalid characters).

### `codeEncode`

```up
func codeEncode(host: str, port: int, secretHex: str, webEnabled: bool, wanHint: bool, hasPassphrase: bool) -> str
```

Encodes an IPv4 host, port, flags, and 10-byte (80-bit) secret hex into a zero-server Short Friendly Code.

| Parameter | Description |
| --- | --- |
| `host` | Dotted IPv4 address. |
| `port` | TCP port in range 1..65535. |
| `secretHex` | 20-char hex string (80-bit CSPRNG secret); generated automatically if empty. |
| `webEnabled` | True when mobile Web UI bridge is active. |
| `wanHint` | True when address is a public/router WAN IP. |
| `hasPassphrase` | True when an additional passphrase is required. |

**Returns:** Hyphenated Crockford Base32 join code, or empty string on invalid arguments.

### `codeDecode`

```up
func codeDecode(codeStr: str) -> JoinCode
```

Decodes and validates a Short Friendly Code into a JoinCode structure.

| Parameter | Description |
| --- | --- |
| `codeStr` | User-entered friendly code (case-insensitive, spaces/hyphens ignored). |

**Returns:** Decoded JoinCode with `valid=true` or descriptive `err`.

