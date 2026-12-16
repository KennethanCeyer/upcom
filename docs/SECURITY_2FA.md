# Upcom Optional Two-Factor Authentication (2FA) & Recovery Guide

`upcom` provides **optional** RFC 6238 TOTP Two-Factor Authentication compatible with **Google Authenticator**, **KeePassXC**, **KeePassDX**, **KeePass 2**, and any standard TOTP app, protecting Mobile Web Bridge sessions and operator actions with zero central servers.

![Upcom Mobile Web UI Optional 2FA Verification](./images/upcom-2fa-web-flow.png)

---

## Security Properties

- **Optional by default**: Existing join-code workflows remain unchanged unless you explicitly enroll 2FA with `upcom 2fa setup`.
- **Standard RFC 6238 / RFC 4226 TOTP**: 160-bit CSPRNG secret, SHA-1, 6 digits, 30 second window, standard `otpauth://totp/...` URI for instant import into **Google Authenticator** or **KeePassXC**.
- **Owner-only persistence**: Stored at `~/.upcom/totp.json` with `0600` POSIX permissions.
- **No plaintext recovery codes**: Generates 10 single-use recovery codes (`XXXX-XXXX-XXXX-XXXX`, 64-bit CSPRNG each), hashed with per-code 128-bit random salts and 2,048 rounds of HMAC-SHA256. Plaintext codes are shown **once only** on activation or rotation.
- **Monotonic anti-replay**: Tracks `lastUsedStep` and rejects any reused TOTP code even within the same 30 second period.
- **Constant-time verification & exponential lockout**: Uses `crypto.constEq`, scans all unused recovery codes in constant work, and enforces exponential lockout after 5 consecutive failures (`60s -> 120s -> ... -> 900s`, returning HTTP `429` on the Mobile Web Bridge).

---

## Step-by-Step Setup

### 1. Start Enrollment (Google Authenticator / KeePassXC)

```bash
upcom 2fa setup --account studio-mac --label KeePassXC
```

Copy either the printed `otpauth://totp/...` URI (paste directly into KeePassXC / KeePassDX TOTP setup) or the grouped Base32 `secret` key into Google Authenticator.

### 2. Confirm With a Live 6 Digit Code & Save Recovery Codes

```bash
upcom 2fa confirm 123456
```

`upcom` verifies the live 6 digit code, enables 2FA, and prints **10 single-use recovery codes** once. Save them immediately into KeePassXC or an offline backup.

### 3. Host With 2FA Enforcement

Once enabled, `upcom host` automatically enforces 2FA on the Mobile Web Bridge (`POST /api/auth`). You can also pass explicit flags:

```bash
# Require 2FA explicitly (fails cleanly if 2FA is not yet configured)
upcom host --2fa

# Temporarily host an open LAN session without 2FA
upcom host --no-2fa
```

When a browser opens the `mobile web` link, the UI queries `GET /api/2fa/status` and automatically displays the **2FA / Recovery code** field alongside the join code.

---

## Recovery & Management Commands

| Command | Purpose |
| --- | --- |
| `upcom 2fa status` | Show 2FA state, label, account, remaining recovery codes, and active lockout timer |
| `upcom 2fa verify <code\|recovery>` | Test a live 6 digit TOTP or consume a single-use recovery code |
| `upcom 2fa regen <6 digit-totp>` | Rotate all 10 recovery codes (requires live TOTP; invalidates old codes) |
| `upcom 2fa recover <recovery-code>` | Consume a single-use recovery code to verify identity |
| `upcom 2fa recover <recovery-code> --disable` | Consume a single-use recovery code to safely disable lost 2FA so you can re-enroll a new device |
| `upcom 2fa disable <code\|recovery>` | Disable 2FA after verifying a valid TOTP or recovery code |
| `upcom 2fa reset --break-glass --confirm RESET_2FA` | Local-only break-glass reset if **both** authenticator and all 10 recovery codes are lost |
