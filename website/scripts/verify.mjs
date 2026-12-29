import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkHtmlEntities } from "./check-html-entities.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = path.resolve(rootDir, "..");
const distDir = path.join(rootDir, "dist");
const ssrDir = path.join(rootDir, ".ssr");

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

function decodeCrockford(codeStr) {
  const alpha = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const out = [];
  let buf = 0;
  let bits = 0;
  for (const rawCh of codeStr) {
    if (rawCh === "-" || rawCh === " ") continue;
    let ch = rawCh.toUpperCase();
    if (ch === "O") ch = "0";
    if (ch === "I" || ch === "L") ch = "1";
    const v = alpha.indexOf(ch);
    assert.ok(v >= 0, `Invalid Crockford Base32 character '${rawCh}' in '${codeStr}'`);
    buf = (buf << 5) | v;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((buf >>> bits) & 0xff);
      buf &= (1 << bits) - 1;
    }
  }
  return out;
}

async function verifyProtocolSimulator() {
  const simPath = path.join(ssrDir, "lib", "protocolSim.js");
  assert.ok(fs.existsSync(simPath), "Missing .ssr/lib/protocolSim.js — run `npm run build` first");
  const sim = await import(pathToFileURL(simPath).href);

  // 1. Cross-check SHA-256 and HMAC-SHA256 parity against node:crypto
  const sampleMsgs = [
    "",
    "upcom-v1-room|7a4f91c208e314b65d90|",
    "upcom-v1-room|7a4f91c208e314b65d90|desk-session-2026",
    "a".repeat(200),
  ];
  for (const msg of sampleMsgs) {
    const expectedSha = crypto.createHash("sha256").update(msg, "utf8").digest("hex");
    assert.equal(sim.sha256Hex(msg), expectedSha, `SHA-256 mismatch for input len=${msg.length}`);
    const expectedHmac = crypto
      .createHmac("sha256", "test-room-key-0123456789abcdef")
      .update(msg, "utf8")
      .digest("hex");
    assert.equal(
      sim.hmacSha256Hex("test-room-key-0123456789abcdef", msg),
      expectedHmac,
      `HMAC-SHA256 mismatch for input len=${msg.length}`
    );
  }

  // 2. Verify all 4 Playground IPv4 presets & binary join-code round-trip
  const presets = [
    { id: "lan", ip: "192.168.0.10", port: "43993", mode: 1, ipBytes: 2, totalBytes: 16 },
    { id: "vpn", ip: "100.64.0.1", port: "41234", mode: 3, ipBytes: 4, totalBytes: 18 },
    { id: "priv10", ip: "10.0.1.42", port: "42000", mode: 2, ipBytes: 3, totalBytes: 17 },
    { id: "loopback", ip: "127.0.0.1", port: "41234", mode: 0, ipBytes: 0, totalBytes: 14 },
  ];
  const secretHex = "7a4f91c208e314b65d90";

  for (const p of presets) {
    assert.ok(sim.parseIpv4(p.ip) !== null, `Preset ${p.id} IP should parse`);
    const anatomy = sim.buildJoinCodeAnatomy(p.ip, p.port, secretHex, 0);
    assert.equal(anatomy.ipMode, p.mode, `Preset ${p.id} ipMode`);
    assert.equal(anatomy.ipByteCount, p.ipBytes, `Preset ${p.id} ipByteCount`);
    assert.equal(anatomy.totalBytes, p.totalBytes, `Preset ${p.id} totalBytes`);
    assert.match(anatomy.code, /^[0-9A-HJKMNP-TV-Z-]+$/, `Preset ${p.id} Crockford alphabet`);

    // Decode Crockford Base32 and verify CRC-8 & fields match upcom's binary codec
    const raw = decodeCrockford(anatomy.code);
    assert.equal(raw.length, p.totalBytes, `Preset ${p.id} decoded length`);
    const computedCrc = sim.crc8(raw.slice(0, raw.length - 1));
    assert.equal(raw[raw.length - 1], computedCrc, `Preset ${p.id} CRC-8 mismatch`);

    // Verify all 3 handshake scenarios (valid, scanner, replay) with & without --pass
    for (const usePass of [false, true]) {
      const anatomyFlags = sim.buildJoinCodeAnatomy(p.ip, p.port, secretHex, usePass ? 4 : 0);
      assert.equal(anatomyFlags.flags, usePass ? 4 : 0);
      for (const sc of [
        { id: "valid", blocked: false },
        { id: "scanner", blocked: true },
        { id: "replay", blocked: true },
      ]) {
        const trace = sim.simulateHandshake(anatomyFlags, usePass, "desk-session-2026", sc.id);
        assert.equal(trace.blocked, sc.blocked, `${p.id}/${sc.id} blocked mismatch`);
        assert.equal(trace.steps.length, 4, `${p.id}/${sc.id} expected 4 trace steps`);
        assert.match(trace.roomKey, /^[0-9a-f]{64}$/, `${p.id}/${sc.id} roomKey hex`);
      }
    }
  }

  // 3. Verify random secret generator
  const rnd = sim.generateRandomSecretHex();
  assert.match(rnd, /^[0-9a-f]{20}$/, "generateRandomSecretHex must return 20-char lowercase hex");
  console.log("[verify] protocol simulator & crypto parity: OK (4 presets x 3 scenarios x 2 pass modes)");
}

