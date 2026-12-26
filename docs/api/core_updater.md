# Module `core.updater`

Source: `src/core/updater.up`

Self-upgrade command (`upcom upgrade`) and non-intrusive cached update notifications.

## Classes

### `UpdReleaseInfo`

```up
class UpdReleaseInfo
```

Parsed release metadata resolved from GitHub Releases JSON.

#### Fields

| Field | Declaration |
| --- | --- |
| `ok` | `ok: bool` |
| `tag` | `tag: str` |
| `version` | `version: str` |
| `releaseUrl` | `releaseUrl: str` |
| `assetName` | `assetName: str` |
| `assetUrl` | `assetUrl: str` |
| `checksumsUrl` | `checksumsUrl: str` |
| `err` | `err: str` |

#### `init`

```up
func init()
```

Creates an empty release metadata result.

### `UpdCacheState`

```up
class UpdCacheState
```

Cached update-check status stored on disk to avoid redundant network requests.

#### Fields

| Field | Declaration |
| --- | --- |
| `valid` | `valid: bool` |
| `checkedAt` | `checkedAt: int` |
| `latest` | `latest: str` |
| `tag` | `tag: str` |
| `releaseUrl` | `releaseUrl: str` |

#### `init`

```up
func init()
```

Creates an empty update-check cache state.

## Functions

### `updShellQuote`

```up
func updShellQuote(s: str) -> str
```

Safely quotes a shell argument for the current operating system.

### `updIsDigits`

```up
func updIsDigits(s: str) -> bool
```

Returns true when every byte in `s` is an ASCII decimal digit.

### `updNormalizeVersion`

```up
func updNormalizeVersion(raw: str) -> str
```

Trims whitespace and strips a leading `v` or `V` prefix from a version string.

### `updIsValidSemver`

```up
func updIsValidSemver(raw: str) -> bool
```

Validates whether `raw` is a `major.minor.patch` SemVer string with optional `-prerelease`.

### `updParseSemverParts`

```up
func updParseSemverParts(raw: str) -> List<int>
```

Parses a valid SemVer string into `[major, minor, patch, isPrerelease]`.

### `updCompareSemver`

```up
func updCompareSemver(a: str, b: str) -> int
```

Compares two SemVer strings, returning `-1`, `0`, or `1`.

### `updNormalizeOs`

```up
func updNormalizeOs(raw: str) -> str
```

Normalizes OS names to release asset naming (`linux`, `darwin`, `windows`).

### `updNormalizeArch`

```up
func updNormalizeArch(osName: str, raw: str) -> str
```

Normalizes CPU architecture names for release assets.

### `updDetectOs`

```up
func updDetectOs() -> str
```

Detects the host OS (honoring `UPCOM_TEST_OS` override).

### `updDetectArch`

```up
func updDetectArch(osName: str) -> str
```

Detects the host CPU architecture (honoring `UPCOM_TEST_ARCH` override).

### `updAssetName`

```up
func updAssetName(tag: str, osName: str, archName: str) -> str
```

Returns the expected release tarball filename for `tag`, `osName`, and `archName`.

### `updBinName`

```up
func updBinName(osName: str) -> str
```

Returns the executable filename for `osName`.

### `updHomeDir`

```up
func updHomeDir() -> str
```

Resolves the current user's home directory across POSIX and Windows.

### `updCacheFilePath`

```up
func updCacheFilePath() -> str
```

Returns the path to upcom's update-check cache file.

### `updInstallDir`

```up
func updInstallDir() -> str
```

Returns the target binary installation directory.

### `updRepoSlug`

```up
func updRepoSlug() -> str
```

Returns the GitHub `owner/repo` slug used for release checks.

### `updReleasesApiUrl`

```up
func updReleasesApiUrl() -> str
```

Returns the GitHub Releases API endpoint URL.

### `updTtlSecs`

```up
func updTtlSecs() -> int
```

Returns the update-check cache TTL in seconds.

### `updIsTruthy`

```up
func updIsTruthy(val: str) -> bool
```

Evaluates common truthy environment variable values.

### `updIsCliTag`

```up
func updIsCliTag(tag: str) -> bool
```

Returns true when `tag` matches a CLI release tag (`vX.Y.Z`).

### `updJsonStr`

```up
func updJsonStr(obj: Json, key: str) -> str
```

Reads a string field from a JSON object, returning `""` if absent.

### `updJsonBool`

```up
func updJsonBool(obj: Json, key: str) -> bool
```

Reads a boolean field from a JSON object, returning `false` if absent.

### `updJsonInt`

```up
func updJsonInt(obj: Json, key: str) -> int
```

Reads an integer field from a JSON object, returning `0` if absent.

