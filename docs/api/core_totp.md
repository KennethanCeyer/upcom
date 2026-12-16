# Module `core.totp`

Source: `src/core/totp.up`

Optional RFC 6238 TOTP (Google Authenticator & KeePassXC/KeePassDX compatible) two-factor authentication with salted iterated recovery codes, monotonic anti-replay, constant-time verification, and exponential brute-force lockout.

## Classes

### `TotpRecoveryEntry`

```up
class TotpRecoveryEntry
```

One stored salted recovery code hash record (plaintext is never persisted).

#### Fields

| Field | Declaration |
| --- | --- |
| `id` | `id: str` |
| `saltHex` | `saltHex: str` |
| `hashHex` | `hashHex: str` |
| `usedAtMs` | `usedAtMs: int` |

#### `init`

```up
func init(id: str, saltHex: str, hashHex: str, usedAtMs: int)
```

Initializes a TotpRecoveryEntry.

| Parameter | Description |
| --- | --- |
| `id` | Unique recovery code identifier. |
| `saltHex` | 32-char hex random salt. |
| `hashHex` | 64-char hex stretched digest. |
| `usedAtMs` | Millisecond timestamp when consumed, or `0` if unused. |

### `TotpVerifyOutcome`

```up
class TotpVerifyOutcome
```

Outcome of a TOTP or recovery code verification attempt.

#### Fields

| Field | Declaration |
| --- | --- |
| `ok` | `ok: bool` |
| `method` | `method: str` |
| `locked` | `locked: bool` |
| `replayed` | `replayed: bool` |
| `retryAfterSec` | `retryAfterSec: int` |
| `remainingRecoveryCodes` | `remainingRecoveryCodes: int` |
| `err` | `err: str` |

#### `init`

```up
func init()
```

Initializes a default failed TotpVerifyOutcome.

### `TotpStore`

```up
class TotpStore
```

Persistent optional 2FA state stored under `~/.upcom/totp.json` (mode `0600`).

#### Fields

| Field | Declaration |
| --- | --- |
| `enabled` | `enabled: bool` |
| `secret` | `secret: str` |
| `issuer` | `issuer: str` |
| `account` | `account: str` |
| `label` | `label: str` |
| `lastUsedStep` | `lastUsedStep: int` |
| `enabledAtMs` | `enabledAtMs: int` |
| `pendingSecret` | `pendingSecret: str` |
| `pendingIssuer` | `pendingIssuer: str` |
| `pendingAccount` | `pendingAccount: str` |
| `pendingLabel` | `pendingLabel: str` |
| `pendingExpiresAtMs` | `pendingExpiresAtMs: int` |
| `failedAttempts` | `failedAttempts: int` |
| `lockedUntilMs` | `lockedUntilMs: int` |
| `recoveryCodes` | `recoveryCodes: List<TotpRecoveryEntry>` |

#### `init`

```up
func init()
```

Initializes a disabled empty TotpStore.

#### `remainingCodes`

```up
func remainingCodes() -> int
```

Counts unused single-use recovery codes remaining.

**Returns:** Count of unused recovery codes.

#### `lockoutRemainingSec`

```up
func lockoutRemainingSec(nowMs: int) -> int
```

Checks if verification is currently locked out at `nowMs`.

| Parameter | Description |
| --- | --- |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Remaining lockout seconds (`0` if not locked).

#### `recordFailure`

```up
func recordFailure(nowMs: int) -> int
```

Records a failed verification attempt and escalates lockout duration exponentially.

| Parameter | Description |
| --- | --- |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Remaining lockout seconds if lockout engaged, else `0`.

#### `clearFailures`

```up
func clearFailures()
```

Clears failed attempt strikes and lockout after a successful authentication.

#### `beginSetup`

```up
func beginSetup(issuer: str, account: str, label: str, nowMs: int) -> str
```

Starts two-step 2FA enrollment by generating a pending secret with a 10-minute TTL.

