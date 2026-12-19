# Module `web.ui_bundle_css`

Source: `src/web/ui_bundle_css.up`

Auto-generated build-time CSS bundle from `web_ui/dist/app.css` (`up run scripts/build_web_ui.up`). Do not edit by hand.

## Functions

### `webBundleCssPart1`

```up
func webBundleCssPart1() -> str
```

Returns base64 bundle chunk 1 of 2.

**Returns:** Encoded chunk string.

### `webBundleCssPart2`

```up
func webBundleCssPart2() -> str
```

Returns base64 bundle chunk 2 of 2.

**Returns:** Encoded chunk string.

### `webBundleCss`

```up
func webBundleCss() -> str
```

Decodes and returns the complete build-time bundled asset string.

**Returns:** Decoded UTF-8 asset string.

