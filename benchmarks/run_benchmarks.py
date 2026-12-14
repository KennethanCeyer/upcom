#!/usr/bin/env python3
"""Reproducible benchmark runner and up-style SVG chart generator for upcom."""

import json
import math
import os
import re
import shutil
import statistics
import subprocess
import tempfile
import time
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BENCH_DIR = os.path.join(ROOT, "benchmarks")
ASSETS_DIR = os.path.join(ROOT, "docs", "assets")

INIT_REQ = b'{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}\n'


def read_vmhwm_mb(pid: int) -> float:
    try:
        txt = open(f"/proc/{pid}/status").read()
        m = re.search(r"VmHWM:\s+(\d+)\s+kB", txt)
        if m:
            return round(int(m.group(1)) / 1024.0, 2)
    except Exception:
        pass
    return 0.0


def bench_mcp_startup(cmd, runs=20):
    # Warmup 3 runs
    for _ in range(3):
        subprocess.run(cmd, input=INIT_REQ, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, check=True)
    times = []
    for _ in range(runs):
        t0 = time.perf_counter()
        res = subprocess.run(cmd, input=INIT_REQ, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, check=True)
        t1 = time.perf_counter()
        assert b"jsonrpc" in res.stdout
        times.append((t1 - t0) * 1000.0)
    return round(statistics.median(times), 2)


def bench_upcom(work):
    bin_path = os.path.join(work, "bench_upcom_bin")
    subprocess.run(
        ["up", "build", "-O2", "-o", bin_path, os.path.join(BENCH_DIR, "bench_upcom.up")],
        cwd=ROOT, check=True, stdout=subprocess.DEVNULL
    )
    upcom_bin = os.path.join(work, "upcom_bin")
    shutil.copy2(os.path.join(ROOT, "upcom"), upcom_bin)
    startup_ms = bench_mcp_startup([upcom_bin, "mcp"])

    fake_home = os.path.join(work, "upcom_home")
    os.makedirs(fake_home, exist_ok=True)
    env = os.environ.copy()
    env["HOME"] = fake_home
    host_log = os.path.join(work, "upcom_host.log")
    host = subprocess.Popen(
        [upcom_bin, "host", "--name", "bench-host", "--bind", "127.0.0.1", "--ip", "127.0.0.1", "--no-color"],
        stdout=open(host_log, "w"), stderr=subprocess.STDOUT, cwd=work, env=env
    )
    try:
        code = None
        for _ in range(80):
            time.sleep(0.05)
            m = re.search(r"code\s+([0-9A-Z-]+)", open(host_log).read())
            if m:
                code = m.group(1)
                break
        assert code, "upcom host failed to print join code"
        out = subprocess.check_output([bin_path, code], cwd=work, env=env, text=True).strip()
        data = json.loads(out.splitlines()[-1])
        rss_mb = read_vmhwm_mb(host.pid)
    finally:
        host.terminate()
        host.wait()

    return {
        "name": "upcom",
        "startup_ms": startup_ms,
        "msg_us": round(float(data["msg_avg_us"]), 1),
        "file_ms": round(float(data["file_256k_ms"]), 2),
        "rss_mb": rss_mb,
        "handshake_us": int(data["handshake_us"]),
    }


