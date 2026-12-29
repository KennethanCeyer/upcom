# Upgrading & Automatic Update Checks (`upcom`)

`upcom` ships with a built-in `upcom upgrade` command and a non-intrusive, 24-hour cached update check so upgrading takes a single command.

<p align="center">
  <img src="./assets/upgrade-demo.svg" width="820" alt="upcom auto-update notice and upgrade demo" />
</p>

## Quick Commands

```bash
# Check if a newer release is available (no files modified)
upcom upgrade --check

# Preview download URL and destination path without writing
upcom upgrade --dry-run

# Upgrade in place (downloads prebuilt release + verifies SHA256SUMS.txt)
upcom upgrade

# Install or switch to a specific version
upcom upgrade --version 0.2.0

# Build from source using standalone `up v0.5.14` (`up build`, automatically fetches sibling `uplift`)
upcom upgrade --from-source

# Machine-readable JSON output
upcom upgrade --check --json
```

## How Automatic Update Checks Work

`upcom` caches the latest release metadata in `~/.config/upcom/update-check.json` (24-hour TTL):

- **Zero startup overhead**: fresh cache checks make zero network calls; expired caches refresh asynchronously in the background.
- **Safe for MCP, scripts, and CI**: notices are printed only to `stderr` on interactive TTY sessions and are completely suppressed during:
  - `upcom mcp` (stdio JSON-RPC stays 100% clean)
  - `upcom code`, `upcom version`, `upcom help`, `upcom upgrade`, or `--json`
  - non-TTY pipes and CI environments (`CI`, `GITHUB_ACTIONS`)

## Environment Variables

| Variable | Description |
| --- | --- |
| `UPCOM_NO_UPDATE_CHECK=1` | Disable automatic update notifications for `upcom`. |
| `UP_NO_UPDATE_CHECK=1` | Disable automatic update notifications across all UP CLI tools (`upcom`, `upped`, `termrec`). |
| `UPCOM_UPDATE_CHECK_TTL_SECS` | Override cache TTL in seconds (default: `86400` = 24 hours). |
| `UPCOM_INSTALL_DIR` | Override target binary install directory (default: `~/.local/bin`). |
| `UPCOM_VERSION` | Pin a release version when running `install.sh`. |

## Installer Script (`install.sh`)

`install.sh` now downloads a SHA256-verified prebuilt release binary first and automatically falls back to building from source (`--from-source`) when needed:

```bash
curl -fsSL https://raw.githubusercontent.com/KennethanCeyer/upcom/main/install.sh | sh
```