function verifyBuiltAssets() {
  assert.ok(fs.existsSync(distDir), "Missing dist/ — run `npm run build` first");

  // 1. Verify zero unresolved CSS @import directives in built stylesheets
  const cssFiles = walkFiles(distDir).filter((f) => f.endsWith(".css"));
  assert.ok(cssFiles.length > 0, "Expected at least one built CSS file in dist/");
  for (const cssFile of cssFiles) {
    const content = fs.readFileSync(cssFile, "utf8");
    const imports = content.match(/@import\b[^;]+;/g) || [];
    assert.equal(
      imports.length,
      0,
      `Unresolved CSS @import found in ${path.relative(rootDir, cssFile)}: ${imports.join(", ")}`
    );
  }
  console.log(`[verify] CSS @import check: OK (${cssFiles.length} stylesheet(s), 0 unresolved @imports)`);

  // 2. Verify all pre-rendered HTML files, SSR output, local asset references, and no Run buttons on CLI blocks
  const htmlFiles = walkFiles(distDir).filter((f) => f.endsWith(".html"));
  assert.ok(htmlFiles.length >= 21, `Expected at least 21 pre-rendered HTML routes (16 docs + 5 top-level), found ${htmlFiles.length}`);

  const checkedAssets = new Set();
  for (const htmlFile of htmlFiles) {
    const rel = path.relative(distDir, htmlFile);
    const html = fs.readFileSync(htmlFile, "utf8");
    assert.ok(!html.includes("<!--SSR_OUTLET-->"), `Unreplaced <!--SSR_OUTLET--> in ${rel}`);
    assert.ok(!html.includes("<!--SEO_EXTRA-->"), `Unreplaced <!--SEO_EXTRA--> in ${rel}`);
    assert.ok(html.includes('property="og:image"'), `Missing og:image in ${rel}`);
    assert.ok(html.includes('name="twitter:image"'), `Missing twitter:image in ${rel}`);
    assert.ok(!/<button[^>]*>\s*(?:<[^>]+>\s*)*Run\s*<\/button>/i.test(html), `Unexpected Run button in ${rel}`);

    const assetMatches = html.matchAll(/(?:href|src)="(\/[^"#?]+\.(?:js|css|svg|png|ico|webp|woff2?))"/g);
    for (const m of assetMatches) {
      const assetPath = m[1];
      const diskPath = path.join(distDir, assetPath.replace(/^\/+/, ""));
      assert.ok(
        fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0,
        `Broken local asset reference '${assetPath}' in ${rel}`
      );
      checkedAssets.add(assetPath);
    }
  }

  // 3. Verify sitemap.xml exists
  const sitemapPath = path.join(distDir, "sitemap.xml");
  assert.ok(fs.existsSync(sitemapPath), "Missing dist/sitemap.xml");
  console.log(
    `[verify] HTML/SSR & local asset references: OK (${htmlFiles.length} routes, ${checkedAssets.size} unique assets)`
  );
}

function verifyDocsAndCodeBlocks() {
  // Ensure CodeBlock.upx has no Run button (all upcom snippets are host/CLI-only)
  const codeBlockSrc = fs.readFileSync(path.join(rootDir, "src", "components", "CodeBlock.upx"), "utf8");
  assert.ok(
    !/\bRun\b/.test(codeBlockSrc),
    "CodeBlock.upx should remain Copy-only for host/CLI-only upcom snippets"
  );

  // Ensure no leaked internal prompt or audit phrases in docs/README/website source
  const forbiddenPatterns = [
    /Required Deliverables:/i,
    /Exhaustive snippet execution check/i,
    /Regression gate & redeploy/i,
    /Lorem ipsum/i,
  ];
  const textFiles = [
    path.join(repoDir, "README.md"),
    ...walkFiles(path.join(repoDir, "docs")).filter((f) => f.endsWith(".md")),
    ...walkFiles(path.join(rootDir, "src")).filter((f) => /\.(upx|css|js|ts)$/.test(f)),
  ];
  for (const file of textFiles) {
    if (!fs.existsSync(file)) continue;
    const content = fs.readFileSync(file, "utf8");
    for (const pat of forbiddenPatterns) {
      assert.ok(!pat.test(content), `Forbidden/leaked text matching ${pat} in ${path.relative(repoDir, file)}`);
    }
  }
  console.log(`[verify] docs & snippet hygiene: OK (${textFiles.length} source/doc files checked)`);
}

async function verifyDocsStructureV2() {
  const docsModPath = path.join(ssrDir, "data", "docs.js");
  assert.ok(fs.existsSync(docsModPath), "Missing .ssr/data/docs.js — run `npm run build` first");
  const docsMod = await import(pathToFileURL(docsModPath).href);
  const chapters = docsMod.DOC_CHAPTERS || [];
  assert.ok(chapters.length >= 15 && chapters.length <= 20, `Expected 15..20 doc chapters, found ${chapters.length}`);

  const slugSet = new Set(chapters.map((c) => c.slug));
  assert.equal(slugSet.size, chapters.length, "Duplicate doc chapter slugs detected");

  let chaptersWithOutput = 0;
  let totalOutputs = 0;
  let totalMedia = 0;
  let totalWidgets = 0;

  for (const ch of chapters) {
    assert.ok(ch.group && ch.title && ch.description, `Chapter ${ch.slug} missing metadata`);
    assert.ok(Array.isArray(ch.sections) && ch.sections.length >= 2, `Chapter ${ch.slug} needs >= 2 sections`);
    assert.ok(
      Array.isArray(ch.related) && ch.related.length >= 2 && ch.related.length <= 4,
      `Chapter ${ch.slug} must declare 2..4 related chapters`
    );
    for (const rel of ch.related) {
      assert.ok(slugSet.has(rel), `Chapter ${ch.slug} references unknown related slug '${rel}'`);
      assert.notEqual(rel, ch.slug, `Chapter ${ch.slug} cannot reference itself in related`);
    }

    let hasOut = false;
    for (const sec of ch.sections) {
      if (sec.output) {
        hasOut = true;
        totalOutputs += 1;
      }
      if (sec.codeGroup && Array.isArray(sec.codeGroup.tabs)) {
        for (const tab of sec.codeGroup.tabs) {
          if (tab.output) {
            hasOut = true;
            totalOutputs += 1;
          }
        }
      }
      if (sec.demo) {
        totalMedia += 1;
        for (const assetUrl of [sec.demo.light, sec.demo.dark]) {
          assert.ok(assetUrl && assetUrl.startsWith("/assets/"), `Invalid demo asset URL '${assetUrl}' in ${ch.slug}`);
          const diskFile = path.join(distDir, assetUrl.replace(/^\/+/, ""));
          assert.ok(fs.existsSync(diskFile) && fs.statSync(diskFile).size > 0, `Missing built demo asset '${assetUrl}'`);
        }
      }
      if (sec.cast) totalMedia += 1;
      if (sec.widget) totalWidgets += 1;
    }
    if (hasOut) chaptersWithOutput += 1;
  }

  assert.ok(chaptersWithOutput >= 12, `Expected >= 12 chapters with verified outputs, found ${chaptersWithOutput}`);
  assert.ok(totalMedia >= 6, `Expected >= 6 visual demos/casts across docs, found ${totalMedia}`);
  assert.ok(totalWidgets >= 2, `Expected >= 2 inline live protocol simulator widgets, found ${totalWidgets}`);
  console.log(
    `[verify] Docs Standard v2: OK (${chapters.length} chapters, ${totalOutputs} verified outputs across ${chaptersWithOutput} chapters, ${totalMedia} captures/casts, ${totalWidgets} inline simulators)`
  );
}

await verifyProtocolSimulator();
await verifyDocsStructureV2();
verifyBuiltAssets();
verifyDocsAndCodeBlocks();
checkHtmlEntities();
console.log("[verify] ALL CHECKS PASSED");
