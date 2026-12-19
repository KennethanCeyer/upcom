# Module `web.ui_bundle_js`

Source: `src/web/ui_bundle_js.up`

Auto-generated build-time JS bundle from `web_ui/dist/app.js` (`up run scripts/build_web_ui.up`). Do not edit by hand.

## Functions

### `webBundleJsPart1`

```up
func webBundleJsPart1() -> str
```

Returns base64 bundle chunk 1 of 4.

**Returns:** Encoded chunk string.

### `webBundleJsPart2`

```up
func webBundleJsPart2() -> str
```

Returns base64 bundle chunk 2 of 4.

**Returns:** Encoded chunk string.

### `webBundleJsPart3`

```up
func webBundleJsPart3() -> str
```

Returns base64 bundle chunk 3 of 4.

**Returns:** Encoded chunk string.

### `webBundleJsPart4`

```up
func webBundleJsPart4() -> str
```

Returns base64 bundle chunk 4 of 4.

**Returns:** Encoded chunk string.

### `webBundleJs`

```up
func webBundleJs() -> str
```

Decodes and returns the complete build-time bundled asset string.

**Returns:** Decoded UTF-8 asset string.