| Parameter | Description |
| --- | --- |
| `issuer` | Issuer label (e.g. `"upcom"`). |
| `account` | Account name. |
| `label` | Friendly authenticator name (e.g. `"KeePassXC"`). |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Provisioning `otpauth://` URI for Google Authenticator / KeePassXC.

#### `mintRecoveryCodes`

```up
func mintRecoveryCodes() -> List<str>
```

Replaces all stored recovery code hashes with 10 fresh single-use codes and returns the plaintext list once.

**Returns:** List of 10 plaintext recovery codes.

#### `checkTotpStep`

```up
func checkTotpStep(secretStr: str, codeSix: str, nowMs: int, minStep: int) -> int
```

Verifies a candidate 6-digit TOTP against `secretStr` at `nowMs` enforcing `step > minStep`.

| Parameter | Description |
| --- | --- |
| `secretStr` | Base32 secret. |
| `codeSix` | Cleaned 6-digit code string. |
| `nowMs` | Current millisecond timestamp. |
| `minStep` | Last accepted step (must be strictly exceeded). |

**Returns:** Matched step `>= 0`, `-2` if replayed, or `-1` if invalid.

#### `confirmSetup`

```up
func confirmSetup(rawCode: str, nowMs: int) -> List<str>
```

Confirms pending enrollment by verifying a live 6-digit TOTP code and returns 10 one-time recovery codes.

| Parameter | Description |
| --- | --- |
| `rawCode` | 6-digit code from authenticator app. |
| `nowMs` | Current millisecond timestamp. |

**Returns:** List of 10 plaintext recovery codes on success, or empty list on failure.

#### `verify`

```up
func verify(rawCode: str, nowMs: int, allowRecovery: bool) -> TotpVerifyOutcome
```

Verifies a live 6-digit TOTP code or (when `allowRecovery` is true) a single-use recovery code.

| Parameter | Description |
| --- | --- |
| `rawCode` | Candidate 6-digit TOTP or 16-char recovery code. |
| `nowMs` | Current millisecond timestamp. |
| `allowRecovery` | True to accept and consume a single-use recovery code. |

**Returns:** Detailed `TotpVerifyOutcome`.

#### `regenerateRecoveryCodes`

```up
func regenerateRecoveryCodes(totpCode: str, nowMs: int) -> List<str>
```

Regenerates 10 fresh recovery codes after verifying a live 6-digit TOTP code (recovery codes cannot mint new codes).

| Parameter | Description |
| --- | --- |
| `totpCode` | Live 6-digit TOTP code. |
| `nowMs` | Current millisecond timestamp. |

**Returns:** 10 fresh plaintext recovery codes, or empty list on auth failure.

#### `recoverAndDisable`

```up
func recoverAndDisable(recoveryCode: str, nowMs: int) -> TotpVerifyOutcome
```

Consumes a valid unused recovery code to safely disable 2FA when the authenticator device is lost.

| Parameter | Description |
| --- | --- |
| `recoveryCode` | Single-use recovery code. |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Verification outcome (`ok == true` when 2FA was safely disabled).

#### `disableWithCode`

```up
func disableWithCode(code: str, nowMs: int) -> TotpVerifyOutcome
```

Disables 2FA after verifying either a live TOTP code or an unused recovery code.

| Parameter | Description |
| --- | --- |
| `code` | Live TOTP code or unused recovery code. |
| `nowMs` | Current millisecond timestamp. |

**Returns:** Verification outcome (`ok == true` when disabled).

#### `disableUnchecked`

```up
func disableUnchecked()
```

Resets all 2FA secrets, pending setups, recovery codes, and failure strikes (for verified disable or break-glass CLI).

## Functions

### `totpLibcChmod`

```up
func totpLibcChmod(p: str, mode: int) -> int
```

Applies POSIX file permissions via libc `chmod(2)` for `0600` secret protection.

### `totpHexNibble`

```up
func totpHexNibble(b: int) -> int
```

