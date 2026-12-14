# Protocol and Security Specification

`upcom` connects peers directly without a central relay server while blocking port scanners, passive sniffers, and active [man-in-the-middle](https://en.wikipedia.org/wiki/Man-in-the-middle_attack) attackers from reading, forging, or replaying traffic.

## 1. Join Code Format

A join code encodes the host IPv4 endpoint, port, feature flags, an 80-bit [CSPRNG](https://en.wikipedia.org/wiki/Cryptographically_secure_pseudorandom_number_generator) room secret, and a [CRC-8](https://en.wikipedia.org/wiki/Cyclic_redundancy_check) integrity checksum into a single case-insensitive [Crockford Base32](https://en.wikipedia.org/wiki/Base32#Crockford%27s_Base32) string grouped in four-character blocks.

### Binary Payload Layout

| Field | Size | Details |
| --- | --- | --- |
| Header byte | 1 byte | `(version:3 << 5) \| (ipMode:2 << 3) \| (flags:3)` with `version = 1` |
| IPv4 octets | 0, 2, 3, or 4 bytes | `mode 0`: `127.0.0.1` (0 B), `mode 1`: `192.168.x.y` (2 B), `mode 2`: `10.x.y.z` (3 B), `mode 3`: arbitrary `a.b.c.d` (4 B) |
| Port | 2 bytes | Big-endian unsigned 16-bit TCP port (`1..65535`) |
| Room secret | 10 bytes | 80-bit cryptographically random key material from `crypto.randomHex(10)` |
| Checksum | 1 byte | [CRC-8](https://en.wikipedia.org/wiki/Cyclic_redundancy_check) (`poly = 0x07`) over all preceding bytes |

### Typo-Tolerant Decoding

Before decoding, `codeDecode` strips whitespace and hyphens, folds lowercase letters to uppercase, maps `O` to `0`, and maps `I` and `L` to `1`. Any checksum mismatch is rejected immediately before opening a network socket.

## 2. Master Key Derivation and Zero-Banner Knock

Both sides derive a 256-bit master room key via [SHA-256](https://en.wikipedia.org/wiki/SHA-2) from the embedded 80-bit secret and any optional `--pass` passphrase:

```text
roomKey = SHA256("upcom-v1-room|" || secretHex || "|" || passphrase)
```

### Client-First Silent-Drop Handshake

1. When a TCP connection arrives, the host transmits **zero bytes** and waits under a short handshake timeout (default 2 seconds). Unauthenticated port scanners probing for HTTP, SSH, or protocol banners receive complete silence and an immediate socket close.
2. The joining client generates a fresh 128-bit random `clientNonce` (`32` hex characters), computes `knockTag = HMAC-SHA256(roomKey, "upcom-v1-c2s-knock|" || clientNonce || "|" || peerName)` using [HMAC-SHA256](https://en.wikipedia.org/wiki/HMAC), and sends:
   ```text
   K|<clientNonce>|<peerName>|<knockTag>\n
   ```
3. The host checks the per-IP strike limiter and verifies `knockTag` in [constant time](https://en.wikipedia.org/wiki/Timing_attack) (`crypto.constEq`). Any malformed line or invalid tag increments the IP strike counter and silently closes the socket with zero error text.
4. On valid authentication, the host clears the IP strike record, assigns a disambiguated peer handle (`assignedPeer`), generates a fresh 128-bit `serverNonce`, computes `welcomeTag = HMAC-SHA256(roomKey, "upcom-v1-s2c-welcome|" || clientNonce || "|" || serverNonce || "|" || assignedPeer)`, and replies:
   ```text
   W|<serverNonce>|<assignedPeer>|<hostPeer>|<welcomeTag>\n
   ```
5. The client verifies `welcomeTag` in constant time before accepting the session, preventing rogue-host spoofing.

## 3. Directional AEAD Framing and Anti-Replay

Both sides derive independent directional session keys from `roomKey` and both ephemeral handshake nonces:

```text
c2sKey = SHA256("upcom-v1-c2s|" || roomKey || "|" || clientNonce || "|" || serverNonce)
s2cKey = SHA256("upcom-v1-s2c|" || roomKey || "|" || clientNonce || "|" || serverNonce)
```

Every application envelope is serialized to JSON and sealed with Encrypt-then-MAC [AEAD](https://en.wikipedia.org/wiki/Authenticated_encryption) ([ChaCha20](https://en.wikipedia.org/wiki/Salsa20#ChaCha_variant) + [HMAC-SHA256](https://en.wikipedia.org/wiki/HMAC), `crypto.aeadSeal`):

- Encryption subkey: `kEnc = SHA256("enc|" || dirKey)`
- Authentication subkey: `kMac = SHA256("mac|" || dirKey)`
- Nonce: `<dir>:<seq>` where `<seq>` starts at `1` and increments strictly monotonically per frame.
- Associated data: `upcom-v1-env|<seq>`
- Wire frame: `E|<seq>:<tag64><ciphertextHex>\n`

On receipt, `E2eeSession.openHex` rejects any sequence number less than or equal to the last accepted `recvSeq` to block [replay attacks](https://en.wikipedia.org/wiki/Replay_attack) and verifies the 32-byte HMAC-SHA256 tag in constant time before decrypting. Any tampered, truncated, or replayed frame immediately terminates the peer connection.

## 4. Authenticated UDP Reachability Probes

The host UDP socket silently ignores every unauthenticated datagram. A valid client sends `UP1|<nonce>|<HMAC(roomKey, "upcom-v1-udp-probe|" || nonce)>`, and only a matching probe receives the signed reply `UPR|<nonce>|<HMAC(roomKey, "upcom-v1-udp-reply|" || nonce)>`.

## 5. Binary-Safe File Transfer Integrity

Files are read via `file.readHex` so arbitrary binary payloads (including `0x00` bytes) never truncate. The sender transmits a `file_meta` envelope carrying the sanitized basename, byte size, chunk count, and [SHA-256](https://en.wikipedia.org/wiki/SHA-2) digest of the payload, followed by encrypted `file_chunk` envelopes. The receiver strips path separators and leading dots to block [path traversal](https://en.wikipedia.org/wiki/Directory_traversal_attack), verifies both exact byte size and SHA-256 digest in constant time, and writes the verified bytes via `file.writeHex`.

See [Command Reference](./COMMANDS.md) for how these protocol layers map to CLI and interactive chat commands.