### `updExtractReleaseFromObj`

```up
func updExtractReleaseFromObj(obj: Json, osName: str, archName: str) -> UpdReleaseInfo
```

Extracts release metadata and matching asset URLs from a GitHub release JSON object.

### `updParseReleasesJson`

```up
func updParseReleasesJson(rawJson: str, targetVersion: str, osName: str, archName: str, includePre: bool) -> UpdReleaseInfo
```

Parses GitHub Releases JSON (array or single object) and selects the target or latest CLI release.

### `updParseSha256Line`

```up
func updParseSha256Line(rawLine: str, filename: str) -> str
```

Parses one line of `SHA256SUMS.txt` and returns the hex digest if it matches `filename`.

### `updParseSha256Sums`

```up
func updParseSha256Sums(text: str, filename: str) -> str
```

Finds the expected SHA256 digest for `filename` inside a `SHA256SUMS.txt` body.

### `updExtractHex64`

```up
func updExtractHex64(raw: str) -> str
```

Computes the lowercase hex SHA256 digest of a file using platform tools.
Parses a 64-character hex SHA256 digest from tool output.

### `updComputeFileSha256`

```up
func updComputeFileSha256(filePath: str) -> str
```

Computes the lowercase hex SHA256 digest of a file using native `crypto.sha256File`.

### `updLoadCache`

```up
func updLoadCache(cachePath: str) -> UpdCacheState
```

Loads the cached update-check state from `cachePath`.

### `updSaveCache`

```up
func updSaveCache(cachePath: str, st: UpdCacheState) -> bool
```

Persists the update-check cache state to `cachePath`.

### `updShouldSkipAutoCheck`

```up
func updShouldSkipAutoCheck(args: List<str>, isTty: bool) -> bool
```

Returns true when automatic update notifications must be suppressed.

### `updFormatNotice`

```up
func updFormatNotice(currentVer: str, latestVer: str) -> str
```

Formats the compact stderr notice shown when a newer upcom release is available.

### `updFetchText`

```up
func updFetchText(url: str) -> str
```

Fetches UTF-8 text from an HTTP(S) URL, local file path, or test mock override.

### `updCopyFile`

```up
func updCopyFile(srcPath: str, destPath: str) -> bool
```

Copies a binary-safe local file from `srcPath` to `destPath`.

### `updDownloadFile`

```up
func updDownloadFile(url: str, destPath: str) -> bool
```

Downloads an artifact from `url` (or copies a `file://` local artifact) to `destPath`.

### `updRefreshCacheSync`

```up
func updRefreshCacheSync(cachePath: str, nowSec: int) -> UpdCacheState
```

Synchronously refreshes the release cache file and returns the updated state.

### `updSpawnBackgroundCheck`

```up
func updSpawnBackgroundCheck()
```

Triggers a non-blocking detached background refresh of the update-check cache.

### `updMaybeNotify`

```up
func updMaybeNotify(args: List<str>) -> bool
```

Checks the cached latest release and prints a non-intrusive stderr notice if an update exists.

### `updRemoveTree`

```up
func updRemoveTree(dirPath: str)
```

Recursively removes a temporary directory tree.

### `updSafeArchiveEntry`

```up
func updSafeArchiveEntry(rawEntry: str) -> str
```

Validates and normalizes an archive member path, rejecting absolute paths and `..` traversal.

### `updExtractArchive`

```up
func updExtractArchive(archivePath: str, destDir: str) -> bool
```

Extracts a `.tar.gz` or `.zip` release archive into `destDir` using native `compress`.

### `updLocateExtractedBin`

```up
func updLocateExtractedBin(extractDir: str, osName: str) -> str
```

Searches an extracted archive directory for the `upcom` executable.

### `updAtomicInstallBin`

```up
func updAtomicInstallBin(srcBin: str, installDir: str, osName: str) -> str
```

Atomically replaces the installed `upcom` binary in `installDir`.

### `updBuildFromSource`

```up
func updBuildFromSource(targetTag: str, installDir: str, osName: str) -> str
```

Builds `upcom` from source using `git` and `up build`, cloning sibling `uplift` if needed.

### `updPrintHelp`

```up
func updPrintHelp()
```

Prints concise help text for `upcom upgrade`.

### `updFormatJsonReport`

```up
func updFormatJsonReport(currentVer: str, rel: UpdReleaseInfo, updateAvail: bool, action: str, destPath: str) -> str
```

Serializes an upgrade check or execution result as JSON.

### `updCmdUpgrade`

```up
func updCmdUpgrade(args: List<str>) -> int
```

Runs the `upcom upgrade` subcommand (with arguments starting after `upgrade`).