GO_SRC = r"""package main

import (
	"bufio"
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"encoding/binary"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"os"
	"sync"
	"time"
)

var key = sha256.Sum256([]byte("upcom-bench-shared-room-key"))

func writeFrame(w io.Writer, aead cipher.AEAD, seq uint64, payload []byte) error {
	nonce := make([]byte, aead.NonceSize())
	binary.BigEndian.PutUint64(nonce[4:], seq)
	ct := aead.Seal(nil, nonce, payload, nil)
	hdr := make([]byte, 4)
	binary.BigEndian.PutUint32(hdr, uint32(len(ct)))
	if _, err := w.Write(hdr); err != nil {
		return err
	}
	_, err := w.Write(ct)
	return err
}

func readFrame(r io.Reader, aead cipher.AEAD, seq uint64) ([]byte, error) {
	hdr := make([]byte, 4)
	if _, err := io.ReadFull(r, hdr); err != nil {
		return nil, err
	}
	n := binary.BigEndian.Uint32(hdr)
	ct := make([]byte, n)
	if _, err := io.ReadFull(r, ct); err != nil {
		return nil, err
	}
	nonce := make([]byte, aead.NonceSize())
	binary.BigEndian.PutUint64(nonce[4:], seq)
	return aead.Open(nil, nonce, ct, nil)
}

func newAEAD() cipher.AEAD {
	blk, _ := aes.NewCipher(key[:])
	aead, _ := cipher.NewGCM(blk)
	return aead
}

func runMCP() {
	sc := bufio.NewScanner(os.Stdin)
	for sc.Scan() {
		fmt.Println(`{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2024-11-05","capabilities":{"tools":{}},"serverInfo":{"name":"go-peer","version":"0.1.0"}}}`)
	}
}

func runHost() {
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		panic(err)
	}
	fmt.Printf("PORT %d\n", ln.Addr().(*net.TCPAddr).Port)
	var mu sync.Mutex
	var peers []net.Conn
	peerSeq := map[net.Conn]uint64{}

	for {
		c, err := ln.Accept()
		if err != nil {
			return
		}
		mu.Lock()
		peers = append(peers, c)
		mu.Unlock()
		go func(conn net.Conn) {
			aead := newAEAD()
			var rseq uint64 = 1
			for {
				p, err := readFrame(conn, aead, rseq)
				if err != nil {
					return
				}
				rseq++
				mu.Lock()
				for _, dst := range peers {
					if dst != conn {
						peerSeq[dst]++
						_ = writeFrame(dst, aead, peerSeq[dst], p)
					}
				}
				mu.Unlock()
			}
		}(c)
	}
}

func runClient(port string) {
	c1, err := net.Dial("tcp", "127.0.0.1:"+port)
	if err != nil {
		panic(err)
	}
	c2, err := net.Dial("tcp", "127.0.0.1:"+port)
	if err != nil {
		panic(err)
	}
	aead := newAEAD()
	var s1, r2 uint64 = 1, 1

	for w := 0; w < 20; w++ {
		_ = writeFrame(c1, aead, s1, []byte("warmup"))
		s1++
		_, _ = readFrame(c2, aead, r2)
		r2++
	}

	nMsgs := 300
	t0 := time.Now()
	for i := 0; i < nMsgs; i++ {
		msg := []byte(fmt.Sprintf("benchmark payload frame %d", i))
		_ = writeFrame(c1, aead, s1, msg)
		s1++
		_, _ = readFrame(c2, aead, r2)
		r2++
	}
	avgUs := float64(time.Since(t0).Microseconds()) / float64(nMsgs)

	buf := make([]byte, 256*1024)
	_, _ = rand.Read(buf)
	chunk := 16384
	t1 := time.Now()
	for off := 0; off < len(buf); off += chunk {
		_ = writeFrame(c1, aead, s1, buf[off:off+chunk])
		s1++
	}
	h := sha256.New()
	for off := 0; off < len(buf); off += chunk {
		p, _ := readFrame(c2, aead, r2)
		r2++
		h.Write(p)
	}
	_ = h.Sum(nil)
	fileMs := float64(time.Since(t1).Microseconds()) / 1000.0
	res, _ := json.Marshal(map[string]float64{"msg_us": avgUs, "file_ms": fileMs})
	fmt.Println(string(res))
	c1.Close()
	c2.Close()
}

func main() {
	switch os.Args[1] {
	case "mcp":
		runMCP()
	case "host":
		runHost()
	case "client":
		runClient(os.Args[2])
	}
}
"""


