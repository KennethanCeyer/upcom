# Troubleshooting, Firewalls, and Cross-Platform Guide

Because `upcom` connects peers directly without a central relay server, local firewalls or strict router NAT policies can occasionally block inbound packets to the host port. Use `upcom doctor` to identify the exact failure mode quickly.

## Diagnosing Connectivity

Run `upcom doctor` on the host to verify local IPv4 discovery, TCP listener binding, UDP probe binding, and clipboard backend detection:

```bash
upcom doctor
```

From a joining machine, pass the join code to check bounded TCP reachability:

```bash
upcom doctor 4650-YW2D-0ATQ-D8N1-V6FF-A1R
```

## Firewall Rules by Operating System

If both machines are on the same LAN or Wi-Fi network and `upcom join` times out, allow the host port on the host machine:

- **Linux (UFW):**
  ```bash
  sudo ufw allow <port>/tcp
  sudo ufw allow <port>/udp
  ```
- **macOS:** Open `System Settings > Network > Firewall`, enable incoming connections for `upcom`, or bind on a fixed port with `--port 41234`.
- **Windows (PowerShell as Administrator):**
  ```powershell
  netsh advfirewall firewall add rule name=upcom dir=in action=allow protocol=TCP localport=<port>
  ```
- **WSL2 on Windows:** WSL2 runs behind a virtual switch. To accept connections from other LAN machines or phones, either run the native Windows binary (`dist/upcom.exe`) directly on Windows or forward the port from Windows to WSL2 with `netsh interface portproxy`.

## Router NAT and Remote Networks

When connecting across different networks without opening router ports:

1. **Tailscale or WireGuard (recommended):** Start the host using your mesh VPN IPv4 address so the generated join code points directly to the encrypted tunnel:
   ```bash
   upcom host --ip 100.x.y.z --port 41234 --web
   ```
2. **Router port forwarding:** Forward TCP and UDP port `P` on your router to the host LAN IPv4 address, then pass your WAN IPv4 via `upcom host --ip <wan-ip> --port P`.
3. **SSH local tunnel fallback:** If you have SSH access to the host machine, forward the port locally and connect via loopback:
   ```bash
   ssh -N -L 41234:127.0.0.1:41234 <user>@<host>
   ```

## Clipboard Backends

`upcom` automatically selects the best local clipboard backend:

- **macOS:** `pbcopy` and `pbpaste`
- **Windows and WSL:** `clip.exe` and PowerShell `Get-Clipboard`
- **Linux Wayland:** `wl-copy` and `wl-paste`
- **Linux X11:** `xclip` or `xsel`
- **Headless or SSH sessions:** OSC 52 terminal escape sequence fallback
- **iOS and Android browsers:** Web Clipboard API inside the `--web` mobile UI

## Mobile Web UI Tips (iOS and Android)

- Open the `mobile web` URL printed by `upcom host --web` on your phone while connected to the same Wi-Fi or Tailscale network.
- The `#code=...` fragment pre-fills the join code without sending it in HTTP request URLs.
- Tap any peer pill (`@all`, `@studio-mac`, `@agent-linux`) at the top of the screen to target a specific computer or AI agent.
- Tap the attachment icon to upload any binary file, or tap `Download` on received files to save them directly to your device.