Converts a lowercase or uppercase hex character byte into its 4-bit nibble (`0..15`), or `-1` if invalid.

| Parameter | Description |
| --- | --- |
| `b` | ASCII byte value. |

**Returns:** Nibble `0..15` or `-1`.

### `totpHexToBytes`

```up
func totpHexToBytes(hexStr: str) -> List<int>
```

Decodes a hex string into a list of raw byte values (`0..255`).

| Parameter | Description |
| --- | --- |
| `hexStr` | Even-length hexadecimal string. |

**Returns:** Byte list (empty if invalid).

### `totpBytesToHex`

```up
func totpBytesToHex(data: List<int>) -> str
```

Encodes a list of byte values (`0..255`) into a lowercase hexadecimal string.

| Parameter | Description |
| --- | --- |
| `data` | Raw bytes list. |

**Returns:** Lowercase hex string.

### `totpBase32Encode`

```up
func totpBase32Encode(data: List<int>) -> str
```

Encodes a list of raw bytes into an RFC 4648 Base32 string without padding.

| Parameter | Description |
| --- | --- |
| `data` | Raw bytes list (`0..255`). |

**Returns:** Uppercase Base32 string.

### `totpBase32Decode`

```up
func totpBase32Decode(input: str) -> List<int>
```

Decodes an RFC 4648 Base32 string (ignoring spaces, hyphens, case, and `=` padding) into raw bytes.

| Parameter | Description |
| --- | --- |
| `input` | Base32-encoded secret. |

**Returns:** Decoded byte list (empty on invalid character or empty input).

### `totpGenerateSecret`

```up
func totpGenerateSecret() -> str
```

Generates a fresh 160-bit CSPRNG Base32 TOTP secret compatible with Google Authenticator and KeePassXC.

**Returns:** 32-character uppercase Base32 secret.

### `totpFormatSecret`

```up
func totpFormatSecret(secret: str) -> str
```

Formats a Base32 secret into readable 4-character groups for manual entry.

| Parameter | Description |
| --- | --- |
| `secret` | Raw Base32 secret. |

**Returns:** Space-grouped Base32 string.

### `totpRotl32`

```up
func totpRotl32(x: int, n: int) -> int
```

Performs a 32-bit unsigned left rotation.

| Parameter | Description |
| --- | --- |
| `x` | 32-bit value. |
| `n` | Bit shift count (`1..31`). |

**Returns:** Rotated 32-bit unsigned integer.

### `totpSha1Bytes`

```up
func totpSha1Bytes(msg: List<int>) -> List<int>
```

Computes the RFC 3174 SHA-1 digest of raw byte list `msg` and returns the 20-byte digest list.

| Parameter | Description |
| --- | --- |
| `msg` | Input bytes (`0..255`). |

**Returns:** 20-byte SHA-1 digest list.

### `totpHmacSha1`

```up
func totpHmacSha1(keyBytes: List<int>, msgBytes: List<int>) -> List<int>
```

Computes RFC 2104 HMAC-SHA1 over raw key bytes and message bytes.

| Parameter | Description |
| --- | --- |
| `keyBytes` | Secret key bytes. |
| `msgBytes` | Message bytes. |

**Returns:** 20-byte HMAC-SHA1 tag.

### `totpComputeHotp`

```up
func totpComputeHotp(secretBase32: str, counter: int, digits: int) -> str
```

Computes an RFC 4226 HOTP code (SHA-1) for `secretBase32` and 64-bit `counter`.

| Parameter | Description |
| --- | --- |
| `secretBase32` | Base32 secret string. |
| `counter` | Monotonic counter value. |
| `digits` | Number of output digits (`6` or `8`). |

**Returns:** Zero-padded numeric OTP string, or empty string if secret is invalid.

### `totpGenerateCodeAt`

```up
func totpGenerateCodeAt(secretBase32: str, nowMs: int, digits: int, periodSec: int) -> str
```

