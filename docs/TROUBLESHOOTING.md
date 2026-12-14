# Troubleshooting, Firewalls, and Cross-Platform Guide

Because `upcom` connects peers directly without a central relay server, local firewalls or strict router [NAT](https://en.wikipedia.org/wiki/Network_address_translation) rules can occasionally block inbound packets to the host port. Run `upcom doctor` first to identify the exact issue quickly.

![Firewall diagnostics and fallback demo](./assets/demo_fallback_dark.svg#gh-dark-mode-only)
![Firewall diagnostics and fallback demo](./assets/demo_fallback_light.svg#gh-light-mode-only)

## Diagnosing Connectivity

Run `upcom doctor` on the host machine to confirm local IPv4 discovery, TCP listener binding, UDP probe binding, and clipboard backend detection:

```bash
upcom doctor
```

From a joining machine, pass the join code to run a bounded TCP reachability test:

```bash
upcom doctor 461B-78A9-3T9P-8A75-GGSZ-B2G
```

## Firewall Rules by Operating System

If both machines are on the same LAN or Wi-Fi network and `upcom join` times out, allow the host port on the host machine:

- **Linux (UFW):**
  ```bash
  sudo ufw allow <port>/tcp
  sudo ufw allow <port>/udp
  ```
- **macOS:** Open `System Settings > Network > Firewall`, allow incoming connections for `upcom`, or host on a fixed port with `upcom host --port 41234`.
- **Windows (PowerShell as Administrator):**
  ```powershell
  netsh advfirewall firewall add rule name=upcom dir=in action=allow protocol=TCP localport=<port>
  ```
- **WSL2 on Windows:** WSL2 runs behind a virtual switch. To accept connections from other LAN machines or phones, run the native Windows binary (`dist/upcom.exe`) directly on Windows or forward the port from Windows to WSL2 with `netsh interface portproxy`.

## Router NAT and Remote Networks

When connecting across separate home or office networks without opening router ports:

1. **Tailscale or WireGuard (recommended):** Start the host using your mesh VPN IPv4 address so the generated join code points directly to the encrypted tunnel:
   ```bash
   upcom host --ip 100.64.0.1 --port 41234 --web
   ```
2. **Router port forwarding:** Forward TCP and UDP port `P` on your router to the host LAN IPv4 address (`192.168.0.10`), then pass your WAN IPv4 and an optional passphrase via `upcom host --ip <wan-ip> --port P --pass <secret>`.
3. **[SSH tunnel](https://en.wikipedia.org/wiki/Tunneling_protocol#Secure_Shell_tunneling) fallback:** If you have SSH access to the host machine, bind locally (`upcom host --bind 127.0.0.1 --ip 127.0.0.1 --port 41234`), forward the port from your laptop, and join:
   ```bash
   ssh -N -L 41234:127.0.0.1:41234 user@192.168.0.10
   upcom join <CODE>
   ```

## Clipboard Backends

`upcom` automatically selects the best available local clipboard backend:

- **macOS:** `pbcopy` and `pbpaste`
- **Windows and WSL:** `clip.exe` and PowerShell `Get-Clipboard`
- **Linux Wayland:** `wl-copy` and `wl-paste`
- **Linux X11:** `xclip` or `xsel`
- **Headless or SSH sessions:** [ANSI OSC 52](https://en.wikipedia.org/wiki/ANSI_escape_code) escape sequence fallback
- **iOS and Android browsers:** Web Clipboard API inside the `--web` mobile UI

## Mobile Web UI Tips (iOS and Android)

- Open the `mobile web` URL printed by `upcom host --web` on your phone while connected to the same Wi-Fi or Tailscale network.
- The `#code=...` [URL fragment](https://en.wikipedia.org/wiki/URI_fragment) pre-fills the join code locally without sending it in HTTP request paths.
- Tap any peer pill (`@all`, `@studio-mac`, `@agent-linux`) at the top of the screen to target a specific computer or AI agent.
- Tap the attachment icon to upload any binary file, or tap **Download** on received files to save them directly to your device.