def bench_go(work):
    src = os.path.join(work, "bench_go.go")
    bin_path = os.path.join(work, "bench_go_bin")
    open(src, "w").write(GO_SRC)
    subprocess.run(["go", "build", "-o", bin_path, src], cwd=work, check=True)
    startup_ms = bench_mcp_startup([bin_path, "mcp"])

    host = subprocess.Popen([bin_path, "host"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
    try:
        line = host.stdout.readline().strip()
        port = line.split()[1]
        out = subprocess.check_output([bin_path, "client", port], text=True).strip()
        data = json.loads(out)
        rss_mb = read_vmhwm_mb(host.pid)
    finally:
        host.terminate()
        host.wait()

    return {
        "name": "go",
        "startup_ms": startup_ms,
        "msg_us": round(float(data["msg_us"]), 1),
        "file_ms": round(float(data["file_ms"]), 2),
        "rss_mb": rss_mb,
    }


NODE_SRC = r"""const net = require('node:net');
const crypto = require('node:crypto');
const readline = require('node:readline');

const KEY = crypto.createHash('sha256').update('upcom-bench-shared-room-key').digest();

function encodeFrame(seq, payload) {
  const iv = Buffer.alloc(12);
  iv.writeBigUInt64BE(BigInt(seq), 4);
  const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const ct = Buffer.concat([cipher.update(payload), cipher.final(), cipher.getAuthTag()]);
  const hdr = Buffer.alloc(4);
  hdr.writeUInt32BE(ct.length, 0);
  return Buffer.concat([hdr, ct]);
}

function makeReader(sock, onFrame) {
  let buf = Buffer.alloc(0);
  let seq = 1;
  sock.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 4) {
      const n = buf.readUInt32BE(0);
      if (buf.length < 4 + n) break;
      const body = buf.subarray(4, 4 + n);
      buf = buf.subarray(4 + n);
      const iv = Buffer.alloc(12);
      iv.writeBigUInt64BE(BigInt(seq++), 4);
      const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, iv);
      decipher.setAuthTag(body.subarray(body.length - 16));
      const pt = Buffer.concat([decipher.update(body.subarray(0, body.length - 16)), decipher.final()]);
      onFrame(pt);
    }
  });
}

const mode = process.argv[2];
if (mode === 'mcp') {
  const rl = readline.createInterface({ input: process.stdin });
  rl.on('line', () => {
    process.stdout.write('{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2024-11-05","capabilities":{"tools":{}},"serverInfo":{"name":"node-peer","version":"0.1.0"}}}\n');
  });
} else if (mode === 'host') {
  const peers = [];
  const srv = net.createServer((sock) => {
    sock.setNoDelay(true);
    const p = { sock, seq: 1 };
    peers.push(p);
    makeReader(sock, (pt) => {
      for (const dst of peers) {
        if (dst.sock !== sock) {
          dst.sock.write(encodeFrame(dst.seq++, pt));
        }
      }
    });
  });
  srv.listen(0, '127.0.0.1', () => {
    console.log('PORT ' + srv.address().port);
  });
} else if (mode === 'client') {
  const port = Number(process.argv[3]);
  const c1 = net.connect(port, '127.0.0.1');
  const c2 = net.connect(port, '127.0.0.1');
  c1.setNoDelay(true);
  c2.setNoDelay(true);
  let s1 = 1;
  let phase = 'warmup';
  let count = 0;
  let t0 = 0n;
  let msgUs = 0;
  const payload256k = crypto.randomBytes(256 * 1024);
  const hash = crypto.createHash('sha256');
  const nMsgs = 300;
  const nChunks = 16;

  makeReader(c2, (pt) => {
    if (phase === 'warmup') {
      count++;
      if (count < 20) {
        c1.write(encodeFrame(s1++, Buffer.from('warmup')));
      } else {
        phase = 'msg';
        count = 0;
        t0 = process.hrtime.bigint();
        c1.write(encodeFrame(s1++, Buffer.from('benchmark payload frame 0')));
      }
    } else if (phase === 'msg') {
      count++;
      if (count < nMsgs) {
        c1.write(encodeFrame(s1++, Buffer.from('benchmark payload frame ' + count)));
      } else {
        msgUs = Number(process.hrtime.bigint() - t0) / 1000.0 / nMsgs;
        phase = 'file';
        count = 0;
        t0 = process.hrtime.bigint();
        for (let i = 0; i < nChunks; i++) {
          c1.write(encodeFrame(s1++, payload256k.subarray(i * 16384, (i + 1) * 16384)));
        }
      }
    } else if (phase === 'file') {
      hash.update(pt);
      count++;
      if (count === nChunks) {
        hash.digest();
        const fileMs = Number(process.hrtime.bigint() - t0) / 1e6;
        console.log(JSON.stringify({ msg_us: msgUs, file_ms: fileMs }));
        c1.destroy();
        c2.destroy();
        process.exit(0);
      }
    }
  });

  let ready = 0;
  const onConn = () => {
    ready++;
    if (ready === 2) {
      c1.write(encodeFrame(s1++, Buffer.from('warmup')));
    }
  };
  c1.on('connect', onConn);
  c2.on('connect', onConn);
}
"""


def bench_node(work):
    src = os.path.join(work, "bench_node.js")
    open(src, "w").write(NODE_SRC)
    startup_ms = bench_mcp_startup(["node", src, "mcp"])

    host = subprocess.Popen(["node", src, "host"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
    try:
        line = host.stdout.readline().strip()
        port = line.split()[1]
        out = subprocess.check_output(["node", src, "client", port], text=True).strip()
        data = json.loads(out)
        rss_mb = read_vmhwm_mb(host.pid)
    finally:
        host.terminate()
        host.wait()

    return {
        "name": "node",
        "startup_ms": startup_ms,
        "msg_us": round(float(data["msg_us"]), 1),
        "file_ms": round(float(data["file_ms"]), 2),
        "rss_mb": rss_mb,
    }


PY_SRC = r"""import asyncio, hashlib, hmac, json, os, socket, struct, sys, time

KEY = hashlib.sha256(b"upcom-bench-shared-room-key").digest()

def xor_stream(data: bytes, seq: int) -> bytes:
    # Pure stdlib SHA-256 CTR + HMAC-SHA256 encrypt-then-MAC (no external deps)
    out = bytearray(len(data))
    ctr = 0
    off = 0
    while off < len(data):
        ks = hashlib.sha256(KEY + struct.pack(">QQ", seq, ctr)).digest()
        n = min(32, len(data) - off)
        for i in range(n):
            out[off + i] = data[off + i] ^ ks[i]
        off += n
        ctr += 1
    return bytes(out)

def seal(seq: int, payload: bytes) -> bytes:
    ct = xor_stream(payload, seq)
    tag = hmac.new(KEY, struct.pack(">Q", seq) + ct, hashlib.sha256).digest()
    body = ct + tag
    return struct.pack(">I", len(body)) + body

def unseal(seq: int, body: bytes) -> bytes:
    ct, tag = body[:-32], body[-32:]
    exp = hmac.new(KEY, struct.pack(">Q", seq) + ct, hashlib.sha256).digest()
    assert hmac.compare_digest(tag, exp)
    return xor_stream(ct, seq)

mode = sys.argv[1]
if mode == "mcp":
    for _ in sys.stdin:
        sys.stdout.write('{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2024-11-05","capabilities":{"tools":{}},"serverInfo":{"name":"py-peer","version":"0.1.0"}}}\n')
        sys.stdout.flush()
elif mode == "host":
    async def main():
        peers = []
        async def handle(reader, writer):
            sock = writer.get_extra_info("socket")
            if sock:
                sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
            peer = [writer, 1]
            peers.append(peer)
            rseq = 1
            try:
                while True:
                    hdr = await reader.readexactly(4)
                    n = struct.unpack(">I", hdr)[0]
                    body = await reader.readexactly(n)
                    pt = unseal(rseq, body)
                    rseq += 1
                    for dst in peers:
                        if dst[0] is not writer:
                            dst[0].write(seal(dst[1], pt))
                            dst[1] += 1
                            await dst[0].drain()
            except Exception:
                pass
        srv = await asyncio.start_server(handle, "127.0.0.1", 0)
        port = srv.sockets[0].getsockname()[1]
        print(f"PORT {port}", flush=True)
        async with srv:
            await srv.serve_forever()
    asyncio.run(main())
elif mode == "client":
    port = int(sys.argv[2])
    def recvall(s, n):
        b = bytearray()
        while len(b) < n:
            c = s.recv(n - len(b))
            if not c:
                raise EOFError()
            b.extend(c)
        return bytes(b)
    c1 = socket.create_connection(("127.0.0.1", port))
    c2 = socket.create_connection(("127.0.0.1", port))
    c1.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
    c2.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
    s1, r2 = 1, 1
    for _ in range(20):
        c1.sendall(seal(s1, b"warmup")); s1 += 1
        n = struct.unpack(">I", recvall(c2, 4))[0]
        unseal(r2, recvall(c2, n)); r2 += 1
    n_msgs = 300
    t0 = time.perf_counter()
    for i in range(n_msgs):
        c1.sendall(seal(s1, f"benchmark payload frame {i}".encode())); s1 += 1
        n = struct.unpack(">I", recvall(c2, 4))[0]
        unseal(r2, recvall(c2, n)); r2 += 1
    msg_us = (time.perf_counter() - t0) * 1e6 / n_msgs
    buf = os.urandom(256 * 1024)
    t1 = time.perf_counter()
    for off in range(0, len(buf), 16384):
        c1.sendall(seal(s1, buf[off:off+16384])); s1 += 1
    h = hashlib.sha256()
    for off in range(0, len(buf), 16384):
        n = struct.unpack(">I", recvall(c2, 4))[0]
        h.update(unseal(r2, recvall(c2, n))); r2 += 1
    h.digest()
    file_ms = (time.perf_counter() - t1) * 1000.0
    print(json.dumps({"msg_us": msg_us, "file_ms": file_ms}))
    c1.close(); c2.close()
"""


def bench_python(work):
    src = os.path.join(work, "bench_py.py")
    open(src, "w").write(PY_SRC)
    startup_ms = bench_mcp_startup(["python3", src, "mcp"])

    host = subprocess.Popen(["python3", src, "host"], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
    try:
        line = host.stdout.readline().strip()
        port = line.split()[1]
        out = subprocess.check_output(["python3", src, "client", port], text=True).strip()
        data = json.loads(out)
        rss_mb = read_vmhwm_mb(host.pid)
    finally:
        host.terminate()
        host.wait()

    return {
        "name": "python",
        "startup_ms": startup_ms,
        "msg_us": round(float(data["msg_us"]), 1),
        "file_ms": round(float(data["file_ms"]), 2),
        "rss_mb": rss_mb,
    }


def fmt_val(val: float, unit: str) -> str:
    if unit == "ms":
        if val >= 1000.0:
            return f"{val/1000.0:.2f} s"
        return f"{val:.1f} ms" if val >= 10 else f"{val:.2f} ms"
    if unit == "us":
        if val >= 1000.0:
            return f"{val/1000.0:.2f} ms"
        return f"{val:.1f} us"
    if unit == "MB":
        return f"{val:.1f} MB"
    return f"{val:.1f}"


def fmt_tick(exp: int) -> str:
    return {0: "1", 1: "10", 2: "100", 3: "1k", 4: "10k", 5: "100k"}.get(exp, f"1e{exp}")


def render_overview_svg(rows, theme: str) -> str:
    is_dark = theme == "dark"
    card_bg = "#0d1117" if is_dark else "#ffffff"
    card_stroke = "#30363d" if is_dark else "#e5e7eb"
    text_main = "#f3f4f6" if is_dark else "#111111"
    text_muted = "#8b949e" if is_dark else "#6b7280"
    grid_color = "#161b22" if is_dark else "#f3f4f6"
    axis_color = "#e5e7eb" if is_dark else "#111111"
    up_fill = "#f3f4f6" if is_dark else "#111111"
    bar_fill_a = "#161b22" if is_dark else "#f9fafb"
    bar_fill_b = "#1c2128" if is_dark else "#f3f4f6"
    bar_stroke = "#d1d5db" if is_dark else "#9ca3af"

    panels = [
        ("cold mcp startup", "startup_ms", "ms", 36, 74),
        ("e2ee message latency", "msg_us", "us", 496, 74),
        ("256 KiB e2ee file transfer", "file_ms", "ms", 36, 290),
        ("peak host memory", "rss_mb", "MB", 496, 290),
    ]

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="960" height="500" viewBox="0 0 960 500" role="img" aria-label="upcom performance benchmarks">',
        "  <defs>",
        "    <style>",
        "      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&amp;display=swap');",
        f"      text {{ font-family: 'Plus Jakarta Sans', 'Gilroy', -apple-system, BlinkMacSystemFont, sans-serif; fill: {text_main}; }}",
        "      .title { font-size: 20px; font-weight: 700; letter-spacing: -0.3px; }",
        f"      .unit {{ font-size: 12px; font-weight: 600; fill: {text_muted}; }}",
        "      .panel { font-size: 13px; font-weight: 700; }",
        f"      .lbl {{ font-size: 11.5px; font-weight: 400; fill: {text_muted}; }}",
        f"      .lbl-up {{ font-size: 11.5px; font-weight: 700; fill: {text_main}; }}",
        f"      .val {{ font-size: 11px; font-weight: 400; fill: {text_muted}; }}",
        f"      .val-up {{ font-size: 11px; font-weight: 700; fill: {text_main}; }}",
        f"      .tick {{ font-size: 10px; font-weight: 400; fill: {text_muted}; }}",
        "    </style>",
        "  </defs>",
        f'  <rect x="1" y="1" width="958" height="498" rx="20" ry="20" fill="{card_bg}" stroke="{card_stroke}" stroke-width="2"/>',
        '  <text x="36" y="46" class="title">Performance and Footprint</text>',
        '  <text x="924" y="44" text-anchor="end" class="unit">lower is better, log scale</text>',
    ]

    axis_x = 66.0
    max_bar_w = 290.0

    for title, key, unit, tx, ty in panels:
        vals = [max(0.1, float(r[key])) for r in rows]
        min_exp = min(0, int(math.floor(math.log10(min(vals)))))
        max_exp = int(math.ceil(math.log10(max(vals) * 1.6)))
        if max_exp <= min_exp + 1:
            max_exp = min_exp + 2
        span = float(max_exp - min_exp)

        parts.append(f'  <g transform="translate({tx},{ty})">')
        parts.append(f'    <text x="0" y="14" class="panel">{title}</text>')
        parts.append(f'    <text x="{axis_x + max_bar_w + 54:.0f}" y="14" text-anchor="end" class="tick">{unit}</text>')

        y_top = 28.0
        y_bot = 154.0
        for e in range(min_exp, max_exp + 1):
            gx = axis_x + ((e - min_exp) / span) * max_bar_w
            parts.append(f'    <line x1="{gx:.1f}" y1="{y_top:.1f}" x2="{gx:.1f}" y2="{y_bot:.1f}" stroke="{grid_color}" stroke-width="2"/>')
            parts.append(f'    <text x="{gx:.1f}" y="{y_bot + 16:.1f}" text-anchor="middle" class="tick">{fmt_tick(e)}</text>')

        parts.append(f'    <line x1="{axis_x:.1f}" y1="{y_top:.1f}" x2="{axis_x:.1f}" y2="{y_bot:.1f}" stroke="{axis_color}" stroke-width="2" stroke-linecap="round"/>')

        for idx, r in enumerate(rows):
            v = max(0.1, float(r[key]))
            by = y_top + 10.0 + idx * 30.0
            ratio = (math.log10(v) - min_exp) / span
            bw = max(6.0, min(max_bar_w, ratio * max_bar_w))
            is_up = r["name"] == "upcom"
            lbl_cls = "lbl-up" if is_up else "lbl"
            val_cls = "val-up" if is_up else "val"
            fill = up_fill if is_up else (bar_fill_a if idx % 2 == 1 else bar_fill_b)
            stroke = up_fill if is_up else bar_stroke
            parts.append(f'    <text x="{axis_x - 10:.1f}" y="{by + 12.5:.1f}" text-anchor="end" class="{lbl_cls}">{r["name"]}</text>')
            parts.append(f'    <rect x="{axis_x:.1f}" y="{by:.1f}" width="{bw:.1f}" height="17" rx="5" ry="5" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')
            parts.append(f'    <text x="{axis_x + bw + 8:.1f}" y="{by + 12.5:.1f}" class="{val_cls}">{fmt_val(v, unit)}</text>')

        parts.append("  </g>")

    parts.append("</svg>\n")
    svg = "\n".join(parts)
    ET.fromstring(svg)
    return svg


def main():
    work = tempfile.mkdtemp(prefix="upcom_bench_")
    try:
        rows = [
            bench_upcom(work),
            bench_go(work),
            bench_node(work),
            bench_python(work),
        ]
    finally:
        shutil.rmtree(work, ignore_errors=True)

    out_json = os.path.join(BENCH_DIR, "results.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(rows, f, indent=2)
    print(json.dumps(rows, indent=2))

    for theme in ["dark", "light"]:
        svg = render_overview_svg(rows, theme)
        out_svg = os.path.join(ASSETS_DIR, f"bench_overview_{theme}.svg")
        with open(out_svg, "w", encoding="utf-8") as f:
            f.write(svg)
        print("Wrote", out_svg)


if __name__ == "__main__":
    main()