Computes the current RFC 6238 TOTP code at millisecond timestamp `nowMs`.

| Parameter | Description |
| --- | --- |
| `secretBase32` | Base32 secret string. |
| `nowMs` | Unix timestamp in milliseconds. |
| `digits` | Number of digits (default 6). |
| `periodSec` | Time-step period in seconds (default 30). |

**Returns:** Zero-padded numeric TOTP string.

### `totpUrlEncode`

```up
func totpUrlEncode(raw: str) -> str
```

Percent-encodes unsafe characters for `otpauth://` URI labels and query parameters.

| Parameter | Description |
| --- | --- |
| `raw` | Raw label or parameter value. |

**Returns:** Percent-encoded string.

### `totpBuildOtpAuthUri`

```up
func totpBuildOtpAuthUri(issuer: str, account: str, secret: str) -> str
```

Builds a standard `otpauth://totp/...` provisioning URI compatible with Google Authenticator and KeePassXC.

| Parameter | Description |
| --- | --- |
| `issuer` | Application issuer name (e.g. `"upcom"`). |
| `account` | Account or host label. |
| `secret` | Base32 TOTP secret. |

**Returns:** Standard `otpauth://` URI string.

### `totpNormalizeRecoveryCode`

```up
func totpNormalizeRecoveryCode(raw: str) -> str
```

Normalizes a recovery code by uppercasing and removing spaces/hyphens.

| Parameter | Description |
| --- | --- |
| `raw` | Candidate recovery code. |

**Returns:** Normalized alphanumeric uppercase string.

### `totpGenerateRecoveryCodes`

```up
func totpGenerateRecoveryCodes(count: int) -> List<str>
```

Generates `count` high-entropy single-use recovery codes formatted as `XXXX-XXXX-XXXX-XXXX`.

| Parameter | Description |
| --- | --- |
| `count` | Number of recovery codes to generate (typically 10). |

**Returns:** List of plaintext recovery codes to display once.

### `totpHashRecoveryCode`

```up
func totpHashRecoveryCode(code: str, saltHex: str) -> str
```

Hashes a recovery code with a per-code random salt using iterated HMAC-SHA256 key stretching.

| Parameter | Description |
| --- | --- |
| `code` | Plaintext recovery code. |
| `saltHex` | 32-char hex random salt. |

**Returns:** 64-char hex stretched digest.

### `totpCleanSixDigits`

```up
func totpCleanSixDigits(raw: str) -> str
```

Checks whether a candidate string consists exclusively of 6 ASCII digits (ignoring spaces/hyphens).

| Parameter | Description |
| --- | --- |
| `raw` | Candidate input string. |

**Returns:** Cleaned 6-digit string, or empty string if not a 6-digit numeric code.

### `totpStoreToJson`

```up
func totpStoreToJson(st: TotpStore) -> str
```

Serializes a `TotpStore` to JSON string for `0600` persistence on disk.

| Parameter | Description |
| --- | --- |
| `st` | TotpStore instance. |

**Returns:** JSON string representation.

### `totpStoreFromJson`

```up
func totpStoreFromJson(raw: str) -> TotpStore
```

Parses a JSON string into a `TotpStore` instance.

| Parameter | Description |
| --- | --- |
| `raw` | JSON file content. |

**Returns:** Restored TotpStore (empty disabled store if invalid JSON).

### `totpLoadFile`

```up
func totpLoadFile(fp: str) -> TotpStore
```

Loads a `TotpStore` from `fp` (returns an empty disabled store when the file does not exist).

| Parameter | Description |
| --- | --- |
| `fp` | File path to `totp.json`. |

**Returns:** Loaded TotpStore.

### `totpSaveFile`

```up
func totpSaveFile(fp: str, st: TotpStore)
```

Atomically persists `st` to `fp` with owner-only `0600` permissions.

| Parameter | Description |
| --- | --- |
| `fp` | Target file path. |
| `st` | TotpStore to persist. |

