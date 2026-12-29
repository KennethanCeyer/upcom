import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(rootDir, "src");
const distDir = path.join(rootDir, "dist");
const indexHtmlPath = path.join(rootDir, "index.html");

const DOUBLE_ESCAPED_RE =
  /&amp;(?:amp|lt|gt|quot|apos|nbsp|mdash|ndash|rarr|larr|middot|times|copy|trade|hellip|#[0-9]+|#x[0-9a-fA-F]+);/g;

const SOURCE_ENTITY_RE =
  /&(?:amp|lt|gt|quot|apos|nbsp|mdash|ndash|rarr|larr|middot|times|copy|trade|hellip|#[0-9]+|#x[0-9a-fA-F]+);/g;

const NAMED_TYPO_ENTITY_RE =
  /&(?:nbsp|mdash|ndash|rarr|larr|middot|times|copy|trade|hellip);/g;

// Matches string literals in bundled JS that contain HTML entities embedded in UI prose/labels
// (explicitly excludes exact 1-entity sanitizer constants like `"&amp;"`, `"&lt;"`, `"&gt;"`, `"&quot;"`, `"&#39;"`).
const JS_STRING_LITERAL_RE = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g;
const SANITIZER_EXACT_ENTITIES = new Set([
  "&amp;",
  "&lt;",
  "&gt;",
  "&quot;",
  "&#39;",
  "&#x27;",
  "&apos;",
]);

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

export function checkHtmlEntities() {
  const violations = [];

  // 1. Audit website/src/**/*.upx for any literal HTML entities
  const upxFiles = walkFiles(srcDir).filter((f) => f.endsWith(".upx"));
  for (const f of upxFiles) {
    const rel = path.relative(rootDir, f);
    const lines = fs.readFileSync(f, "utf8").split("\n");
    lines.forEach((line, idx) => {
      for (const m of line.matchAll(SOURCE_ENTITY_RE)) {
        violations.push(`${rel}:${idx + 1}: literal HTML entity '${m[0]}' in .upx source`);
      }
    });
  }

  // 2. Audit website/index.html for double-escaped or typographic entities
  if (fs.existsSync(indexHtmlPath)) {
    const html = fs.readFileSync(indexHtmlPath, "utf8");
    for (const m of html.matchAll(DOUBLE_ESCAPED_RE)) {
      violations.push(`index.html: double-escaped HTML entity '${m[0]}'`);
    }
    for (const m of html.matchAll(NAMED_TYPO_ENTITY_RE)) {
      violations.push(`index.html: raw typographic HTML entity '${m[0]}' (use UTF-8 character)`);
    }
  }

  // 3. Audit built dist/**/*.html for double-escaped entities, raw entities in JSON-LD, or typographic entities
  if (!fs.existsSync(distDir)) {
    violations.push("dist/ missing — run `npm run build` before checking built bundles");
  } else {
    const htmlFiles = walkFiles(distDir).filter((f) => f.endsWith(".html"));
    if (htmlFiles.length === 0) {
      violations.push("dist/ contains no HTML files");
    }
    for (const f of htmlFiles) {
      const rel = path.relative(rootDir, f);
      const html = fs.readFileSync(f, "utf8");
      for (const m of html.matchAll(DOUBLE_ESCAPED_RE)) {
        violations.push(`${rel}: double-escaped HTML entity '${m[0]}'`);
      }
      for (const m of html.matchAll(NAMED_TYPO_ENTITY_RE)) {
        violations.push(`${rel}: literal typographic HTML entity '${m[0]}' in built HTML`);
      }
      // Verify JSON-LD script blocks contain zero HTML entities
      for (const sm of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        const ld = sm[1];
        for (const em of ld.matchAll(SOURCE_ENTITY_RE)) {
          violations.push(`${rel}: HTML entity '${em[0]}' leaked inside JSON-LD script`);
        }
      }
    }

    // 4. Audit built dist/**/*.js bundles for literal or double-escaped HTML entities in UI text strings
    const jsFiles = walkFiles(distDir).filter((f) => f.endsWith(".js"));
    if (jsFiles.length === 0) {
      violations.push("dist/ contains no JS bundles");
    }
    for (const f of jsFiles) {
      const rel = path.relative(rootDir, f);
      const js = fs.readFileSync(f, "utf8");
      for (const m of js.matchAll(DOUBLE_ESCAPED_RE)) {
        violations.push(`${rel}: double-escaped HTML entity '${m[0]}' in JS bundle`);
      }
      for (const sm of js.matchAll(JS_STRING_LITERAL_RE)) {
        const rawLit = sm[0];
        const inner = rawLit.slice(1, -1);
        if (!inner.includes("&")) continue;
        if (SANITIZER_EXACT_ENTITIES.has(inner)) continue;
        for (const em of inner.matchAll(SOURCE_ENTITY_RE)) {
          // Ignore URL query strings with &param= or CSS/HTML escape maps that are exact tags
          violations.push(`${rel}: literal HTML entity '${em[0]}' in JS bundle string ${rawLit.slice(0, 80)}`);
          break;
        }
      }
    }

    console.log(
      `[entity-check] audited ${upxFiles.length} .upx source file(s), ${htmlFiles.length} HTML route(s), ${jsFiles.length} JS bundle(s)`
    );
  }

  if (violations.length > 0) {
    console.error(`[entity-check] FAILED with ${violations.length} violation(s):`);
    for (const v of violations.slice(0, 30)) {
      console.error(`  - ${v}`);
    }
    process.exit(1);
  }
  console.log("[entity-check] OK (0 literal or double-escaped HTML entities)");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  checkHtmlEntities();
}
